# PulseCharts

A Next.js web app for viewing personal Spotify listening statistics through the public `stats.fm` v1 API. On first load, it asks for a `stats.fm` user ID (or profile URL), stores it in `localStorage`, and renders listening totals alongside top artists, tracks, albums, genres, 30-second audio previews, and dedicated detail pages for individual entities.

## Features

- **Browser-local user setup**: Prompts for a `stats.fm` user ID on first visit and stores it in `localStorage` (no hardcoded user IDs in API requests). Editable anytime in Settings.
- **Time range switching**: Supports `today`, `weeks` (default, past 4 weeks), `months` (past 6 months), and `lifetime`, with notes for ranges that require imported history or `stats.fm` Plus.
- **30-minute local cache and manual sync**: Caches fetched payloads per `(userId, range)` in `localStorage` for 30 minutes to avoid unnecessary requests and rate limits, with a **Manual Sync** action in Settings and the top bar to force a fresh fetch across all ranges.
- **Audio preview player**: Plays 30-second Spotify or Apple Music track previews when available. Starts on the top playable track on loop (with muted fallback if the browser blocks unmuted autoplay), includes mute/loop/skip controls, and advances sequentially through Top Tracks when playing from the list.
- **Customizable layout**: Drag-and-drop (or button-ordered) section reordering and visibility toggles for Artists, Tracks, Albums, and Genres in Settings.
- **Dynamic entity routes**: Dedicated pages at `/artists/[id]`, `/tracks/[id]`, and `/albums/[id]` with discography, tracklists, release metadata, and JSON-LD structured data.
- **Null and error handling**: Handles missing artwork, `null` stream counts, missing audio previews, private profiles, and invalid URLs (custom `not-found` and `error` boundaries).

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript 5, React 19
- **Styling**: Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Fonts**: Outfit, Plus Jakarta Sans, JetBrains Mono (via `next/font/google`)
- **Motion**: Anime.js v5 (`animejs`) for hero entrance timelines, numeric count-ups, card swaying, and scroll-triggered reveals
- **Icons**: Lucide React (`lucide-react`)

## Prerequisites

- Node.js 20+
- pnpm 10+ (or npm / yarn)
- A public `stats.fm` profile (or Spotify user ID linked to `stats.fm`)

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/daksheshsharma2409/pulsecharts.git
cd pulsecharts
```

2. Install dependencies:

```bash
pnpm install
```

3. Start the development server:

```bash
pnpm dev
```

4. Open `http://localhost:3000` in your browser and enter your `stats.fm` user ID or `https://stats.fm/user/<id>` URL when prompted.

## Architecture

### Directory Structure

```text
src/
├── app/
│   ├── albums/[id]/page.tsx    # Album detail page and tracklist
│   ├── artists/[id]/page.tsx   # Artist profile, tracks, and discography
│   ├── tracks/[id]/page.tsx    # Track detail and inline preview player
│   ├── error.tsx               # Route error boundary
│   ├── globals.css             # Theme tokens and CSS utilities
│   ├── layout.tsx              # Root layout, fonts, and global metadata
│   ├── manifest.ts             # Web app manifest
│   ├── not-found.tsx           # Custom 404 page
│   ├── page.tsx                # Dashboard entry point
│   ├── robots.ts               # Robots rules
│   └── sitemap.ts              # Sitemap route
├── components/
│   ├── Artwork.tsx             # Image renderer with initials fallback
│   ├── AudioPreviewBar.tsx     # Floating audio preview bar and queue controls
│   ├── DashboardClient.tsx     # Client state, caching, and section orchestration
│   ├── InlinePreviewPlayer.tsx # Standalone preview player for track pages
│   ├── OnboardingModal.tsx     # First-visit stats.fm user ID prompt
│   ├── RangeSelector.tsx       # Compulsory range selector
│   ├── RecentStreamsSection.tsx # Recently played streams (3-minute auto-sync)
│   ├── SettingsDrawer.tsx      # User ID, range default, section order, and sync
│   ├── StateCards.tsx          # Loading skeletons, empty states, and rank badges
│   ├── StatsOverview.tsx       # Listening summary and featured #1 artwork card
│   ├── TopAlbumsSection.tsx    # Top albums grid
│   ├── TopArtistsSection.tsx   # Top 3 podium and ranked artists grid
│   ├── TopGenresSection.tsx    # Genre distribution and preview artists
│   └── TopTracksSection.tsx    # Ranked tracks list with preview triggers
├── constants/
│   └── seo.ts                  # Site name, base URL, and default metadata
├── hooks/
│   └── useCurrentStream.ts     # Adaptive rate-limit-safe /streams/current polling
├── lib/
│   ├── format.ts               # Duration, number, date, and indicator formatters
│   ├── motion.ts               # Anime.js timelines and scroll observers
│   ├── statsfm.ts              # Typed stats.fm v1 API client and deduplicators
│   └── storage.ts              # localStorage persistence and 30-min range cache
├── services/seo/
│   ├── index.ts                # Canonical URL, metadata, and sitemap builders
│   └── structured-data.ts      # JSON-LD builders
└── types/
    ├── seo.ts                  # SEO DTOs
    └── statsfm.ts              # Nullable stats.fm API response types
```

