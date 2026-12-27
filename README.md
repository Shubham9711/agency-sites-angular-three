# Agency Marketing Sites - Angular 19 + three.js

Five complete Angular 19 marketing sites, each a different art direction for the same
consulting brand. The client could not choose from static mockups, so they were given
five working sites to pick from instead.

> Sanitised public copy of commissioned work. The client's brand, copy and contact
> details have been replaced with a fictional firm ("Northwind Advisory").

## The five builds

| Build | Direction | 3D |
|---|---|---|
| `site-emerald` | Emerald graphite, brushed brass, lamplight amber | Yes |
| `site-v2` | Alternate scroll narrative over the same palette system | Yes |
| `site-gate` | Typographic, high contrast, no motion | No |
| `site-press` | Editorial, fastest of the five, full SEO and sitemap | No |
| `site-suite` | Largest build, most component surface | No |

Only two of the five use three.js. `site-press` is the fastest precisely *because*
it has no 3D, which is the comparison the client was shown.

## The 3D approach

The two 3D builds run a scroll-driven narrative across seven service pillars. The
naive version is seven canvases. This uses **one `WebGLRenderer` and one
`PerspectiveCamera`**, with seven scenes swapped in as the user scrolls. One GL context
instead of seven, so it survives on mid-range phones.

- `prefers-reduced-motion` is honoured and disables the scroll animation entirely.
- Heavy effects are switched off below a viewport breakpoint rather than scaled down.
- Scene content lives in a typed registry (`src/app/data/`), so copy changes never
  touch rendering code.

## Stack

Angular 19.2 (standalone components), TypeScript, three.js 0.186, Lenis for smooth
scroll, Motion One for non-3D transitions.

## Running one

```bash
cd site-emerald
npm install
npm start          # dev server
npm run build      # production build
```

Each build is independent with its own `package.json`.
