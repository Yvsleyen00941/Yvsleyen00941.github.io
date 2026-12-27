# Reading every finger on a Mac's trackpad, without asking for permission

**By Yorben Vander Sleyen** · December 2026 · [yorben.me](https://yorben.me/articles/reading-fingers-mac-trackpad.html)

macOS tells an app about the fingers on the trackpad only inside that app's own views. For a slider that has to work everywhere, that isn't enough. The usual way around it is an event tap, and that starts with a prompt for Accessibility: the right to watch and control the whole Mac, for an app that only wants to know where one finger is.

[Selkie](https://yorben.me/selkie/) turns the edges of the trackpad into sliders: hold right ⌘ and slide, volume on the right, brightness on the left. It starts without asking for anything. This is how. The code below comes from the app, shortened here and there, and all of it is [on GitHub](https://github.com/Yvsleyen00941/Selkie) under the MIT license.

**Two warnings first.** Part of this uses a framework Apple doesn't document. That rules out the Mac App Store, and any macOS update can break it. And it has been tested on Apple silicon only, on macOS 27.

## 1. The fingers

The framework is called `MultitouchSupport`. It's private, but no secret: people were [writing about it in 2009](https://alf.nu/old/code/multitouch/). Rather than linking against it, Selkie looks up every name while it runs:

```swift
static let library = dlopen("/System/Library/PrivateFrameworks/MultitouchSupport.framework/MultitouchSupport", RTLD_NOW)

static func symbol<T>(_ name: String, as type: T.Type) -> T? {
    guard let library, let pointer = dlsym(library, name) else { return nil }
    return unsafeBitCast(pointer, to: type)
}
```

Everything comes back optional. If a name disappears one day, the app can say so instead of crashing at launch.

Four calls are enough to get started: list the devices, ask how big each one is, register a callback and start.

```swift
private let create = symbol("MTDeviceCreateList", as: CreateList.self)
private let size = symbol("MTDeviceGetSensorSurfaceDimensions", as: Size.self)
private let register = symbol("MTRegisterContactFrameCallback", as: Register.self)
private let start = symbol("MTDeviceStart", as: Start.self)
```

The callback is a plain C function. It gets the device, a pointer to the touches, how many there are, a time and a frame number. It can't capture anything, so the one listener lives in a static property behind a lock.

### A touch is 96 bytes

There is no public header, so Swift doesn't know the shape of a touch. Others have [worked it out field by field](https://github.com/Kyome22/OpenMultitouchSupport/blob/main/Framework/OpenMultitouchSupportXCF/OpenMTInternal.h). Selkie needs only four of those fields, and reads them where they sit:

| Offset | Type | What it is |
|---|---|---|
| 16 | `Int32` | Which touch this is. It stays the same until the finger lifts |
| 20 | `Int32` | What the finger is doing. 3 and 4 mean it's touching the glass |
| 32 | `Float` | How far from the left, 0 to 1 |
| 36 | `Float` | How far from the bottom, 0 to 1 |

```swift
for index in 0..<min(Int(count), 16) {
    let touch = touches + index * 96
    // 3 and 4: touching the glass. The others are hovering or on their way out.
    let state = touch.load(fromByteOffset: 20, as: Int32.self)
    guard state == 3 || state == 4 else { continue }
    let x = Double(touch.load(fromByteOffset: 32, as: Float.self))
    let y = Double(touch.load(fromByteOffset: 36, as: Float.self))
    guard x.isFinite, y.isFinite else { continue }
    fingers.append(.init(id: Int(touch.load(fromByteOffset: 16, as: Int32.self)), x: x, y: y))
}
```

Two things to know. The trackpad reports fingers that hover just above it, so without the check on the state you get touches that never happened. And y counts from the bottom, the other way around from most of what you'll draw it with.

### Not everything with touches is a trackpad

A Magic Mouse is in that list of devices too, and so is a Touch Bar. The size tells them apart. It comes in hundredths of a millimetre: the trackpad of a 14-inch MacBook Pro says 12480 by 7680, which is 124.8 by 76.8 mm.

```swift
// A trackpad is wide and at least 5 cm tall.
guard width >= 8000, height >= 5000, width > height else { continue }
```

The same number makes the zones finger-sized. An edge is 15 mm wide on a small trackpad and on a large one, not 12 percent of whatever is there.

Trackpads also come and go. Selkie listens for `AppleMultitouchDevice` through IOKit, waits 0.8 seconds for things to calm down and builds the list again. It does the same after the Mac wakes up.

## 2. The key

"Is right ⌘ down?" is a question any app may ask, with no permission:

```swift
let flags = CGEventSource.flagsState(.combinedSessionState)
let isRightCommand = flags.rawValue & 0x10 != 0
```

`.maskCommand` only says that *a* ⌘ is down. The lowest bits say which one: `0x08` for the left and `0x10` for the right. They're in a public header, `IOLLEvent.h`, as `NX_DEVICELCMDKEYMASK` and `NX_DEVICERCMDKEYMASK`.

But a held right ⌘ can also be the start of ⌘C, and Selkie can't see which keys you press. That's the point. It can ask how long ago the last key went down:

```swift
let lastKey = now - CGEventSource.secondsSinceLastEventType(.combinedSessionState, eventType: .keyDown)
let typed = lastKey > heldSince + 0.03
```

If that was after right ⌘ went down, this is a shortcut, and Selkie stays out of it until the key is up. It learns *when* a key was pressed, never *which*.

Every frame from the trackpad asks once, and with no finger on it there are no frames. So there are two timers as well. One looks about eight times a second, so the map can appear before you touch anything. It stops while the screen sleeps, and turning the map off in Settings removes it. The other runs only while the key is held, every 30 ms, to notice you letting go.

## 3. The pointer

A finger on the edge still moves the pointer. One call cuts the two loose, and the same call with a 1 ties them back together:

```swift
CGAssociateMouseAndMouseCursorPosition(0)
```

Taps are harder. Selkie has four buttons along the top of the trackpad, and with tap to click on, a tap there is also a click on whatever happens to be under the pointer. An event tap could swallow that click, but that needs permission. So Selkie does something sillier: it puts a small window of its own under the pointer, and the click lands there.

```swift
level = .screenSaver
// Just enough to be there: a fully clear window lets clicks through.
backgroundColor = NSColor(white: 0.5, alpha: 0.004)
isOpaque = false
```

It's 80 by 80 points, you can't see it, and it goes away 0.35 seconds after the finger does. It has to wait that long because the click of a tap arrives a moment after the tap is over.

## 4. The ticks

`NSHapticFeedbackManager` taps back only for the app in front. The same private framework can ask the trackpad directly, with the device's own number:

```swift
let actuator = create(deviceID)?.takeRetainedValue()   // MTActuatorCreateFromDeviceID
open(actuator)                                         // MTActuatorOpen
actuate(actuator, 3, 0, 0, 0)                          // MTActuatorActuate: 3 light, 4 medium, 6 firm
```

One light tick at every step does more for a slider than any animation. You stop looking at it.

## 5. What a finger means

Everything so far is plumbing, and hard to test. So it does as little as possible. What a finger *means* is decided in one struct that makes no system calls and doesn't know what time it is. It gets everything handed to it:

```swift
mutating func step(touches: [Touch], held: Bool, typed: Bool, now: TimeInterval) -> [Event]
```

One rule keeps it calm: a touch belongs to Selkie only if it *lands* on an edge. A finger that wanders onto the edge from the middle was moving the pointer, and keeps moving the pointer. That's a sentence you can test:

```swift
func testTouchFromTheMiddleStaysANormalTouch() {
    step(); step([at(0.5, 0.5)])
    XCTAssertEqual(step([at(0.97, 0.5)]), [], "wandering onto an edge must not grab it")
    XCTAssertFalse(machine.isClaiming)
}
```

The other rules are just as small. A slide may leave the edge once it has started. A resting finger wobbles, so nothing moves until it has really moved. And the first step counts from there, so it never jumps. The [whole thing](https://github.com/Yvsleyen00941/Selkie/blob/main/Selkie/Pad/PadMachine.swift) is about 160 lines.

## Where it still has to ask

Copy, paste and undo work inside another app, so there Selkie does ask, and only if you put one of them on a button. Everything else in this article runs without a single prompt.

## Take it

- [Selkie](https://yorben.me/selkie/) is free, for macOS 26 and later: `brew install --cask Yvsleyen00941/tap/selkie`. It isn't notarized, so the first time go to System Settings → Privacy & Security and click Open Anyway.
- [The source](https://github.com/Yvsleyen00941/Selkie) is MIT. `Multitouch.swift` and `PadMachine.swift` can be lifted out on their own.
- The two sliders, the tide and the sun, are a [Swift package](https://github.com/Yvsleyen00941/SelkieSliders) for macOS, iOS and visionOS.

If something here is wrong on your Mac, [open an issue](https://github.com/Yvsleyen00941/Selkie/issues). Intel Macs and older trackpads are the parts I can't try.

*Selkie and this article were made with the help of AI (Claude).*
