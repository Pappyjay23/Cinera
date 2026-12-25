<div align="center"> <h1> 🎬 Cinera </h1> <p><strong>A premium cinematic discovery platform for the modern user.</strong></p> </div>

## 🌟 Overview

Cinera is a high-performance, aesthetically driven media discovery engine. It bridges the gap between massive streaming libraries and the user through a curated, immersive interface. Designed with an "innovative front-end" philosophy, Cinera prioritizes visual storytelling, utilizing fluid motion, intelligent asset pre-caching, and a scalable architecture to provide a native-app feel on the web.

The project leverages a Progressive Web App (PWA) architecture, ensuring your watchlist and discovery feed are accessible anywhere, with a heavy emphasis on "binary" loading states to maintain visual integrity.


## Snapshot 📸
![Cinera](https://github.com/user-attachments/assets/8c2ec667-71d4-4801-921e-16fac6bd410d)




## 🛠 Tech Stack
- [React](https://react.dev) – Core UI framework.
- [TanStack Query](https://tanstack.com/query/latest) – Server-state management for seamless data fetching and caching.
- [Supabase](https://supabase.com/) - Backend-as-a-Service for PostgreSQL and Secure Authentication
- [Vite](https://vitejs.dev/) - Next-generation frontend tooling for an ultra-fast development experience.
- [Tailwind CSS](https://tailwindcss.com/) – Utility-first CSS framework for styling and responsive design  
- [GSAP](https://gsap.com/) – Implementation of subtle, purposeful animations to enhance UX without distracting from productivity.  
- [Vite-PWA](https://vite-pwa-org.netlify.app/) – Transforming the web experience into a high-performance installable application.
- [Vercel](https://vercel.com/) – Hosting and deployment platform for seamless CI/CD  

## 🚀 Key Features
- **Cinematic Hero Engine**: An auto-rotating showcase with intelligent parallel pre-loading of backdrop and preview assets to eliminate progressive loading artifacts.
- **Global Search & Infinite Scroll**: Real-time discovery powered by TMDB, featuring debounced queries and smooth pagination via Intersection Observer.
- **PWA Ready**: Installable on desktop and mobile for a native-app feel.
- **Smart Bookmarking**: A secure watchlist system utilizing a composite key architecture to ensure data integrity


## How to run locally 💻

Follow these steps to run Cinera on your local machine.

### Clone this repository

```bash
git clone https://github.com/Pappyjay23/Cinera.git
```

### Navigate to the directory

```bash
cd Cinera
```

### Install Dependencies

```bash
npm install
```

### Environment Setup
Create a `.env` file in the root directory (see `.env.example`) and add your credentials:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
VITE_TMDB_READ_ACCESS_TOKEN=your_tmdb_token
VITE_TMDB_BASE_URL=https://api.themoviedb.org/3
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p
```

### Database Setup (Watchlist 2.0 + demo account)

Apply the SQL files in order using the Supabase SQL Editor:

1. `supabase/migrations/20261225000000_watchlist_v2_foundation.sql` — creates `watchlist_items`, RLS policies, and backfills existing bookmarks.
2. `supabase/seed.sql` — creates the public demo account and its curated watchlist.

> Keep `supabase/migrations/20261225000100_drop_legacy_bookmarks.sql` unapplied until the Watchlist 2.0 frontend is deployed, so the currently deployed site keeps working.

### One-click demo

The **Try demo** button on the home navbar and auth screen signs into the seeded showcase account and resets its watchlist:

```text
Email:    demo@cinera.app
Password: CineraDemo!2026
```

### Run

Run the development server to view the app.

```bash
npm run dev
```

Now, you can navigate to http://localhost:5173/ to view the app.

### Test on your phone (local network)

Run the LAN-enabled dev server:

```bash
npm run dev:mobile
```

Open the **Network** URL Vite prints (for example `http://192.168.1.20:5173`) on a phone connected to the same Wi-Fi. If Windows blocks it, allow Node.js through Windows Firewall on Private networks.

For Android over USB, `adb reverse tcp:5173 tcp:5173` then opening `http://localhost:5173` on the phone avoids Wi-Fi/firewall issues and keeps a secure localhost origin (useful for service-worker testing). Plain HTTP LAN URLs do not register service workers or support PWA installation.

### Build

```bash
npm run build
```

## Credits ✍

Implementation by [@Pappyjay23](https://github.com/Pappyjay23)

This product uses the [TMDB API](https://www.themoviedb.org/) but is not endorsed or certified by TMDB. Streaming availability data is provided by [JustWatch](https://www.justwatch.com/).
