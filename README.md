# Mile Marker

A text road-trip roguelike. Route 1: Southwest Desert Run, Barstow → Albuquerque, 675 miles.

- **`mile-marker-v2.html`** — the game. One file, no build step. Open it, or serve it
  (`python -m http.server`) so save/resume and keepsakes can use `localStorage`.
- **`mile-marker-design-spec.md`** — the design spec, kept current with the build.
- **`mile-marker-prototype.html`** — the pre-v2 build. Kept for diffing only; do not build on it.
- **`tools/`** — a headless harness that loads the game script out of the HTML into a sandbox
  and measures it. Nothing in here writes to the HTML.

Live beta: the same file at the root of the [dahvio](https://github.com/beardednotary/dahvio) repo.

## Tools

```bash
cd tools
node verify.js            # 34 path checks: restored flags, forks, keepsakes, effects log
node verify_legs.js       # 41 checks on legs 3–4, the pump, the debt to the road
node flagaudit.js         # every flag, set-vs-read in both directions
node moneyaudit.js        # every money/fuel transaction; flags gate≠price and bundled fuel
node bal.js 12000         # win / strand rates per archetype × policy, plus which scenes get visited
node trace.js drifter smart 10   # ten careful Drifter runs, node by node
```

`bal.js` takes env overrides for experiments without touching the file:
`TPM=0.24` (fuel burn per mile), `PW=36` / `DW=25` / `BW=22` (starting wallets),
`POLS=smart` (which policies to run).

`tools/patches/` is the history of one-shot edits that produced the current build. Each is
guarded by an md5 of the file it was written against and will refuse to run again. They are
here so the *why* of each change survives, not to be re-run.

## The studio splash

The launch screen is the icon's fuel gauge on the icon's own dusk gradient, run the full height
of the screen (`tools/make_launch.py` writes every iOS and Android launch image, light and dark
alike, plus `art/launch-dusk.jpg`). The app then opens on the DahVio Studios mark as a green guide
sign at night (`STUDIO` in the script, CSS under `#studio`; `tools/patches/patch_studio_splash.js`
and `patch_studio_dusk.js`).

- The web view's first frame is that same dusk picture, drawn `cover` like the native image.
  `boot()` waits for it to load (at most 1.5 s) before it lifts the native splash, so the
  hand-over can't flash.
- Night comes down from the top, with the orange at the bottom going last (1.1 s).
- The unlit sign is barely there in the dark. Headlights sweep onto it from the left, hold, and
  leave to the right. The DV and the name are the studio's own outlines (from rooftop-runner's
  `Splash.swift` and `DahVio-Wordmark.svg`), drawn as the sign's white legend, with panel seams
  across it, worn sheeting and grime, on two steel posts.
- The ground goes to day (the game's own 0.9 s) and the roads screen fades up. It takes about
  5.5 s in all.

A tap anywhere skips it and does nothing else. With Reduce Motion it fades from dusk to the lit
sign, still. The app plays it at every launch. The web demo plays it on the first page of a browser
session (a reload does not replay it; the script at the top of `<head>` decides, before anything
paints), so `art/launch-dusk.jpg` has to be deployed next to the page. `?studio=1` always shows it
and `?studio=0` skips it.

## Rules that the code enforces

- Mechanics live on the choice object (`deltas`, `check`, `pump`, `requires`, `showIf`).
  Nothing in the engine looks at display text to decide an outcome.
- Fuel is sold by the point: `pump: { rate, cap }`. The sub-text says the price before you tap.
- A `walletMin` gate equals the price. `verify_legs.js` fails otherwise.
- A choice that changes state says so in prose. A flag that is set is read somewhere, and a flag
  that is read is set somewhere. `flagaudit.js` fails on the second.
- The file is CRLF. Multi-line anchors in a patch must use the file's newline.
