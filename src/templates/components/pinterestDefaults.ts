import {
  PinterestProduct,
  PinterestProductLink,
  PinterestSiteData,
  PinterestStoreCode,
} from '@/types/event';

export const PINTEREST_STORE_CODES: readonly ('US' | 'IN' | 'BR' | 'MX')[] = [
  'US',
  'IN',
  'BR',
  'MX',
];

export const PINTEREST_ALL_COUNTRIES: readonly PinterestStoreCode[] = [
  'US',
  'IN',
  'BR',
  'MX',
  'ID',
];

export interface PinterestStoreInfo {
  code: PinterestStoreCode;
  flag: string;
  name: string;
  amazonName: string;
  domain: string;
  currency: 'USD' | 'INR' | 'BRL' | 'MXN';
  symbol: string;
  inLabel: string;
  note: string | null;
}

export const PINTEREST_STORES: Record<PinterestStoreCode, PinterestStoreInfo> = {
  US: {
    code: 'US',
    flag: '🇺🇸',
    name: 'United States',
    amazonName: 'Amazon US',
    domain: 'amazon.com',
    currency: 'USD',
    symbol: '$',
    inLabel: 'the US',
    note: null,
  },
  IN: {
    code: 'IN',
    flag: '🇮🇳',
    name: 'India',
    amazonName: 'Amazon India',
    domain: 'amazon.in',
    currency: 'INR',
    symbol: '₹',
    inLabel: 'India',
    note: null,
  },
  BR: {
    code: 'BR',
    flag: '🇧🇷',
    name: 'Brazil',
    amazonName: 'Amazon Brazil',
    domain: 'amazon.com.br',
    currency: 'BRL',
    symbol: 'R$',
    inLabel: 'Brazil',
    note: null,
  },
  MX: {
    code: 'MX',
    flag: '🇲🇽',
    name: 'Mexico',
    amazonName: 'Amazon Mexico',
    domain: 'amazon.com.mx',
    currency: 'MXN',
    symbol: 'MX$',
    inLabel: 'Mexico',
    note: null,
  },
  ID: {
    code: 'ID',
    flag: '🇮🇩',
    name: 'Indonesia',
    amazonName: 'Amazon US',
    domain: 'amazon.com',
    currency: 'USD',
    symbol: '$',
    inLabel: 'Indonesia',
    note: 'Opens Amazon US',
  },
};

const svgDataUri = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

