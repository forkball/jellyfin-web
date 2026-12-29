import layoutManager from 'components/layoutManager';
import { ItemAction } from 'constants/itemAction';

/**
 * Makes the whole card react to a click, not only its image and title. Buttons and links on the
 * card have their own actions, which come first. In TV mode the card already is one button.
 */
export const getCardBoxAction = (className: string, action: ItemAction) => ({
    'className': layoutManager.tv ? className : `${className} itemAction`,
    'data-action': layoutManager.tv ? undefined : action
});
