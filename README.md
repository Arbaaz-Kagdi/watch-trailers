# Watch Trailers

A React + TypeScript web application for discovering popular TV shows and movies, searching titles with live suggestions, filtering by genre, viewing ratings and US streaming/rent/buy watch providers, and watching trailers or looping background videos.

---

## Technologies Used

### Core Framework & Language
- **React (`^19.0.0`)** & **React DOM (`^19.0.0`)** — Component-based UI with hooks and portals (`createPortal` for toast notifications).
- **TypeScript (`^6.0.3`)** — Strict static typing across components, pages, API services, and domain models (`tsconfig.json`, `tsconfig.node.json`), with React type definitions (`@types/react`, `@types/react-dom`).
- **React Router DOM (`^7.18.1`)** — Client-side routing (`BrowserRouter`, `Routes`, `Route`) for Home (`/`) and Contact (`/contact`).

### Build Tooling
- **Vite (`^6.1.0`)** — Development server (port `3000`) and production bundler via `@vitejs/plugin-react` (`^4.3.4`).

### Styling, Icons & Typography
- **Tailwind CSS (`^4.3.2`)** — Utility-first CSS integrated via `@tailwindcss/postcss` (`^4.3.2`), **PostCSS (`^8.5.16`)**, and **Autoprefixer (`^10.5.2`)**.
- **CSS Modules (`*.module.css`)** & **Global CSS (`src/global.css`)** — Scoped component/page styling alongside global layout and toast animations.
- **Bootstrap (`5.2.0`)** — Responsive grid and utility classes loaded via jsDelivr CDN in `index.html`.
- **React Bootstrap Icons (`^1.8.4`)** — Vector UI icons (search, chevrons, star ratings, contact icons).
- **Web Fonts** — `Maximum Impact` (CDN Fonts) and `Roboto` (Google Fonts).

### APIs, Data Fetching & Integrations
- **The Movie Database (TMDB) API v3 & Image CDN** — Fetches popular TV shows and movies, recommendations, title search results, genre discovery, trailers/videos, and watch providers (`https://api.themoviedb.org/3/` and `https://image.tmdb.org/t/p/`).
- **Axios (`^1.10.0`)** — Typed HTTP client powering `TVShowAPI` and `MovieAPI`.
- **YouTube Embedded Player & Iframe API** — Powers the modal trailer player and auto-hiding UI background video mode (using `postMessage` commands to disable captions).
- **EmailJS (`@emailjs/browser` `^4.4.1`)** — Client-side email delivery for the Contact page form.
- **Vercel Analytics (`@vercel/analytics` `^1.5.0`)** — Visitor and page-view analytics via `<Analytics />`.

### Linting & Code Quality
- **ESLint (`^9.19.0`)** — Flat configuration (`eslint.config.js`) with:
  - `@eslint/js` (`^9.19.0`)
  - `typescript-eslint` (`^8.74.0`)
  - `eslint-plugin-react` (`^7.37.4`)
  - `eslint-plugin-react-hooks` (`^5.0.0`)
  - `eslint-plugin-react-refresh` (`^0.4.18`)
  - `globals` (`^15.14.0`)

---

## Project Structure

```text
├── index.html                  # HTML entry point (Bootstrap CDN, fonts, /src/index.tsx)
├── tsconfig.json               # TypeScript configuration for src/
├── tsconfig.node.json          # TypeScript configuration for vite.config.ts
├── vite.config.ts              # Vite + React plugin configuration
├── eslint.config.js            # ESLint 9 flat config for TypeScript & React
├── tailwind.config.js          # Tailwind CSS content configuration
├── postcss.config.js           # PostCSS configuration (@tailwindcss/postcss)
└── src/
    ├── index.tsx               # React root mount with BrowserRouter
    ├── App.tsx                 # Route definitions and Vercel Analytics
    ├── config.ts               # TMDB API and image base URLs
    ├── global.css              # Tailwind import, base styles, toast notifications
    ├── vite-env.d.ts           # Vite client & import.meta.env type definitions
    ├── types/
    │   └── media.ts            # Shared TypeScript interfaces (MediaItem, VideoItem, WatchProvidersMap)
    ├── api/
    │   ├── movie.ts            # TMDB Movie API client
    │   ├── tv-show.ts          # TMDB TV Show API client
    │   └── mock_data.ts        # Mock TV show datasets
    ├── components/
    │   ├── BackgroundVideo/    # Looping YouTube background player
    │   ├── CategoryDropdown/   # Genre filter dropdown (TV & Movie genres)
    │   ├── Logo/               # Brand logo component
    │   ├── ModeToggle/         # TV Shows / Movies mode switcher
    │   ├── SearchBar/          # Debounced live search with suggestions
    │   ├── Social/             # Contact link component
    │   ├── StarRating/         # 5-star rating display
    │   ├── Tooltip/            # Contextual tooltip wrapper
    │   ├── TVShowList/         # Horizontal recommendations list
    │   ├── TVShowListItem/     # Recommendation card item
    │   ├── TvShowDetail/       # Hero details, trailer trigger & background video toggle
    │   ├── VideoPlayer/        # Modal YouTube trailer player
    │   └── WatchProviders/     # US Stream / Rent / Buy provider dropdown
    └── pages/
        ├── Home/Home.tsx       # Main discovery & playback page
        └── Contact/Contact.tsx # Contact form page powered by EmailJS
```

---

## Environment Variables

Create a `.env` file in the project root with your TMDB API key:

```env
VITE_API_KEY_PARAM=your_tmdb_api_key
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server on port `3000` |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the project |
| `npm run build` | Run `tsc -b && vite build` to typecheck and build for production |
| `npm run preview` | Preview the production build locally |