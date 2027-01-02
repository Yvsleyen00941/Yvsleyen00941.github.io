# yorben.me

Site of Yorben Vander Sleyen, who designs and builds apps, websites and dashboards near Antwerp.

- `/`: who, four apps, what's live now, services, contact. Short on purpose.
- `/apps/`: all thirteen apps, in five groups.
- `/work-with-me/`: services, and how a first project goes.
- `/writing/`: the long technical articles.
- `/privacy/`: what the site counts.
- `/guides/`: short how-tos for Mac and Windows.

Every app has its own page, for example `/ember/` or `/cairn/`. Old links such as `yorben.me/#cairn` go there by themselves.

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. `style.css` is shared by nearly every page, `script.js` only by the pages listed above and the pages of the three private apps.

On the homepage, a card under "Live now" can have `data-from` and `data-until` (a date with a time and zone): it comes and goes by itself.

Screenshots live in `assets/work/<project>/` as WebP, captured from the apps with their
demo data (simulators and Cockpit's `--shots` mode), never from personal accounts. Files that end in a number,
such as `cover-480.webp`, are the same picture at that width, for phones.
