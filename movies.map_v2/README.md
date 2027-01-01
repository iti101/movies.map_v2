# movies.map

React + Vite client for browsing movies, TV shows, and people through [TMDB](https://www.themoviedb.org/). The home screen is a full-viewport snap scroller: a typewriter intro, a live search section, and a guided Randomizer.

This README covers setup, architecture, and the pitfalls that are easy to hit locally. Search request behavior is documented in [docs/search.md](docs/search.md).

## In plain English

The app is three full-screen pages you scroll between, plus a search overlay:

1. **Home** types a short sentence, then shows the logo and **Get Started**.
2. **Search** asks [TMDB](https://www.themoviedb.org/) (a public movie catalog) for posters that match a title or year.
3. **Randomizer** asks a few filter prompts, then rolls a TMDB discover pick.

There is no login server in this client. Sign-in talks to Novi; search needs a free TMDB **v3** API key in `.env.local`.

## Quick start

```bash
cd movies.map_v2
npm install
cp .env.example .env.local
# add your TMDB v3 API key to .env.local
npm run dev
```

Vite listens on **port 5175** and will pick the next free port if 5175 is busy (`strictPort: false` in `vite.config.js`).

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint (`**/*.{js,jsx}`) |

## Environment

| Variable | Required | Notes |
| --- | --- | --- |
| `VITE_TMDB_API_KEY` | Yes, for search | TMDB **v3** key. Vite inlines `import.meta.env` at startup, so changing `.env.local` requires a restart. |
| `VITE_NOVI_PROJECT_ID` | Yes, for login | Novi education project header. Needed for accounts and reviews. |
| `VITE_NOVI_API_URL` | No | Production Novi origin. Dev uses the `/novi-api` Vite proxy. |

`.env.local` is gitignored via `*.local`. Do not commit a real key.

Without the key, `src/API/tmdb/client.js` throws:

> Missing TMDB API key. Add `VITE_TMDB_API_KEY` to `.env.local` and restart the dev server.

## Architecture

There is no router. `src/App.jsx` owns session and theme; `useAppOverlays` owns results, detail, and watchlist as history-backed overlays, not routes. Those three screens share `OverlayPage` for the full-screen shell and Back button. Results and watchlist share `OverlayHeader` for the title, kicker, and lede. Posters, cast photos, and provider logos share `MediaImage`. Sign-in and “new list” share `Dialog` for the centered modal shell.

```
App
├── NavBar              theme + Novi auth + section menu
├── main.snap-container
│   ├── #home           Typewriter intro
│   ├── #search         SearchSection (first TMDB page)
│   └── #randomizer     Randomizer (wizard + result card)
├── SearchResultsPage   overlay when “See all” is open
├── DetailPage          overlay for a movie, show, or person
└── Watchlist           overlay for saved lists (signed-in)
```

| Concern | Where it lives |
| --- | --- |
| Theme + Novi session | `src/App.jsx`, applied to `<html data-theme>` |
| Overlay history (Back) | `src/hooks/useAppOverlays.js` |
| Overlay shell + Back | `src/components/OverlayPage.jsx` |
| Overlay title / kicker / lede | `OverlayHeader` in `src/components/OverlayPage.jsx` |
| Posters / placeholders | `src/components/MediaImage.jsx` |
| Centered modal shell | `src/components/Dialog.jsx` |
| TMDB HTTP + filters | `src/API/tmdb.js` barrel → `tmdb/client`, `search`, `details`, `watch` |
| Novi HTTP + session | `src/API/novi.js` barrel → `novi/client`, `session`, `reviews` |
| First-page search UI | `src/pages/SearchSection.jsx` |
| Multi-page results overlay | `src/pages/SearchResultsPage.jsx` |
| Randomizer wizard + roll | `src/pages/Randomizer.jsx`, `src/pages/randomizer/` |
| Shared buttons | `src/components/Button.jsx` |
| Movie / TV / People chips | `src/lib/mediaTypes.js` |
| Smooth scroll helper | `src/scrollToSection.js` |

### Snap layout

`.snap-container` uses `scroll-snap-type: y mandatory`. Each `.snap-section` is one viewport tall, with top padding for the fixed navbar (`--navbar-height: 3.5rem`). Menu items and the intro **Get Started** button scroll to `#home`, `#search`, or `#randomizer`.

### Home intro (`Typewriter`)

`src/components/Typewriter.jsx` runs a one-shot script: type “Find any movie”, backspace to “show”, then “episode”, clear the line, then swap to the brand lockup. After ~1.3s it shows **Get Started**, which calls `scrollToSection('search')`.

- Unmount aborts the delays (`AbortController`), so leaving the page mid-animation does not update state.
- `prefers-reduced-motion: reduce` skips typing and CSS intro animations; the logo and CTA appear immediately.
- Dark theme inverts the logo images (`filter: invert(1)` in `Typewriter.css`).

### NavBar

Hamburger opens a full-viewport menu (`#main-menu`). **Escape** closes it. Section buttons call `onNavigate` (which closes the results overlay) then `scrollIntoView` on the next tick.

The **theme** icon always toggles light/dark. The **login** icon opens `AuthModal` when logged out, or clears the Novi session when logged in. The menu’s **Log-in / Sign-up** item does the same; **My Watchlist** opens the watchlist overlay.

### Overlays and history

`useAppOverlays` stores overlay React state and a matching `history.pushState` flag so browser Back / **Back** work:

- **See all** replaces history with `{ results: true }` (the search payload stays in React).
- **Detail** and **Watchlist** merge into the current history entry, so they can stack on results.
- Close prefers `history.back()` when the flag is set. `popstate` restores detail/watchlist from the previous entry and clears results when that flag is gone.
- Navbar navigation dismisses every overlay (`replaceState({})`), then scrolls (deferred one tick so the overlay unmounts first).

### Theme

Default is **dark**. `index.html` reads `localStorage.theme` before React mounts to avoid a flash. `App` keeps `theme` in state, writes `data-theme` and `color-scheme` on `<html>`, and persists `'light'` or `'dark'`. Tokens live in `src/App.css` under `html[data-theme='dark']` and `html[data-theme='light']`.

### Auth and watchlists

Novi JWT session lives in `localStorage` (`noviToken`, `noviUser`, `isLoggedIn`). `AuthModal` signs in or creates an account. Watchlists are per-user lists in `localStorage` (`watchlists`); reviews go through the Novi API.

## UI primitives

`Button` is the shared control for chips, icon buttons, and ghost links.

| Prop | Default | Behavior |
| --- | --- | --- |
| `variant` | `'chip'` | `chip`, `ghost`, `solid`, `icon` |
| `size` | `'md'` | `sm`, `md`, `lg`, `xl`. Any other string is treated as a raw CSS font-size via `--button-size`. |
| `active` | `false` | Adds `is-active` and `aria-pressed` (used by search chips). |
| `round` | `false` | Circular (search submit). |
| `color`, `background`, `hoverBackground` | — | CSS color, or a token name that becomes `var(--color-<name>)`. |
| `font` | `'body'` | `'body'` → `--font-body`, `'display'` → `--font-display`. |

```jsx
<Button
  variant="icon"
  round
  background="accent-btn"
  hoverBackground="accent-btn-hover"
  aria-label="Search"
>
  <img src={searchIcon} alt="" />
</Button>
```

## Constraints and known gaps

- **Randomizer** (`#randomizer`) is a four-step filter wizard (format, want, avoid, person) that rolls a TMDB discover page.
- **Login / watchlist** use Novi for accounts and reviews; watchlists themselves are stored in `localStorage`.
- Adult titles are always excluded (`include_adult=false`).
- The intro typewriter skips animation when `prefers-reduced-motion: reduce` is set.
- React Compiler is enabled (`babel-plugin-react-compiler` in `vite.config.js`). `App` is marked `'use no memo'` so compiler memoization does not wrap that component.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `Missing TMDB API key…` | No `VITE_TMDB_API_KEY`, or the dev server was not restarted after editing `.env.local`. |
| `Movie search failed. Check your API key…` | Wrong key type (v4 token instead of v3), revoked key, or TMDB HTTP error. |
| Blank search after submit with only Genre on | Submit requires a non-empty query **or** a 4-digit year. Genre alone does not start a request. |
| Year / Genre chips disabled | Type is **People**. `SearchSection` turns those filters off for `person`. |
| Dev URL is not `:5175` | Another process already bound 5175; Vite chose the next port. |
| Theme flash on reload | The inline script in `index.html` must stay in `<head>` so `data-theme` is set before paint. |
