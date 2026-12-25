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

export interface BuilderIngredientItem extends MenuItem {
  builderTab: 'topping' | 'tempura' | 'garnish' | 'saus';
  visualKind: 'png' | 'garnish-svg' | 'sauce-svg';
  accentColor?: string;
}

export const BUILDER_SIDE_ITEMS: BuilderIngredientItem[] = BUILDER_SIDE_IDS.flatMap((id) => {
  const item = MENU_BY_ID.get(id);
  if (!item) return [];
  const mapped: BuilderIngredientItem = {
    ...item,
    builderTab: 'tempura',
    visualKind: 'png',
  };
  return [mapped];
});

/**
 * Explicitly labeled illustrative demo toppings, garnishes, and sauces for the V11 builder.
 * Kept strictly separate from verified official MENU_ITEMS.
 */
export const BUILDER_DEMO_GARNISH_ITEMS: BuilderIngredientItem[] = [
  // TOPPING tab
  {
    id: 'demo-beef-sukiyaki',
    name: 'Beef Sukiyaki',
    category: 'Extra order',
    description: 'Irisan daging sapi sukiyaki manis gurih (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imagePath: assetUrl('images/ingredients/beef-sukiyaki.png'),
    isolatedPngPath: assetUrl('images/ingredients/beef-sukiyaki.png'),
    imageSource: 'Topping ilustratif demo (bukan add-on resmi)',
    imageIsIllustrative: true,
    builderTab: 'topping',
    visualKind: 'png',
  },
  {
    id: 'demo-soft-egg',
    name: 'Ajitama',
    category: 'Extra order',
    description: 'Telur setengah matang ala Jepang (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imagePath: assetUrl('images/ingredients/soft-egg.png'),
    isolatedPngPath: assetUrl('images/ingredients/soft-egg.png'),
    imageSource: 'Topping ilustratif demo (bukan add-on resmi)',
    imageIsIllustrative: true,
    builderTab: 'topping',
    visualKind: 'png',
  },
  {
    id: 'demo-bawang-sukiyaki',
    name: 'Bawang Sukiyaki',
    category: 'Extra order',
    description: 'Tumisan bawang bombay manis gurih (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Topping ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'topping',
    visualKind: 'garnish-svg',
    accentColor: '#A66B36',
  },

  // GARNISH tab
  {
    id: 'demo-negi',
    name: 'Daun Bawang',
    category: 'Extra order',
    description: 'Irisan daun bawang segar (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imagePath: assetUrl('images/ingredients/negi-scallions.png'),
    isolatedPngPath: assetUrl('images/ingredients/negi-scallions.png'),
    imageSource: 'Garnish ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'garnish',
    visualKind: 'png',
  },
  {
    id: 'demo-tenkasu',
    name: 'Tenkasu',
    category: 'Extra order',
    description: 'Remahan tepung tempura renyah keemasan (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Garnish ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#E3B258',
  },
  {
    id: 'demo-wakame',
    name: 'Wakame',
    category: 'Extra order',
    description: 'Rumput laut wakame segar (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Garnish ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#2B4F33',
  },
  {
    id: 'demo-sesame',
    name: 'Wijen Sangrai',
    category: 'Extra order',
    description: 'Taburan wijen putih & hitam sangrai (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Garnish ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#E6D2A8',
  },
  {
    id: 'demo-chili-powder',
    name: 'Bubuk Cabai',
    category: 'Extra order',
    description: 'Taburan shichimi togarashi pedas aromatik (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Garnish ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#C42B22',
  },
  {
    id: 'demo-nori-strips',
    name: 'Nori Iris',
    category: 'Extra order',
    description: 'Potongan rumput laut panggang halus (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Garnish ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#1E2822',
  },

  // SAUS tab
  {
    id: 'demo-spicy-mayo',
    name: 'Spicy Mayo',
    category: 'Extra order',
    description: 'Saus mayones pedas creamy (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Saus ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#E87344',
  },
  {
    id: 'demo-tartar-mayo',
    name: 'Tartar Mayo',
    category: 'Extra order',
    description: 'Saus tartar creamy lembut (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Saus ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#F6ECD4',
  },
  {
    id: 'demo-abura-sauce',
    name: 'Abura Sauce',
    category: 'Extra order',
    description: 'Saus abura gurih manis aromatik (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Saus ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#5B2B15',
  },
  {
    id: 'demo-chili-oil',
    name: 'Rayu Chili Oil',
    category: 'Extra order',
    description: 'Minyak cabai Jepang pedas harum (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Saus ilustratif demo',
    imageIsIllustrative: true,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#C2241B',
  },
];

