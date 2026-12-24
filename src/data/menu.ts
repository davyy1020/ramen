import rawMenuData from '../../menu-data.json';

export type Category =
  | 'Udon'
  | 'Rice'
  | 'Tempura'
  | 'Kids Menu'
  | 'Bento Box'
  | 'Extra order'
  | 'Dessert'
  | 'Drinks';

export type LocalCategory = 'Udon' | 'Rice' | 'Tempura';

export interface SpriteCrop {
  src: string;
  backgroundSize: string;
  backgroundPosition: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Category;
  description: string;
  priceIdr: number | null;
  availability: 'check_official';
  officialUrl: string;
  imagePath?: string;
  spriteCrop?: SpriteCrop;
  imageSource: string;
  imageIsIllustrative: boolean;
}

export interface HeroSlide {
  id: string;
  item: MenuItem;
  eyebrow: string;
  headline: string;
  subcopy: string;
  flavorNote: string;
  imagePath: string;
  imageAlt: string;
}

export const OFFICIAL_LINKS = {
  home: 'https://www.marugameudon.co.id/',
  menus: 'https://www.marugameudon.co.id/menus/',
  rice: 'https://www.marugameudon.co.id/menus/27/rice/',
  tempura: 'https://www.marugameudon.co.id/menus/26/tempura/',
  about: 'https://www.marugameudon.co.id/about-us/',
  stores: 'https://www.marugameudon.co.id/stores/',
  promotions: 'https://www.marugameudon.co.id/promotions/',
  app: 'https://www.marugameudon.co.id/app/',
} as const;

export const DATASET_META = {
  schemaVersion: rawMenuData.schemaVersion,
  verifiedDate: rawMenuData.verifiedDate,
  notice: rawMenuData.notice,
  currency: rawMenuData.currency,
} as const;

export const LOCAL_CATEGORIES: LocalCategory[] = ['Udon', 'Rice', 'Tempura'];

export const OFFICIAL_EXTRA_CATEGORIES: Array<{
  name: Exclude<Category, LocalCategory>;
  officialUrl: string;
  note: string;
}> = [
  {
    name: 'Kids Menu',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Pilihan porsi ramah anak di katalog resmi',
  },
  {
    name: 'Bento Box',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Paket praktis untuk dinikmati di mana saja',
  },
  {
    name: 'Extra order',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Tambahan kuah, telur, dan pelengkap resmi',
  },
  {
    name: 'Dessert',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Penutup manis khas Jepang di kanal resmi',
  },
  {
    name: 'Drinks',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Ocha hangat/dingin dan minuman penyegar',
  },
];

const ATLAS_PRIMARY = '/images/ingredients/ingredient-atlas-concept.png';
const ATLAS_EXTRA_SIDES = '/images/ingredients/sides-extra-atlas.jpg';

const ITEM_VISUALS: Record<
  string,
  { imagePath?: string; spriteCrop?: SpriteCrop; imageSource: string }
