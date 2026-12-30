export type SkinConcernFilter =
  | 'all'
  | 'brightening'
  | 'hydrating'
  | 'exfoliating'
  | 'calming';

export type ScentMoodFilter =
  | 'all'
  | 'floral'
  | 'gourmand'
  | 'citrus-tea'
  | 'herbal-mineral';

export type CatalogKindFilter = 'all' | 'soap' | 'bath-bomb';

export type InfusionFilter =
  | 'all'
  | 'gold-yellow'
  | 'gold-rose'
  | 'mineral-salt'
  | 'vit-c';

export type PriceRangeFilter =
  | 'all'
  | 'under-900'
  | '900-1500'
  | '1500-plus';

export interface DiscoveryCatalogItem {
  id: string;
  kind: 'soap' | 'bath-bomb';
  line: 'dark' | 'bright' | 'holiday';
  nameEn: string;
  nameTh: string;
  subtitleEn: string;
  subtitleTh: string;
  scentText: string;
  benefitText: string;
  ingredientsText: string;
  priceThb: number;
  imageUrl: string;
  fallbackGradient: string;
  concerns: Exclude<SkinConcernFilter, 'all'>[];
  moods: Exclude<ScentMoodFilter, 'all'>[];
  infusions?: Exclude<InfusionFilter, 'all'>[];
  giftReady?: boolean;
}

export interface DiscoveryFilterCriteria {
  query: string;
  skinConcern: SkinConcernFilter;
  scentMood: ScentMoodFilter;
  kind: CatalogKindFilter;
  infusion?: InfusionFilter;
  priceRange?: PriceRangeFilter;
  giftReadyOnly?: boolean;
}

const CONCERN_PATTERNS: Record<Exclude<SkinConcernFilter, 'all'>, RegExp> = {
  brightening:
    /bright|vit[-\s]?c|vitamin\s*c|niacinamide|radiance|glow|resveratrol|wine|pomegranate|strawberry|mango|kojic|saffron|gold|ขาว|กระจ่างใส|วิตามินซี|เปล่งปลั่ง|ลดหมองคล้ำ/i,
  hydrating:
    /hydrat|moistur|barrier|milk|camel|goat|honey|oat|tremella|hyaluronic|shea|banana|yam|ceramide|cream|นุ่มชุ่มชื้น|เกราะป้องกันผิว|น้ำนม|น้ำผึ้ง|ชุ่มชื้น|อ่อนนุ่ม/i,
  exfoliating:
    /exfoliat|detox|purif|charcoal|salt|dead\s*sea|kelp|seaweed|coffee|espresso|konjac|clay|polish|mineral|ผลัดเซลล์|ดีท็อกซ์|เกลือ|ถ่าน|กาแฟ|สาหร่าย|สครับ/i,
  calming:
    /calm|sooth|sensitive|lavender|rose|chamomile|vetiver|matcha|ginseng|shiitake|epsom|relax|ปลอบประโลม|ผ่อนคลาย|อ่อนโยน|ผิวแพ้ง่าย|กุหลาบ|มัทฉะ|โสม|ลาเวนเดอร์/i,
};

const MOOD_PATTERNS: Record<Exclude<ScentMoodFilter, 'all'>, RegExp> = {
  floral:
    /rose|jasmine|petal|blossom|orchid|lavender|neroli|champagne|floral|lotus|กุหลาบ|มะลิ|ดอกไม้|ลาเวนเดอร์|แชมเปญ|บัว/i,
  gourmand:
    /cacao|choco|vanilla|honey|milk|banana|coffee|espresso|plum|wine|berry|strawberry|amber|caramel|โกโก้|ช็อกโกแลต|วานิลลา|น้ำผึ้ง|กาแฟ|ไวน์|สตรอว์เบอร์รี|อำพัน/i,
  'citrus-tea':
    /citrus|mango|mandarin|orange|bergamot|yuzu|matcha|green\s*tea|white\s*tea|lemongrass|lemon|mint|มะม่วง|ส้ม|ซิตรัส|มัทฉะ|ชาเขียว|ชาขาว|ตะไคร้/i,
  'herbal-mineral':
    /vetiver|ginseng|kelp|seaweed|dead\s*sea|salt|epsom|shiitake|garlic|herbal|mineral|wood|sage|โสม|สาหร่าย|เกลือ|แร่ธาตุ|สมุนไพร|เห็ด|หญ้าแฝก|ทะเล/i,
};

