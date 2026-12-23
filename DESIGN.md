# Design System: Nocturne Charts — Sonic Press Edition

## 1. Visual Theme & Atmosphere
An **Editorial Record Archive & Kinetic Listening Observatory** — combining Swiss concert-poster typography, tactile vinyl-sleeve geometry, crisp `1px` architectural gridlines, and live 3D/kinetic motion. Avoids generic rounded-box AI glassmorphism in favor of sharp contrast, high-impact display serifs, warm obsidian surfaces, and unmistakable 3D + spring-physics animation.

---

## 2. Color Palette & Roles (Contrast-Checked)

| Token | Name | Hex | Role | Contrast vs Canvas (`#0B0B0D`) |
| --- | --- | --- | --- | --- |
| `--bg-canvas` | Obsidian Vinyl | `#0B0B0D` | Primary viewport & stage ground | — |
| `--bg-panel` | Carbon Press | `#121216` | Primary card & editorial container fill | — |
| `--bg-elevated` | Graphite Sleeve | `#19191F` | Hover surface & elevated table rows | — |
| `--bg-paper` | Warm Chalk Ivory | `#F2EFE9` | High-contrast editorial callouts & primary badges | 16.9:1 (AAA) |
| `--ink-paper` | Deep Press Ink | `#0B0B0D` | Text on `--bg-paper` or `--accent` surfaces | 16.9:1 (AAA) |
| `--text-primary` | Studio Ivory | `#F5F3EE` | Primary headings, track titles, hero metrics | 17.5:1 (AAA) |
| `--text-secondary` | Brushed Silver | `#A4A8B3` | Artist names, labels, metadata | 7.9:1 (AAA) |
| `--text-muted` | Sleeve Grey | `#6E7380` | Indices, timestamps, secondary hints | 4.6:1 (AA) |
| `--border-hairline` | Steel Rule | `rgba(255, 255, 255, 0.11)` | Architectural grid dividers & crisp borders | — |
| `--accent` (Default: Acid Lime) | Signal Chartreuse | `#C8FF00` | Primary active states, 3D glow, needle indicators | 16.1:1 (AAA) |
| `--accent` (Alt 1: Spotify) | Electric Emerald | `#1ED760` | Optional Settings palette | 10.6:1 (AAA) |
| `--accent` (Alt 2: Vinyl) | Vermilion Press | `#FF5733` | Optional Settings palette | 5.7:1 (AA) |

---

## 3. Typography Rules
- **Display Font (`Instrument Serif`, 400 regular & italic):** Used for hero headlines (`clamp(2.75rem, 6vw, 5.5rem)`), oversized podium rank numerals (`01`, `02`, `03`), and section mastheads. Tight letter-spacing (`-0.025em`) with italic contrast on key phrases.
- **Body & UI Font (`Space Grotesk`, 400/500/700):** Clean geometric grotesque for artist/track/album names, navigation, and controls.
- **Telemetry Font (`IBM Plex Mono`, 400/500/600):** Strictly `tabular-nums` for stream counts, listening durations, percentiles, rank deltas, and range labels.

---

## 4. Component Stylings
- **Geometry:** Sharp architectural radii (`4px` to `12px` max for sleeves and panels; pill `9999px` reserved strictly for range tabs, play buttons, and circular artist portraits). No oversized `24px–32px` generic blobs.
- **Depth & Surfaces:** Translucent carbon panels (`rgba(18, 18, 22, 0.72)`) with crisp `1px` borders instead of heavy `18px` backdrop blur so the underlying Three.js 3D wave terrain remains clearly visible.
- **Vinyl Album Cards:** Square sleeve artwork paired with a peeking circular vinyl disc layer behind the sleeve that slides outward and rotates on hover.

---

## 5. Motion & 3D Architecture
1. **Three.js Ambient Wave Terrain (`AmbientCanvas`):** Visible undulating wireframe & luminous particle ocean rendered with `THREE.Timer`, reacting smoothly to pointer parallax.
2. **Three.js 3D Vinyl Turntable Stage (`HeroVinylStage`):** Dedicated 3D WebGL stage in the hero spotlight featuring a grooved spinning 3D vinyl record, center artwork disc, and 24 orbiting 3D equalizer bars responding to pointer tilt and playback state.
3. **Anime.js v5 Choreography (`motion.ts`):**
   - **Numeric Telemetry Count-Up:** Hero hours, streams, and cardinality count up cleanly on load/range switch.
   - **Continuous Staggered Sway:** Podium cards gently float and tilt in alternating phases (`translateY: [-8, 8]`, `rotate: [-1.2, 1.2]`).
   - **Scroll-Linked Scrub (`onScroll({ sync: true })`) & Scroll Reveals:** Kinetic marquee/ribbon responds to scroll position while chart sections spring upward into view (`translateY: [44, 0]`, `scale: [0.94, 1]`).
