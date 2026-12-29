export type MarbleChestStyleId = 'calacatta-white' | 'nero-dark' | 'checkered-occasions';
export type BundleSoapSize = 'small' | 'full' | 'mega';
export type BundleCandleLine = 'bright' | 'dark' | 'holiday';

export interface MarbleChestStyleOption {
  id: MarbleChestStyleId;
  defaultCandleLine: BundleCandleLine;
  nameEn: string;
  nameTh: string;
  stoneNoteEn: string;
  stoneNoteTh: string;
  basePriceThb: number;
  swatchHex: string;
  secondaryHex: string;
}

export const MARBLE_CHEST_OPTIONS: readonly MarbleChestStyleOption[] = [
  {
    id: 'calacatta-white',
    defaultCandleLine: 'bright',
    nameEn: 'Calacatta Ivory Marble Chest',
    nameTh: 'หีบหินอ่อนขาวคารารา (Bright Marble)',
    stoneNoteEn: 'Hand-carved white veined stone · Brass clasp · Natural loofah nest',
    stoneNoteTh: 'หินอ่อนขาวลายเส้นทองแกะสลัก · ตัวล็อกทองเหลือง · รังใยบวบธรรมชาติ',
    basePriceThb: 1250,
    swatchHex: '#F3ECE2',
    secondaryHex: '#D8C3A4',
  },
  {
    id: 'nero-dark',
    defaultCandleLine: 'dark',
    nameEn: 'Nero Marquina Obsidian Chest',
    nameTh: 'หีบหินอ่อนดำเนโร (Dark Obsidian)',
    stoneNoteEn: 'Smoky dark veined marble · Champagne brass inlay · Velvet tray',
    stoneNoteTh: 'หินอ่อนดำลายทอง · ฝังเส้นทองเหลืองแชมเปญ · ถาดกำมะหยี่',
    basePriceThb: 1350,
    swatchHex: '#252124',
    secondaryHex: '#C9A875',
  },
  {
    id: 'checkered-occasions',
    defaultCandleLine: 'holiday',
    nameEn: 'Grand Checkered Occasions Chest',
    nameTh: 'หีบหินอ่อนลายตารางเอ็กซ์คลูซีฟ (Grand Edition)',
    stoneNoteEn: 'Bespoke ivory & obsidian parquet marble · Ribbon gift seal',
    stoneNoteTh: 'หินอ่อนขาวสลับดำทรงตารางหรูหรา · ผูกริบบิ้นประทับตราสำหรับของขวัญ',
    basePriceThb: 1450,
    swatchHex: '#D9C8B4',
    secondaryHex: '#2B2528',
  },
];

export const BUNDLE_SOAP_SIZE_PRICE_THB: Record<BundleSoapSize, number> = {
  small: 600,
  full: 1000,
  mega: 2500,
};

export const BUNDLE_BATH_BOMB_THB = 750;
export const BUNDLE_CANDLE_THB = 850;
export const BUNDLE_LOOFAH_THB = 250;
export const BUNDLE_DISCOUNT_RATE = 0.15;
export const BUNDLE_FREE_SHIPPING_THRESHOLD_THB = 2000;

export interface BundlePricingInput {
  chestStyle: MarbleChestStyleId;
  soapPriceThb: number;
  bathBombPriceThb?: number;
  candlePriceThb?: number;
  loofahIncluded?: boolean;
}

export interface BundlePricingBreakdown {
  chestThb: number;
  soapThb: number;
  bathBombThb: number;
  candleThb: number;
  loofahThb: number;
  retailTotalThb: number;
  bundleDiscountThb: number;
  finalPriceThb: number;
  savingsPercent: number;
  qualifiesFreeShipping: boolean;
}

export function getMarbleChestOption(styleId: MarbleChestStyleId): MarbleChestStyleOption {
  return (
    MARBLE_CHEST_OPTIONS.find((opt) => opt.id === styleId) ?? MARBLE_CHEST_OPTIONS[0]
  );
}

export function calculateMarbleBundlePrice(input: BundlePricingInput): BundlePricingBreakdown {
  const chestOption = getMarbleChestOption(input.chestStyle);
  const chestThb = chestOption.basePriceThb;
  const soapThb = Math.max(0, Math.round(input.soapPriceThb));
  const bathBombThb = Math.max(0, Math.round(input.bathBombPriceThb ?? BUNDLE_BATH_BOMB_THB));
  const candleThb = Math.max(0, Math.round(input.candlePriceThb ?? BUNDLE_CANDLE_THB));
  const loofahThb = input.loofahIncluded === false ? 0 : BUNDLE_LOOFAH_THB;

  const retailTotalThb = chestThb + soapThb + bathBombThb + candleThb + loofahThb;
  const rawFinal = retailTotalThb * (1 - BUNDLE_DISCOUNT_RATE);
  // Round to nearest 10 THB for clean Thai luxury retail pricing
  const finalPriceThb = Math.round(rawFinal / 10) * 10;
  const bundleDiscountThb = Math.max(0, retailTotalThb - finalPriceThb);
  const savingsPercent =
    retailTotalThb > 0 ? Math.round((bundleDiscountThb / retailTotalThb) * 100) : 0;

  return {
    chestThb,
    soapThb,
    bathBombThb,
    candleThb,
    loofahThb,
    retailTotalThb,
    bundleDiscountThb,
    finalPriceThb,
    savingsPercent,
    qualifiesFreeShipping: finalPriceThb >= BUNDLE_FREE_SHIPPING_THRESHOLD_THB,
  };
}

export function sanitizeEngravingText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 36);
}

export interface BundleSelectionSummaryInput {
  chestStyle: MarbleChestStyleId;
  soapId: string;
  soapName: string;
  soapSize: BundleSoapSize;
  bathBombId: string;
  bathBombName: string;
  candleLine: BundleCandleLine;
  candleName: string;
  engravingText: string;
}

export interface FormattedBundleBagDetails {
  cartKey: string;
  editionId: string;
  name: string;
  scentName: string;
  giftNote?: string;
}

export function formatBundleBagDetails(
  selection: BundleSelectionSummaryInput,
  lang: 'th' | 'en',
): FormattedBundleBagDetails {
  const chest = getMarbleChestOption(selection.chestStyle);
  const cleanEngraving = sanitizeEngravingText(selection.engravingText);
  const sizeText =
    selection.soapSize === 'small'
      ? lang === 'th'
        ? '100g'
        : '100g'
      : selection.soapSize === 'mega'
        ? lang === 'th'
          ? 'ก้อนจัมโบ้ 500g'
          : '500g Grand Block'
        : lang === 'th'
          ? 'ก้อนเต็ม 200g'
          : '200g Full Bar';

  const chestTitle = lang === 'th' ? chest.nameTh : chest.nameEn;
  const name =
    lang === 'th'
      ? `เซ็ตหีบหินอ่อน 4 ชิ้น · ${chestTitle.split('(')[0].trim()}`
      : `4-Piece Marble Chest · ${chestTitle}`;

  const scentName = `${selection.soapName} (${sizeText}) + ${selection.bathBombName} + ${selection.candleName}`;
  const engravingSlug = cleanEngraving ? cleanEngraving.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-') : 'plain';
  const cartKey = `quartet__${selection.chestStyle}__${selection.soapId}__${selection.soapSize}__${selection.bathBombId}__${selection.candleLine}__${engravingSlug}`;

  return {
    cartKey,
    editionId: `quartet-${selection.chestStyle}`,
    name,
    scentName,
    giftNote: cleanEngraving || undefined,
  };
}
