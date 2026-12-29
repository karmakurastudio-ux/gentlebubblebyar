import React, { useMemo, useState } from 'react';
import {
  Droplets,
  Eye,
  FlaskConical,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_SOAP_CREATIONS, formatThb, SOAP_BY_ID, type SoapCreation } from '../data/soaps';
import {
  ALL_BATH_BOMBS,
  BATH_BOMB_BY_ID,
  BATH_BOMB_PRICE_TIERS,
  type BathBombCreation,
  type BathBombPackTier,
} from '../data/bathBombs';
import { useLanguage } from '../data/i18n';
import { ResilientImage } from './ResilientImage';
import {
  classifyScentMoods,
  classifySkinConcerns,
  filterDiscoveryItems,
  hasActiveDiscoveryFilters,
  type CatalogKindFilter,
  type DiscoveryCatalogItem,
  type ScentMoodFilter,
  type SkinConcernFilter,
} from '../utils/catalogDiscovery';

interface CatalogDiscoveryBarProps {
  accentHex: string;
  accentTextHex?: string;
  onOpenSoap: (soapId: string) => void;
  onOpenBomb: (bombId: string) => void;
  onAddSoapToBag: (soap: SoapCreation, quantity: number, asSlice: boolean) => void;
  onAddBombToBag: (bomb: BathBombCreation, quantity: number, packTier: BathBombPackTier) => void;
  onJumpToBuilder?: () => void;
}

const SKIN_CONCERN_OPTIONS: Array<{
  id: SkinConcernFilter;
  labelTh: string;
  labelEn: string;
}> = [
  { id: 'all', labelTh: 'ทุกสภาพผิว', labelEn: 'All Skin Goals' },
  { id: 'brightening', labelTh: 'กระจ่างใส · Vit-C', labelEn: 'Brightening · Vit-C' },
  { id: 'hydrating', labelTh: 'นุ่มชุ่มชื้น · น้ำนม', labelEn: 'Hydrating · Barrier' },
  { id: 'exfoliating', labelTh: 'ดีท็อกซ์ · เกลือแร่', labelEn: 'Detox · Mineral Scrub' },
  { id: 'calming', labelTh: 'ปลอบประโลม · ผ่อนคลาย', labelEn: 'Calming · Sensitive' },
];

const SCENT_MOOD_OPTIONS: Array<{
  id: ScentMoodFilter;
  labelTh: string;
  labelEn: string;
}> = [
  { id: 'all', labelTh: 'ทุกโทนกลิ่น', labelEn: 'All Scents' },
  { id: 'floral', labelTh: 'ดอกไม้ & กุหลาบ', labelEn: 'Floral & Rose' },
  { id: 'gourmand', labelTh: 'โกโก้ & ไวน์อุ่น', labelEn: 'Cacao & Gourmand' },
  { id: 'citrus-tea', labelTh: 'ซิตรัส & ชาเขียว', labelEn: 'Citrus & Tea' },
  { id: 'herbal-mineral', labelTh: 'สมุนไพร & สปาทะเล', labelEn: 'Herbal & Spa Mineral' },
];

