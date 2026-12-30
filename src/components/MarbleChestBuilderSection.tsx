import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  Gift,
  PenTool,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import caseBrightMarbleImg from '../assets/images/case_bright_marble_loofah_1794827149643.jpg';
import caseDarkMarbleImg from '../assets/images/case_dark_marble_loofah_1794827151204.jpg';
import caseCheckeredMarbleImg from '../assets/images/case_checkered_occasions_loofah_1794827151713.jpg';
import { ALL_SOAP_CREATIONS, formatThb, SOAP_PRICE_TIERS } from '../data/soaps';
import { ALL_BATH_BOMBS, BATH_BOMB_PRICE_TIERS } from '../data/bathBombs';
import { AROMATIC_CANDLE_BY_LINE } from '../data/aromaticCandles';
import { useLanguage } from '../data/i18n';
import { ResilientImage } from './ResilientImage';
import { MarbleEngravingPreview } from './MarbleEngravingPreview';
import type { BagItem } from './BagWorkspace';
import {
  BUNDLE_CANDLE_THB,
  BUNDLE_LOOFAH_THB,
  calculateMarbleBundlePrice,
  formatBundleBagDetails,
  getMarbleChestOption,
  MARBLE_CHEST_OPTIONS,
  sanitizeEngravingText,
  type BundleCandleLine,
  type BundleSoapSize,
  type MarbleChestStyleId,
} from '../utils/bundleBuilder';

interface MarbleChestBuilderSectionProps {
  accentHex: string;
  accentTextHex?: string;
  onAddCustomBundleToBag: (item: BagItem) => void;
  onOpenBagDrawer?: () => void;
}

const CHEST_IMAGES: Record<MarbleChestStyleId, string> = {
  'calacatta-white': caseBrightMarbleImg,
  'nero-dark': caseDarkMarbleImg,
  'checkered-occasions': caseCheckeredMarbleImg,
};

