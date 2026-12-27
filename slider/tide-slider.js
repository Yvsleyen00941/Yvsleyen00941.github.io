/*! tide-slider 1.0.0 | MIT | https://yorben.me/slider/ | Selkie's volume tide and brightness sun, for any website */
(() => {
  if (typeof HTMLElement === 'undefined' || customElements.get('tide-slider')) return;

  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const STYLE = `
    :host { display: inline-block; flex-shrink: 0; position: relative; box-sizing: border-box; width: 64px; height: 240px; border-radius: 18px;
      cursor: grab; touch-action: pan-x; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
    :host([orientation="horizontal"]) { width: 240px; height: 64px; touch-action: pan-y; }
    :host([hidden]) { display: none; }
    :host(:active) { cursor: grabbing; }
    :host(:disabled) { opacity: .45; cursor: not-allowed; }
    input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
    div { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; background: rgba(128, 132, 145, .16); transition: box-shadow .3s; }
    div::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .28); }
    :host(:active:not(:disabled)) div { box-shadow: 0 0 28px var(--glow); }
    input:focus-visible:not([data-finger]) + div { outline: 3px solid Highlight; outline-offset: 3px; }
    canvas { display: block; width: 100%; height: 100%; }`;

  class EdgeSlider extends HTMLElement {
    static formAssociated = true;
    static observedAttributes = ['min', 'max', 'step', 'value', 'label', 'aria-label', 'aria-valuetext', 'orientation', 'disabled', 'style', 'class'];

    #internals = this.attachInternals();
    #input = document.createElement('input');
    #canvas = document.createElement('canvas');
    #pen = this.#canvas.getContext('2d');
    #shown = null;   // the level on screen, on its way to the real one
    #stir = 0;       // 0 calm, 1 a finger moving through it
    #down = null;    // { id, at, level, moved, value }
    #touched = false;
    #seen = false;
    #frame = 0;
    #last = 0;
    #size = [0, 0];
    #sizes;
    #sight;

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
      const style = document.createElement('style');
      style.textContent = STYLE.replace('var(--glow)', this.constructor.glow);
      const track = document.createElement('div');
      track.part = 'track';
      track.append(this.#canvas);
      this.#input.type = 'range';
      root.append(style, this.#input, track);

      // The real <input type="range"> takes the keys and talks to screen readers. Its events leave as the slider's own.
      for (const type of ['input', 'change']) {
        this.#input.addEventListener(type, (event) => {
          event.stopPropagation();
          this.#touched = true;
          this.#changed();
          this.#tell(type);
        });
      }
      for (const type of ['keydown', 'blur']) this.#input.addEventListener(type, () => this.#input.removeAttribute('data-finger'));
      this.addEventListener('pointerdown', (event) => this.#press(event));
      this.addEventListener('pointermove', (event) => this.#drag(event));
      this.addEventListener('pointerup', (event) => this.#lift(event));
      this.addEventListener('pointercancel', (event) => this.#lift(event, true));
    }

    // MARK: The same words as <input type="range">

    get value() { return this.#input.value; }
    set value(value) { this.#touched = true; this.#input.value = value; this.#changed(); }
    get valueAsNumber() { return this.#input.valueAsNumber; }
    set valueAsNumber(value) { this.value = value; }
    get defaultValue() { return this.getAttribute('value') ?? ''; }
    set defaultValue(value) { this.setAttribute('value', value); }
    get min() { return this.getAttribute('min') ?? ''; }
    set min(value) { this.setAttribute('min', value); }
    get max() { return this.getAttribute('max') ?? ''; }
    set max(value) { this.setAttribute('max', value); }
    get step() { return this.getAttribute('step') ?? ''; }
    set step(value) { this.setAttribute('step', value); }
    get name() { return this.getAttribute('name') ?? ''; }
    set name(value) { this.setAttribute('name', value); }
    get type() { return 'range'; }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }
    get orientation() { return this.getAttribute('orientation') === 'horizontal' ? 'horizontal' : 'vertical'; }
    set orientation(value) { this.setAttribute('orientation', value); }
    get form() { return this.#internals.form; }
    get labels() { return this.#internals.labels; }
    stepUp(steps = 1) { this.#input.stepUp(steps); this.value = this.#input.value; }
    stepDown(steps = 1) { this.#input.stepDown(steps); this.value = this.#input.value; }

    // MARK: Lifecycle

    connectedCallback() {
      // A value set before this file had loaded.
      for (const key of ['value', 'valueAsNumber', 'disabled', 'min', 'max', 'step']) {
        if (Object.hasOwn(this, key)) { const value = this[key]; delete this[key]; this[key] = value; }
      }
      this.#name();
      this.#changed();
      this.#shown = this.#level;
      this.#sizes = new ResizeObserver(() => this.#measure());
      this.#sizes.observe(this);
      this.#sight = new IntersectionObserver(([entry]) => { this.#seen = entry.isIntersecting; this.#wake(); });
      this.#sight.observe(this);
      still.addEventListener('change', this.#wake);
    }

    disconnectedCallback() {
      this.#sizes?.disconnect();
      this.#sight?.disconnect();
      still.removeEventListener('change', this.#wake);
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#down = null;
    }

    attributeChangedCallback(name, before, after) {
      if (name === 'min' || name === 'max' || name === 'step') {
        if (after === null) this.#input.removeAttribute(name); else this.#input.setAttribute(name, after);
      }
      // Like the real one: the attribute is only the starting value once somebody has moved it.
      if (!this.#touched) this.#input.value = this.getAttribute('value') ?? '';
      if (name.includes('label') || name === 'aria-valuetext' || name === 'orientation') this.#name();
      if (this.isConnected) this.#changed();
    }

    formAssociatedCallback() { this.#name(); }
    formDisabledCallback(disabled) { this.#input.disabled = disabled; if (disabled) this.#down = null; this.#wake(); }
    formResetCallback() { this.#touched = false; this.#input.value = this.getAttribute('value') ?? ''; this.#changed(); }
    formStateRestoreCallback(state) { this.value = state; }

    // MARK: The finger

    get #level() {
      const { min, max } = this.#input;
      const low = min === '' ? 0 : Number(min), high = max === '' ? 100 : Number(max);
      return high > low ? clamp((this.#input.valueAsNumber - low) / (high - low)) : 0;
    }

    get #flipped() { return this.orientation === 'horizontal' && getComputedStyle(this).direction === 'rtl'; }

    #go(level) {
      const { min, max, value } = this.#input;
      const low = min === '' ? 0 : Number(min), high = max === '' ? 100 : Number(max);
      this.#input.value = low + clamp(level) * (high - low);
      if (this.#input.value === value) return;
      this.#touched = true;
      this.#changed();
      this.#tell('input');
    }

    #press(event) {
      if (event.button !== 0 || !event.isPrimary || this.#input.disabled) return;
      // Pointers made up by a test have nothing to capture.
      try { this.setPointerCapture(event.pointerId); } catch {}
      this.#down = { id: event.pointerId, x: event.clientX, y: event.clientY, level: this.#level, moved: false, value: this.value };
      // A finger doesn't need the ring that shows the keyboard where it is.
      this.#input.toggleAttribute('data-finger', true);
      this.#input.focus({ preventScroll: true });
      event.preventDefault();
      this.#wake();
    }

    #drag(event) {
      const down = this.#down;
      if (down?.id !== event.pointerId) return;
      const x = event.clientX - down.x, y = event.clientY - down.y;
      if (!down.moved && Math.hypot(x, y) < 4) return;
      down.moved = true;
      // By as much as the finger moves, from where it was. So it never jumps.
      const box = this.getBoundingClientRect();
      const part = this.orientation === 'vertical' ? -y / box.height : x / box.width * (this.#flipped ? -1 : 1);
      this.#go(down.level + part);
    }

    #lift(event, cancelled = false) {
      const down = this.#down;
      if (down?.id !== event.pointerId) return;
      this.#down = null;
      if (!down.moved && !cancelled) {
        // A tap goes to where you tapped.
        const box = this.getBoundingClientRect();
        const along = this.orientation === 'vertical' ? 1 - (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
        this.#go(this.#flipped ? 1 - along : along);
      }
      if (this.value !== down.value) this.#tell('change');
      this.#wake();
    }

    #tell(type) { this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' })); }

    #changed() { this.#internals.setFormValue(this.#input.value); this.#wake(); }

    #name() {
      const label = this.getAttribute('aria-label') ?? this.getAttribute('label')
        ?? ([...(this.#internals.labels ?? [])].map((one) => one.textContent.trim()).join(' ') || this.constructor.title);
      this.#input.setAttribute('aria-label', label);
      this.#input.setAttribute('aria-orientation', this.orientation);
      const words = this.getAttribute('aria-valuetext');
      if (words === null) this.#input.removeAttribute('aria-valuetext'); else this.#input.setAttribute('aria-valuetext', words);
    }

    // MARK: The picture

    #measure() {
      const sharp = Math.min(3, devicePixelRatio || 1);
      this.#size = [this.clientWidth, this.clientHeight];
      this.#canvas.width = Math.round(this.#size[0] * sharp);
      this.#canvas.height = Math.round(this.#size[1] * sharp);
      this.#pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      this.#paint(this.#last);
      this.#wake();
    }

    #wake = () => {
      if (this.#frame || !this.#seen) return;
      this.#last = performance.now();
      this.#frame = requestAnimationFrame(this.#tick);
    };

    #tick = (now) => {
      this.#frame = 0;
      const calm = this.#stir < 0.05 && Math.abs(this.#shown - this.#level) < 0.0005;
      // Calm water doesn't need every frame.
      if (calm && !this.#down && now - this.#last < 30) { this.#frame = requestAnimationFrame(this.#tick); return; }
      const past = Math.min(0.1, (now - this.#last) / 1000);
      this.#last = now;
      const goal = this.#level, finger = this.#down?.moved ? 1 : 0;
      if (still.matches) { this.#shown = goal; this.#stir = 0; } else {
        this.#shown += (goal - this.#shown) * (1 - Math.exp(-past * (this.#down?.moved ? 30 : 11)));
        this.#stir += (finger - this.#stir) * (1 - Math.exp(-past * 7));
        if (Math.abs(goal - this.#shown) < 0.0005) this.#shown = goal;
        if (Math.abs(finger - this.#stir) < 0.005) this.#stir = finger;
      }
      this.#paint(now);
      const busy = this.#shown !== goal || this.#stir !== finger;
      const waves = !still.matches && this.constructor.moves && this.#shown > 0.001 && this.#shown < 0.999;
      if (this.#seen && (busy || waves)) this.#frame = requestAnimationFrame(this.#tick);
    };

    #paint(now) {
      const [width, height] = this.#size;
      if (!width || !height) return;
      const pen = this.#pen;
      pen.clearRect(0, 0, width, height);
      pen.save();
      if (this.#flipped) { pen.translate(width, 0); pen.scale(-1, 1); }
      const colours = getComputedStyle(this);
      const colour = (name, plain) => colours.getPropertyValue(name).trim() || plain;
      this.draw(pen, { width, height, level: clamp(this.#shown ?? this.#level), stir: this.#stir, time: still.matches ? 0 : now / 1000, upright: this.orientation === 'vertical', colour });
      pen.restore();
    }
  }

  // MARK: The tide

  class TideSlider extends EdgeSlider {
    static title = 'Volume';
    static glow = 'rgba(143, 178, 246, .6)';
    static moves = true;

    draw(pen, { width, height, level, stir, time, upright, colour }) {
      if (level <= 0.001) return;
      const across = upright ? width : height, length = upright ? height : width;
      // Flat when empty or full, so 0 is really empty and 100 really full.
      const calm = Math.min(1, level * 9) * Math.min(1, (1 - level) * 9);
      const swell = Math.min(across * 0.1, 7) * (0.55 + stir * 0.9) * calm;
      const water = colour('--tide-water', '#6d97ec');

      const surface = (phase, rate, lift) => {
        const path = new Path2D(), to = (along, line) => (upright ? path.lineTo(along, height - line) : path.lineTo(line, along));
        to(-4, -4);
        for (let step = 0; step <= 32; step++) {
          const along = -4 + (across + 8) * step / 32, turn = along / across * Math.PI * 2 * rate;
          const wave = Math.sin(turn + phase) * 0.7 + Math.sin(turn * 1.9 - phase * 0.6) * 0.3;
          to(along, length * level + (level >= 0.999 ? 5 : 0) + wave * swell + lift);
        }
        to(across + 4, -4);
        path.closePath();
        return path;
      };

      pen.globalAlpha = 0.42;
      pen.fillStyle = water;
      pen.fill(surface(time * 1.7 + 2.1, 1.25, swell * 0.9));
      pen.globalAlpha = 1;

      const front = surface(-time * 2.3, 1, 0);
      const sea = upright ? pen.createLinearGradient(0, height * (1 - level), 0, height) : pen.createLinearGradient(width * level, 0, 0, 0);
      sea.addColorStop(0, colour('--tide-shallow', '#8fb2f6'));
      sea.addColorStop(0.5, water);
      sea.addColorStop(1, colour('--tide-deep', '#4470cf'));
      pen.fillStyle = sea;
      pen.fill(front);

      if (calm > 0.05) {
        pen.clip(front);
        pen.globalAlpha = 0.85 * calm;
        pen.strokeStyle = colour('--tide-foam', '#e6efff');
        pen.lineWidth = 2.5;
        pen.stroke(front);
      }
    }
  }

  // MARK: The sun

  const mix = (one, other, part) => {
    const at = (shift) => { const a = one >> shift & 255, b = other >> shift & 255; return Math.round(a + (b - a) * clamp(part)); };
    return `rgb(${at(16)} ${at(8)} ${at(0)})`;
  };
  const sky = (night, dusk, day, level) => (level < 0.45 ? mix(night, dusk, level / 0.45) : mix(dusk, day, (level - 0.45) / 0.55));
  const STARS = [
    [0.24, 0.07, 0.8, 0.9], [0.7, 0.15, 0.6, 0.7], [0.4, 0.27, 0.55, 0.8], [0.8, 0.38, 0.85, 0.9], [0.2, 0.47, 0.6, 0.6],
    [0.62, 0.57, 0.5, 0.8], [0.3, 0.68, 0.75, 0.7], [0.76, 0.76, 0.55, 0.7], [0.5, 0.88, 0.6, 0.6],
  ];

  class SunSlider extends EdgeSlider {
    static title = 'Brightness';
    static glow = 'rgba(239, 165, 127, .55)';
    static moves = false;

    draw(pen, { width, height, level, upright }) {
      const across = upright ? width : height;
      const disc = (x, y, radius) => { pen.beginPath(); pen.arc(x, y, radius, 0, Math.PI * 2); pen.fill(); };
      const air = pen.createLinearGradient(0, 0, 0, height);
      air.addColorStop(0, sky(0x1c2347, 0x8793d6, 0x8db6f6, level));
      air.addColorStop(1, sky(0x4b4579, 0xf3ae8b, 0xfbe3cf, level));
      pen.fillStyle = air;
      pen.fillRect(0, 0, width, height);

      const night = Math.max(0, 1 - level * 2.2);
      if (night > 0) {
        const scale = clamp(across / 40, 1, 2);
        for (const [x, y, size, glow] of STARS) {
          pen.fillStyle = `rgb(255 255 255 / ${night * glow})`;
          disc((upright ? x : y) * width, (upright ? y : x) * height, size * scale);
        }
      }

      const inset = across / 2;
      const x = upright ? width / 2 : inset + (width - inset * 2) * level;
      // A shallow arc when it lies down, like the real thing.
      const y = upright ? height - inset - (height - inset * 2) * level : height * (0.56 - 0.12 * Math.sin(level * Math.PI));
      const shine = pen.createRadialGradient(x, y, 0, x, y, across * (0.9 + level * 0.9));
      shine.addColorStop(0, `rgb(255 233 196 / ${0.35 + level * 0.5})`);
      shine.addColorStop(1, 'rgb(255 233 196 / 0)');
      pen.fillStyle = shine;
      pen.fillRect(0, 0, width, height);

      const radius = across / 4;
      const sun = pen.createLinearGradient(0, y - radius, 0, y + radius);
      sun.addColorStop(0, '#fff7e6');
      sun.addColorStop(1, mix(0xffc79a, 0xffe3ae, level));
      pen.fillStyle = sun;
      disc(x, y, radius);
    }
  }

  customElements.define('tide-slider', TideSlider);
  customElements.define('sun-slider', SunSlider);
})();