### API Endpoints (`api-v2.stats.fm/api/v1`)

| Endpoint | Purpose |
| --- | --- |
| `/users/{userId}` | Profile name, avatar, bio, Plus status, privacy flags |
| `/users/{userId}/streams/stats?range={range}` | Total listening duration, stream count, unique counts |
| `/users/{userId}/top/artists?range={range}` | Ranked top artists, followers, genres, popularity |
| `/users/{userId}/top/tracks?range={range}` | Ranked top tracks, durations, Spotify/Apple previews |
| `/users/{userId}/top/albums?range={range}` | Ranked top albums, stream counts, listening time |
| `/users/{userId}/top/genres?range={range}` | Top genres and preview artists |
| `/users/{userId}/streams/recent` | Recently played tracks (auto-fetched every 3 minutes) |
| `/users/{userId}/streams/current` | Currently playing track with adaptive track-end polling |
| `/artists/{id}`, `/artists/{id}/tracks`, `/artists/{id}/albums` | Artist dossier data |
| `/tracks/{id}` | Individual track details |
| `/albums/{id}`, `/albums/{id}/tracks` | Album metadata and tracklist |

### Local Storage Keys

- `statsfm_user_id`: Connected `stats.fm` user ID.
- `spotify_charts_settings_v1`: Default range, section order, and hidden sections.
- `pulsecharts_cache_v1:<userId>:<range>`: Cached dashboard payload and `fetchedAt` timestamp (`30 * 60 * 1000` ms TTL).
- `pulsecharts_recent_v1:<userId>`: Cached recently played tracks and `fetchedAt` timestamp (`3 * 60 * 1000` ms TTL).
- `pulsecharts_current_v1:<userId>`: Short-lived cooldown cache (`15` seconds) for `/streams/current` to avoid duplicate bursts on reloads.

## Environment Variables

No environment variables are required for local development. For production deployments, set:

| Variable | Description | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL used for Open Graph, canonical links, and `sitemap.xml` | `http://localhost:3000` |

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create an optimized production build and run TypeScript checks |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint across the project |

## Deployment

Build and run as a standard Node.js Next.js app or deploy directly to Vercel:

```bash
pnpm build
pnpm start
```

Set `NEXT_PUBLIC_SITE_URL` in your hosting provider's environment settings so canonical URLs and sitemap entries resolve to your production domain.

## Troubleshooting

- **Empty charts or missing `Today` stats**: The `today` range on `stats.fm` requires imported streaming history or `stats.fm` Plus. Switch to `4 Weeks`, `6 Months`, or `Lifetime`, or verify your profile's privacy settings in the `stats.fm` app are public.
- **Audio preview starts muted**: Browsers block unmuted autoplay on a fresh tab before any user click or key press. The player falls back to muted playback and unmutes on your first interaction outside the player controls, or via the speaker button.
- **Stale chart data**: Cached ranges refresh automatically after 30 minutes. Open **Settings** and click **Manual Sync** (or the refresh icon in the header) to fetch all ranges immediately.

## License

MIT License. See [LICENSE](LICENSE).
