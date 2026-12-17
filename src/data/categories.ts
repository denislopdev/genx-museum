import type { CategoryMeta } from '../types/exhibit';

export const CATEGORIES: CategoryMeta[] = [
  { id: 'toys', name: 'Toys', shortLabel: 'Toys', coverGradient: 'linear-gradient(145deg, #c45c26 0%, #8b3a1a 55%, #2a1810 100%)' },
  { id: 'music', name: 'Music', shortLabel: 'Music', coverGradient: 'linear-gradient(145deg, #2d5a87 0%, #1a334d 55%, #0d1a26 100%)' },
  { id: 'television', name: 'Television', shortLabel: 'TV', coverGradient: 'linear-gradient(145deg, #5a4a6e 0%, #2f2638 55%, #151018 100%)' },
  { id: 'movies', name: 'Movies', shortLabel: 'Movies', coverGradient: 'linear-gradient(145deg, #8b1e1e 0%, #4a1212 55%, #1a0808 100%)' },
  { id: 'computers', name: 'Computers', shortLabel: 'Computers', coverGradient: 'linear-gradient(145deg, #3d6b4f 0%, #1f3a2a 55%, #0e1a14 100%)' },
  { id: 'video-games', name: 'Video Games', shortLabel: 'Games', coverGradient: 'linear-gradient(145deg, #1f6b5a 0%, #124038 55%, #081a16 100%)' },
  { id: 'cars', name: 'Cars', shortLabel: 'Cars', coverGradient: 'linear-gradient(145deg, #6b5a1f 0%, #3a3012 55%, #1a1608 100%)' },
  { id: 'fashion', name: 'Fashion', shortLabel: 'Fashion', coverGradient: 'linear-gradient(145deg, #8b4a6b 0%, #4a2840 55%, #1a1018 100%)' },
  { id: 'school', name: 'School', shortLabel: 'School', coverGradient: 'linear-gradient(145deg, #4a6b8b 0%, #283a4a 55%, #101820 100%)' },
  { id: 'food-candy', name: 'Food and Candy', shortLabel: 'Food', coverGradient: 'linear-gradient(145deg, #b85a2a 0%, #6b3418 55%, #2a1408 100%)' },
  { id: 'communications', name: 'Communications', shortLabel: 'Comms', coverGradient: 'linear-gradient(145deg, #2a6b8b 0%, #163a4a 55%, #0a1820 100%)' },
  { id: 'household', name: 'Household Items', shortLabel: 'Home', coverGradient: 'linear-gradient(145deg, #6b4a2a 0%, #3a2818 55%, #1a1008 100%)' },
  { id: 'outdoor-games', name: 'Outdoor Games', shortLabel: 'Outdoor', coverGradient: 'linear-gradient(145deg, #3a7a3a 0%, #1e421e 55%, #0e1a0e 100%)' },
  { id: 'magazines', name: 'Magazines', shortLabel: 'Print', coverGradient: 'linear-gradient(145deg, #8b6b2a 0%, #4a3a18 55%, #1a1408 100%)' },
  { id: 'sports', name: 'Sports', shortLabel: 'Sports', coverGradient: 'linear-gradient(145deg, #2a5a8b 0%, #18304a 55%, #081420 100%)' },
  { id: 'childhood', name: 'Childhood', shortLabel: 'Childhood', coverGradient: 'linear-gradient(145deg, #8b5a3a 0%, #4a301e 55%, #1a120a 100%)' },
  { id: 'teenage-life', name: 'Teenage Life', shortLabel: 'Teens', coverGradient: 'linear-gradient(145deg, #5a2a6b 0%, #30183a 55%, #140a1a 100%)' },
  { id: 'technology', name: 'Technology', shortLabel: 'Tech', coverGradient: 'linear-gradient(145deg, #2a4a5a 0%, #182830 55%, #0a1014 100%)' },
];

export function getCategory(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
