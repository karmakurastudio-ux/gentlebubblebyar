import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  classifyInfusions,
  classifyScentMoods,
  classifySkinConcerns,
  countActiveDiscoveryFilters,
  filterDiscoveryItems,
  hasActiveDiscoveryFilters,
  type DiscoveryCatalogItem,
} from './catalogDiscovery';

const SAMPLE_ITEMS: DiscoveryCatalogItem[] = [
  {
    id: 'soap-mango',
    kind: 'soap',
    line: 'bright',
    nameEn: 'Alphonso Mango Vit-C Radiance Bar',
    nameTh: 'สบู่มะม่วงอัลฟองโซ วิตามินซี กระจ่างใส',
    subtitleEn: 'Sunlit Vitamin C Brightening',
    subtitleTh: 'ผิวกระจ่างใสด้วยวิตามินซี',
    scentText: 'Fresh Alphonso Mango & Sweet Citrus',
    benefitText: 'Vitamin C radiance brightening glow',
    ingredientsText: 'Alphonso Mango, Niacinamide, 24k Gold Leaf',
    priceThb: 1000,
    imageUrl: '/mango.jpg',
    fallbackGradient: 'linear-gradient(#fff, #eee)',
    concerns: classifySkinConcerns('Vitamin C radiance brightening glow Niacinamide'),
    moods: classifyScentMoods('Fresh Alphonso Mango & Sweet Citrus'),
    infusions: classifyInfusions('Alphonso Mango Vitamin C 24k Gold Leaf'),
    giftReady: false,
  },
  {
    id: 'soap-cacao-salt',
    kind: 'soap',
    line: 'dark',
    nameEn: 'Dead Sea Kelp & Dark Cacao Bar',
    nameTh: 'สบู่สาหร่ายเดดซี & ดาร์กโกโก้',
    subtitleEn: 'Mineral Detox Exfoliation',
    subtitleTh: 'ดีท็อกซ์เกลือทะเลเดดซี',
    scentText: 'Roasted Criollo Cacao & Sea Mineral',
    benefitText: 'Dead Sea mineral detox purifying exfoliating',
    ingredientsText: 'Dead Sea Salt, Sea Kelp, Criollo Cacao Butter',
    priceThb: 1000,
    imageUrl: '/cacao.jpg',
    fallbackGradient: 'linear-gradient(#222, #111)',
    concerns: classifySkinConcerns('Dead Sea mineral detox purifying exfoliating'),
    moods: classifyScentMoods('Roasted Criollo Cacao & Sea Mineral'),
    infusions: classifyInfusions('Dead Sea Salt, Sea Kelp, Mineral'),
    giftReady: false,
  },
  {
    id: 'bb-valentine-rose',
    kind: 'bath-bomb',
    line: 'holiday',
    nameEn: 'Damask Rose & Goat Milk Soak',
    nameTh: 'บาธบอมบ์กุหลาบดามัสก์ & น้ำนมแพะ',
    subtitleEn: 'Calming Barrier Milk Soak',
    subtitleTh: 'แช่ตัวผ่อนคลายและบำรุงเกราะป้องกันผิว',
    scentText: 'Damask Rose Petal & Champagne',
    benefitText: 'Calming soothing sensitive skin hydrating milk barrier',
    ingredientsText: 'Goat Milk, Damask Rose, 24K Rose Gold Leaf, Epsom Salt',
    priceThb: 750,
    imageUrl: '/rose.jpg',
    fallbackGradient: 'linear-gradient(#fdd, #fcc)',
    concerns: classifySkinConcerns('Calming soothing sensitive skin hydrating milk barrier'),
    moods: classifyScentMoods('Damask Rose Petal & Champagne'),
    infusions: classifyInfusions('24K Rose Gold Leaf, Epsom Salt'),
    giftReady: true,
  },
];

describe('catalogDiscovery pure logic', () => {
  it('classifies skin concerns, scent moods, and infusions accurately in EN and TH', () => {
    assert.ok(classifySkinConcerns('วิตามินซี ผิวกระจ่างใส').includes('brightening'));
    assert.ok(classifySkinConcerns('Goat milk barrier hydrating').includes('hydrating'));
    assert.ok(classifyScentMoods('Damask Rose & Jasmine').includes('floral'));
    assert.ok(classifyScentMoods('Dark Cacao & Espresso').includes('gourmand'));
    assert.ok(classifyInfusions('24K Rose Gold & Champagne').includes('gold-rose'));
    assert.ok(classifyInfusions('Dead Sea Salt & Sea Kelp').includes('mineral-salt'));
  });

  it('filters by multi-token bilingual search query', () => {
    const mangoMatches = filterDiscoveryItems(SAMPLE_ITEMS, {
      query: 'มะม่วง วิตามินซี',
      skinConcern: 'all',
      scentMood: 'all',
      kind: 'all',
    });
    assert.equal(mangoMatches.length, 1);
    assert.equal(mangoMatches[0].id, 'soap-mango');
  });

  it('combines kind, skin concern, scent mood, infusion, gift-ready, and price range filters', () => {
    const result = filterDiscoveryItems(SAMPLE_ITEMS, {
      query: '',
      skinConcern: 'calming',
      scentMood: 'floral',
      kind: 'bath-bomb',
      infusion: 'gold-rose',
      priceRange: 'under-900',
      giftReadyOnly: true,
    });
    assert.equal(result.length, 1);
    assert.equal(result[0].id, 'bb-valentine-rose');

    const priceBand = filterDiscoveryItems(SAMPLE_ITEMS, {
      query: '',
      skinConcern: 'all',
      scentMood: 'all',
      kind: 'all',
      priceRange: '900-1500',
    });
    assert.equal(priceBand.length, 2);
  });

  it('counts and detects active discovery filters accurately', () => {
    assert.equal(
      hasActiveDiscoveryFilters({
        query: '',
        skinConcern: 'all',
        scentMood: 'all',
        kind: 'all',
      }),
      false,
    );
    assert.equal(
      countActiveDiscoveryFilters({
        query: 'rose',
        skinConcern: 'calming',
        scentMood: 'all',
        kind: 'all',
        infusion: 'gold-rose',
        giftReadyOnly: true,
      }),
      4,
    );
  });
});
