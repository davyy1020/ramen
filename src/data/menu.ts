import rawMenuData from '../../menu-data.json';
import { assetUrl } from '../utils/assetUrl';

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
  overheadPath?: string;
  isolatedPngPath?: string;
  spriteCrop?: SpriteCrop;
  imageSource: string;
  imageIsIllustrative: boolean;
}

export interface HeroSlide {
  id: string;
  item: MenuItem;
  indexLabel: string;
  categoryTag: string;
  headline: string;
  subcopy: string;
  flavorNote: string;
  overheadPath: string;
  imageAlt: string;
  accentHue: string;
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
    note: 'Porsi ramah anak di katalog resmi',
  },
  {
    name: 'Bento Box',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Paket praktis siap santap',
  },
  {
    name: 'Extra order',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Tambahan kuah, telur, & pelengkap resmi',
  },
  {
    name: 'Dessert',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Penutup manis khas Jepang',
  },
  {
    name: 'Drinks',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Ocha hangat/dingin & minuman penyegar',
  },
];

const ATLAS_PRIMARY = assetUrl('images/ingredients/ingredient-atlas-concept.png');
const ATLAS_EXTRA_SIDES = assetUrl('images/ingredients/sides-extra-atlas.jpg');

const ITEM_VISUALS: Record<
  string,
  {
    imagePath?: string;
    overheadPath?: string;
    isolatedPngPath?: string;
    spriteCrop?: SpriteCrop;
    imageSource: string;
  }
