import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  classifyScentMoods,
  classifySkinConcerns,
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
    ingredientsText: 'Goat Milk, Damask Rose, Epsom Salt',
    priceThb: 750,
    imageUrl: '/rose.jpg',
    fallbackGradient: 'linear-gradient(#fdd, #fcc)',
    concerns: classifySkinConcerns('Calming soothing sensitive skin hydrating milk barrier'),
    moods: classifyScentMoods('Damask Rose Petal & Champagne'),
  },
];

describe('catalogDiscovery pure logic', () => {
  it('classifies skin concerns and scent moods accurately in EN and TH', () => {
    assert.ok(classifySkinConcerns('วิตามินซี ผิวกระจ่างใส').includes('brightening'));
    assert.ok(classifySkinConcerns('Goat milk barrier hydrating').includes('hydrating'));
    assert.ok(classifyScentMoods('Damask Rose & Jasmine').includes('floral'));
    assert.ok(classifyScentMoods('Dark Cacao & Espresso').includes('gourmand'));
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

  it('combines kind, skin concern, and scent mood filters', () => {
    const result = filterDiscoveryItems(SAMPLE_ITEMS, {
      query: '',
      skinConcern: 'calming',
      scentMood: 'floral',
      kind: 'bath-bomb',
    });
    assert.equal(result.length, 1);
    assert.equal(result[0].id, 'bb-valentine-rose');

    const empty = filterDiscoveryItems(SAMPLE_ITEMS, {
      query: '',
      skinConcern: 'brightening',
      scentMood: 'gourmand',
      kind: 'bath-bomb',
    });
    assert.equal(empty.length, 0);
  });

  it('detects active discovery filters accurately', () => {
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
      hasActiveDiscoveryFilters({
        query: 'rose',
        skinConcern: 'all',
        scentMood: 'all',
        kind: 'all',
      }),
      true,
    );
  });
});
