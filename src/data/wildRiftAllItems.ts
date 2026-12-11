// Auto-generated from current Wild Rift item catalog (177 items with crafting trees & full stats)
export interface WildRiftCatalogItem {
  id: string;
  name: string;
  category: 'completed' | 'boots' | 'basic' | string;
  tier: 'upgraded' | 'basic' | string;
  gold: number;
  iconUrl: string;
  stats: string[];
  passive: string;
  shortDescription: string;
  bestFor: string;
  from: string[];
  into: string[];
}

import { WILD_RIFT_PART1 } from './wildRiftItemsPart1';
import { WILD_RIFT_PART2 } from './wildRiftItemsPart2';

export const WILD_RIFT_ALL_ITEMS: WildRiftCatalogItem[] = [
  ...WILD_RIFT_PART1,
  ...WILD_RIFT_PART2,
];
