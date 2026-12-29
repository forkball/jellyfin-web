import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';

const TELEVISION = 'Television';

/** The library types in the top bar, in order. */
const NAV_TYPES: (CollectionType | undefined | null)[] = [ CollectionType.Movies, CollectionType.Tvshows ];

/** Shows TV libraries as "Television", whatever they are called on the server. */
export const getLibraryName = ({ CollectionType: type, Name }: BaseItemDto) => (
    type === CollectionType.Tvshows ? TELEVISION : Name ?? ''
);

/** Gets the libraries for the top bar: movies first, then television. */
export const getNavLibraries = (libraries: BaseItemDto[]) => (
    NAV_TYPES.flatMap(navType => libraries.filter(({ CollectionType: type }) => type === navType))
);