// Crisp, deterministic studio product illustrations (100% offline-safe, replaceable with any URL or upload)
export const PRODUCT_ARTWORK = {
  walnutStand: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="100%" stop-color="#e2e8f0"/>
        </linearGradient>
        <linearGradient id="wood1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#5c3a21"/>
          <stop offset="50%" stop-color="#8b5a2b"/>
          <stop offset="100%" stop-color="#4e301a"/>
        </linearGradient>
      </defs>
      <rect width="640" height="640" fill="url(#bg1)"/>
      <ellipse cx="320" cy="480" rx="220" ry="26" fill="#94a3b8" opacity="0.28"/>
      <rect x="110" y="340" width="420" height="34" rx="8" fill="url(#wood1)"/>
      <rect x="148" y="374" width="28" height="90" rx="6" fill="#334155"/>
      <rect x="464" y="374" width="28" height="90" rx="6" fill="#334155"/>
      <rect x="190" y="130" width="260" height="175" rx="14" fill="#0f172a"/>
      <rect x="202" y="142" width="236" height="145" rx="8" fill="#1e293b"/>
      <circle cx="320" cy="214" r="34" fill="#f59e0b" opacity="0.9"/>
      <rect x="304" y="305" width="32" height="35" fill="#cbd5e1"/>
      <rect x="240" y="396" width="160" height="66" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
    </svg>
  `),
  ceramicTray: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <defs>
        <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fefce8"/>
          <stop offset="100%" stop-color="#f1f5f9"/>
        </linearGradient>
      </defs>
      <rect width="640" height="640" fill="url(#bg2)"/>
      <ellipse cx="320" cy="445" rx="210" ry="44" fill="#cbd5e1" opacity="0.5"/>
      <ellipse cx="320" cy="395" rx="200" ry="66" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="4"/>
      <ellipse cx="320" cy="382" rx="180" ry="52" fill="#ffffff"/>
      <circle cx="255" cy="368" r="28" fill="#f59e0b" opacity="0.85"/>
      <rect x="315" y="336" width="94" height="58" rx="14" fill="#0f172a"/>
      <circle cx="386" cy="240" r="56" fill="#fef3c7"/>
      <rect x="366" y="294" width="40" height="52" rx="8" fill="#d97706" opacity="0.3"/>
    </svg>
  `),
  linenThrow: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <defs>
        <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff1f2"/>
          <stop offset="100%" stop-color="#f8fafc"/>
        </linearGradient>
      </defs>
      <rect width="640" height="640" fill="url(#bg3)"/>
      <ellipse cx="320" cy="510" rx="210" ry="26" fill="#cbd5e1" opacity="0.45"/>
      <rect x="135" y="210" width="370" height="270" rx="26" fill="#e7e5e4" stroke="#d6d3d1" stroke-width="3"/>
      <rect x="155" y="170" width="330" height="260" rx="24" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="3"/>
      <path d="M180 230 H460 M180 270 H460 M180 310 H460 M180 350 H460" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="10 10"/>
      <rect x="195" y="135" width="250" height="120" rx="20" fill="#d6d3d1" opacity="0.55"/>
    </svg>
  `),
  bambooBox: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <rect width="640" height="640" fill="#f1f5f9"/>
      <ellipse cx="320" cy="495" rx="200" ry="24" fill="#94a3b8" opacity="0.3"/>
      <rect x="135" y="255" width="370" height="210" rx="18" fill="#1e293b"/>
      <rect x="125" y="220" width="390" height="52" rx="12" fill="#d97706"/>
      <rect x="155" y="232" width="330" height="26" rx="8" fill="#f59e0b" opacity="0.5"/>
      <path d="M210 220 C210 150, 260 150, 260 220" fill="none" stroke="#0f172a" stroke-width="10" stroke-linecap="round"/>
      <path d="M370 220 C370 140, 430 140, 430 220" fill="none" stroke="#e60023" stroke-width="10" stroke-linecap="round"/>
    </svg>
  `),
  sunsetLamp: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <defs>
        <radialGradient id="glow" cx="50%" cy="38%" r="48%">
          <stop offset="0%" stop-color="#fb923c" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#e60023" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="640" height="640" fill="#0f172a"/>
      <circle cx="320" cy="240" r="240" fill="url(#glow)"/>
      <circle cx="320" cy="235" r="78" fill="#fbbf24"/>
      <circle cx="320" cy="235" r="56" fill="#f97316"/>
      <rect x="310" y="305" width="20" height="190" rx="8" fill="#334155"/>
      <ellipse cx="320" cy="500" rx="95" ry="22" fill="#1e293b" stroke="#475569" stroke-width="3"/>
    </svg>
  `),
  kettle: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <rect width="640" height="640" fill="#f8fafc"/>
      <ellipse cx="320" cy="505" rx="185" ry="24" fill="#cbd5e1" opacity="0.5"/>
      <rect x="200" y="230" width="220" height="230" rx="28" fill="#0f172a"/>
      <rect x="240" y="198" width="140" height="32" rx="10" fill="#334155"/>
      <circle cx="310" cy="186" r="18" fill="#b45309"/>
      <path d="M200 390 C130 370, 125 260, 155 210" fill="none" stroke="#0f172a" stroke-width="22" stroke-linecap="round"/>
      <path d="M420 265 C485 265, 490 420, 420 425" fill="none" stroke="#334155" stroke-width="22" stroke-linecap="round"/>
      <rect x="220" y="468" width="180" height="24" rx="8" fill="#334155"/>
    </svg>
  `),
  keycaps: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <rect width="640" height="640" fill="#18181b"/>
      <rect x="90" y="210" width="460" height="220" rx="26" fill="#27272a" stroke="#3f3f46" stroke-width="4"/>
      <g fill="#f4f4f5">
        <rect x="120" y="242" width="54" height="48" rx="8"/>
        <rect x="184" y="242" width="54" height="48" rx="8"/>
        <rect x="248" y="242" width="54" height="48" rx="8"/>
        <rect x="312" y="242" width="54" height="48" rx="8"/>
        <rect x="376" y="242" width="54" height="48" rx="8"/>
        <rect x="440" y="242" width="80" height="48" rx="8" fill="#f59e0b"/>
        <rect x="120" y="300" width="76" height="48" rx="8" fill="#e60023"/>
        <rect x="206" y="300" width="54" height="48" rx="8"/>
        <rect x="270" y="300" width="54" height="48" rx="8"/>
        <rect x="334" y="300" width="54" height="48" rx="8"/>
        <rect x="398" y="300" width="122" height="48" rx="8"/>
        <rect x="120" y="358" width="90" height="44" rx="8"/>
        <rect x="220" y="358" width="200" height="44" rx="8" fill="#3f3f46"/>
        <rect x="430" y="358" width="90" height="44" rx="8"/>
      </g>
    </svg>
  `),
  feltMat: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
      <rect width="640" height="640" fill="#ecfeff"/>
      <rect x="88" y="190" width="464" height="270" rx="28" fill="#334155"/>
      <rect x="104" y="206" width="432" height="238" rx="20" fill="#475569"/>
      <rect x="150" y="245" width="210" height="135" rx="14" fill="#f8fafc"/>
      <circle cx="445" cy="312" r="46" fill="#0f172a"/>
      <circle cx="445" cy="312" r="20" fill="#f59e0b"/>
    </svg>
  `),
};