export const CatalogDiscoveryBar: React.FC<CatalogDiscoveryBarProps> = ({
  accentHex,
  accentTextHex = '#FFFFFF',
  onOpenSoap,
  onOpenBomb,
  onAddSoapToBag,
  onAddBombToBag,
  onJumpToBuilder,
}) => {
  const { lang, getSoapDisplay } = useLanguage();
  const [query, setQuery] = useState('');
  const [skinConcern, setSkinConcern] = useState<SkinConcernFilter>('all');
  const [scentMood, setScentMood] = useState<ScentMoodFilter>('all');
  const [kind, setKind] = useState<CatalogKindFilter>('all');
  const [showAllResults, setShowAllResults] = useState(false);

  const catalogItems = useMemo<DiscoveryCatalogItem[]>(() => {
    const soaps: DiscoveryCatalogItem[] = ALL_SOAP_CREATIONS.map((soap) => {
      const display = getSoapDisplay(soap);
      const benefitSource = [
        soap.bioActives.headlineCompound,
        soap.bioActives.skinBenefit,
        soap.bioActives.mineralCore,
        ...soap.bioActives.actives,
        soap.emotionalNeed,
        display.themeLabel,
      ].join(' ');
      const scentSource = [
        soap.scentMood,
        soap.name,
        soap.thaiSubtitle,
        ...soap.ingredients,
      ].join(' ');

      return {
        id: soap.id,
        kind: 'soap',
        line: soap.line,
        nameEn: soap.name,
        nameTh: soap.thaiSubtitle ? `${soap.name} · ${soap.thaiSubtitle}` : soap.name,
        subtitleEn: soap.colorThemeLabel,
        subtitleTh: display.themeLabel,
        scentText: `${soap.scentMood} ${display.scentMood}`,
        benefitText: benefitSource,
        ingredientsText: soap.ingredients.join(' '),
        priceThb: soap.priceUsd,
        imageUrl: soap.imageUrl,
        fallbackGradient: soap.fallbackGradient,
        concerns: classifySkinConcerns(`${benefitSource} ${soap.ingredients.join(' ')}`),
        moods: classifyScentMoods(scentSource),
      };
    });

    const bombs: DiscoveryCatalogItem[] = ALL_BATH_BOMBS.map((bomb) => {
      const benefitSource = [
        bomb.heroActivesEn,
        bomb.heroActivesTh,
        bomb.brighteningNoteEn,
        bomb.brighteningNoteTh,
        ...bomb.highlightsEn,
        ...bomb.highlightsTh,
      ].join(' ');
      const scentSource = [
        bomb.soakMoodEn,
        bomb.soakMoodTh,
        bomb.nameEn,
        bomb.nameTh,
        bomb.halfSplitEn,
      ].join(' ');

      return {
        id: bomb.id,
        kind: 'bath-bomb',
        line: bomb.line,
        nameEn: bomb.nameEn,
        nameTh: bomb.nameTh,
        subtitleEn: bomb.soakMoodEn,
        subtitleTh: bomb.soakMoodTh,
        scentText: `${bomb.soakMoodEn} ${bomb.soakMoodTh}`,
        benefitText: benefitSource,
        ingredientsText: `${bomb.heroActivesEn} ${bomb.heroActivesTh} ${bomb.halfSplitEn}`,
        priceThb: BATH_BOMB_PRICE_TIERS.single,
        imageUrl: bomb.imageUrl,
        fallbackGradient: bomb.fallbackGradient,
        concerns: classifySkinConcerns(benefitSource),
        moods: classifyScentMoods(scentSource),
      };
    });

    return [...soaps, ...bombs];
  }, [getSoapDisplay]);

  const criteria = useMemo(
    () => ({ query, skinConcern, scentMood, kind }),
    [query, skinConcern, scentMood, kind],
  );

  const isFiltering = hasActiveDiscoveryFilters(criteria);

  const filteredItems = useMemo(
    () => filterDiscoveryItems(catalogItems, criteria),
    [catalogItems, criteria],
  );

  const visibleItems = showAllResults ? filteredItems : filteredItems.slice(0, 8);

  const handleReset = () => {
    setQuery('');
    setSkinConcern('all');
    setScentMood('all');
    setKind('all');
    setShowAllResults(false);
  };

  return (
    <section
      id="formula-finder"
      aria-label={lang === 'th' ? 'ค้นหาสูตรสบู่และบาธบอมบ์' : 'Formula Finder'}
      className="relative z-10 border-b border-[var(--border)] bg-[var(--surface)]/75"
    >
      <div className="atelier-container py-4 sm:py-5 space-y-3.5">
        {/* Top Row: Search Input + Type Filter + 4-Piece Chest Shortcut */}
        <div className="luxury-3d-card p-3 sm:p-4 bg-[var(--surface-card)]/95 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="catalog-search-input"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowAllResults(false);
                }}
                placeholder={
                  lang === 'th'
                    ? 'ค้นหาสูตรสบู่หรือบาธบอมบ์กว่า 60 รายการ เช่น มะม่วง, ไวน์แดง, กุหลาบ, น้ำนมแพะ, เดดซี...'
                    : 'Search 60+ soaps & bath bombs — e.g. Mango, Red Wine, Rose, Goat Milk, Dead Sea...'
                }
                className="w-full h-10 pl-10 pr-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ink)]/40 transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={lang === 'th' ? 'ล้างคำค้นหา' : 'Clear search'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-[var(--border)]/40 flex items-center justify-center text-[var(--muted)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 shrink-0">
              {/* Kind Segmented Toggle */}
              <div
                role="group"
                aria-label={lang === 'th' ? 'ประเภทสินค้า' : 'Product Type'}
                className="inline-flex items-center p-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)]"
              >
                {(
                  [
                    { id: 'all', labelTh: `ทั้งหมด (${catalogItems.length})`, labelEn: `All (${catalogItems.length})` },
                    { id: 'soap', labelTh: 'สบู่ก้อน', labelEn: 'Soaps' },
                    { id: 'bath-bomb', labelTh: 'บาธบอมบ์', labelEn: 'Bath Bombs' },
                  ] as const
                ).map((tab) => {
                  const selected = kind === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setKind(tab.id);
                        setShowAllResults(false);
                      }}
                      className="px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: selected ? accentHex : 'transparent',
                        color: selected ? accentTextHex : 'var(--muted)',
                      }}
                    >
                      {lang === 'th' ? tab.labelTh : tab.labelEn}
                    </button>
                  );
                })}
              </div>

              {onJumpToBuilder && (
                <button
                  type="button"
                  onClick={onJumpToBuilder}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/35 text-[11px] font-semibold text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                  <span>{lang === 'th' ? 'จัดเซ็ตหีบหินอ่อน -15%' : 'Build 4-Pc Chest -15%'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter Chips Rows: Skin Concern + Scent Mood */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-0.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] shrink-0 pr-1 inline-flex items-center gap-1">
                <Droplets className="w-3 h-3" style={{ color: accentHex }} />
                {lang === 'th' ? 'ผิว:' : 'Skin:'}
              </span>
              {SKIN_CONCERN_OPTIONS.map((opt) => {
                const active = skinConcern === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`concern-chip-${opt.id}`}
                    onClick={() => {
                      setSkinConcern(opt.id);
                      setShowAllResults(false);
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      borderColor: active ? accentHex : 'var(--border)',
                      backgroundColor: active ? accentHex : 'var(--surface)',
                      color: active ? accentTextHex : 'var(--ink)',
                    }}
                  >
                    {lang === 'th' ? opt.labelTh : opt.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] shrink-0 pr-1 inline-flex items-center gap-1">
                <FlaskConical className="w-3 h-3" style={{ color: accentHex }} />
                {lang === 'th' ? 'กลิ่น:' : 'Scent:'}
              </span>
              {SCENT_MOOD_OPTIONS.map((opt) => {
                const active = scentMood === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`scent-chip-${opt.id}`}
                    onClick={() => {
                      setScentMood(opt.id);
                      setShowAllResults(false);
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      borderColor: active ? accentHex : 'var(--border)',
                      backgroundColor: active ? accentHex : 'var(--surface)',
                      color: active ? accentTextHex : 'var(--ink)',
                    }}
                  >
                    {lang === 'th' ? opt.labelTh : opt.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Instant Filtered Results Grid (shown whenever shopper searches or selects any filter) */}
        {isFiltering && (
          <div
            data-testid="catalog-discovery-results"
            className="space-y-3 pt-1"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--ink)] tabular-figures">
                {lang === 'th'
                  ? `พบ ${filteredItems.length} สูตรที่ตรงกับความต้องการของคุณ`
                  : `Showing ${filteredItems.length} matching botanical formulas`}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: accentHex }}
              >
                <X className="w-3.5 h-3.5" />
                <span>{lang === 'th' ? 'ล้างตัวกรองทั้งหมด' : 'Reset filters'}</span>
              </button>
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] text-center space-y-2">
                <p className="font-serif text-base text-[var(--ink)]">
                  {lang === 'th'
                    ? 'ยังไม่พบสูตรที่ตรงกับตัวกรองชุดนี้'
                    : 'No formulas match that exact combination yet'}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {lang === 'th'
                    ? 'ลองเปลี่ยนโทนกลิ่น หรือล้างคำค้นหาเพื่อดูสูตรใกล้เคียง'
                    : 'Try broadening your scent mood or clearing the search keyword.'}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {visibleItems.map((item) => {
                    const displayTitle = lang === 'th' ? item.nameTh : item.nameEn;
                    const displaySub = lang === 'th' ? item.subtitleTh : item.subtitleEn;

                    return (
                      <article
                        key={`${item.kind}-${item.id}`}
                        className="luxury-3d-card bg-[var(--surface-card)] border border-[var(--border)] overflow-hidden flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            item.kind === 'soap' ? onOpenSoap(item.id) : onOpenBomb(item.id)
                          }
                          className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer group"
                        >
                          <ResilientImage
                            src={item.imageUrl}
                            alt={displayTitle}
                            fallbackTitle={displayTitle}
                            fallbackGradient={item.fallbackGradient}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span
                            className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold backdrop-blur-md"
                            style={{
                              backgroundColor: 'rgba(20, 17, 16, 0.72)',
                              color: '#FFFFFF',
                            }}
                          >
                            {item.kind === 'bath-bomb'
                              ? lang === 'th'
                                ? 'บาธบอมบ์แร่ธาตุ'
                                : 'Mineral Bath Bomb'
                              : lang === 'th'
                                ? 'สบู่ทองคำ 50/50'
                                : '50/50 Gold Soap'}
                          </span>
                        </button>

                        <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                          <div className="space-y-1">
                            <h3 className="font-serif text-sm font-semibold text-[var(--ink)] line-clamp-1">
                              {displayTitle}
                            </h3>
                            <p className="text-[11px] text-[var(--muted)] line-clamp-1">
                              {displaySub}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)]/70">
                            <span className="text-xs font-bold text-[var(--ink)] tabular-figures">
                              {formatThb(item.priceThb)}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  item.kind === 'soap' ? onOpenSoap(item.id) : onOpenBomb(item.id)
                                }
                                aria-label={lang === 'th' ? 'ดูรายละเอียด' : 'Quick view'}
                                className="w-7 h-7 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]/40 flex items-center justify-center cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.kind === 'soap') {
                                    const soap = SOAP_BY_ID.get(item.id);
                                    if (soap) onAddSoapToBag(soap, 1, false);
                                  } else {
                                    const bomb = BATH_BOMB_BY_ID.get(item.id);
                                    if (bomb) onAddBombToBag(bomb, 1, 'single');
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[11px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                                style={{ backgroundColor: accentHex, color: accentTextHex }}
                              >
                                <ShoppingBag className="w-3 h-3" />
                                <span>{lang === 'th' ? 'ใส่ถุง' : 'Add'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {filteredItems.length > 8 && (
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAllResults((prev) => !prev)}
                      className="px-4 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]/35 cursor-pointer"
                    >
                      {showAllResults
                        ? lang === 'th'
                          ? 'แสดงน้อยลง'
                          : 'Show fewer'
                        : lang === 'th'
                          ? `ดูทั้งหมด (${filteredItems.length} สูตร)`
                          : `Show all ${filteredItems.length} matching formulas`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
