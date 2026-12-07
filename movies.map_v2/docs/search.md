# TMDB search

How the Search section and “See all” overlay talk to TMDB. Implementation: `src/API/tmdb/search.js` (text search), `src/API/tmdb/discover.js` (no-query browse), `src/API/tmdb/genres.js`, `src/API/tmdb/people.js`, `src/API/tmdb/suggest.js` (Did you mean), `src/pages/SearchSection.jsx`, `src/pages/SearchResultsPage.jsx`.

## In plain English

Type a title, a 4-digit year, or pick a genre, then press the search button. The app asks TMDB for **one page** of matches and shows posters. **See all** asks for more pages (up to 10) and covers the screen. Year and genre are sometimes sent to TMDB and sometimes applied afterward in the browser, because not every TMDB URL accepts the same options.

A request runs when the form has a trimmed query, a valid 4-digit year, **or** a selected genre. Submitting again (or unmounting) aborts the previous search so an older response cannot overwrite a newer one.

## Intent

The search page shows **one TMDB page** (20 items, then local filters). **See all** reuses that first page and fetches pages 2–10, applies the same filters, and renders them in a full-screen overlay.

## Data flow

```
SearchSection.handleSubmit
  → searchPageWithSuggestion({ query, type, year, genre })
      fetchTmdbPage (page 1) + applySearchFilters + getSearchSuggestion
  → MovieCard grid + “See all”

See all → App.openResults(search)                 // includes page-1 results + totalPages
  → SearchResultsPage
  → searchAllWithSuggestion({ seedItems, totalPages })
      searchTmdbAll (skip page 1 when seeded) + getSearchSuggestion
```

`fetchTmdbPage` chooses the TMDB family:

| Form state | Function | Endpoints |
| --- | --- | --- |
| Non-empty query | `searchTmdb` | `/3/search/multi`, `/movie`, `/tv`, or `/person` |
| Empty query, valid year and/or genre | `discoverTmdb` | `/3/discover/movie` and/or `/tv` |

Normalized item shape used by `MovieCard`:

```js
{ id, mediaType, title, year, imagePath, genreIds }
```

Posters use `https://image.tmdb.org/t/p/w342` plus `imagePath`, with a `srcset` of nearby TMDB widths. Missing images render a “No poster” placeholder. People use `profile_path` and have `year: null` and empty `genreIds`.

## Filters

Default type in the UI is **Movies** (`type: 'movie'`), not All.

| Chip | IDs | Notes |
| --- | --- | --- |
| All / Movies / TV / People | `all`, `movie`, `tv`, `person` | Changing type clears the selected genre. |
| Release date | 4-digit `YYYY` only (`isValidYear`) | Digits are stripped and capped at 4 characters. Turning the chip off clears the year. |
| Genre | TMDB `{ id, name }` | Loaded from `/3/genre/movie/list` and/or `/tv/list`. `all` **merges** both lists. Turning the chip off clears the selection. |

**People** (`type === 'person'`) disables year and genre. `discoverTmdb` for `person` returns `{ items: [], totalPages: 0 }` — people only appear when there is a search query.

### Where year and genre are applied

TMDB does not accept the same params on every endpoint, so some filters are server-side and some are client-side.

| Filter | Query search | Discover (no query) | Client `applySearchFilters` |
| --- | --- | --- | --- |
| Year + `movie` | `year=` | `primary_release_year=` | — |
| Year + `tv` | `first_air_date_year=` | `first_air_date_year=` | — |
| Year + `all` | not sent (`/search/multi`) | sent on **both** movie and TV discover calls | keeps items whose `year` equals the filter |
| Genre + query | not sent | — | keeps items whose `genreIds` include the id |
| Genre + discover | — | `with_genres=` | still applied after fetch (no-op if TMDB already filtered) |

`/search/multi` has no year param, which is why **All + year** must filter locally.

## See all overlay

`handleSeeAll` reuses the last **submitted** search (`query`, `type`, `year`, `genre`) plus that run’s first-page `results` and `totalPages`. Changing chips without searching again no longer sends a different filter set than the grid on screen.

`SearchResultsPage`:

1. Renders the seeded first page immediately when it is non-empty.
2. `useSeeAllResults` loads through `useAsync` and calls `searchAllWithSuggestion` with that seed so page 1 is not fetched again. Later pages (2..min(totalPages, 10)) load in parallel, then a Did you mean hint is computed from the merged list.
3. Replaces the list with the full filtered set.
4. If the multi-page fetch fails **and** seeded results exist, it keeps the seed and does not show an error.
5. Accepting a Did you mean suggestion starts a fresh fetch (no seed).

`App` owns overlay visibility and browser history (see the README).

## Status strings (SearchSection)

| Status | UI |
| --- | --- |
| `idle` | Empty results area |
| `loading` | “Searching…”; submit button disabled |
| `success` | Grid + See all |
| `empty` | “No results found for …” |
| `error` | `err.message` from the TMDB client |

Empty submit (no query, year, or genre) resets to `idle` rather than erroring.

## Pitfalls

- **v3 key only.** Requests use `?api_key=`. A TMDB v4 bearer token will fail with “Movie search failed…”.
- **Restart after `.env.local` changes.** Vite bakes `VITE_*` at process start.
- **All + year on page 1 can look sparse.** Year is applied after `/search/multi`, so many of the 20 hits may drop out. See all fetches more pages, then filters.
- **Query + genre has the same page-1 gap.** Genre is client-side on search endpoints, so See all is the path that searches deeper.
- **All + discover concatenates movie and TV pages** for the same page number (not a single mixed TMDB list). `totalPages` is `Math.max` of the two.
- **Genre list fetch failures fail closed.** `loadGenres` errors set `genres` to `[]` with no error banner.
- **Keys in the grid** are `` `${mediaType}-${id}` `` because the same TMDB id can exist as both a movie and a TV show.
- **See all uses the last submit.** Changing chips after a search updates the next submit, not the open overlay payload.