function makeLinks(
  slug: string,
  usd: number,
  options?: { inStockBR?: boolean; inStockMX?: boolean; inStockIN?: boolean; inStockUS?: boolean }
): Record<PinterestStoreCode, PinterestProductLink> {
  return {
    US: {
      countryCode: 'US',
      url: `https://www.amazon.com/s?k=${encodeURIComponent(slug.replace(/-/g, '+'))}`,
      price: usd,
      currency: 'USD',
      inStock: options?.inStockUS ?? true,
    },
    IN: {
      countryCode: 'IN',
      url: `https://www.amazon.in/s?k=${encodeURIComponent(slug.replace(/-/g, '+'))}`,
      price: Math.round(usd * 84),
      currency: 'INR',
      inStock: options?.inStockIN ?? true,
    },
    BR: {
      countryCode: 'BR',
      url: `https://www.amazon.com.br/s?k=${encodeURIComponent(slug.replace(/-/g, '+'))}`,
      price: Math.round(usd * 5.7),
      currency: 'BRL',
      inStock: options?.inStockBR ?? true,
    },
    MX: {
      countryCode: 'MX',
      url: `https://www.amazon.com.mx/s?k=${encodeURIComponent(slug.replace(/-/g, '+'))}`,
      price: Math.round(usd * 20),
      currency: 'MXN',
      inStock: options?.inStockMX ?? true,
    },
    ID: {
      countryCode: 'ID',
      url: `https://www.amazon.com/s?k=${encodeURIComponent(slug.replace(/-/g, '+'))}`,
      price: usd,
      currency: 'USD',
      inStock: options?.inStockUS ?? true,
    },
  };
}

