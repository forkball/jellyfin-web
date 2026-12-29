// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';

import { addFavoritesEmptyState } from './emptyState';

type Container = HTMLElement & { parentContainer: HTMLElement; afterRefresh: () => void };

describe('addFavoritesEmptyState', () => {
    let root: HTMLElement;
    let containers: Container[];

    const load = (container: Container, count: number) => {
        container.parentContainer.classList.toggle('hide', count === 0);
        container.afterRefresh();
    };
    const isShown = () => !root.querySelector('.favoritesEmpty')?.classList.contains('hide');

    beforeEach(() => {
        root = document.createElement('div');
        root.innerHTML = '<div class="hide"><div class="itemsContainer"></div></div>'.repeat(2);
        containers = Array.from(root.querySelectorAll<Container>('.itemsContainer'));
        containers.forEach(container => {
            container.parentContainer = container.parentElement as HTMLElement;
        });
        addFavoritesEmptyState(root);
    });

    it('stays hidden until every section has loaded', () => {
        expect(isShown()).toBe(false);
        load(containers[0], 0);
        expect(isShown()).toBe(false);
        load(containers[1], 0);
        expect(isShown()).toBe(true);
    });

    it('stays hidden when a section has items', () => {
        load(containers[0], 3);
        load(containers[1], 0);
        expect(isShown()).toBe(false);
    });

    it('follows later changes', () => {
        load(containers[0], 1);
        load(containers[1], 0);
        load(containers[0], 0);
        expect(isShown()).toBe(true);
        load(containers[1], 1);
        expect(isShown()).toBe(false);
    });
});
