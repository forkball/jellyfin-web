# What changed in our Jellyfin web fork

Desktop and mobile get a new Home, a watchlist, simpler navigation and a roomier episode list. TV mode is almost untouched: one new button.

**Before** is stock jellyfin-web 12.4 with Michael's glassmorphism theme. **After** is the [`custom` branch](https://github.com/forkball/jellyfin-web/tree/custom) with the same theme: 11 commits, 55 files. [See the full code diff](https://github.com/forkball/jellyfin-web/compare/0a580ce8df89...custom).

Click a board to see it full size.

## 1. Desktop — New Home Page

Home opens on a featured title you have not watched. It changes every 10 seconds and can be paused. The My Media tiles are gone, since the libraries are in the navigation.

Commits: [`7bf9f2829`](https://github.com/forkball/jellyfin-web/commit/7bf9f2829)

![1. Desktop — New Home Page, before and after](boards/1-desktop-home.jpg)

## 2. Desktop — Navigation & Poster Buttons

The top bar has only Movies and Television. Hover buttons are readable on bright posters, shown here on blank white ones as the worst case. Clicking anywhere on a card now opens the title.

Commits: [`f4f381fd1`](https://github.com/forkball/jellyfin-web/commit/f4f381fd1), [`12a8438f5`](https://github.com/forkball/jellyfin-web/commit/12a8438f5), [`864621104`](https://github.com/forkball/jellyfin-web/commit/864621104)

![2. Desktop — Navigation & Poster Buttons, before and after](boards/2-desktop-nav-hover.jpg)

## 3. Desktop — Episode List & Movie Details

Episodes use the full width, and clicking one opens it. Movie and show details get a bookmark button.

Commits: [`08bcd6c1e`](https://github.com/forkball/jellyfin-web/commit/08bcd6c1e), [`ce21501cb`](https://github.com/forkball/jellyfin-web/commit/ce21501cb)

![3. Desktop — Episode List & Movie Details, before and after](boards/3-desktop-episodes-details.jpg)

## 4. Desktop — Library & Watchlist

Libraries scroll continuously and keep only the posters near the screen loaded. The watchlist is a new page.

Commits: [`d84740faf`](https://github.com/forkball/jellyfin-web/commit/d84740faf), [`cd5ee8fae`](https://github.com/forkball/jellyfin-web/commit/cd5ee8fae), [`bc02d7854`](https://github.com/forkball/jellyfin-web/commit/bc02d7854), [`661fadd42`](https://github.com/forkball/jellyfin-web/commit/661fadd42), [`ce21501cb`](https://github.com/forkball/jellyfin-web/commit/ce21501cb)

![4. Desktop — Library & Watchlist, before and after](boards/4-desktop-library-watchlist.jpg)

## 5. Mobile (390x844) — Home, Drawer & Episodes

The same Home and navigation as on desktop, with tidier episode rows.

Commits: [`7bf9f2829`](https://github.com/forkball/jellyfin-web/commit/7bf9f2829), [`f4f381fd1`](https://github.com/forkball/jellyfin-web/commit/f4f381fd1), [`08bcd6c1e`](https://github.com/forkball/jellyfin-web/commit/08bcd6c1e)

![5. Mobile (390x844) — Home, Drawer & Episodes, before and after](boards/5-mobile-home-drawer-episodes.jpg)

## 6. Mobile (390x844) — Rows, Details & Watchlist

The watchlist on Home, on the details page and as its own page.

Commits: [`7bf9f2829`](https://github.com/forkball/jellyfin-web/commit/7bf9f2829), [`ce21501cb`](https://github.com/forkball/jellyfin-web/commit/ce21501cb)

![6. Mobile (390x844) — Rows, Details & Watchlist, before and after](boards/6-mobile-rows-details-watchlist.jpg)

## 7. TV Mode (1920x1080) — Bookmark Button & Known Gap

Home, library and episode list look identical before and after. The bookmark button is new, but the Watchlist page does not open on TV yet.

Commits: [`ce21501cb`](https://github.com/forkball/jellyfin-web/commit/ce21501cb)

![7. TV Mode (1920x1080) — Bookmark Button & Known Gap, before and after](boards/7-tv-details-watchlist.jpg)

## Speed

The first four rows were timed on a test library with made-up titles, the last on the real server.

| What | Before | After |
|---|---|---|
| Open the next page of a library (571 titles) | 668 ms | **344 ms** |
| Mark a title watched (571 titles) | 1,060 ms | **171 ms** |
| Posters kept in the page (2,990 titles) | 2,990 | **42** |
| Memory for the library page (2,990 titles, one run) | 229 MB | **19 MB** |
| Load one poster, once it is prepared | about 350 ms | **about 8 ms** |

The next-page time was measured before continuous scrolling replaced page buttons. The poster gain also relies on a nightly script on the server that prepares images, which is not in the repo.

## Known gaps

- **TV has no Watchlist page.** You can bookmark a movie on TV, but the list itself opens “Page not found”. TV mode uses a separate, older set of pages.
- **TV keeps the old Home**, top bar and episode list.
- **Michael's tv-perf.js is not included.** The theme's CSS is, but the TV scrolling script is not part of this build.
- **The Home section settings no longer apply** on desktop and mobile. The order is fixed.
- **The watchlist sorts by name.** Jellyfin does not record when something was bookmarked. Other Jellyfin apps do not show the list.

## How these were made

Both builds ran in a browser against the same test server: real artwork, with invented years, ratings, descriptions and episodes. Mobile is a 390 px wide phone and TV is Jellyfin's TV layout at 1920 × 1080, both emulated rather than photographed on real devices.
