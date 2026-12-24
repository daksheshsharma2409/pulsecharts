# Design System: PulseCharts

## 1. Visual Theme & Atmosphere
A **High-Contrast Music Analytics Workspace** on a dark obsidian ground (`#0A0C10`) with solid charcoal cards (`#141720`), high-legibility white (`#FFFFFF`) and silver (`#C4C9D4`) typography, unified Spotify Mint (`#1ED760`) + Teal (`#2DD4BF`) accents, and a framed Three.js GLSL Shader orb showcase (`SonicOrbStage`).

## 2. Color Palette & Roles

| Token | Name | Hex | Role |
| --- | --- | --- | --- |
| `--bg-canvas` | Studio Ground | `#0A0C10` | Primary viewport background |
| `--bg-card` | Charcoal Surface | `#141720` | Solid, high-contrast cards |
| `--bg-card-hover` | Elevated Slate | `#1C202C` | Hover surface |
| `--bg-well` | Recessed Dock | `#0F1219` | Spotlight dock & nested wells |
| `--text-primary` | Crisp White | `#FFFFFF` | Headings, titles, primary metrics |
| `--text-secondary` | Bright Silver | `#C4C9D4` | Subtitles, artist credits, stats |
| `--text-muted` | Cool Slate | `#949BA8` | Secondary labels & hints |
| `--accent` | Spotify Mint | `#1ED760` | Primary accent, active controls, 3D shader glow |
| `--accent-secondary` | Signal Teal | `#2DD4BF` | Secondary chart gradient & shader rim |

## 3. Layout & Typography
- **Fonts:** `Outfit` (display & big metrics), `Plus Jakarta Sans` (body & UI, minimum `12px–14px` for effortless legibility), `JetBrains Mono` (tabular durations, ranks, counts).
- **Layout:** Hero Spotlight (`Listening Report` + `3D Acoustic Orb`) followed by an interactive Section View Switcher (`Overview` | `Artists` | `Tracks` | `Albums` | `Genres`) giving every section full 12-column breathing room.
