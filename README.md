# Kirtan Tank — After Hours

[Mac setup runbook](RUNBOOK.md): subscriptions, Homebrew, Warp, Claude Code, Codex, GitHub, and Vercel login.

An explorable studio apartment: corner electronics bench, kitchen, bedroom, living area, and a roaming bunny. React, TypeScript, Vite, React Three Fiber, and Three.js. Geometry, textures, TV animation, and the San José window illustration are generated locally; there are no model downloads or remote asset dependencies.

## Run

Node 22.12+ and pnpm 10.27.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm test
pnpm test:e2e
```

Browser tests use installed Google Chrome. `pnpm format` formats source and configuration.

## Controls

- Drag to rotate; scroll or pinch to zoom.
- Click the floor, use WASD/arrow keys, or touch arrows to walk.
- Hold Shift to run. Space or the touch Jump button jumps.
- Select the bed to walk over and sleep. E or Wake up returns to standing.
- The TV/remote, tap, and stove work. Card controls share state with the room.
- Objects and the section menu open cards; Escape closes them.
- Sound starts only when enabled. Settings control lighting and graphics quality.

The camera keeps the angle and zoom you choose while following movement. Reduced-motion preferences and hidden tabs pause ambient motion. If WebGL is unavailable, the section menu and cards remain usable.

## Content

`src/content/portfolio.ts` is the source for card copy. The supplied brief verifies interests in electrical engineering, DSP, Apple products, cooking, and a pet bunny. Employment, education, results, and contact details have not been supplied. Do not invent them. Update `public/portfolio.json` when verified resume details are added.

The character is a procedural interpretation of the user's supplied photo. The photo itself is not included in the repository.

## Code map

| Path                        | Responsibility                                              |
| --------------------------- | ----------------------------------------------------------- |
| `src/App.tsx`               | App lifecycle, URL selection, audio, WebGL fallback         |
| `src/components/RoomUI.tsx` | Header, section menu, settings, help                        |
| `src/components/room-ui/`   | Cards, DSP controls, kitchen controls, touch input          |
| `src/scene/World.tsx`       | Canvas and scene composition                                |
| `src/scene/room/`           | Architecture, electronics, kitchen, furnishings, TV, window |
| `src/scene/room/layout.ts`  | Floor bounds, furniture collisions, interaction anchors     |
| `src/scene/actors/`         | Character, bunny, animation primitives                      |
| `src/scene/Navigation.tsx`  | Camera, input, floor targeting, commanded walking           |
| `src/scene/Activities.tsx`  | Bed approach, sleep and wake behavior                       |
| `src/scene/Hotspot.tsx`     | Accessible controls anchored to 3D objects                  |
| `src/state/`                | Event-driven shared room controls and activities            |
| `src/lib/`                  | Collision routing, jump physics, DSP math, generated audio  |
| `tests/room.spec.ts`        | Desktop/mobile browser interactions and fallback            |

The floor plan separates the corner workstation and kitchen from the bedroom and TV seating area. Collision tests follow routes to each usable area, including the gap in front of the sofa. Rendering and navigation share layout coordinates.

## Deploy

The source is public at [aperswal/kirtantank](https://github.com/aperswal/kirtantank). Vercel builds with `pnpm build` and serves `dist`. No backend or environment secrets are required. `.vercel`, `.env*`, build output, dependency folders, and test artifacts remain ignored.
