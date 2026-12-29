import './emptyState.scss';

// Kept here instead of in the shared translation files to avoid conflicts with upstream changes
export const FavoritesText = {
    EmptyTitle: 'No favorites yet',
    Empty: 'Use the heart button on a movie or show to add it here.'
};

interface FavoritesContainer extends HTMLElement {
    parentContainer?: HTMLElement | null;
    afterRefresh?: () => void;
}

const createMessage = () => {
    const message = document.createElement('div');
    message.className = 'favoritesEmpty hide';

    const icon = document.createElement('span');
    icon.className = 'material-icons favorite_border favoritesEmpty-icon';
    icon.setAttribute('aria-hidden', 'true');

    const title = document.createElement('h2');
    title.textContent = FavoritesText.EmptyTitle;

    const text = document.createElement('p');
    text.textContent = FavoritesText.Empty;

    message.append(icon, title, text);
    return message;
};

/**
 * Shows a message when none of the sections have items.
 * It waits until every section has loaded, so it does not flash while loading or hide a failed request.
 */
export const addFavoritesEmptyState = (sections: HTMLElement) => {
    const containers = Array.from(sections.querySelectorAll<FavoritesContainer>('.itemsContainer'));
    const loaded = new Set<FavoritesContainer>();
    const message = createMessage();
    sections.append(message);

    for (const container of containers) {
        container.afterRefresh = () => {
            loaded.add(container);
            const isEmpty = loaded.size === containers.length
                && containers.every(({ parentContainer }) => parentContainer?.classList.contains('hide'));
            message.classList.toggle('hide', !isEmpty);
        };
    }
};
