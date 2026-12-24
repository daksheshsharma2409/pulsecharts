# Design System: Nocturne.fm — Studio Edition

## 1. Visual Theme & Atmosphere
A **High-Contrast Studio Listening Workspace** on a solid deep-slate canvas (`#090A0F`) with crisp, opaque charcoal cards (`#11131A`), dedicated framed Three.js GLSL Shader orb showcase (`SonicOrbStage`), balanced two-column Tracks + Genres layout, and clean `Outfit` + `Plus Jakarta Sans` + `JetBrains Mono` typography. Zero noisy background meshes behind text.

## 2. Color Palette & Roles

| Token | Name | Hex | Role |
| --- | --- | --- | --- |
| `--bg-canvas` | Studio Slate | `#090A0F` | Primary viewport ground |
| `--bg-card` | Charcoal Surface | `#11131A` | Solid, readable card containers |
| `--bg-card-hover` | Elevated Slate | `#181B24` | Card hover surface |
| `--bg-well` | Recessed Dock | `#0C0E14` | Nested spotlight dock & muted wells |
| `--text-primary` | Crisp White | `#F4F5F7` | Headings, titles, primary metrics |
| `--text-secondary` | Cool Silver | `#9CA3AF` | Subtitles, artist credits |
| `--text-muted` | Muted Slate | `#6B7280` | Ranks, durations, helper text |
| `--accent` (Default) | Spotify Mint | `#1ED760` | Primary accent, shader glow, active range |
| `--accent` (Alt 1) | Warm Amber | `#F59E0B` | Optional Settings accent |
| `--accent` (Alt 2) | Sky Indigo | `#38BDF8` | Optional Settings accent |

## 3. 3D Shader & Motion
- **Three.js GLSL Shader (`SonicOrbStage.tsx`):** Custom `ShaderMaterial` vertex wave displacement + Fresnel rim glow + 140 orbiting particles framed cleanly in the Hero showcase card.
- **Anime.js v5 (`motion.ts`):** Hero staggered reveal, numeric count-up (`[data-countup]`), gentle continuous swaying on Top 3 Artist cards (`[data-sway]`), and scroll-triggered grid reveals (`onScroll`).