> = {
  niku: {
    imagePath: '/images/hero/niku-udon-concept.png',
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'beef-curry': {
    imagePath: '/images/hero/beef-curry-udon.jpg',
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'spicy-tori-baitan': {
    imagePath: '/images/hero/spicy-tori-baitan-udon.jpg',
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  kake: {
    spriteCrop: {
      src: ATLAS_PRIMARY,
      backgroundSize: '300% 200%',
      backgroundPosition: '0% 0%',
    },
    imageSource: 'Atlas konseptual AI (bukan foto resmi menu)',
  },
  'tori-baitan': {
    imagePath: '/images/hero/spicy-tori-baitan-udon.jpg',
    imageSource: 'Visual konseptual AI ilustrasi kuah ayam (bukan foto resmi menu)',
  },
  'ebi-tempura': {
    spriteCrop: {
      src: ATLAS_PRIMARY,
      backgroundSize: '300% 200%',
      backgroundPosition: '100% 0%',
    },
    imageSource: 'Atlas konseptual AI (bukan foto resmi menu)',
  },
  'chicken-katsu': {
    spriteCrop: {
      src: ATLAS_PRIMARY,
      backgroundSize: '300% 200%',
      backgroundPosition: '100% 100%',
    },
    imageSource: 'Atlas konseptual AI (bukan foto resmi menu)',
  },
  'nori-tempura': {
    spriteCrop: {
      src: ATLAS_EXTRA_SIDES,
      backgroundSize: '300% 100%',
      backgroundPosition: '0% 50%',
    },
    imageSource: 'Atlas konseptual AI (bukan foto resmi menu)',
  },
  'kakiage-tempura': {
    spriteCrop: {
      src: ATLAS_EXTRA_SIDES,
      backgroundSize: '300% 100%',
      backgroundPosition: '50% 50%',
    },
    imageSource: 'Atlas konseptual AI (bukan foto resmi menu)',
  },
  chikuwa: {
    spriteCrop: {
      src: ATLAS_EXTRA_SIDES,
      backgroundSize: '300% 100%',
      backgroundPosition: '100% 50%',
    },
    imageSource: 'Atlas konseptual AI (bukan foto resmi menu)',
  },
};

function getFallbackVisualForCategory(category: Category): {
  imagePath?: string;
  spriteCrop?: SpriteCrop;
  imageSource: string;
} {
  if (category === 'Rice') {
    return {
      imagePath: '/images/menu/rice-donburi-concept.jpg',
      imageSource: 'Visual ilustrasi kategori Rice (bukan foto resmi menu)',
    };
  }
  if (category === 'Tempura') {
    return {
      spriteCrop: {
        src: ATLAS_PRIMARY,
        backgroundSize: '300% 200%',
        backgroundPosition: '100% 0%',
      },
      imageSource: 'Visual ilustrasi kategori Tempura (bukan foto resmi menu)',
    };
  }
  return {
    imagePath: '/images/hero/niku-udon-concept.png',
    imageSource: 'Visual ilustrasi kategori Udon (bukan foto resmi menu)',
  };
}

export const MENU_ITEMS: MenuItem[] = rawMenuData.items.map((raw) => {
  const category = raw.category as Category;
  const visual = ITEM_VISUALS[raw.id] ?? getFallbackVisualForCategory(category);
  return {
    id: raw.id,
    name: raw.name,
    category,
    description: raw.description,
    priceIdr: raw.priceIdr,
    availability: 'check_official',
    officialUrl: raw.officialUrl,
    imagePath: visual.imagePath,
    spriteCrop: visual.spriteCrop,
    imageSource: visual.imageSource,
    imageIsIllustrative: true,
  };
});

export const MENU_BY_ID: ReadonlyMap<string, MenuItem> = new Map(
  MENU_ITEMS.map((item) => [item.id, item]),
);

export function getMenuItemById(id: string): MenuItem | undefined {
  return MENU_BY_ID.get(id);
}

export const BUILDER_BASE_IDS: readonly string[] = rawMenuData.builderBaseIds;
export const BUILDER_SIDE_IDS: readonly string[] = rawMenuData.builderSideIds;

export const BUILDER_BASE_ITEMS: MenuItem[] = BUILDER_BASE_IDS.map((id) =>
  MENU_BY_ID.get(id),
).filter((item): item is MenuItem => Boolean(item));

export const BUILDER_SIDE_ITEMS: MenuItem[] = BUILDER_SIDE_IDS.map((id) =>
  MENU_BY_ID.get(id),
).filter((item): item is MenuItem => Boolean(item));

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'niku',
    item: MENU_BY_ID.get('niku')!,
    eyebrow: '01 · Dashi & Sukiyaki',
    headline: 'Niku Udon',
    subcopy:
      'Udon tebal kenyal berpadu kuah kake dashi hangat dan irisan daging sapi sukiyaki manis gurih.',
    flavorNote: 'Hangat, gurih seimbang, aroma dashi bersih',
    imagePath: '/images/hero/niku-udon-concept.png',
    imageAlt:
      'Ilustrasi konseptual Niku Udon dengan udon tebal, irisan daging sapi sukiyaki, daun bawang, dan kuah dashi dalam mangkuk keramik gelap',
  },
  {
    id: 'beef-curry',
    item: MENU_BY_ID.get('beef-curry')!,
    eyebrow: '02 · Kari Jepang',
    headline: 'Beef Curry Udon',
    subcopy:
      'Kuah kari Jepang yang pekat dan aromatik menyelimuti tiap helai udon bersama daging sapi sukiyaki.',
    flavorNote: 'Kental, rempah hangat, memuaskan',
    imagePath: '/images/hero/beef-curry-udon.jpg',
    imageAlt:
      'Ilustrasi konseptual Beef Curry Udon dengan kuah kari Jepang pekat dan irisan daging sapi dalam mangkuk keramik gelap',
  },
  {
    id: 'spicy-tori-baitan',
    item: MENU_BY_ID.get('spicy-tori-baitan')!,
    eyebrow: '03 · Kuah Ayam Pedas',
    headline: 'Spicy Tori Baitan Udon',
    subcopy:
      'Kuah kaldu ayam gurih berlapis sensasi pedas hangat dengan potongan ayam berbumbu dan jamur.',
    flavorNote: 'Creamy, pedas berkarakter, gurih kaldu ayam',
    imagePath: '/images/hero/spicy-tori-baitan-udon.jpg',
    imageAlt:
      'Ilustrasi konseptual Spicy Tori Baitan Udon dengan kuah ayam creamy, potongan ayam pedas, jamur, dan daun bawang',
  },
];

export interface FeaturedDish {
  number: string;
  tag: string;
  item: MenuItem;
  pairingHint: string;
}

export const FEATURED_DISHES: FeaturedDish[] = [
  {
    number: '01',
    tag: 'Pilihan Menu · Kuah Dashi',
    item: MENU_BY_ID.get('niku')!,
    pairingHint: 'Sering dipadukan dengan Ebi Tempura atau Kakiage Tempura.',
  },
  {
    number: '02',
    tag: 'Pilihan Menu · Kuah Kari',
    item: MENU_BY_ID.get('beef-curry')!,
    pairingHint: 'Cocok ditemani Chicken Katsu renyah di piring pendamping.',
  },
  {
    number: '03',
    tag: 'Pilihan Menu · Kuah Ayam',
    item: MENU_BY_ID.get('spicy-tori-baitan')!,
    pairingHint: 'Tambahkan Nori Tempura atau Chikuwa untuk tekstur kontras.',
  },
];

export type MenuFilterCategory = 'Semua' | LocalCategory;

export function filterMenuItems(
  items: readonly MenuItem[],
  category: MenuFilterCategory,
  searchQuery: string,
): MenuItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'Semua' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery)
    );
  });
}
