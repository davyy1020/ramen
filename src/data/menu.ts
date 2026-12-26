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

export const CATEGORY_DISPLAY_LABELS: Readonly<Record<string, string>> = {
  Semua: 'Semua',
  Udon: 'Udon',
  Rice: 'Nasi',
  Tempura: 'Tempura',
  'Kids Menu': 'Menu Anak',
  'Bento Box': 'Bento Box',
  'Extra order': 'Pelengkap',
  Dessert: 'Penutup',
  Drinks: 'Minuman',
};

export function getCategoryDisplayLabel(category: string): string {
  return CATEGORY_DISPLAY_LABELS[category] ?? category;
}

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
  hasDedicatedPhoto: boolean;
}

export interface HeroSlide {
  id: string;
  item: MenuItem;
  /** Exact matching builder base ID when identical; null when dish has no 1:1 builder base */
  builderBaseId: string | null;
  indexLabel: string;
  shortLabel: string;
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
  displayName: string;
  officialUrl: string;
  note: string;
}> = [
  {
    name: 'Kids Menu',
    displayName: 'Menu Anak',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Porsi ramah anak di katalog resmi',
  },
  {
    name: 'Bento Box',
    displayName: 'Bento Box',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Paket praktis siap santap',
  },
  {
    name: 'Extra order',
    displayName: 'Pelengkap',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Tambahan kuah, telur, & pelengkap resmi',
  },
  {
    name: 'Dessert',
    displayName: 'Penutup',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Penutup manis khas Jepang',
  },
  {
    name: 'Drinks',
    displayName: 'Minuman',
    officialUrl: OFFICIAL_LINKS.menus,
    note: 'Ocha hangat/dingin & minuman penyegar',
  },
];

/**
 * Only dishes with genuine, distinct, verified visual assets are mapped to photographs.
 * Items without dedicated imagery (e.g., Beef Mala, Beef Croquette, Chikuwa Cheese)
 * never reuse misleading photos of unrelated dishes — they display an honest typographic
 * tile referencing the official menu page.
 */
const ITEM_VISUALS: Record<
  string,
  {
    imagePath?: string;
    overheadPath?: string;
    isolatedPngPath?: string;
    imageSource: string;
  }
> = {
  niku: {
    imagePath: assetUrl('images/hero/niku-udon-concept.png'),
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageSource: 'Visual studio konseptual khusus Niku Udon (bukan foto resmi menu)',
  },
  'beef-curry': {
    imagePath: assetUrl('images/hero/beef-curry-udon.jpg'),
    overheadPath: assetUrl('images/hero/beef-curry-overhead.jpg'),
    imageSource: 'Visual studio konseptual khusus Beef Curry Udon (bukan foto resmi menu)',
  },
  'chicken-katsu-curry': {
    imagePath: assetUrl('images/hero/chicken-katsu-curry-overhead.jpg'),
    overheadPath: assetUrl('images/hero/chicken-katsu-curry-overhead.jpg'),
    imageSource: 'Visual studio konseptual khusus Katsu Curry Udon (bukan foto resmi menu)',
  },
  'spicy-tori-baitan': {
    imagePath: assetUrl('images/hero/spicy-tori-baitan-udon.jpg'),
    overheadPath: assetUrl('images/hero/spicy-tori-overhead.jpg'),
    imageSource: 'Visual studio konseptual khusus Spicy Tori Baitan (bukan foto resmi menu)',
  },
  kake: {
    imagePath: assetUrl('images/hero/kake-udon-overhead.jpg'),
    overheadPath: assetUrl('images/hero/kake-udon-overhead.jpg'),
    imageSource: 'Visual studio konseptual khusus Kake Udon (bukan foto resmi menu)',
  },
  'tori-baitan': {
    imagePath: assetUrl('images/hero/tori-baitan-overhead.jpg'),
    overheadPath: assetUrl('images/hero/tori-baitan-overhead.jpg'),
    imageSource: 'Visual studio konseptual khusus Tori Baitan Udon (bukan foto resmi menu)',
  },
  'ebi-tempura': {
    imagePath: assetUrl('images/ingredients/ebi-tempura.png'),
    isolatedPngPath: assetUrl('images/ingredients/ebi-tempura.png'),
    imageSource: 'Potongan PNG transparan konseptual Ebi Tempura (bukan foto resmi menu)',
  },
  'chicken-katsu': {
    imagePath: assetUrl('images/ingredients/chicken-katsu.png'),
    isolatedPngPath: assetUrl('images/ingredients/chicken-katsu.png'),
    imageSource: 'Potongan PNG transparan konseptual Chicken Katsu (bukan foto resmi menu)',
  },
  'nori-tempura': {
    imagePath: assetUrl('images/ingredients/nori-tempura.png'),
    isolatedPngPath: assetUrl('images/ingredients/nori-tempura.png'),
    imageSource: 'Potongan PNG transparan konseptual Nori Tempura (bukan foto resmi menu)',
  },
  'kakiage-tempura': {
    imagePath: assetUrl('images/ingredients/kakiage-tempura.png'),
    isolatedPngPath: assetUrl('images/ingredients/kakiage-tempura.png'),
    imageSource: 'Potongan PNG transparan konseptual Kakiage Tempura (bukan foto resmi menu)',
  },
  chikuwa: {
    imagePath: assetUrl('images/ingredients/chikuwa.png'),
    isolatedPngPath: assetUrl('images/ingredients/chikuwa.png'),
    imageSource: 'Potongan PNG transparan konseptual Chikuwa (bukan foto resmi menu)',
  },
  'sukiyaki-beef-rice': {
    imagePath: assetUrl('images/menu/rice-donburi-concept.jpg'),
    imageSource: 'Visual ilustrasi konseptual donburi daging sapi (bukan foto resmi menu)',
  },
};

