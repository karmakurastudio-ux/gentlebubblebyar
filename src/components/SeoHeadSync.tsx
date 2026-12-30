import React, { useEffect } from 'react';
import type { ArtEraId } from '../data/memberVaultCatalog';

export type SeoCatalogMode = 'soaps' | 'bath-bombs' | 'fruit-duos' | 'category-2' | ArtEraId;

interface SeoHeadSyncProps {
  catalogMode: SeoCatalogMode;
  lang: 'th' | 'en';
}

interface ModeSeoMeta {
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  photoFilename: string;
  collectionNameEn: string;
  collectionNameTh: string;
}

const ORIGIN_URL = 'https://gentlebubblebyar.com';

const MODE_SEO_META: Record<SeoCatalogMode, ModeSeoMeta> = {
  soaps: {
    titleEn: 'GentleBubble by AR | 24K Gold Botanical Soaps & Bath Bombs',
    titleTh: 'GentleBubble by AR | สบู่ทองคำ 24K และบาธบอมบ์กรุงเทพฯ',
    descEn:
      'GentleBubble by AR Bangkok artisanal bath rituals: 24K gold botanical scrub soaps, whipped butter bars, mineral & vitamin bath bombs, and carved marble chests.',
    descTh:
      'สบู่ทำมือทองคำ 24K และครีมบัตเตอร์นุ่ม บาธบอมบ์เกลือแร่วิตามิน และหีบหินอ่อนแกะสลัก ตำรับงานคราฟต์อาบน้ำจากกรุงเทพฯ โดย GentleBubble by AR',
    photoFilename: '/og-preview.jpg',
    collectionNameEn: 'GentleBubble by AR 24K Gold Botanical Soaps & Whipped Butter Bars',
    collectionNameTh: 'คอลเลกชันสบู่ซิกเนเจอร์ทองคำ 24K และครีมบัตเตอร์นุ่ม',
  },
  'bath-bombs': {
    titleEn: 'Mineral & Vitamin Bath Bombs | GentleBubble by AR Bangkok',
    titleTh: 'บาธบอมบ์เกลือแร่และวิตามิน | GentleBubble by AR กรุงเทพฯ',
    descEn:
      'Shop GentleBubble by AR spiral-carved mineral & vitamin bath bombs infused with translucent bath salt crystals, botanical milks, and 24K gold flakes.',
    descTh:
      'บาธบอมบ์เกลือแร่และวิตามินแกะร่องเกลียวละลายนุ่ม ผสานผลึกเกลือแร่โปร่งแสง น้ำนมพฤกษศาสตร์ และทองคำ 24K เพื่อค่ำคืนอาบน้ำแสนผ่อนคลายจาก GentleBubble by AR',
    photoFilename: '/gallery-photos/bb2_bright_epsom_pink_salt_1794908944906.jpg',
    collectionNameEn: 'Mineral & Vitamin Crystal Bath Bombs',
    collectionNameTh: 'บาธบอมบ์ผลึกเกลือแร่และวิตามิน',
  },
  'fruit-duos': {
    titleEn: 'Fruit Duos & Dead Sea Scrub Soaps | GentleBubble by AR',
    titleTh: 'สบู่ฟรุ๊ตดูโอและโคลนทะเลเดดซี | GentleBubble by AR',
    descEn:
      'Alphonso mango, crimson strawberry, and mineral-rich Dead Sea mud with cacao poured into whipped butter scrub bars by GentleBubble by AR Bangkok.',
    descTh:
      'สบู่ทำมือมะม่วงอัลฟองโซ สตรอว์เบอร์รี่ และโคลนทะเลเดดซีคู่ดาร์กโกโก้ ผสานครีมบัตเตอร์นุ่มและร่องขัดผิวอย่างอ่อนโยน โดย GentleBubble by AR กรุงเทพฯ',
    photoFilename: '/gallery-photos/duo_alphonso_mango_bright_1795424502037.jpg',
    collectionNameEn: 'Fruit Duos & Dead Sea Whipped Butter Soaps',
    collectionNameTh: 'คอลเลกชันสบู่ฟรุ๊ตดูโอและแร่ธาตุทะเลเดดซี',
  },
  'category-2': {
    titleEn: 'Complete Botanical Soap & Bath Ritual Catalog | GentleBubble by AR',
    titleTh: 'คลังสบู่ทองคำ 24K และบาธบอมบ์ครบทุกสูตร | GentleBubble by AR',
    descEn:
      'Browse the complete GentleBubble by AR Bangkok library of 24K gold botanical soaps, whipped butter bars, vitamin bath bombs, and 4-piece marble chests.',
    descTh:
      'สำรวจคลังสบู่ทองคำ 24K สบู่ครีมบัตเตอร์ บาธบอมบ์เกลือแร่วิตามิน และเซตหีบหินอ่อน 4 ชิ้นครบทุกสูตรจาก GentleBubble by AR กรุงเทพฯ',
    photoFilename: '/gallery-photos/bright_half_yellow_pink_1796177568959.jpg',
    collectionNameEn: 'Complete Botanical Soap & Bath Bomb Catalog',
    collectionNameTh: 'คลังสบู่ทองคำ 24K และบาธบอมบ์ครบทุกสูตร',
  },
  medieval: {
    titleEn: 'Medieval Abbey Bath Rituals & Soaps | GentleBubble by AR',
    titleTh: 'คอลเลกชันศิลปะยุคกลาง สบู่ทองคำ 24K | GentleBubble by AR',
    descEn:
      'Candlelit abbey herbs, forest honey, and 24K gold botanical scrub soaps paired with mineral bath bombs in carved marble coffrets by GentleBubble by AR.',
    descTh:
      'กลิ่นสมุนไพรโบราณ น้ำผึ้งป่า และสบู่ทองคำ 24K จับคู่บาธบอมบ์เกลือแร่ในหีบหินอ่อนดำแกะสลัก ตำรับอาบน้ำโดย GentleBubble by AR กรุงเทพฯ',
    photoFilename: '/gallery-photos/case_dark_marble_loofah_1794827151204.jpg',
    collectionNameEn: 'Medieval Art Era Bath Rituals',
    collectionNameTh: 'คอลเลกชันศิลปะยุคกลาง',
  },
  renaissance: {
    titleEn: 'Renaissance Citrus & Marble Rituals | GentleBubble by AR',
    titleTh: 'คอลเลกชันศิลปะเรอเนซองส์ | GentleBubble by AR กรุงเทพฯ',
    descEn:
      'Sunlit citrus blossom, whipped almond butter bars, and 24K gold botanical soaps paired with mineral bath bombs and white marble chests by GentleBubble by AR.',
    descTh:
      'ความอ่อนโยนของดอกส้มอิตาเลียน สบู่ครีมบัตเตอร์อัลมอนด์ ทองคำ 24K และบาธบอมบ์เกลือแร่ในหีบหินอ่อนขาว โดย GentleBubble by AR กรุงเทพฯ',
    photoFilename: '/gallery-photos/candle_bright_mango_vitc_1795773094436.jpg',
    collectionNameEn: 'Renaissance Art Era Bath Rituals',
    collectionNameTh: 'คอลเลกชันศิลปะเรอเนซองส์',
  },
  baroque: {
    titleEn: 'Baroque Velvet & 24K Gold Scrub Soaps | GentleBubble by AR',
    titleTh: 'คอลเลกชันศิลปะบาโรก ทองคำ 24K | GentleBubble by AR',
    descEn:
      'Opulent gilded jasmine, roasted Arabica cacao butter bars, and 24K gold botanical scrub soaps crafted in Bangkok for unhurried evening bath rituals.',
    descTh:
      'ความหรูหราของดอกมะลิทองคำ สบู่เอสเปรสโซ่ดาร์กโกโก้ และสบู่ทองคำ 24K ที่รังสรรค์ขึ้นในกรุงเทพฯ เพื่อค่ำคืนอาบน้ำอันแสนพิเศษ',
    photoFilename: '/gallery-photos/tall_espresso_noir_1794830230537.jpg',
    collectionNameEn: 'Baroque Art Era Bath Rituals',
    collectionNameTh: 'คอลเลกชันศิลปะบาโรก',
  },
  romanticism: {
    titleEn: 'Romanticism Rose Dew & Butter Soaps | GentleBubble by AR',
    titleTh: 'คอลเลกชันศิลปะโรแมนติก กุหลาบดามัสก์ | GentleBubble by AR',
    descEn:
      'Dreamy Damascus rose milk, whipped butter bars, and 24K rose-gold botanical scrub soaps formulated for gentle sensitive skin care in Bangkok.',
    descTh:
      'ความหวานละมุนของนมกุหลาบดามัสก์ สบู่ครีมบัตเตอร์ และสบู่คริสตัลโรสโกลด์ 24K ที่ดูแลผิวบอบบางอย่างอ่อนโยน โดย GentleBubble by AR กรุงเทพฯ',
    photoFilename: '/gallery-photos/tall_valentine_rose_1794830285499.jpg',
    collectionNameEn: 'Romanticism Art Era Bath Rituals',
    collectionNameTh: 'คอลเลกชันศิลปะโรแมนติก',
  },
  enlightenment: {
    titleEn: 'Enlightenment White Tea Bath Rituals | GentleBubble by AR',
    titleTh: 'คอลเลกชันศิลปะภูมิธรรม ชาขาวมะลิ | GentleBubble by AR',
    descEn:
      'Lucid white tea mist, botanical whipped butter soaps, and mineral salt bath bombs in checkered marble coffrets by GentleBubble by AR Bangkok.',
    descTh:
      'ความสมดุลบริสุทธิ์ของใบชาขาว สบู่ครีมบัตเตอร์พฤกษศาสตร์ และบาธบอมบ์เกลือแร่ในหีบหินอ่อนลายตาราง โดย GentleBubble by AR กรุงเทพฯ',
    photoFilename: '/gallery-photos/case_checkered_occasions_loofah_1794827151713.jpg',
    collectionNameEn: 'Enlightenment Art Era Bath Rituals',
    collectionNameTh: 'คอลเลกชันศิลปะยุคภูมิธรรม',
  },
};

