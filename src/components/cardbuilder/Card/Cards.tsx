import React, { memo, type FC } from 'react';
import { isCardUnchanged } from 'custom/isCardUnchanged';
import { setCardData } from '../cardBuilder';
import Card from './Card';
import type { ItemDto } from 'types/base/models/item-dto';
import type { CardOptions } from 'types/cardOptions';
import '../card.scss';
import 'custom/performance.scss';

const MemoCard = memo(Card, isCardUnchanged);

interface CardsProps {
    items: ItemDto[];
    cardOptions: CardOptions;
}

const Cards: FC<CardsProps> = ({ items, cardOptions }) => {
    // setCardData changes the options, so use a copy to keep previous values comparable
    const options = { ...cardOptions };
    setCardData(items, options);

    const renderCards = () =>
        items.map((item) => (
            <MemoCard key={item.Id} item={item} cardOptions={options} />
        ));

    return <>{renderCards()}</>;
};

export default Cards;