export const DEFAULT_FREE_PRODUCTS: PinterestProduct[] = [
  {
    id: 'prod-walnut-stand',
    name: 'Solid Walnut Monitor Stand',
    slug: 'solid-walnut-monitor-stand',
    description:
      'Hand-finished American walnut desk riser with powder-coated steel legs and generous under-shelf storage for notebooks and accessories.',
    category: 'Workspace',
    boardName: 'Minimal Desk Setup',
    imageUrl: PRODUCT_ARTWORK.walnutStand,
    galleryUrls: [PRODUCT_ARTWORK.walnutStand, PRODUCT_ARTWORK.feltMat],
    badge: 'Pin Favorite',
    rating: 4.9,
    isFeatured: true,
    isPublished: true,
    links: makeLinks('solid-walnut-monitor-stand', 89),
  },
  {
    id: 'prod-ceramic-tray',
    name: 'Matte Ceramic Catchall Tray',
    slug: 'matte-ceramic-catchall-tray',
    description:
      'Minimalist stoneware desk valet tray for everyday keys, watches, earbuds, and desk stationery with a warm satin glaze.',
    category: 'Minimal Decor',
    boardName: 'Clean Entryway',
    imageUrl: PRODUCT_ARTWORK.ceramicTray,
    galleryUrls: [PRODUCT_ARTWORK.ceramicTray],
    badge: 'Trending',
    rating: 4.8,
    isFeatured: false,
    isPublished: true,
    links: makeLinks('matte-ceramic-catchall-tray', 29),
  },
  {
    id: 'prod-linen-throw',
    name: 'Woven Linen Throw Blanket',
    slug: 'woven-linen-throw-blanket',
    description:
      'Breathable stonewashed French flax linen blanket with soft fringe edges, tailored for neutral living rooms and reading corners.',
    category: 'Living',
    boardName: 'Cozy Neutrals',
    imageUrl: PRODUCT_ARTWORK.linenThrow,
    galleryUrls: [PRODUCT_ARTWORK.linenThrow],
    rating: 4.7,
    isFeatured: false,
    isPublished: true,
    links: makeLinks('woven-linen-throw-blanket', 54),
  },
  {
    id: 'prod-bamboo-box',
    name: 'Bamboo Cable Organizer Box',
    slug: 'bamboo-cable-organizer-box',
    description:
      'Conceals surge protectors, power strips, and tangled chargers behind a natural bamboo lid with dual side cable routing slots.',
    category: 'Workspace',
    boardName: 'Cable Management',
    imageUrl: PRODUCT_ARTWORK.bambooBox,
    galleryUrls: [PRODUCT_ARTWORK.bambooBox],
    rating: 4.6,
    isFeatured: false,
    isPublished: true,
    links: makeLinks('bamboo-cable-organizer-box', 34, { inStockMX: false }),
  },
];

export const DEFAULT_PRO_PRODUCTS: PinterestProduct[] = [
  ...DEFAULT_FREE_PRODUCTS,
  {
    id: 'prod-sunset-lamp',
    name: 'Ambient Sunset Halo Projector Lamp',
    slug: 'ambient-sunset-halo-projector-lamp',
    description:
      'Optical crystal halo lamp casting warm golden-hour & crimson gradients across studio walls. Aluminum weighted base with 360° swivel.',
    category: 'Lighting',
    boardName: 'Aesthetic Room Glow',
    imageUrl: PRODUCT_ARTWORK.sunsetLamp,
    galleryUrls: [PRODUCT_ARTWORK.sunsetLamp, PRODUCT_ARTWORK.ceramicTray],
    badge: 'Viral on Pinterest',
    rating: 5.0,
    isFeatured: true,
    isPublished: true,
    links: makeLinks('ambient-sunset-halo-projector-lamp', 39),
  },
  {
    id: 'prod-pourover-kettle',
    name: 'Matte Black Gooseneck Pour Kettle',
    slug: 'matte-black-gooseneck-pour-kettle',
    description:
      'Precision-balanced stainless gooseneck kettle with walnut handle accent for slow coffee rituals and clean kitchen countertops.',
    category: 'Kitchen',
    boardName: 'Morning Coffee Bar',
    imageUrl: PRODUCT_ARTWORK.kettle,
    galleryUrls: [PRODUCT_ARTWORK.kettle, PRODUCT_ARTWORK.linenThrow],
    badge: 'Editor Pick',
    rating: 4.9,
    isFeatured: false,
    isPublished: true,
    links: makeLinks('matte-black-gooseneck-pour-kettle', 68),
  },
  {
    id: 'prod-mech-keycaps',
    name: 'Studio PBT Mechanical Keycap Set',
    slug: 'studio-pbt-mechanical-keycap-set',
    description:
      'Thick 1.5mm dye-sublimated PBT keycaps in monochrome charcoal & amber accent legends. Compatible with 60%, 75%, and TKL keyboards.',
    category: 'Creator Gear',
    boardName: 'Minimal Desk Setup',
    imageUrl: PRODUCT_ARTWORK.keycaps,
    galleryUrls: [PRODUCT_ARTWORK.keycaps, PRODUCT_ARTWORK.walnutStand],
    badge: 'Top Converter',
    rating: 4.9,
    isFeatured: false,
    isPublished: true,
    links: makeLinks('studio-pbt-mechanical-keycap-set', 45),
  },
  {
    id: 'prod-felt-deskmat',
    name: 'Acoustic Merino Wool Felt Desk Mat',
    slug: 'acoustic-merino-wool-felt-desk-mat',
    description:
      'Extra-wide 90×40cm Merino felt desk pad with anti-slip backing that softens keyboard acoustics and frames your mouse & laptop.',
    category: 'Workspace',
    boardName: 'Minimal Desk Setup',
    imageUrl: PRODUCT_ARTWORK.feltMat,
    galleryUrls: [PRODUCT_ARTWORK.feltMat, PRODUCT_ARTWORK.walnutStand],
    badge: 'Best Value',
    rating: 4.8,
    isFeatured: false,
    isPublished: true,
    links: makeLinks('acoustic-merino-wool-felt-desk-mat', 32, { inStockBR: false }),
  },
];

