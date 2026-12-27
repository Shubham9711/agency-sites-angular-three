# Design - "After Hours"

The emerald direction for Northwind Advisory. Same brand, same mark, same
facts, same seven pillars as the navy "Indigo Signal" build. A different
register entirely.

## The idea

A serious advisory firm's floor, late in the evening. Everyone else has gone
home; the work has not. Deep emerald graphite architecture, warm lamplight
pooling on real surfaces, brushed brass, dark wood, glass. A top-floor
practice at night: moneyed, quiet, confident.

The seven service pillars are told as **seven rooms on that floor**, visited in
order as the visitor scrolls. One renderer, one camera, seven scenes swapped
into it.

| # | Room | Pillar |
|---|---|---|
| 01 | The Training Room | AI education |
| 02 | The War Room | AI consulting |
| 03 | The Engine Room | Data science & engineering |
| 04 | The Workshop | Web & app development |
| 05 | The Operations Wall | AMC for digital products |
| 06 | The Growth Board | Growth marketing |
| 07 | The Ledger Room | Accounting & bookkeeping |

The green is **jewel-toned and material** - malachite, bottle glass, oxidised
bronze, lacquer. It is never foliage. There is no orchard, no vine, no leaf and
no fruit anywhere in this build: not in the copy, not in the 3D, not in the
mark, not in the photography. The client has said plainly that "northwind" is the
firm's name and nothing else, and the abstract K mark in
`src/app/ui/wordmark.component.ts` is the only mark this design uses.

## Palette

Token names are fixed in `src/styles.css` so the existing utility classes keep
working. Only the values are this design's.

| Token | Value | Role |
|---|---|---|
| `night` | `#06110e` | page base, emerald graphite at the edge of black |
| `night-2` | `#0c1f19` | raised surface: section bands, panels |
| `bark` | `#16332a` | mid surface: rules, borders, dark wood-green |
| `cream` | `#f2eadc` | warm paper, the body colour |
| `glow` | `#c8a469` | brushed brass - the brand accent and primary action |
| `lantern` | `#f0b860` | lamplight amber - attention, focus, highlights |
| `water` | `#3fae9a` | malachite jade - data and measurement |
| `blossom` | `#d9735f` | terracotta - errors and struck-through options |
| `soil` | `#030b09` | deepest surface |

Room accents, index-matched between `data/story.ts` and `data/services.ts`:
pale gold `#e8c07a`, lamplight `#f0b860`, malachite `#3fae9a`, blued steel
`#6fb3c4`, copper `#d98c55`, terracotta `#d9735f`, brass `#c8a469`. Metals and
jewels only.

Type: Fraunces for display and quotation, Plus Jakarta Sans for text and for
the wide-tracked `.label` that replaces the navy design's mono everywhere
except numerals, JetBrains Mono for the credits.

## The 3D

- **Light comes from things you can see.** Every room has a brass pendant on a
  drop rod and one or two task lamps on the working surface, plus the screens.
  Ambient terms are deliberately weak - hemisphere 0.34, a warm key at 0.62, an
  accent rim at 0.34, a cool spill from the glazed bay at 0.2, environment at
  0.18 - so the practicals do the work.
- **Materials are physically plausible:** dark walnut 0.52/0.0, brushed brass
  0.30/0.95, lacquer 0.45/0.25, bottle glass with a clearcoat and almost no
  body, stone floor 0.44/0.16 with a raised `envMapIntensity` so a lamp leaves
  a smear on it.
- **Shadows twice over:** the floor is a shadow catcher for the key and for
  every task-lamp spot, and each piece of furniture also drops a painted
  contact blot, because a shadow map alone never closes the last centimetre
  where a leg meets the floor.
- **Bloom** stays, because the scene is dark, but the threshold is raised to
  0.62 (strength 0.42, radius 0.72) so only filaments, screen content and
  deliberate indicators glow. `HOT` is 2.8. The runtime ACES pre-image
  inversion in `stage.ts` is unchanged and is what keeps the clear colour and
  the fog identical to the CSS `--color-night`.
- **Motion runs whether or not the visitor scrolls.** The camera keeps a wide
  idle orbit built from two detuned sines per axis plus a slow dolly; the
  pendant swings a fraction of a degree for ever; every lamp breathes on its
  own clock; the shared screen grid drifts a scanline; dust moves in the beam.
  Scroll drives each room's narrative (`local` 0..1), `t` drives the life.
- Mobile and `prefers-reduced-motion` get `low: true`: one static frame, no
  rAF loop, no post chain. A missing WebGL context falls back to a CSS lamp
  pool, and every word of the story is in the DOM either way.

## Photography

Warm evening interiors, re-sourced for this direction and verified by request
and by eye before being written into `data/story.ts`. Every plate carries its
intrinsic size, and `PlateComponent` sets its own aspect ratio from it, so no
photograph is ever cropped to fit a box that is not its shape. The grade is
filmic rather than duotone: desaturated and warmed, a soft-light pool of the
room's accent over the top corner, a multiplied emerald wash in the shadows, a
warm screen pass to recover the highlights.

## Layout

Editorial and material rather than the navy design's centred cards:

- a twelve-column masthead, with the facts dropped a line below the display
  type as a ruled ledger;
- a full-bleed index of the seven rooms at their own ratios;
- rooms that alternate sides down the floor, each with its numeral in the
  margin and a brass rule under it;
- full-bleed photographic moments: the team plate and each service hero run
  edge to edge;
- hard rules and surfaces instead of pills and glass cards, square corners,
  and a wide-tracked label in place of mono.
