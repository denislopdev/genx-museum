export type CategoryId =
  | 'toys'
  | 'music'
  | 'television'
  | 'movies'
  | 'computers'
  | 'video-games'
  | 'cars'
  | 'fashion'
  | 'school'
  | 'food-candy'
  | 'communications'
  | 'household'
  | 'outdoor-games'
  | 'magazines'
  | 'sports'
  | 'childhood'
  | 'teenage-life'
  | 'technology';

export type CountryId =
  | 'canada'
  | 'united-states'
  | 'ussr'
  | 'israel'
  | 'germany'
  | 'united-kingdom'
  | 'france'
  | 'japan'
  | 'other'
  | 'worldwide';

export type ImageLicense =
  | 'Public Domain'
  | 'CC0'
  | 'CC BY 2.0'
  | 'CC BY 3.0'
  | 'CC BY 4.0'
  | 'CC BY-SA 2.0'
  | 'CC BY-SA 3.0'
  | 'CC BY-SA 4.0'
  | 'CC BY-SA 2.5'
  | 'GFDL';

export interface Exhibit {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  introductionYear: number;
  /** Years when the item was commonly present in childhood culture */
  commonYears: number[];
  countries: CountryId[];
  description: string;
  imagePath: string;
  imageAuthor: string;
  imageSourceUrl: string;
  imageLicense: ImageLicense;
  historicalSourceUrl: string;
  /** Whether the image license permits generating derivative share cards */
  sharingPermissions: {
    allowShareCards: boolean;
    attributionRequired: boolean;
    shareAlike: boolean;
  };
  /** Commons filename used during asset ingest (optional at runtime) */
  commonsFile?: string;
  relatedIds?: string[];
  tags?: string[];
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortLabel: string;
  /** Local square cover photograph (Commons/PD/CC crop of a museum exhibit) */
  coverImagePath: string;
  /** Exhibit id whose licensed photo was cropped for the cover */
  coverSourceExhibitId: string;
  /** Fallback wash if the image fails to load */
  coverGradient: string;
}

export interface CountryMeta {
  id: CountryId;
  name: string;
  historicalNote?: string;
}

export type ShareCaptionId =
  | 'i-had-one'
  | 'i-remember'
  | 'do-you-remember'
  | 'my-childhood'
  | 'only-gen-x'
  | 'grew-up'
  | 'custom';

export type ShareStyle = 'vintage' | 'retro-neon' | 'classic-museum';
export type ShareSize = '1080x1080' | '1080x1920' | '1200x630';

export interface ShareOptions {
  captionId: ShareCaptionId;
  customCaption?: string;
  style: ShareStyle;
  size: ShareSize;
}