export const DEFAULT_PINTEREST_FREE_DATA: PinterestSiteData = {
  variant: 'basic',
  brandName: 'AffHub × Amazon',
  heroBadge: 'Pinterest Affiliate Starter',
  heroTitle: 'Curated Amazon finds for your country.',
  heroSubtitle:
    'Clean multi-country storefront with automatic store currency, stock checks, and Pinterest Pin tracking.',
  primaryCtaText: 'Browse Products',
  secondaryCtaText: 'How it works',
  pinterestHandle: '@affhubfinds',
  defaultCountry: 'US',
  themeMode: 'light',
  accentColor: '#F59E0B',
  layoutStyle: 'grid',
  announcementEnabled: true,
  announcementText: 'Auto-localized Amazon pricing & stock for US, IN, BR, MX & ID.',
  showHowItWorks: true,
  showCountryShop: true,
  showSavedBoards: false,
  showDealBadges: false,
  aboutText:
    'Every product here is handpicked from trending Pinterest boards and routed to your local Amazon marketplace.',
  contactEmail: 'hello@affhub.store',
  disclosureText: 'As an Amazon Associate, we may earn from qualifying purchases.',
  affiliateTags: {
    US: 'affhub-us-20',
    IN: 'affhub-in-21',
    BR: 'affhub-br-20',
    MX: 'affhub-mx-20',
  },
  categories: ['Workspace', 'Minimal Decor', 'Living'],
  products: DEFAULT_FREE_PRODUCTS,
};

export const DEFAULT_PINTEREST_PRO_DATA: PinterestSiteData = {
  variant: 'pro',
  brandName: 'PinCraft Pro × Amazon',
  heroBadge: 'PRO AFFILIATE COMMERCE STUDIO',
  heroTitle: 'Viral Pinterest finds, routed to your local Amazon.',
  heroSubtitle:
    'Upgraded masonry storefront with saved Pinterest boards, multi-store stock intelligence, bulk CSV UTM builder & live click analytics.',
  primaryCtaText: 'Explore Trending Pins',
  secondaryCtaText: 'Open Analytics',
  pinterestHandle: '@pincraftstudio',
  defaultCountry: 'US',
  themeMode: 'obsidian',
  accentColor: '#E60023',
  layoutStyle: 'masonry',
  announcementEnabled: true,
  announcementText: '🔥 Live Multi-Country Store Routing + Pinterest Campaign Analytics Active',
  showHowItWorks: true,
  showCountryShop: true,
  showSavedBoards: true,
  showDealBadges: true,
  aboutText:
    'PinCraft Pro turns Pinterest discovery boards into a high-converting international storefront with real-time UTM attribution and board curation.',
  contactEmail: 'studio@pincraft.pro',
  disclosureText: 'As an Amazon Associate, we earn from qualifying purchases across US, IN, BR & MX stores.',
  affiliateTags: {
    US: 'pincraftpro-20',
    IN: 'pincraftpro-21',
    BR: 'pincraftpro-br-20',
    MX: 'pincraftpro-mx-20',
  },
  categories: ['Workspace', 'Minimal Decor', 'Living', 'Lighting', 'Kitchen', 'Creator Gear'],
  products: DEFAULT_PRO_PRODUCTS,
  analyticsSeries: [
    { day: 'Mon', views: 412, clicks: 68 },
    { day: 'Tue', views: 530, clicks: 94 },
    { day: 'Wed', views: 618, clicks: 112 },
    { day: 'Thu', views: 745, clicks: 141 },
    { day: 'Fri', views: 890, clicks: 176 },
    { day: 'Sat', views: 1120, clicks: 224 },
    { day: 'Sun', views: 1295, clicks: 263 },
  ],
  campaigns: [
    { campaign: 'minimal-desk-2026', content: 'hero-pin-1', views: 2410, clicks: 486, topCountry: 'US' },
    { campaign: 'aesthetic-glow-room', content: 'video-pin-2', views: 1840, clicks: 342, topCountry: 'IN' },
    { campaign: 'cozy-coffee-rituals', content: 'carousel-3', views: 980, clicks: 168, topCountry: 'BR' },
    { campaign: 'cable-clean-hacks', content: 'idea-pin-4', views: 640, clicks: 98, topCountry: 'MX' },
  ],
};

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function sanitizeCampaign(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '')
    .slice(0, 80);
}

