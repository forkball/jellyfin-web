import React, { type FC } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';

import Row, { type RowProps } from './Row';

import './lazyRow.scss';

/** Tells when a row is about to scroll into view, and stays true after that. */
export const useLazyRow = () => {
    const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: '600px', freezeOnceVisible: true });
    return { rowRef: ref, isNear: isIntersecting };
};

interface LazyRowProps extends RowProps {
    rowRef: (node?: Element | null) => void;
    isPending: boolean;
}

/** A row that keeps its space until its items are loaded. Use it with useLazyRow. */
const LazyRow: FC<LazyRowProps> = ({ rowRef, isPending, ...props }) => (
    <div ref={rowRef} className={isPending ? 'lazyRow-pending' : undefined}>
        <Row {...props} />
    </div>
);

export default LazyRow;
