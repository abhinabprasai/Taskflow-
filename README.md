<<<<<<< HEAD
# TaskFlow — design case study site

A dependency-free static site. No build step, no npm install.

## Run it

```bash
node server.js
```

Then open <http://localhost:5175>. Any static server works — it's plain HTML, CSS and JS.

## What's here

```
index.html                  the case study — one section per phase
prototype/                  the four-screen click-through
assets/
  styles.css                page design system (ink register + paper register)
  board.js                  the canvas engine — pan/zoom, connectors, fly-to
  artifacts-discover.js     ┐
  artifacts-define.js       │ each board's artifacts, as data
  artifacts-develop.js      │
  artifacts-deliver.js      ┘
  screens.css               the TaskFlow product UI
  screens.js                the four screens as pure functions of state
  app.js                    rail, reveal, the hero thesis card, the double diamond
server.js                   zero-dependency static server
```

## The boards

Each phase section ends in a canvas. Drag to pan, scroll inside it, **⌘/Ctrl + scroll** to zoom, click
a chip to fly to an artifact, **⤢** for full screen, **Fit** for the whole board. Arrow keys, `+`/`-`
and `0` work when the board has focus. It never traps page scroll — at the board's edge, the page
scrolls on.

## Adding an artifact

Artifacts are data. In any `artifacts-*.js`:

```js
add({
  id: 'myThing', x: 1200, y: 400, w: 320,
  chip: 'My thing',            // optional — adds a jump chip to the toolbar
  cap: 'Caption above it',     // optional
  fit: {x, y, w, h},           // optional — what the chip frames, if bigger than the node
  html: F.frame('Title', 'kicker', '<p>…</p>')   // or F.note / F.card / F.node / F.list / F.tags
});
link('myThing', 'otherThing', { label: 'implies', dash: true, tone: 'accent' });
```

Connector geometry is computed from the rendered node boxes, so nothing needs measuring by hand.

## Notes

- Fonts come from Google Fonts. Offline, it falls back to system serif / sans / mono and still reads.
- `prefers-reduced-motion` is respected: no camera easing, no reveals, no ticking clock.
- Verified at 375px with no horizontal overflow. On touch, a finger scrolls the page and sideways drag
  pans the board; full screen takes both axes.
=======
# Taskflow-
Experimenting with AI D&amp;D
>>>>>>> b26e8673c95796868bca0a8c40fa19e465ddb28a