export function formatPinterestPrice(
  amount: number | null | undefined,
  currency: string | null | undefined
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '';
  const code = currency || 'USD';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount}`;
  }
}

export function resolveProductLinkForCountry(
  product: PinterestProduct,
  country: PinterestStoreCode
): { storeCode: 'US' | 'IN' | 'BR' | 'MX'; link: PinterestProductLink } {
  if (country === 'ID') {
    const idLink = product.links.ID;
    const usLink = product.links.US;
    const chosen = idLink?.url ? idLink : usLink;
    return {
      storeCode: 'US',
      link: chosen || {
        countryCode: 'US',
        url: 'https://www.amazon.com',
        price: null,
        currency: 'USD',
        inStock: true,
      },
    };
  }
  const own = product.links[country];
  if (own && own.url) {
    return { storeCode: country, link: own };
  }
  return {
    storeCode: 'US',
    link: product.links.US || {
      countryCode: 'US',
      url: 'https://www.amazon.com',
      price: null,
      currency: 'USD',
      inStock: true,
    },
  };
}

export function appendAmazonAffiliateTag(rawUrl: string, tag?: string): string {
  const cleanTag = (tag || '').trim();
  const base = rawUrl && /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://www.amazon.com';
  if (!cleanTag) return base;
  try {
    const parsed = new URL(base);
    parsed.searchParams.set('tag', cleanTag);
    return parsed.toString();
  } catch {
    return base;
  }
}

export function buildPinterestSaveIntentUrl(opts: {
  pageUrl: string;
  imageUrl?: string;
  description: string;
}): string {
  const params = new URLSearchParams({
    url: opts.pageUrl,
    description: opts.description,
  });
  if (opts.imageUrl && /^https?:\/\//i.test(opts.imageUrl)) {
    params.set('media', opts.imageUrl);
  }
  return `https://www.pinterest.com/pin/create/button/?${params.toString()}`;
}

export function buildPinterestUtmUrl(opts: {
  baseUrl: string;
  slug: string;
  campaign: string;
  content?: string;
}): string {
  const cleanBase = (opts.baseUrl || 'https://affhub.store').replace(/\/+$/, '');
  const params = new URLSearchParams({
    utm_source: 'pinterest',
    utm_medium: 'social',
    utm_campaign: opts.campaign || 'spring-finds',
  });
  if (opts.content?.trim()) {
    params.set('utm_content', opts.content.trim());
  }
  return `${cleanBase}/products/${opts.slug}?${params.toString()}`;
}

export function buildBlankPinterestProduct(index: number): PinterestProduct {
  const name = `New Curated Find ${index}`;
  const slug = sanitizeSlug(name) || `product-${Date.now()}`;
  return {
    id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    slug,
    description: 'Describe why this product performs great on Pinterest and fits your audience.',
    category: 'Workspace',
    boardName: 'Featured Pins',
    imageUrl: PRODUCT_ARTWORK.walnutStand,
    galleryUrls: [PRODUCT_ARTWORK.walnutStand],
    badge: 'New Pin',
    rating: 4.9,
    isFeatured: false,
    isPublished: true,
    links: makeLinks(slug, 49),
  };
}