export const MENU_ITEMS: MenuItem[] = rawMenuData.items.map((raw) => {
  const category = raw.category as Category;
  const visual = ITEM_VISUALS[raw.id];
  return {
    id: raw.id,
    name: raw.name,
    category,
    description: raw.description,
    priceIdr: raw.priceIdr,
    availability: 'check_official',
    officialUrl: raw.officialUrl,
    imagePath: visual?.imagePath,
    overheadPath: visual?.overheadPath,
    isolatedPngPath: visual?.isolatedPngPath,
    imageSource:
      visual?.imageSource ??
      'Foto khusus hidangan ini belum tersedia — merujuk deskripsi & tautan resmi',
    imageIsIllustrative: true,
    hasDedicatedPhoto: Boolean(visual),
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
 * Explicitly labeled illustrative demo toppings, garnishes, and sauces for the V12 builder.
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
    hasDedicatedPhoto: true,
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
    hasDedicatedPhoto: true,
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
    imageSource: 'Ilustrasi prosedural demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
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
    hasDedicatedPhoto: true,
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
    imageSource: 'Ilustrasi prosedural demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#E3B258',
  },
  {
    id: 'demo-wakame',
    name: 'Wakame',
    category: 'Extra order',
    description: 'Rumput laut wakame segar berkilau (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Ilustrasi prosedural demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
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
    imageSource: 'Ilustrasi prosedural demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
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
    imageSource: 'Ilustrasi prosedural demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#C42B22',
  },
  {
    id: 'demo-nori-strips',
    name: 'Nori Iris',
    category: 'Extra order',
    description: 'Serpihan rumput laut panggang halus (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Ilustrasi prosedural demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
    builderTab: 'garnish',
    visualKind: 'garnish-svg',
    accentColor: '#1E2822',
  },

  // SAUS tab (thick dipping sauces route to ceramic cups; chili oil renders as translucent broth droplets)
  {
    id: 'demo-spicy-mayo',
    name: 'Spicy Mayo',
    category: 'Extra order',
    description: 'Saus mayones pedas di wadah cocol keramik (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Ilustrasi wadah saus demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#E87344',
  },
  {
    id: 'demo-tartar-mayo',
    name: 'Tartar Mayo',
    category: 'Extra order',
    description: 'Saus tartar creamy lembut di wadah cocol keramik (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Ilustrasi wadah saus demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#F6ECD4',
  },
  {
    id: 'demo-abura-sauce',
    name: 'Abura Sauce',
    category: 'Extra order',
    description: 'Saus abura gurih manis di wadah cocol keramik (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Ilustrasi wadah saus demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
    builderTab: 'saus',
    visualKind: 'sauce-svg',
    accentColor: '#5B2B15',
  },
  {
    id: 'demo-chili-oil',
    name: 'Rayu Chili Oil',
    category: 'Extra order',
    description: 'Tetesan minyak cabai Jepang transparan di permukaan kuah (simulasi visual).',
    priceIdr: null,
    availability: 'check_official',
    officialUrl: OFFICIAL_LINKS.menus,
    imageSource: 'Ilustrasi minyak kuah demo',
    imageIsIllustrative: true,
    hasDedicatedPhoto: false,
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

export const BUILDER_DEMO_PRESET = {
  baseId: 'kake',
  sideIds: ['demo-negi', 'demo-tenkasu', 'ebi-tempura'] as const,
  label: 'Coba kombinasi: Kake + Daun Bawang + Tenkasu + Ebi',
};

/**
 * V12 Five Featured Hero Dishes — EVERY slide uses its own 100% unique, un-tinted
 * overhead photograph (zero duplicated food photography, zero red-washed Niku!).
 * Explicit builderBaseId links each slide accurately to the Builder without silent mismatches.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'niku',
    item: MENU_BY_ID.get('niku')!,
    builderBaseId: 'niku',
    indexLabel: '01',
    shortLabel: 'Niku',
    categoryTag: 'SANUKI DASHI · SUKIYAKI',
    headline: 'Niku Udon',
    subcopy:
      'Udon kenyal buatan tangan dalam kuah kake dashi hangat dengan irisan daging sapi sukiyaki manis gurih.',
    flavorNote: 'Hangat · Dashi bersih · Sukiyaki manis gurih',
    overheadPath: assetUrl('images/hero/niku-udon-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Niku Udon dengan daging sapi sukiyaki dan daun bawang segar',
    accentHue: '#AD1823',
  },
  {
    id: 'beef-curry',
    item: MENU_BY_ID.get('beef-curry')!,
    builderBaseId: 'beef-curry',
    indexLabel: '02',
    shortLabel: 'Beef Curry',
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
    builderBaseId: null,
    indexLabel: '03',
    shortLabel: 'Spicy Tori',
    categoryTag: 'KALDU AYAM · PEDAS HANGAT',
    headline: 'Spicy Tori Baitan',
    subcopy:
      'Kaldu ayam creamy yang kaya rasa berlapis minyak cabai pedas hangat, potongan ayam berbumbu, dan jamur.',
    flavorNote: 'Creamy · Pedas hangat · Kaldu ayam gurih',
    overheadPath: assetUrl('images/hero/spicy-tori-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Spicy Tori Baitan Udon dengan kaldu ayam pedas, ayam panggang, dan jamur',
    accentHue: '#A8321A',
  },
  {
    id: 'tori-baitan',
    item: MENU_BY_ID.get('tori-baitan')!,
    builderBaseId: 'tori-baitan',
    indexLabel: '04',
    shortLabel: 'Tori Baitan',
    categoryTag: 'KALDU AYAM · GURIH LEMBUT',
    headline: 'Tori Baitan Udon',
    subcopy:
      'Kuah kaldu ayam gurih yang lembut menyatu dengan bola ayam panggang, wijen sangrai, dan daun bawang.',
    flavorNote: 'Gurih lembut · Kaldu ayam · Bola ayam panggang',
    overheadPath: assetUrl('images/hero/tori-baitan-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Tori Baitan Udon dengan kuah ayam creamy, bola ayam panggang, dan wijen',
    accentHue: '#7D222B',
  },
  {
    id: 'chicken-katsu-curry',
    item: MENU_BY_ID.get('chicken-katsu-curry')!,
    builderBaseId: null,
    indexLabel: '05',
    shortLabel: 'Katsu Curry',
    categoryTag: 'KATSU RENYAH · KARI JEPANG',
    headline: 'Katsu Curry Udon',
    subcopy:
      'Potongan chicken katsu renyah keemasan disajikan di atas udon kenyal dan kuah kari Jepang hangat.',
    flavorNote: 'Renyah · Kari pekat · Gurih memuaskan',
    overheadPath: assetUrl('images/hero/chicken-katsu-curry-overhead.jpg'),
    imageAlt:
      'Mangkuk keramik biru-putih berisi Chicken Katsu Curry Udon dengan potongan katsu renyah keemasan',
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
    const displayCat = getCategoryDisplayLabel(item.category).toLowerCase();
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      displayCat.includes(normalizedQuery)
    );
  });
}