function upsertMetaTag(attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const SeoHeadSync: React.FC<SeoHeadSyncProps> = ({ catalogMode, lang }) => {
  useEffect(() => {
    const meta = MODE_SEO_META[catalogMode] ?? MODE_SEO_META.soaps;
    const title = lang === 'th' ? meta.titleTh : meta.titleEn;
    const description = lang === 'th' ? meta.descTh : meta.descEn;
    const canonicalUrl =
      catalogMode === 'soaps'
        ? `${ORIGIN_URL}/`
        : `${ORIGIN_URL}/?category=${encodeURIComponent(catalogMode)}`;
    const imageUrl = meta.photoFilename.startsWith('/')
      ? `${ORIGIN_URL}${meta.photoFilename}`
      : `${ORIGIN_URL}/gallery-photos/${meta.photoFilename}`;

    document.documentElement.lang = lang;
    document.title = title;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:locale', lang === 'th' ? 'th_TH' : 'en_US');
    upsertMetaTag('property', 'og:image', imageUrl);
    upsertMetaTag('property', 'og:image:secure_url', imageUrl);
    upsertMetaTag('property', 'og:image:alt', title);
    upsertMetaTag('property', 'og:image:width', meta.photoFilename === '/og-preview.jpg' ? '1200' : '1200');
    upsertMetaTag('property', 'og:image:height', meta.photoFilename === '/og-preview.jpg' ? '630' : '1200');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:image', imageUrl);
    upsertMetaTag('name', 'twitter:image:alt', title);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const ldScriptId = 'dynamic-collection-ldjson';
    let scriptEl = document.getElementById(ldScriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = ldScriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const structuredPayload = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#collection`,
      url: canonicalUrl,
      name: lang === 'th' ? meta.collectionNameTh : meta.collectionNameEn,
      description,
      inLanguage: lang === 'th' ? 'th-TH' : 'en-US',
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
        contentUrl: imageUrl,
        name: title,
        caption: description,
        copyrightHolder: {
          '@type': 'Organization',
          name: 'GentleBubble by AR',
        },
        creator: {
          '@type': 'Person',
          name: 'Archawee Ratchakom',
        },
      },
      isPartOf: {
        '@id': `${ORIGIN_URL}/#website`,
      },
    };

    scriptEl.textContent = JSON.stringify(structuredPayload);
  }, [catalogMode, lang]);

  return null;
};
