import type { LibraryRoute } from 'apps/modern/features/libraries/types/LibraryRoute';
import { LibraryTab } from 'types/libraryTab';

/**
 * The menus of the movie and TV libraries, the same as in our TV app. Suggestions, genres and upcoming episodes are
 * covered by the rows of the first page. The other views we left out still open from old links.
 * The index is the number in the address and has to match the lists in features/libraries/constants/views.
 */
export const MOVIE_VIEWS: LibraryRoute['views'] = [
    { index: 7, label: 'Browse', view: LibraryTab.Home, isDefault: true },
    { index: 0, label: 'Movies', text: 'All movies', view: LibraryTab.Movies },
    { index: 2, label: 'Favorites', view: LibraryTab.Favorites },
    { index: 3, label: 'Collections', view: LibraryTab.Collections }
];

export const SHOW_VIEWS: LibraryRoute['views'] = [
    { index: 8, label: 'Browse', view: LibraryTab.Home, isDefault: true },
    { index: 0, label: 'Shows', text: 'All shows', view: LibraryTab.Series },
    { index: 5, label: 'Episodes', view: LibraryTab.Episodes },
    { index: 6, label: 'Collections', view: LibraryTab.Collections }
];
