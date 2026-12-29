# What changed in our Jellyfin web fork

Desktop and mobile get a new Home, a watchlist, simpler navigation and a roomier episode list. TV mode is almost untouched: one new button.

**Before** is stock jellyfin-web 12.4 with Michael's glassmorphism theme. **After** is the [`custom` branch](https://github.com/forkball/jellyfin-web/tree/custom) with the same theme: 11 commits, 55 files. [See the full code diff](https://github.com/forkball/jellyfin-web/compare/0a580ce8df89...custom).

Click a screenshot to see it full size.

[New Home page](#new-home-page) · [Home rows](#home-rows) · [Simpler navigation](#simpler-navigation) · [Watchlist](#watchlist) · [Readable hover buttons](#readable-hover-buttons) · [Episode list](#episode-list) · [Movie details](#movie-details) · [Library](#library) · [Speed](#speed) · [Known gaps](#known-gaps)

## New Home page

Home opens on a featured title you have not watched, with Play, Info and bookmark buttons. It changes every 10 seconds and can be paused. The My Media tiles are gone, since the libraries are in the navigation.

Commit: [`7bf9f2829`](https://github.com/forkball/jellyfin-web/commit/7bf9f2829)

**Desktop**

| Before | After |
|---|---|
| <img src="img/home-desktop-before.jpg" width="480" alt="New Home page on Desktop, before"> | <img src="img/home-desktop-after.jpg" width="480" alt="New Home page on Desktop, after"> |

**Mobile**

| Before | After |
|---|---|
| <img src="img/home-mobile-before.jpg" width="260" alt="New Home page on Mobile, before"> | <img src="img/home-mobile-after.jpg" width="260" alt="New Home page on Mobile, after"> |

**TV** (identical before and after)

<img src="img/home-tv-after.jpg" width="480" alt="New Home page on TV, after">

## Home rows

Further down: Continue Watching, the new Watchlist row, Next Up, then recently added titles for each library.

Commit: [`7bf9f2829`](https://github.com/forkball/jellyfin-web/commit/7bf9f2829)

**Desktop**

| Before | After |
|---|---|
| <img src="img/homerows-desktop-before.jpg" width="480" alt="Home rows on Desktop, before"> | <img src="img/homerows-desktop-after.jpg" width="480" alt="Home rows on Desktop, after"> |

**Mobile**

| Before | After |
|---|---|
| <img src="img/homerows-mobile-before.jpg" width="260" alt="Home rows on Mobile, before"> | <img src="img/homerows-mobile-after.jpg" width="260" alt="Home rows on Mobile, after"> |

**TV** (identical before and after)

<img src="img/homerows-tv-after.jpg" width="480" alt="Home rows on TV, after">

## Simpler navigation

The top bar has only Movies and Television. Watchlist and Favorites moved to the profile menu. The mobile drawer lists the same two libraries, plus both lists.

Commit: [`f4f381fd1`](https://github.com/forkball/jellyfin-web/commit/f4f381fd1)

**Desktop**

| Before | After |
|---|---|
| <img src="img/menu-desktop-before.jpg" width="480" alt="Simpler navigation on Desktop, before"> | <img src="img/menu-desktop-after.jpg" width="480" alt="Simpler navigation on Desktop, after"> |

**Mobile**

| Before | After |
|---|---|
| <img src="img/menu-mobile-before.jpg" width="260" alt="Simpler navigation on Mobile, before"> | <img src="img/menu-mobile-after.jpg" width="260" alt="Simpler navigation on Mobile, after"> |

## Watchlist

A new page. Bookmark a movie or show from its poster or details page. Watched titles move to their own section. The list is saved on the server for each user.

Commit: [`ce21501cb`](https://github.com/forkball/jellyfin-web/commit/ce21501cb)

**Desktop** (new, no earlier version)

<img src="img/watchlist-desktop-after.jpg" width="480" alt="Watchlist on Desktop, after">

**Mobile** (new, no earlier version)

<img src="img/watchlist-mobile-after.jpg" width="260" alt="Watchlist on Mobile, after">

**TV** (not available on TV yet)

<img src="img/watchlist-tv-after.jpg" width="480" alt="Watchlist on TV, after">

## Readable hover buttons

White icons disappeared on white posters. There is now a dark fade behind them, plus the new bookmark button. Shown on blank white posters, the worst case. Clicking anywhere on a card, including the text below, now opens the title.

Commits: [`12a8438f5`](https://github.com/forkball/jellyfin-web/commit/12a8438f5), [`864621104`](https://github.com/forkball/jellyfin-web/commit/864621104)

**Desktop**

| Before | After |
|---|---|
| <img src="img/hover-desktop-before.jpg" width="480" alt="Readable hover buttons on Desktop, before"> | <img src="img/hover-desktop-after.jpg" width="480" alt="Readable hover buttons on Desktop, after"> |

## Episode list

Episodes were squeezed into half the page. They now use the full width, with descriptions cut to three lines and only the checkmark and menu buttons. Clicking an episode opens it.

Commit: [`08bcd6c1e`](https://github.com/forkball/jellyfin-web/commit/08bcd6c1e)

**Desktop**

| Before | After |
|---|---|
| <img src="img/season-desktop-before.jpg" width="480" alt="Episode list on Desktop, before"> | <img src="img/season-desktop-after.jpg" width="480" alt="Episode list on Desktop, after"> |

**Mobile**

| Before | After |
|---|---|
| <img src="img/season-mobile-before.jpg" width="260" alt="Episode list on Mobile, before"> | <img src="img/season-mobile-after.jpg" width="260" alt="Episode list on Mobile, after"> |

**TV** (identical before and after)

<img src="img/season-tv-after.jpg" width="480" alt="Episode list on TV, after">

## Movie details

One addition: a bookmark button next to the checkmark. This is the only visible change on TV.

Commit: [`ce21501cb`](https://github.com/forkball/jellyfin-web/commit/ce21501cb)

**Desktop**

| Before | After |
|---|---|
| <img src="img/movie-desktop-before.jpg" width="480" alt="Movie details on Desktop, before"> | <img src="img/movie-desktop-after.jpg" width="480" alt="Movie details on Desktop, after"> |

**Mobile**

| Before | After |
|---|---|
| <img src="img/movie-mobile-before.jpg" width="260" alt="Movie details on Mobile, before"> | <img src="img/movie-mobile-after.jpg" width="260" alt="Movie details on Mobile, after"> |

**TV**

| Before | After |
|---|---|
| <img src="img/movie-tv-before.jpg" width="480" alt="Movie details on TV, before"> | <img src="img/movie-tv-after.jpg" width="480" alt="Movie details on TV, after"> |

## Library

Looks almost the same, but scrolls continuously: the page arrows at the top right are gone. Only the posters near the screen are kept loaded.

Commits: [`d84740faf`](https://github.com/forkball/jellyfin-web/commit/d84740faf), [`cd5ee8fae`](https://github.com/forkball/jellyfin-web/commit/cd5ee8fae), [`bc02d7854`](https://github.com/forkball/jellyfin-web/commit/bc02d7854), [`661fadd42`](https://github.com/forkball/jellyfin-web/commit/661fadd42)

**Desktop**

| Before | After |
|---|---|
| <img src="img/library-desktop-before.jpg" width="480" alt="Library on Desktop, before"> | <img src="img/library-desktop-after.jpg" width="480" alt="Library on Desktop, after"> |

**Mobile**

| Before | After |
|---|---|
| <img src="img/library-mobile-before.jpg" width="260" alt="Library on Mobile, before"> | <img src="img/library-mobile-after.jpg" width="260" alt="Library on Mobile, after"> |

**TV** (identical before and after)

<img src="img/library-tv-after.jpg" width="480" alt="Library on TV, after">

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
