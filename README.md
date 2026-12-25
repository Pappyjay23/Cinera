# Cinera

**A cinematic discovery engine and watchlist, built like a real product.**

[![CI](https://github.com/Pappyjay23/Cinera/actions/workflows/ci.yml/badge.svg)](https://github.com/Pappyjay23/Cinera/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live_demo-cinera--vp.vercel.app-0f766e)](https://cinera-vp.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Cinera helps you find something worth watching and remember what you meant to come back to. It combines TMDB discovery with a Supabase-backed **Watchlist 2.0**, a one-click demo account, and a responsive trailer theater — wrapped in a dark, cinema-inspired interface.

Try it without signing up: open the [live demo](https://cinera-vp.vercel.app) and click **Try demo**.

---

## Screenshots

| Home | Watchlist 2.0 |
| --- | --- |
| ![Cinera home hero](docs/screenshots/home.png) | ![Personal watchlist with status tabs and filters](docs/screenshots/watchlist.png) |
| **Watchlist editor** | **Trailer theater** |
| ![Edit status, rating and notes in the watchlist sheet](docs/screenshots/watchlist-editor.png) | ![Dune trailer playing in the Cinera theater](docs/screenshots/trailer-theater.png) |

![Movie detail page with trailers, watch providers and attribution](docs/screenshots/movie-detail.png)

---

## What it does

- **Discover** — cinematic hero, curated rows (Trending, New Releases, Modern Classics, Adrenaline Rush, Sci-Fi TV), pluralistic genre filters, and infinite scroll.
- **Search** — debounced TMDB multi-search with pagination, loading/error/empty states, and the same quick genre discovery links everywhere.
- **Watchlist 2.0** — status (Want to Watch / Watching / Watched), 10-point personal rating, notes, counts, status and media-type filters, sort (recent, title, rating), URL-synced filters, optimistic updates with rollback, and Undo on removal.
- **One-click demo** — a single button signs into a seeded showcase account and resets its watchlist so every visitor sees a curated, populated app. Reset is also available from the profile menu.
- **Trailer theater** — trailers load on demand in a responsive 16:9 player inside an opaque full-screen theater. The player pauses hero rotation, offers an “Open on YouTube” fallback, and handles unavailable trailers with retry.
- **Detail pages** — region-aware streaming providers (JustWatch data via TMDB), clickable genre chips that deep-link into Explore, cast, metadata, and trailer availability handling.
- **PWA** — installable standalone app with Workbox precaching, manifest, and an online-first offline screen.

---

## Engineering highlights

### Watchlist 2.0: correct identity from the database up

The original watchlist keyed rows by `(user_id, movie_id)`. TMDB movie and TV IDs share the same numeric namespace, so a TV show and film could overwrite each other.

The new `watchlist_items` table uses:

- `(user_id, media_type, media_id)` as the natural unique key
- `status`, `user_rating`, `note`, timestamps, and a display snapshot (`media_snapshot`)
- Row Level Security for select / insert / update / delete using `(select auth.uid()) = user_id`
- A trigger-maintained `updated_at`
- An expand/contract migration path: legacy `bookmarks` rows were backfilled once, while the deployed old frontend kept working until cutover

On the client, bookmark state left `AppCinemaContext` and moved into TanStack Query hooks with optimistic add/update/remove, cache rollback, server-confirmed toasts, and Undo that restores status, rating, and notes.

### One-click demo without a guest-mode fork

Instead of maintaining a second local-storage data path, the demo uses the real Supabase auth and RLS stack:

- `supabase/seed.sql` creates `demo@cinera.app` / `CineraDemo!2026` with eight curated titles covering movies, TV, all statuses, ratings, and notes.
- `reset_demo_watchlist()` is a `SECURITY INVOKER` RPC: RLS applies to the caller, and the identity check restricts resets to the demo user.
- Launching the demo resets the seeded list, and the profile menu exposes a manual reset. No extra privileges, no service-role key in the browser.

### Trailer theater

The trailer flow was rebuilt around a small state machine:

- A lazy-loaded `TrailerModal` resolves a cached trailer key via `useTrailerVideo` unless TMDB details already supplied one.
- Embeds use `youtube-nocookie.com` with `autoplay=1&playsinline=1&rel=0`.
- The player is a standard responsive 16:9 frame inside an opaque dark theater — avoiding tall flex/iframe sizing that misbehaves in mobile browsers — with an explicit YouTube fallback.
- Focus is trapped, Escape closes, focus returns to the opener, and body scroll is restored. The hero carousel pauses while the theater is open.
- Missing or failed trailers show a retryable unavailable state.

### Reliability over happy paths

- Home rows each own their loading, error + retry, and empty state.
- Hero shows a retry card if TMDB or genre metadata fails.
- Search has distinct landing, loading, error, and no-results states; load-more failures don’t auto-retry in a loop.
- Explore surfaces retry controls for both trending and discover, including mid-pagination failures.
- Genre-fetch errors are merged into data hooks so a disabled query never masquerades as “no results”.
- Detail pages show a retry action; network-dependent UI never spins forever.

### Accessibility

- **No nested interactive controls.** `MovieCard` uses a stretched link overlay; watchlist, add, and trailer buttons are siblings above it. Verified: `0` buttons inside links.
- **Keyboard-ready menus and dialogs.** The account menu is a real button/menu with Escape + focus restoration; the sort dropdown supports arrows, Home/End, Enter/Space, Escape, outside click, and returns focus; the watchlist editor and trailer modal trap and restore focus.
- **Labelled forms.** Auth inputs have labels, autocomplete hints, `aria-invalid`, `aria-describedby`, and `role="alert"` errors.
- **Global focus-visible ring**, skip-to-content link, labelled bottom navigation, expanded/collapsed genre filter with `inert` when closed.
- **Reduced motion.** CSS transitions/animations collapse under `prefers-reduced-motion`; hero auto-rotation stops, GSAP hero text transitions are skipped, and carousel scroll jumps instantly.

### Performance

Measured on a production build with Playwright (1280×900, DPR 1, fresh Home load):

| Metric | Before | After |
| --- | --- | --- |
| TMDB image requests on initial Home load | 100+ (network log capped) | **41–44** |
| Image variants requested | `w780` posters + `w780` hover backdrops | **`w342` posters**, `w500` hover backdrops on hover only, **2 originals** (active hero + prefetched next) |
| External font requests | 3 Google Fonts families | **0** (self-hosted variable fonts) |
| `app-bg.jpg` | 838.5 KB | **155.1 KB** |
| `placeholder.png` | 738 KB | **4.9 KB** (`placeholder.jpg`) |
| `logo.png` | 46.5 KB | **3.3 KB** |
| Main JS bundle | 830 KB / 251 KB gzip | **670 KB / 205 KB gzip** + lazy route/component chunks |

Additional changes:

- Route-level code splitting (`React.lazy` + `Suspense`) for every screen and the trailer modal.
- Card posters lazy-load with `decoding="async"`; hover artwork mounts only after mouse entry.
- Cast and provider logos use `w185`; detail backdrops use `w780`, hero uses `original` only for the active/next slide.
- Demo seed URLs and existing watchlist snapshots were migrated from `w780` to `w342`/`w500`.
- Fonts (DM Sans, Raleway, Plus Jakarta Sans) are self-hosted with preloads; CSP no longer allowlists Google font domains.
- Development service worker noise removed (`devOptions` disabled); production Workbox precache includes the app shell, fonts, and offline assets.

### Testing, CI and deployment

- **46 unit/component tests across 9 files** using Vitest, React Testing Library, user-event, and jsdom.
  - Watchlist filtering/sorting/counting/URL parsing, TMDB trailer selection and formatters, YouTube URL validation, watch-provider region merging, safe auth redirects, avatar initials fallback, service-worker image cache policy (TMDB artwork only; avatars bypass the worker), production CSP guardrails (Google OAuth avatars, DiceBear, TMDB), and the custom dropdown’s pointer + keyboard behavior.
- **GitHub Actions CI** runs `lint → typecheck → test → build → npm audit --omit=dev` on pushes and PRs to `main`.
- `npm audit --omit=dev` reports **0 vulnerabilities**. Ten moderate advisories remain in dev-only transitive tooling (`workbox-build → glob`, `typescript-eslint → minimatch`); they are not part of the client bundle.
- `vercel.json` sets CSP, `X-Content-Type-Options`, `X-Frame-Options`, Referrer Policy, Permissions Policy, immutable asset caching, no-cache for the service worker/manifest, and an SPA fallback that excludes static files/extensions so missing assets return real 404s.
- `robots.txt`, `sitemap.xml`, and Open Graph/Twitter metadata are included.

---

## Architecture

```mermaid
flowchart LR
  U[Browser / installed PWA] --> R[React 19 + Vite]
  R --> Q[TanStack Query cache]
  Q --> T[TMDB API]
  R --> A[Supabase Auth]
  R --> W["watchlist_items + RLS"]
  W --> P[(PostgreSQL)]
  R --> Y[YouTube nocookie embed]
  SW[Workbox service worker] -. shell, fonts, images .-> U
```

**Key directories**

```text
src/
  api/            axios TMDB client + movieService
  components/     layout, home, cards, share dialogs, ui dropdown
  context/        auth + UI state (hero, trailer target, search, genres)
  hooks/          useWatchlist, useTrailer, useMovies, useSearch, demo, network, reduced motion
  screens/        Home, Explore, Search, Detail, Watchlist, Auth, Loading, Error, Offline, 404
  types/          shared domain types (watchlist, trailer)
  utils/          TMDB images, YouTube, providers, auth redirects, watchlist selectors, Supabase services
supabase/
  migrations/     watchlist foundation + legacy cleanup
  seed.sql        demo account, curated watchlist, reset_demo_watchlist()
docs/screenshots/ README captures
.github/workflows/ci.yml
```

---

## Run locally

### Prerequisites

- Node.js 22+ and npm
- A Supabase project (Auth + Postgres)
- A TMDB API read access token

### 1. Install and configure

```bash
git clone https://github.com/Pappyjay23/Cinera.git
cd Cinera
npm install
```

Copy `.env.example` to `.env` and fill in:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_TMDB_READ_ACCESS_TOKEN=your_tmdb_read_access_token
VITE_TMDB_BASE_URL=https://api.themoviedb.org/3
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p
```

### 2. Set up the database

Run SQL in the Supabase SQL Editor (or via the Supabase CLI):

1. `supabase/migrations/20261225000000_watchlist_v2_foundation.sql` — creates `watchlist_items`, constraints, indexes, RLS, the `updated_at` trigger, and backfills legacy `bookmarks`.
2. `supabase/seed.sql` — creates the public demo account, its curated watchlist, and `reset_demo_watchlist()`.

**Cutover note:** `supabase/migrations/20261225000100_drop_legacy_bookmarks.sql` should only run after the Watchlist 2.0 frontend is live. It copies any bookmarks created since the foundation migration and then drops the legacy table. On a fresh project it is safe to run once the new frontend is deployed.

### 3. Run

```bash
npm run dev
```

Open http://localhost:5173.

### Try it on your phone

```bash
npm run dev:mobile
```

Open the **Network** URL Vite prints (e.g. `http://192.168.1.20:5173`) on a phone on the same Wi-Fi. If Windows blocks the connection, allow Node.js through Windows Firewall on private networks.

For Android over USB:

```bash
adb reverse tcp:5173 tcp:5173
npm run dev
```

Then open `http://localhost:5173` on the phone. This avoids firewall/Wi-Fi issues and keeps a secure `localhost` origin, so service workers and PWA install can be tested. Plain HTTP LAN URLs cannot register service workers.

### Demo account

The **Try demo** button on the home navbar and auth screen fills this in automatically:

```text
Email:    demo@cinera.app
Password: CineraDemo!2026
```

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run dev:mobile` | Bind Vite to the LAN for same-Wi-Fi phone testing |
| `npm run build` | Type-check and produce the production build + PWA service worker |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript project build check (`tsc -b`) |
| `npm run lint` | ESLint |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Watch mode tests |

---

## Known limitations and next steps

- **TMDB token exposure:** `VITE_TMDB_READ_ACCESS_TOKEN` is client-visible by design for a static Vite app. The next production hardening step is a Vercel Function/Edge proxy with caching and rate limiting so the token stays server-side.
- **Online-first PWA:** the shell, fonts, images, and offline page are cached, but watchlist data requires network access. There is no offline write queue.
- **Region data:** streaming providers use the browser locale where TMDB has data, with a US fallback; availability can vary by service and region.
- **Dev-only audit advisories:** 10 moderate advisories remain in build tooling (`glob` via Workbox, `minimatch` via typescript-eslint); runtime dependencies audit clean.
- **Explainable picks (stretch):** a “Picked for you” row on Home using up to three watchlist seeds, TMDB recommendations, deterministic ranking, and “Because you’re watching …” captions. It needs no new tables and is designed to sit after the reliability/testing foundation.

---

## Credits

- Built by [@Pappyjay23](https://github.com/Pappyjay23)
- Metadata and images from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
- Streaming availability data from [JustWatch](https://www.justwatch.com/), delivered via TMDB.
- Fonts: DM Sans, Raleway, and Plus Jakarta Sans (self-hosted, SIL Open Font License).

## License

[MIT](LICENSE)