> = {
  niku: {
    imagePath: assetUrl('images/hero/niku-udon-concept.png'),
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'beef-curry': {
    imagePath: assetUrl('images/hero/beef-curry-udon.jpg'),
    overheadPath: assetUrl('images/hero/beef-curry-overhead.jpg'),
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'chicken-katsu-curry': {
    imagePath: assetUrl('images/hero/chicken-katsu-curry-overhead.jpg'),
    overheadPath: assetUrl('images/hero/chicken-katsu-curry-overhead.jpg'),
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'spicy-tori-baitan': {
    imagePath: assetUrl('images/hero/spicy-tori-baitan-udon.jpg'),
    overheadPath: assetUrl('images/hero/spicy-tori-overhead.jpg'),
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  kake: {
    imagePath: assetUrl('images/hero/kake-udon-overhead.jpg'),
    overheadPath: assetUrl('images/hero/kake-udon-overhead.jpg'),
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'tori-baitan': {
    imagePath: assetUrl('images/hero/tori-baitan-overhead.jpg'),
    overheadPath: assetUrl('images/hero/tori-baitan-overhead.jpg'),
    imageSource: 'Visual konseptual AI (bukan foto resmi menu)',
  },
  'ebi-tempura': {
    imagePath: assetUrl('images/ingredients/ebi-tempura.png'),
    isolatedPngPath: assetUrl('images/ingredients/ebi-tempura.png'),
    imageSource: 'Aset PNG transparan konseptual AI (bukan foto resmi menu)',
  },
  'chicken-katsu': {
    imagePath: assetUrl('images/ingredients/chicken-katsu.png'),
    isolatedPngPath: assetUrl('images/ingredients/chicken-katsu.png'),
    imageSource: 'Aset PNG transparan konseptual AI (bukan foto resmi menu)',
  },
  'nori-tempura': {
    imagePath: assetUrl('images/ingredients/nori-tempura.png'),
    isolatedPngPath: assetUrl('images/ingredients/nori-tempura.png'),
    imageSource: 'Aset PNG transparan konseptual AI (bukan foto resmi menu)',
  },
  'kakiage-tempura': {
    imagePath: assetUrl('images/ingredients/kakiage-tempura.png'),
    isolatedPngPath: assetUrl('images/ingredients/kakiage-tempura.png'),
    imageSource: 'Aset PNG transparan konseptual AI (bukan foto resmi menu)',
  },
  chikuwa: {
    imagePath: assetUrl('images/ingredients/chikuwa.png'),
    isolatedPngPath: assetUrl('images/ingredients/chikuwa.png'),
    imageSource: 'Aset PNG transparan konseptual AI (bukan foto resmi menu)',
  },
};

function getFallbackVisualForCategory(
  id: string,
  category: Category,
): {
  imagePath?: string;
  overheadPath?: string;
  spriteCrop?: SpriteCrop;
  imageSource: string;
} {
  if (category === 'Rice') {
    return {
      imagePath: assetUrl('images/menu/rice-donburi-concept.jpg'),
      imageSource: 'Visual ilustrasi kategori Rice (bukan foto resmi menu)',
    };
  }
  if (category === 'Tempura') {
    const isEven = id.length % 2 === 0;
    return {
      spriteCrop: {
        src: isEven ? ATLAS_EXTRA_SIDES : ATLAS_PRIMARY,
        backgroundSize: isEven ? '300% 100%' : '300% 200%',
        backgroundPosition: isEven ? '50% 50%' : '100% 0%',
      },
      imageSource: 'Visual ilustrasi kategori Tempura (bukan foto resmi menu)',
    };
  }
  if (id.includes('curry')) {
    return {
      imagePath: assetUrl('images/hero/beef-curry-overhead.jpg'),
      overheadPath: assetUrl('images/hero/beef-curry-overhead.jpg'),
      imageSource: 'Visual ilustrasi kategori Udon Kari (bukan foto resmi menu)',
    };
  }
  if (id.includes('kamaage') || id.includes('zaru')) {
    return {
      imagePath: assetUrl('images/hero/kake-udon-overhead.jpg'),
      overheadPath: assetUrl('images/hero/kake-udon-overhead.jpg'),
      imageSource: 'Visual ilustrasi kategori Udon Dashi (bukan foto resmi menu)',
    };
  }
  return {
    imagePath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageSource: 'Visual ilustrasi kategori Udon (bukan foto resmi menu)',
  };
}

export const MENU_ITEMS: MenuItem[] = rawMenuData.items.map((raw) => {
  const category = raw.category as Category;
  const visual = ITEM_VISUALS[raw.id] ?? getFallbackVisualForCategory(raw.id, category);
  return {
    id: raw.id,
    name: raw.name,
    category,
    description: raw.description,
    priceIdr: raw.priceIdr,
    availability: 'check_official',
    officialUrl: raw.officialUrl,
    imagePath: visual.imagePath,
    overheadPath: visual.overheadPath,
    isolatedPngPath: 'isolatedPngPath' in visual ? visual.isolatedPngPath : undefined,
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

/**
 * Explicitly labeled illustrative demo garnish options for the interactive builder only.
 * Kept strictly separate from verified official MENU_ITEMS.
 */
export const BUILDER_DEMO_GARNISH_ITEMS: MenuItem[] = [
  {
    id: 'demo-beef-sukiyaki',
    name: 'Beef Sukiyaki (Demo)',
    category: 'Extra order',
    description: 'Irisan daging sapi sukiyaki ilustratif untuk demo rakit udon.',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imagePath: assetUrl('images/ingredients/beef-sukiyaki.png'),
    isolatedPngPath: assetUrl('images/ingredients/beef-sukiyaki.png'),
    imageSource: 'Garnish ilustratif demo (bukan add-on resmi)',
    imageIsIllustrative: true,
  },
  {
    id: 'demo-soft-egg',
    name: 'Telur Ajitama (Demo)',
    category: 'Extra order',
    description: 'Telur setengah matang ilustratif untuk demo rakit udon.',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imagePath: assetUrl('images/ingredients/soft-egg.png'),
    isolatedPngPath: assetUrl('images/ingredients/soft-egg.png'),
    imageSource: 'Garnish ilustratif demo (bukan add-on resmi)',
    imageIsIllustrative: true,
  },
  {
    id: 'demo-negi',
    name: 'Daun Bawang (Demo)',
    category: 'Extra order',
    description: 'Irisan daun bawang segar ilustratif untuk demo rakit udon.',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imagePath: assetUrl('images/ingredients/negi-scallions.png'),
    isolatedPngPath: assetUrl('images/ingredients/negi-scallions.png'),
    imageSource: 'Garnish ilustratif demo (bukan add-on resmi)',
    imageIsIllustrative: true,
  },
];

export const BUILDER_DEMO_GARNISH_IDS: readonly string[] =
  BUILDER_DEMO_GARNISH_ITEMS.map((item) => item.id);

const ALL_BUILDER_INGREDIENTS_BY_ID: ReadonlyMap<string, MenuItem> = new Map([
  ...MENU_ITEMS.map((item) => [item.id, item] as const),
  ...BUILDER_DEMO_GARNISH_ITEMS.map((item) => [item.id, item] as const),
]);

export function getBuilderIngredientById(id: string): MenuItem | undefined {
  return ALL_BUILDER_INGREDIENTS_BY_ID.get(id);
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'niku',
    item: MENU_BY_ID.get('niku')!,
    indexLabel: '01',
    categoryTag: 'SANUKI DASHI · SUKIYAKI',
    headline: 'Niku Udon',
    subcopy:
      'Helai udon tebal buatan tangan dalam kuah kake dashi bening yang hangat, berpadu irisan daging sapi sukiyaki manis gurih.',
    flavorNote: 'Hangat · Dashi bersih · Sukiyaki manis gurih',
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageAlt:
      'Foto studio overhead konseptual Niku Udon dalam mangkuk keramik gelap dengan daging sapi sukiyaki dan daun bawang',
    accentHue: '#B51E23',
  },
  {
    id: 'beef-curry',
    item: MENU_BY_ID.get('beef-curry')!,
    indexLabel: '02',
    categoryTag: 'KARI JEPANG · REMPAH HANGAT',
    headline: 'Beef Curry Udon',
    subcopy:
      'Kuah kari Jepang pekat beraroma rempah lembut menyelimuti setiap helai udon tebal bersama irisan daging sapi sukiyaki.',
    flavorNote: 'Pekat · Aromatik · Mengenyangkan',
    overheadPath: assetUrl('images/hero/beef-curry-overhead.jpg'),
    imageAlt:
      'Foto studio overhead konseptual Beef Curry Udon dengan kuah kari Jepang keemasan dan irisan daging sapi',
    accentHue: '#A34A19',
  },
  {
    id: 'spicy-tori-baitan',
    item: MENU_BY_ID.get('spicy-tori-baitan')!,
    indexLabel: '03',
    categoryTag: 'KALDU AYAM · PEDAS BERKARAKTER',
    headline: 'Spicy Tori Baitan',
    subcopy:
      'Kaldu ayam creamy yang kaya rasa berlapis sentuhan minyak cabai pedas hangat, potongan ayam berbumbu, dan jamur shiitake.',
    flavorNote: 'Creamy · Pedas hangat · Kaldu ayam gurih',
    overheadPath: assetUrl('images/hero/spicy-tori-overhead.jpg'),
    imageAlt:
      'Foto studio overhead konseptual Spicy Tori Baitan Udon dengan kuah ayam creamy, minyak cabai, ayam pedas, dan jamur',
    accentHue: '#9B1B20',
  },
];

export interface FeaturedDish {
  number: string;
  tag: string;
  item: MenuItem;
  overheadPath: string;
  pairingHint: string;
}

export const FEATURED_DISHES: FeaturedDish[] = [
  {
    number: '01',
    tag: 'KUAH DASHI · KLASIK',
    item: MENU_BY_ID.get('niku')!,
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    pairingHint: 'Padukan dengan Ebi Tempura atau Kakiage Tempura renyah.',
  },
  {
    number: '02',
    tag: 'KUAH KARI · PEKAT',
    item: MENU_BY_ID.get('beef-curry')!,
    overheadPath: assetUrl('images/hero/beef-curry-overhead.jpg'),
    pairingHint: 'Nikmat ditemani Chicken Katsu di piring pendamping.',
  },
  {
    number: '03',
    tag: 'KUAH AYAM · PEDAS',
    item: MENU_BY_ID.get('spicy-tori-baitan')!,
    overheadPath: assetUrl('images/hero/spicy-tori-overhead.jpg'),
    pairingHint: 'Lengkapi tekstur dengan Nori Tempura atau Chikuwa.',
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