export const ALL_BUILDER_ITEMS: BuilderIngredientItem[] = [
  ...BUILDER_SIDE_ITEMS,
  ...BUILDER_DEMO_GARNISH_ITEMS,
];

export const BUILDER_DEMO_GARNISH_IDS: readonly string[] =
  BUILDER_DEMO_GARNISH_ITEMS.map((item) => item.id);

const ALL_BUILDER_INGREDIENTS_BY_ID: ReadonlyMap<string, BuilderIngredientItem> = new Map(
  ALL_BUILDER_ITEMS.map((item) => [item.id, item] as const),
);

export function getBuilderIngredientById(id: string): BuilderIngredientItem | undefined {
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
      'Udon kenyal buatan tangan dalam kuah kake dashi hangat dan irisan daging sapi sukiyaki manis gurih.',
    flavorNote: 'Hangat · Dashi bersih · Sukiyaki manis gurih',
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Niku Udon dengan daging sapi sukiyaki dan daun bawang',
    accentHue: '#B71926',
  },
  {
    id: 'beef-curry',
    item: MENU_BY_ID.get('beef-curry')!,
    indexLabel: '02',
    categoryTag: 'KARI JEPANG · REMPAH HANGAT',
    headline: 'Beef Curry Udon',
    subcopy:
      'Kuah kari Jepang pekat beraroma rempah lembut menyelimuti helai udon tebal dan daging sapi sukiyaki.',
    flavorNote: 'Pekat · Aromatik · Mengenyangkan',
    overheadPath: assetUrl('images/hero/beef-curry-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Beef Curry Udon dengan kuah kari Jepang keemasan',
    accentHue: '#9B5616',
  },
  {
    id: 'spicy-tori-baitan',
    item: MENU_BY_ID.get('spicy-tori-baitan')!,
    indexLabel: '03',
    categoryTag: 'KALDU AYAM · PEDAS HANGAT',
    headline: 'Spicy Tori Baitan',
    subcopy:
      'Kaldu ayam creamy yang kaya rasa berlapis minyak cabai pedas hangat, potongan ayam berbumbu, dan jamur.',
    flavorNote: 'Creamy · Pedas hangat · Kaldu ayam gurih',
    overheadPath: assetUrl('images/hero/spicy-tori-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Spicy Tori Baitan Udon dengan kaldu ayam pedas dan jamur',
    accentHue: '#A8321A',
  },
  {
    id: 'beef-mala',
    item: MENU_BY_ID.get('beef-mala')!,
    indexLabel: '04',
    categoryTag: 'MALA PEDAS · SAPI SUKIYAKI',
    headline: 'Beef Mala Udon',
    subcopy:
      'Sensasi kuah mala merah beraroma rempah pedas memikat berpadu udon kenyal dan irisan daging sapi.',
    flavorNote: 'Pedas mala · Aromatik · Berkarakter',
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Beef Mala Udon berkuah merah pedas dengan daging sapi',
    accentHue: '#790F18',
  },
  {
    id: 'chicken-katsu-curry',
    item: MENU_BY_ID.get('chicken-katsu-curry')!,
    indexLabel: '05',
    categoryTag: 'KATSU RENYAH · KARI JEPANG',
    headline: 'Katsu Curry Udon',
    subcopy:
      'Potongan chicken katsu renyah keemasan disajikan di atas udon kenyal dan kuah kari Jepang hangat.',
    flavorNote: 'Renyah · Kari pekat · Gurih memuaskan',
    overheadPath: assetUrl('images/hero/chicken-katsu-curry-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Chicken Katsu Curry Udon dengan potongan katsu renyah',
    accentHue: '#8D5B15',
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