const INFUSION_PATTERNS: Record<Exclude<InfusionFilter, 'all'>, RegExp> = {
  'gold-yellow': /yellow\s*gold|24k\s*gold|gold\s*leaf|saffron|ทองคำเปลว|เยลโลว์โกลด์/i,
  'gold-rose': /rose\s*gold|pink\s*gold|rose\s*petal|champagne|โรสโกลด์/i,
  'mineral-salt': /dead\s*sea|himalayan|epsom|kelp|sea\s*salt|mineral|เกลือ|เดดซี|แร่ธาตุ/i,
  'vit-c': /vit[-\s]?c|vitamin\s*c|mango|strawberry|pomegranate|kojic|niacinamide|วิตามินซี/i,
};

export function classifySkinConcerns(text: string): Exclude<SkinConcernFilter, 'all'>[] {
  const matched: Exclude<SkinConcernFilter, 'all'>[] = [];
  (Object.keys(CONCERN_PATTERNS) as Array<Exclude<SkinConcernFilter, 'all'>>).forEach((key) => {
    if (CONCERN_PATTERNS[key].test(text)) {
      matched.push(key);
    }
  });
  return matched.length > 0 ? matched : ['hydrating'];
}

export function classifyScentMoods(text: string): Exclude<ScentMoodFilter, 'all'>[] {
  const matched: Exclude<ScentMoodFilter, 'all'>[] = [];
  (Object.keys(MOOD_PATTERNS) as Array<Exclude<ScentMoodFilter, 'all'>>).forEach((key) => {
    if (MOOD_PATTERNS[key].test(text)) {
      matched.push(key);
    }
  });
  return matched.length > 0 ? matched : ['herbal-mineral'];
}

export function classifyInfusions(text: string): Exclude<InfusionFilter, 'all'>[] {
  const matched: Exclude<InfusionFilter, 'all'>[] = [];
  (Object.keys(INFUSION_PATTERNS) as Array<Exclude<InfusionFilter, 'all'>>).forEach((key) => {
    if (INFUSION_PATTERNS[key].test(text)) {
      matched.push(key);
    }
  });
  return matched.length > 0 ? matched : ['gold-yellow'];
}

export function matchesPriceRange(priceThb: number, range: PriceRangeFilter = 'all'): boolean {
  if (range === 'under-900') return priceThb < 900;
  if (range === '900-1500') return priceThb >= 900 && priceThb <= 1500;
  if (range === '1500-plus') return priceThb > 1500;
  return true;
}

export function filterDiscoveryItems(
  items: readonly DiscoveryCatalogItem[],
  criteria: DiscoveryFilterCriteria,
): DiscoveryCatalogItem[] {
  const tokens = criteria.query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const infusion = criteria.infusion ?? 'all';
  const priceRange = criteria.priceRange ?? 'all';
  const giftReadyOnly = Boolean(criteria.giftReadyOnly);

  return items.filter((item) => {
    if (criteria.kind !== 'all' && item.kind !== criteria.kind) {
      return false;
    }

    if (criteria.skinConcern !== 'all' && !item.concerns.includes(criteria.skinConcern)) {
      return false;
    }

    if (criteria.scentMood !== 'all' && !item.moods.includes(criteria.scentMood)) {
      return false;
    }

    if (infusion !== 'all') {
      const itemInfusions =
        item.infusions ??
        classifyInfusions(`${item.nameEn} ${item.subtitleEn} ${item.ingredientsText} ${item.benefitText}`);
      if (!itemInfusions.includes(infusion)) {
        return false;
      }
    }

    if (!matchesPriceRange(item.priceThb, priceRange)) {
      return false;
    }

    if (giftReadyOnly && !(item.giftReady ?? item.line === 'holiday')) {
      return false;
    }

    if (tokens.length === 0) {
      return true;
    }

    const haystack = [
      item.nameEn,
      item.nameTh,
      item.subtitleEn,
      item.subtitleTh,
      item.scentText,
      item.benefitText,
      item.ingredientsText,
      item.line,
      item.kind === 'bath-bomb' ? 'bath bomb mineral soak บาธบอมบ์' : 'soap bar สบู่',
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

export function countActiveDiscoveryFilters(criteria: DiscoveryFilterCriteria): number {
  let count = 0;
  if (criteria.query.trim().length > 0) count += 1;
  if (criteria.skinConcern !== 'all') count += 1;
  if (criteria.scentMood !== 'all') count += 1;
  if (criteria.kind !== 'all') count += 1;
  if (criteria.infusion && criteria.infusion !== 'all') count += 1;
  if (criteria.priceRange && criteria.priceRange !== 'all') count += 1;
  if (criteria.giftReadyOnly) count += 1;
  return count;
}

export function hasActiveDiscoveryFilters(criteria: DiscoveryFilterCriteria): boolean {
  return countActiveDiscoveryFilters(criteria) > 0;
}
