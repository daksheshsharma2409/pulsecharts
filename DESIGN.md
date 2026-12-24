# Design System: Nocturne.fm — Kinetic Listening Studio

## 1. Visual Theme & Atmosphere
A **Translucent Kinetic Listening Observatory** built on a deep obsidian floor (`#06080C`) with a live Three.js 3D wireframe wave field at `z-0`, translucent frosted surfaces (`rgba(12, 16, 24, 0.62)`) at `z-10`, cohesive `rounded-2xl` / `rounded-xl` geometry, and an interactive 3D WebGL vinyl turntable stage.

## 2. Color Palette & Roles

| Token | Name | Hex | Role |
| --- | --- | --- | --- |
| `--bg-canvas` | Obsidian Floor | `#06080C` | Root `html` ground beneath the `z-0` WebGL canvas |
| `--bg-surface` | Midnight Glass | `rgba(12, 16, 24, 0.62)` | Translucent cards letting 3D waves shine through |
| `--bg-elevated` | Elevated Slate | `rgba(20, 26, 38, 0.80)` | Hover surfaces |
| `--text-primary` | Studio White | `#F7F9FC` | Primary headings, track titles, metrics |
| `--text-secondary` | Silver Mist | `#A1ABBE` | Subtitles, artist credits, metadata |
| `--text-muted` | Slate Grey | `#687387` | Indices, timestamps, range helper text |
| `--accent` (Default) | Spotify Emerald | `#1ED760` | Active range pill, 3D turntable & wave highlights |
| `--accent` (Alt 1) | Sunset Coral | `#FF6B4A` | Optional Settings accent |
| `--accent` (Alt 2) | Electric Cyan | `#38BDF8` | Optional Settings accent |

## 3. Typography
- **Display (`Bricolage Grotesque`, 500–800):** Expressive geometric display headers and big metric numbers.
- **UI & Body (`Plus Jakarta Sans`, 400–700):** Crisp, readable track/artist names and controls.
- **Telemetry (`JetBrains Mono`, 400–600):** Tabular numbers for durations, ranks, stream counts, and timestamps.

## 4. Layering & Motion
- **Z-Index Discipline:** `html` holds `#06080C` while `body` is `bg-transparent`; `AmbientCanvas` sits at `z-0` and `<main>` sits at `z-10`, ensuring the 3D wave terrain is always visible behind translucent surfaces.
- **Three.js (`AmbientCanvas` + `HeroVinylStage`):** Undulating 3D wireframe + crest particles + orbital sound halos behind the page, paired with a pointer-tilting 3D spinning vinyl record & 28 equalizer bars in the hero.
- **Anime.js v5 (`motion.ts`):** Telemetry count-ups, staggered continuous swaying on the Top 3 artist podium, scroll-linked marquee scrub (`onScroll({ sync: 0.4 })`), and spring scroll reveals.
