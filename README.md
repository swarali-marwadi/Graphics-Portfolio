# Graphic Design Portfolio

Editorial graphic design portfolio featuring a full-screen `100svh` interactive WebGL canvas overlay (additive decaying water ripples + liquid fBm melt transition via `ogl` and `gsap`) layered over a live DOM portfolio page with a top-of-page pull-down return trigger and no bottom-of-page loop.

## Self-Hosted Display Font Setup (`Notable`)

The canvas hero display title uses the self-hosted **Notable** display typeface with `font-display: swap` so first paint is never blocked.

Keep the following files inside `public/fonts/` so the repository stays self-contained:

- `public/fonts/Notable-Regular.woff2` — primary web font (converted from `Notable-Regular.ttf`)
- `public/fonts/Notable-Regular.ttf` — local TrueType fallback
- `public/fonts/OFL.txt` — SIL Open Font License notice

In `src/index.css`, the `@font-face` rule serves `/fonts/Notable-Regular.woff2` first, falls back to `/fonts/Notable-Regular.ttf`, and cascades to display/serif fallbacks (`--font-notable`). `index.html` preloads the `.woff2` file for fast rendering.

## Development

```bash
npm install
npm run dev
```

## Build & Type Check

```bash
npm run build
npm run lint
```
