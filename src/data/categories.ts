import type { CategoryMeta } from '../types/exhibit';

/**
 * Category covers are square crops of licensed exhibit photographs
 * already in the museum (Commons / PD / CC). See coverSourceExhibitId
 * for attribution on the Credits page.
 */
export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'toys',
    name: 'Toys',
    shortLabel: 'Toys',
    coverImagePath: 'images/categories/toys.jpg',
    coverSourceExhibitId: 'lego-bricks',
    coverGradient: 'linear-gradient(145deg, #c45c26 0%, #8b3a1a 55%, #2a1810 100%)',
  },
  {
    id: 'music',
    name: 'Music',
    shortLabel: 'Music',
    coverImagePath: 'images/categories/music.jpg',
    coverSourceExhibitId: 'vinyl-lp',
    coverGradient: 'linear-gradient(145deg, #2d5a87 0%, #1a334d 55%, #0d1a26 100%)',
  },
  {
    id: 'television',
    name: 'Television',
    shortLabel: 'TV',
    coverImagePath: 'images/categories/television.jpg',
    coverSourceExhibitId: 'crt-television',
    coverGradient: 'linear-gradient(145deg, #5a4a6e 0%, #2f2638 55%, #151018 100%)',
  },
  {
    id: 'movies',
    name: 'Movies',
    shortLabel: 'Movies',
    coverImagePath: 'images/categories/movies.jpg',
    coverSourceExhibitId: 'vhs-tape',
    coverGradient: 'linear-gradient(145deg, #8b1e1e 0%, #4a1212 55%, #1a0808 100%)',
  },
  {
    id: 'computers',
    name: 'Computers',
    shortLabel: 'Computers',
    coverImagePath: 'images/categories/computers.jpg',
    coverSourceExhibitId: 'commodore-64',
    coverGradient: 'linear-gradient(145deg, #3d6b4f 0%, #1f3a2a 55%, #0e1a14 100%)',
  },
  {
    id: 'video-games',
    name: 'Video Games',
    shortLabel: 'Games',
    coverImagePath: 'images/categories/video-games.jpg',
    coverSourceExhibitId: 'atari-2600',
    coverGradient: 'linear-gradient(145deg, #1f6b5a 0%, #124038 55%, #081a16 100%)',
  },
  {
    id: 'cars',
    name: 'Cars',
    shortLabel: 'Cars',
    coverImagePath: 'images/categories/cars.jpg',
    coverSourceExhibitId: 'volkswagen-beetle',
    coverGradient: 'linear-gradient(145deg, #6b5a1f 0%, #3a3012 55%, #1a1608 100%)',
  },
  {
    id: 'fashion',
    name: 'Fashion',
    shortLabel: 'Fashion',
    coverImagePath: 'images/categories/fashion.jpg',
    coverSourceExhibitId: 'sneakers',
    coverGradient: 'linear-gradient(145deg, #8b4a6b 0%, #4a2840 55%, #1a1018 100%)',
  },
  {
    id: 'school',
    name: 'School',
    shortLabel: 'School',
    coverImagePath: 'images/categories/school.jpg',
    coverSourceExhibitId: 'trapper-keeper',
    coverGradient: 'linear-gradient(145deg, #4a6b8b 0%, #283a4a 55%, #101820 100%)',
  },
  {
    id: 'food-candy',
    name: 'Food and Candy',
    shortLabel: 'Food',
    coverImagePath: 'images/categories/food-candy.jpg',
    coverSourceExhibitId: 'ice-cream-truck',
    coverGradient: 'linear-gradient(145deg, #b85a2a 0%, #6b3418 55%, #2a1408 100%)',
  },
  {
    id: 'communications',
    name: 'Communications',
    shortLabel: 'Comms',
    coverImagePath: 'images/categories/communications.jpg',
    coverSourceExhibitId: 'rotary-phone',
    coverGradient: 'linear-gradient(145deg, #2a6b8b 0%, #163a4a 55%, #0a1820 100%)',
  },
  {
    id: 'household',
    name: 'Household Items',
    shortLabel: 'Home',
    coverImagePath: 'images/categories/household.jpg',
    coverSourceExhibitId: 'polaroid-camera',
    coverGradient: 'linear-gradient(145deg, #6b4a2a 0%, #3a2818 55%, #1a1008 100%)',
  },
  {
    id: 'outdoor-games',
    name: 'Outdoor Games',
    shortLabel: 'Outdoor',
    coverImagePath: 'images/categories/outdoor-games.jpg',
    coverSourceExhibitId: 'skateboard',
    coverGradient: 'linear-gradient(145deg, #3a7a3a 0%, #1e421e 55%, #0e1a0e 100%)',
  },
  {
    id: 'magazines',
    name: 'Magazines',
    shortLabel: 'Print',
    coverImagePath: 'images/categories/magazines.jpg',
    coverSourceExhibitId: 'comic-book',
    coverGradient: 'linear-gradient(145deg, #8b6b2a 0%, #4a3a18 55%, #1a1408 100%)',
  },
  {
    id: 'sports',
    name: 'Sports',
    shortLabel: 'Sports',
    coverImagePath: 'images/categories/sports.jpg',
    coverSourceExhibitId: 'roller-skates',
    coverGradient: 'linear-gradient(145deg, #2a5a8b 0%, #18304a 55%, #081420 100%)',
  },
  {
    id: 'childhood',
    name: 'Childhood',
    shortLabel: 'Childhood',
    coverImagePath: 'images/categories/childhood.jpg',
    coverSourceExhibitId: 'bicycle',
    coverGradient: 'linear-gradient(145deg, #8b5a3a 0%, #4a301e 55%, #1a120a 100%)',
  },
  {
    id: 'teenage-life',
    name: 'Teenage Life',
    shortLabel: 'Teens',
    coverImagePath: 'images/categories/teenage-life.jpg',
    coverSourceExhibitId: 'mixtape',
    coverGradient: 'linear-gradient(145deg, #5a2a6b 0%, #30183a 55%, #140a1a 100%)',
  },
  {
    id: 'technology',
    name: 'Technology',
    shortLabel: 'Tech',
    coverImagePath: 'images/categories/technology.jpg',
    coverSourceExhibitId: 'calculator',
    coverGradient: 'linear-gradient(145deg, #2a4a5a 0%, #182830 55%, #0a1014 100%)',
  },
];

export function getCategory(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