export const MarbleChestBuilderSection: React.FC<MarbleChestBuilderSectionProps> = ({
  accentHex,
  accentTextHex = '#FFFFFF',
  onAddCustomBundleToBag,
  onOpenBagDrawer,
}) => {
  const { lang, getSoapDisplay } = useLanguage();

  const [chestStyle, setChestStyle] = useState<MarbleChestStyleId>('calacatta-white');
  const [soapLineFilter, setSoapLineFilter] = useState<'bright' | 'dark' | 'holiday'>('bright');
  const [selectedSoapId, setSelectedSoapId] = useState<string>(ALL_SOAP_CREATIONS[0]?.id ?? '');
  const [soapSize, setSoapSize] = useState<BundleSoapSize>('full');
  const [selectedBombId, setSelectedBombId] = useState<string>(ALL_BATH_BOMBS[0]?.id ?? '');
  const [candleLine, setCandleLine] = useState<BundleCandleLine>('bright');
  const [engravingEnabled, setEngravingEnabled] = useState<boolean>(true);
  const [engravingText, setEngravingText] = useState<string>('GENTLEBUBBLE BY AR');
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const visibleSoaps = useMemo(
    () => ALL_SOAP_CREATIONS.filter((s) => s.line === soapLineFilter).slice(0, 8),
    [soapLineFilter],
  );

  const visibleBombs = useMemo(
    () => ALL_BATH_BOMBS.filter((b) => b.line === soapLineFilter).slice(0, 6),
    [soapLineFilter],
  );

  const selectedSoap = useMemo(
    () => ALL_SOAP_CREATIONS.find((s) => s.id === selectedSoapId) ?? ALL_SOAP_CREATIONS[0],
    [selectedSoapId],
  );

  const selectedBomb = useMemo(
    () => ALL_BATH_BOMBS.find((b) => b.id === selectedBombId) ?? ALL_BATH_BOMBS[0],
    [selectedBombId],
  );

  const selectedCandle = AROMATIC_CANDLE_BY_LINE[candleLine];
  const selectedChest = getMarbleChestOption(chestStyle);

  const soapUnitPrice = useMemo(() => {
    if (!selectedSoap) return SOAP_PRICE_TIERS.full;
    if (soapSize === 'small') return selectedSoap.slice100gUsd;
    if (soapSize === 'mega') return selectedSoap.hugeBlockThb ?? SOAP_PRICE_TIERS.mega;
    return selectedSoap.priceUsd;
  }, [selectedSoap, soapSize]);

  const pricing = useMemo(
    () =>
      calculateMarbleBundlePrice({
        chestStyle,
        soapPriceThb: soapUnitPrice,
        bathBombPriceThb: BATH_BOMB_PRICE_TIERS.single,
        candlePriceThb: BUNDLE_CANDLE_THB,
        loofahIncluded: true,
      }),
    [chestStyle, soapUnitPrice],
  );

  const handleSelectChestStyle = (styleId: MarbleChestStyleId) => {
    setChestStyle(styleId);
    const opt = getMarbleChestOption(styleId);
    setCandleLine(opt.defaultCandleLine);
    setSoapLineFilter(opt.defaultCandleLine);
    const matchedSoap = ALL_SOAP_CREATIONS.find((s) => s.line === opt.defaultCandleLine);
    const matchedBomb = ALL_BATH_BOMBS.find((b) => b.line === opt.defaultCandleLine);
    if (matchedSoap) setSelectedSoapId(matchedSoap.id);
    if (matchedBomb) setSelectedBombId(matchedBomb.id);
  };

  const handleAddBundle = () => {
    if (!selectedSoap || !selectedBomb) return;
    const soapDisplay = getSoapDisplay(selectedSoap);
    const bombName = lang === 'th' ? selectedBomb.nameTh : selectedBomb.nameEn;
    const candleName = lang === 'th' ? selectedCandle.nameTh : selectedCandle.nameEn;

    const formatted = formatBundleBagDetails(
      {
        chestStyle,
        soapId: selectedSoap.id,
        soapName: soapDisplay.name,
        soapSize,
        bathBombId: selectedBomb.id,
        bathBombName: bombName,
        candleLine,
        candleName,
        engravingText: engravingEnabled ? engravingText : '',
      },
      lang,
    );

    const bundleItem: BagItem = {
      cartKey: formatted.cartKey,
      editionId: formatted.editionId,
      name: formatted.name,
      scentName: formatted.scentName,
      priceUsd: pricing.finalPriceThb,
      quantity: 1,
      imageUrl: CHEST_IMAGES[chestStyle],
      fallbackGradient: selectedSoap.fallbackGradient,
      giftNote: formatted.giftNote,
    };

    onAddCustomBundleToBag(bundleItem);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2600);
  };

  const soapDisplayName = selectedSoap ? getSoapDisplay(selectedSoap).name : '';
  const bombDisplayName = selectedBomb
    ? lang === 'th'
      ? selectedBomb.nameTh
      : selectedBomb.nameEn
    : '';
  const candleDisplayName = lang === 'th' ? selectedCandle.nameTh : selectedCandle.nameEn;

  return (
    <section
      id="marble-builder"
      data-testid="marble-chest-builder"
      className="relative z-10 border-b border-[var(--border)] bg-[var(--surface)]/65 py-10 sm:py-14"
    >
      <div className="atelier-container space-y-6 sm:space-y-8">
        {/* Editorial Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <p
              className="text-[11px] font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5"
              style={{ color: accentHex }}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>
                {lang === 'th'
                  ? 'จัดเซ็ตของขวัญหีบหินอ่อน 4 ชิ้น · ส่วนลดพิเศษ 15%'
                  : 'Bespoke 4-Piece Marble Chest Builder · Save 15%'}
              </span>
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium text-[var(--ink)] tracking-tight">
              {lang === 'th'
                ? 'ออกแบบหีบหินอ่อนสลักชื่อด้วยตัวคุณเอง'
                : 'Compose Your 4-Piece Carved Marble Coffret'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              {lang === 'th'
                ? 'เลือกหีบหินอ่อนแท้ สบู่ทองคำ 24K บาธบอมบ์แร่ธาตุ และเทียนหอมกลิ่นพฤกษา พร้อมใยบวบธรรมชาติและบริการสลักเลเซอร์ฟรี คำนวณราคาสดทันที'
                : 'Pair your hand-carved marble chest with a 24K gold botanical soap bar, mineral bath bomb, botanical scented candle, natural loofah, and complimentary laser engraving.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--ink)] self-start md:self-auto">
            <Truck className="w-3.5 h-3.5" style={{ color: accentHex }} />
            <span>
              {lang === 'th' ? 'ส่งฟรีทั่วไทย · สลักชื่อฟรี' : 'Complimentary Express Delivery & Engraving'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: 4 Interactive Customization Steps */}
          <div className="lg:col-span-8 space-y-5">
            {/* STEP 1: MARBLE CHEST STYLE */}
            <div className="luxury-3d-card p-4 sm:p-5 bg-[var(--surface-card)] border border-[var(--border)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[var(--ink)]">
                  {lang === 'th' ? '1. เลือกหีบหินอ่อนแกะสลัก' : '1. Choose Your Carved Marble Chest'}
                </h3>
                <span className="text-xs font-semibold text-[var(--muted)] tabular-figures">
                  {formatThb(selectedChest.basePriceThb)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {MARBLE_CHEST_OPTIONS.map((opt) => {
                  const selected = chestStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`chest-style-${opt.id}`}
                      onClick={() => handleSelectChestStyle(opt.id)}
                      className="text-left rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col bg-[var(--surface)]"
                      style={{
                        borderColor: selected ? accentHex : 'var(--border)',
                        boxShadow: selected ? `0 0 0 2px ${accentHex}44` : undefined,
                      }}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <ResilientImage
                          src={CHEST_IMAGES[opt.id]}
                          alt={lang === 'th' ? opt.nameTh : opt.nameEn}
                          fallbackTitle={opt.nameEn}
                          fallbackGradient={`linear-gradient(135deg, ${opt.swatchHex}, ${opt.secondaryHex})`}
                          className="w-full h-full object-cover"
                        />
                        {selected && (
                          <span
                            className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center shadow"
                            style={{ backgroundColor: accentHex, color: accentTextHex }}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-semibold text-[var(--ink)] leading-snug">
                            {lang === 'th' ? opt.nameTh : opt.nameEn}
                          </p>
                          <p className="text-[10.5px] text-[var(--muted)] line-clamp-2 mt-0.5">
                            {lang === 'th' ? opt.stoneNoteTh : opt.stoneNoteEn}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-[var(--ink)] pt-1.5 tabular-figures">
                          {formatThb(opt.basePriceThb)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 2: 50/50 GOLD SOAP + SIZE */}
            <div className="luxury-3d-card p-4 sm:p-5 bg-[var(--surface-card)] border border-[var(--border)] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[var(--ink)]">
                  {lang === 'th' ? '2. เลือกสบู่ทองคำ 24K และขนาดก้อน' : '2. Select 24K Gold Bar & Size'}
                </h3>

                {/* Size Tier Pills */}
                <div className="inline-flex items-center p-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)]">
                  {(
                    [
                      { id: 'small', labelTh: '100g · ฿600', labelEn: '100g · ฿600' },
                      { id: 'full', labelTh: '200g · ฿1,000', labelEn: '200g · ฿1,000' },
                      { id: 'mega', labelTh: '500g · ฿2,500', labelEn: '500g · ฿2,500' },
                    ] as const
                  ).map((sz) => {
                    const active = soapSize === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        data-testid={`bundle-soap-size-${sz.id}`}
                        onClick={() => setSoapSize(sz.id)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                        style={{
                          backgroundColor: active ? accentHex : 'transparent',
                          color: active ? accentTextHex : 'var(--muted)',
                        }}
                      >
                        {lang === 'th' ? sz.labelTh : sz.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Line Quick Filter */}
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'bright', labelTh: 'Bright Line (สว่างใส)', labelEn: 'Bright Line' },
                    { id: 'dark', labelTh: 'Dark Line (เข้มลุ่มลึก)', labelEn: 'Dark Line' },
                    { id: 'holiday', labelTh: 'Holiday (เอ็กซ์คลูซีฟ)', labelEn: 'Holiday Editions' },
                  ] as const
                ).map((ln) => {
                  const active = soapLineFilter === ln.id;
                  return (
                    <button
                      key={ln.id}
                      type="button"
                      onClick={() => setSoapLineFilter(ln.id)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors"
                      style={{
                        borderColor: active ? accentHex : 'var(--border)',
                        backgroundColor: active ? `${accentHex}1A` : 'var(--surface)',
                        color: active ? 'var(--ink)' : 'var(--muted)',
                      }}
                    >
                      {lang === 'th' ? ln.labelTh : ln.labelEn}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {visibleSoaps.map((soap) => {
                  const selected = selectedSoapId === soap.id;
                  const display = getSoapDisplay(soap);
                  return (
                    <button
                      key={soap.id}
                      type="button"
                      onClick={() => setSelectedSoapId(soap.id)}
                      className="text-left rounded-xl overflow-hidden border bg-[var(--surface)] transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? accentHex : 'var(--border)',
                        boxShadow: selected ? `0 0 0 2px ${accentHex}44` : undefined,
                      }}
                    >
                      <div className="relative aspect-square w-full overflow-hidden">
                        <ResilientImage
                          src={soap.imageUrl}
                          alt={display.name}
                          fallbackTitle={display.name}
                          fallbackGradient={soap.fallbackGradient}
                          className="w-full h-full object-cover"
                        />
                        {selected && (
                          <span
                            className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: accentHex, color: accentTextHex }}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="text-[11px] font-semibold text-[var(--ink)] truncate">
                          {display.name}
                        </p>
                        <p className="text-[10px] text-[var(--muted)] truncate">
                          {display.scentMood}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 3: MATCHING MINERAL BATH BOMB */}
            <div className="luxury-3d-card p-4 sm:p-5 bg-[var(--surface-card)] border border-[var(--border)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[var(--ink)]">
                  {lang === 'th' ? '3. เลือกบาธบอมบ์แร่ธาตุคู่เซ็ต' : '3. Pair a Mineral Salt Bath Bomb'}
                </h3>
                <span className="text-xs font-semibold text-[var(--muted)] tabular-figures">
                  {formatThb(BATH_BOMB_PRICE_TIERS.single)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {visibleBombs.map((bomb) => {
                  const selected = selectedBombId === bomb.id;
                  const title = lang === 'th' ? bomb.nameTh : bomb.nameEn;
                  return (
                    <button
                      key={bomb.id}
                      type="button"
                      onClick={() => setSelectedBombId(bomb.id)}
                      className="flex items-center gap-2.5 p-2 rounded-xl border bg-[var(--surface)] text-left transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? accentHex : 'var(--border)',
                        boxShadow: selected ? `0 0 0 2px ${accentHex}44` : undefined,
                      }}
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[var(--border)]">
                        <ResilientImage
                          src={bomb.imageUrl}
                          alt={title}
                          fallbackTitle={title}
                          fallbackGradient={bomb.fallbackGradient}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-[var(--ink)] line-clamp-2 leading-snug">
                          {title}
                        </p>
                        <p className="text-[10px] text-[var(--muted)] truncate">
                          {lang === 'th' ? bomb.waterHueNameTh : bomb.waterHueNameEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 4: MATCHING 50/50 CANDLE + BRASS LASER ENGRAVING */}
            <div className="luxury-3d-card p-4 sm:p-5 bg-[var(--surface-card)] border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[var(--ink)] inline-flex items-center gap-1.5">
                  <Flame className="w-4 h-4" style={{ color: accentHex }} />
                  <span>
                    {lang === 'th'
                      ? '4. เทียนหอมกลิ่นพฤกษา + สลักเลเซอร์ฟรี'
                      : '4. Botanical Scented Candle & Complimentary Engraving'}
                  </span>
                </h3>
                <span className="text-xs font-semibold text-[var(--muted)] tabular-figures">
                  {formatThb(BUNDLE_CANDLE_THB)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['bright', 'dark', 'holiday'] as const).map((lineKey) => {
                  const candle = AROMATIC_CANDLE_BY_LINE[lineKey];
                  const selected = candleLine === lineKey;
                  return (
                    <button
                      key={candle.id}
                      type="button"
                      onClick={() => setCandleLine(lineKey)}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border bg-[var(--surface)] text-left cursor-pointer transition-all"
                      style={{
                        borderColor: selected ? accentHex : 'var(--border)',
                        boxShadow: selected ? `0 0 0 2px ${accentHex}44` : undefined,
                      }}
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[var(--border)]">
                        <ResilientImage
                          src={candle.imageUrl}
                          alt={lang === 'th' ? candle.nameTh : candle.nameEn}
                          fallbackTitle={candle.nameEn}
                          fallbackGradient={`linear-gradient(135deg, ${candle.gelTintHex}, ${candle.creamTintHex})`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-[var(--ink)] line-clamp-2 leading-snug">
                          {lang === 'th' ? candle.nameTh : candle.nameEn}
                        </p>
                        <p className="text-[10px] text-[var(--muted)]">
                          {candle.burnHours}h · 24K Gold
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[var(--border)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="builder-engraving-toggle"
                    className="text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5" style={{ color: accentHex }} />
                    <span>
                      {lang === 'th'
                        ? 'สลักชื่อบนก้อนสบู่และป้ายทองเหลือง (ฟรี ไม่มีค่าใช้จ่ายเพิ่ม)'
                        : 'Personalize Brass Plaque & Soap Carving (Complimentary)'}
                    </span>
                  </label>
                  <input
                    id="builder-engraving-toggle"
                    type="checkbox"
                    checked={engravingEnabled}
                    onChange={(e) => setEngravingEnabled(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                    style={{ accentColor: accentHex }}
                  />
                </div>

                {engravingEnabled && (
                  <input
                    type="text"
                    maxLength={36}
                    data-testid="builder-engraving-input"
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value)}
                    placeholder={
                      lang === 'th'
                        ? 'พิมพ์ชื่อหรือข้อความ (สูงสุด 36 ตัวอักษร)...'
                        : 'Type initials or dedication (max 36 chars)...'
                    }
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40"
                  />
                )}

                <MarbleEngravingPreview
                  text={engravingText}
                  enabled={engravingEnabled}
                  accentHex={accentHex}
                  accentTextHex={accentTextHex}
                />
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Sticky Live Price Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20">
            <div className="luxury-3d-card p-5 bg-[var(--surface-card)] border border-[var(--border)] space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: accentHex }}
                  >
                    {lang === 'th' ? 'เซ็ตหีบหินอ่อน 4 ชิ้นของคุณ' : 'Your Custom 4-Piece Quartet'}
                  </p>
                  <h3 className="font-serif text-xl font-medium text-[var(--ink)] mt-0.5">
                    {lang === 'th' ? selectedChest.nameTh.split('(')[0].trim() : selectedChest.nameEn}
                  </h3>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0"
                  style={{ backgroundColor: accentHex, color: accentTextHex }}
                >
                  -{pricing.savingsPercent}%
                </span>
              </div>

              {/* 4-Piece Component Breakdown */}
              <ul className="space-y-2.5 text-xs">
                <li className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--ink)]">
                      {lang === 'th' ? '1. หีบหินอ่อนแกะสลัก' : '1. Carved Marble Chest'}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] truncate">
                      {lang === 'th' ? selectedChest.nameTh : selectedChest.nameEn}
                    </p>
                  </div>
                  <span className="tabular-figures font-medium text-[var(--ink)] shrink-0">
                    {formatThb(pricing.chestThb)}
                  </span>
                </li>

                <li className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--ink)]">
                      {lang === 'th' ? '2. สบู่ทองคำ 24K' : '2. 24K Gold Bar'}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] truncate">
                      {soapDisplayName} ({soapSize === 'small' ? '100g' : soapSize === 'mega' ? '500g' : '200g'})
                    </p>
                  </div>
                  <span className="tabular-figures font-medium text-[var(--ink)] shrink-0">
                    {formatThb(pricing.soapThb)}
                  </span>
                </li>

                <li className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--ink)]">
                      {lang === 'th' ? '3. บาธบอมบ์แร่ธาตุ' : '3. Mineral Salt Bath Bomb'}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] truncate">{bombDisplayName}</p>
                  </div>
                  <span className="tabular-figures font-medium text-[var(--ink)] shrink-0">
                    {formatThb(pricing.bathBombThb)}
                  </span>
                </li>

                <li className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--ink)]">
                      {lang === 'th' ? '4. เทียนหอมกลิ่นพฤกษา + ใยบวบ' : '4. Botanical Candle + Natural Loofah'}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] truncate">{candleDisplayName}</p>
                  </div>
                  <span className="tabular-figures font-medium text-[var(--ink)] shrink-0">
                    {formatThb(pricing.candleThb + BUNDLE_LOOFAH_THB)}
                  </span>
                </li>

                {engravingEnabled && sanitizeEngravingText(engravingText) && (
                  <li className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/70">
                    <span className="text-[11px] text-[var(--muted)] truncate">
                      {lang === 'th' ? 'สลักเลเซอร์:' : 'Engraving:'}{' '}
                      <strong className="text-[var(--ink)]">
                        “{sanitizeEngravingText(engravingText)}”
                      </strong>
                    </span>
                    <span className="text-[11px] font-semibold" style={{ color: accentHex }}>
                      {lang === 'th' ? 'ฟรี' : 'FREE'}
                    </span>
                  </li>
                )}
              </ul>

              {/* Live Price Totals */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>{lang === 'th' ? 'มูลค่ารวมแยกชิ้น' : 'Component Retail Value'}</span>
                  <span className="line-through tabular-figures">
                    {formatThb(pricing.retailTotalThb)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <span>
                    {lang === 'th'
                      ? `ส่วนลดเซ็ต 4 ชิ้น (-${pricing.savingsPercent}%)`
                      : `Quartet Bundle Savings (-${pricing.savingsPercent}%)`}
                  </span>
                  <span className="tabular-figures">-{formatThb(pricing.bundleDiscountThb)}</span>
                </div>
                <div className="flex items-baseline justify-between pt-2 border-t border-[var(--border)]">
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    {lang === 'th' ? 'ราคาเซ็ตสุทธิ' : 'Live Quartet Total'}
                  </span>
                  <span
                    data-testid="marble-bundle-live-price"
                    className="font-serif text-2xl font-semibold text-[var(--ink)] tabular-figures"
                  >
                    {formatThb(pricing.finalPriceThb)}
                  </span>
                </div>
                {pricing.qualifiesFreeShipping && (
                  <p className="text-[11px] text-[var(--muted)] flex items-center gap-1 pt-0.5">
                    <Sparkles className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
                    <span>
                      {lang === 'th'
                        ? 'รับสิทธิ์จัดส่งด่วนฟรี พร้อมกล่องของขวัญผูกริบบิ้น'
                        : 'Includes free express courier delivery & gift ribbon'}
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  data-testid="add-marble-bundle-btn"
                  onClick={handleAddBundle}
                  className="luxury-3d-pill w-full py-3 px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: accentHex, color: accentTextHex }}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>
                        {lang === 'th' ? 'เพิ่มเซ็ตหีบหินอ่อนลงถุงแล้ว!' : 'Added 4-Piece Chest to Bag!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {lang === 'th'
                          ? `เพิ่มเซ็ตหีบหินอ่อนลงถุง · ${formatThb(pricing.finalPriceThb)}`
                          : `Add 4-Piece Chest to Bag · ${formatThb(pricing.finalPriceThb)}`}
                      </span>
                    </>
                  )}
                </button>

                {justAdded && onOpenBagDrawer && (
                  <button
                    type="button"
                    onClick={onOpenBagDrawer}
                    className="w-full py-2 px-4 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]/35 cursor-pointer"
                  >
                    {lang === 'th'
                      ? 'ไปที่ถุงสินค้าเพื่อสแกน PromptPay QR →'
                      : 'Open Bag & Checkout with PromptPay QR →'}
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
