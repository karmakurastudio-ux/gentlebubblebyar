import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Eye,
  Gift,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_BATH_BOMBS as BATH_BOMBS, BATH_BOMB_PRICE_TIERS, BathBombCreation } from '../data/bathBombs';
import { useLanguage } from '../data/i18n';
import { ALL_SOAP_CREATIONS as ALL_SOAPS, formatThb, SoapCreation } from '../data/soaps';
import {
  CatalogKindFilter,
  classifyInfusions,
  classifyScentMoods,
  classifySkinConcerns,
  countActiveDiscoveryFilters,
  DiscoveryCatalogItem,
  filterDiscoveryItems,
  hasActiveDiscoveryFilters,
  InfusionFilter,
  PriceRangeFilter,
  ScentMoodFilter,
  SkinConcernFilter,
} from '../utils/catalogDiscovery';
import { ResilientImage } from './ResilientImage';

interface CatalogDiscoveryBarProps {
  accentHex: string;
  accentTextHex: string;
  onInspectSoap: (soapId: string) => void;
  onInspectBomb: (bombId: string) => void;
  onAddSoapToBag: (soap: SoapCreation) => void;
  onAddBombToBag: (bomb: BathBombCreation) => void;
}

type SuggestionMenuTab = 'all' | 'soaps' | 'bath-bombs' | 'skin' | 'scent';

const SAMPLE_QUERIES_EN = [
  '24K gold scrub',
  'Dead Sea mineral',
  'mango butter',
  'rosewood gift set',
  'vitamin C glow',
];

const SAMPLE_QUERIES_TH = [
  'สบู่ทองคำ 24K',
  'เกลือแร่เดดซี',
  'บัตเตอร์มะม่วง',
  'ชุดของขวัญโรสวูด',
  'วิตามินซีผิวใส',
];

export const CatalogDiscoveryBar: React.FC<CatalogDiscoveryBarProps> = ({
  accentHex,
  accentTextHex,
  onInspectSoap,
  onInspectBomb,
  onAddSoapToBag,
  onAddBombToBag,
}) => {
  const { lang, getSoapDisplay } = useLanguage();
  const [query, setQuery] = useState('');
  const [skinConcern, setSkinConcern] = useState<SkinConcernFilter>('all');
  const [scentMood, setScentMood] = useState<ScentMoodFilter>('all');
  const [kind, setKind] = useState<CatalogKindFilter>('all');
  const [infusion, setInfusion] = useState<InfusionFilter>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [giftReadyOnly, setGiftReadyOnly] = useState<boolean>(false);

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [menuTab, setMenuTab] = useState<SuggestionMenuTab>('all');
  const [dropDirection, setDropDirection] = useState<'up' | 'down'>('down');

  const [typedText, setTypedText] = useState<string>('');
  const [sampleIndex, setSampleIndex] = useState<number>(0);
  const [charIndex, setCharIndex] = useState<number>(0);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [showAllResults, setShowAllResults] = useState(false);
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const samples = lang === 'th' ? SAMPLE_QUERIES_TH : SAMPLE_QUERIES_EN;

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Typewriter cycling placeholder (pauses on focus or when user has typed)
  useEffect(() => {
    if (isFocused || query.length > 0 || reducedMotion) {
      return;
    }

    const activeSample = samples[sampleIndex % samples.length];
    let delayMs = isDeleting ? 34 : 68;

    if (!isDeleting && charIndex === activeSample.length) {
      delayMs = 1550;
    } else if (isDeleting && charIndex === 0) {
      delayMs = 260;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < activeSample.length) {
          const nextIdx = charIndex + 1;
          setCharIndex(nextIdx);
          setTypedText(activeSample.slice(0, nextIdx));
        } else {
          setIsDeleting(true);
        }
      } else if (charIndex > 0) {
        const nextIdx = charIndex - 1;
        setCharIndex(nextIdx);
        setTypedText(activeSample.slice(0, nextIdx));
      } else {
        setIsDeleting(false);
        setSampleIndex((prev) => (prev + 1) % samples.length);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [charIndex, isDeleting, isFocused, query.length, reducedMotion, sampleIndex, samples]);

  // Reset typewriter smoothly on language switch
  useEffect(() => {
    setSampleIndex(0);
    setCharIndex(0);
    setIsDeleting(false);
    setTypedText('');
  }, [lang]);

  // Smart drop-up vs drop-down placement based on viewport space
  const updateMenuDirection = () => {
    if (!containerRef.current || typeof window === 'undefined') return;
    const rect = containerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow < 340 && spaceAbove > spaceBelow) {
      setDropDirection('up');
    } else {
      setDropDirection('down');
    }
  };

  useEffect(() => {
    if (!isMenuOpen) return;
    updateMenuDirection();
    const handlePointerDown = (ev: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setIsMenuOpen(false);
        setIsFocused(false);
      }
    };
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setIsMenuOpen(false);
        setIsFocused(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', updateMenuDirection, { passive: true });
    window.addEventListener('resize', updateMenuDirection, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', updateMenuDirection);
      window.removeEventListener('resize', updateMenuDirection);
    };
  }, [isMenuOpen]);

  const soapById = useMemo(() => new Map(ALL_SOAPS.map((s) => [s.id, s])), []);
  const bombById = useMemo(() => new Map(BATH_BOMBS.map((b) => [b.id, b])), []);

  const catalogItems = useMemo<DiscoveryCatalogItem[]>(() => {
    const soapItems: DiscoveryCatalogItem[] = ALL_SOAPS.map((soap) => {
      const display = getSoapDisplay(soap);
      const benefitText = [
        soap.bioActives.skinBenefit,
        soap.sableDescription,
        soap.bioActives.actives.join(' '),
      ].join(' ');
      const scentText = [soap.scentMood, display.scentMood, display.themeLabel].join(
        ' ',
      );
      const ingredientsText = [
        soap.ingredients.join(' '),
        soap.bioActives.actives.join(' '),
        soap.edibleGoldLeaf === 'rose-gold' ? '24K Rose Gold Leaf' : '24K Yellow Gold Leaf',
      ].join(' ');

      return {
        id: soap.id,
        kind: 'soap',
        line: soap.line,
        nameEn: soap.name,
        nameTh: display.name,
        subtitleEn: soap.scentMood,
        subtitleTh: display.scentMood,
        scentText,
        benefitText,
        ingredientsText,
        priceThb: soap.priceUsd,
        imageUrl: soap.imageUrl,
        fallbackGradient: soap.fallbackGradient,
        concerns: classifySkinConcerns(`${soap.name} ${benefitText} ${ingredientsText}`),
        moods: classifyScentMoods(`${soap.name} ${scentText} ${ingredientsText}`),
        infusions: classifyInfusions(`${soap.name} ${ingredientsText} ${benefitText}`),
        giftReady: soap.line === 'holiday' || soap.priceUsd >= 1000,
      };
    });

    const bombItems: DiscoveryCatalogItem[] = BATH_BOMBS.map((bomb) => {
      const benefitText = [
        bomb.brighteningNoteEn,
        bomb.brighteningNoteTh,
        bomb.highlightsEn.join(' '),
        bomb.highlightsTh.join(' '),
      ].join(' ');
      const scentText = [
        bomb.waterHueNameEn,
        bomb.waterHueNameTh,
        bomb.heroActivesEn,
        bomb.heroActivesTh,
      ].join(' ');
      const ingredientsText = [
        bomb.heroActivesEn,
        bomb.heroActivesTh,
        bomb.edibleGoldLeaf === 'rose-gold' ? '24K Rose Gold Leaf' : '24K Yellow Gold Leaf',
        'Mineral Salt',
      ].join(' ');

      return {
        id: bomb.id,
        kind: 'bath-bomb',
        line: bomb.line,
        nameEn: bomb.nameEn,
        nameTh: bomb.nameTh,
        subtitleEn: bomb.heroActivesEn,
        subtitleTh: bomb.heroActivesTh,
        scentText,
        benefitText,
        ingredientsText,
        priceThb: BATH_BOMB_PRICE_TIERS.single,
        imageUrl: bomb.imageUrl,
        fallbackGradient: bomb.fallbackGradient,
        concerns: classifySkinConcerns(`${bomb.nameEn} ${benefitText} ${ingredientsText}`),
        moods: classifyScentMoods(`${bomb.nameEn} ${scentText}`),
        infusions: classifyInfusions(`${bomb.nameEn} ${ingredientsText} ${benefitText}`),
        giftReady: bomb.line === 'holiday',
      };
    });

    return [...soapItems, ...bombItems];
  }, [getSoapDisplay]);

  const criteria = useMemo(
    () => ({
      query,
      skinConcern,
      scentMood,
      kind,
      infusion,
      priceRange,
      giftReadyOnly,
    }),
    [giftReadyOnly, infusion, kind, priceRange, query, scentMood, skinConcern],
  );

  const active = hasActiveDiscoveryFilters(criteria);
  const activeFilterCount = countActiveDiscoveryFilters(criteria);
  const matches = useMemo(
    () => (active ? filterDiscoveryItems(catalogItems, criteria) : []),
    [active, catalogItems, criteria],
  );

  const visibleMatches = showAllResults ? matches : matches.slice(0, 8);

  const handleReset = () => {
    setQuery('');
    setSkinConcern('all');
    setScentMood('all');
    setKind('all');
    setInfusion('all');
    setPriceRange('all');
    setGiftReadyOnly(false);
    setShowAllResults(false);
  };

  const handleQuickAdd = (item: DiscoveryCatalogItem) => {
    if (item.kind === 'soap') {
      const soap = soapById.get(item.id);
      if (soap) onAddSoapToBag(soap);
    } else {
      const bomb = bombById.get(item.id);
      if (bomb) onAddBombToBag(bomb);
    }
    setRecentAddedId(item.id);
    window.setTimeout(() => {
      setRecentAddedId((curr) => (curr === item.id ? null : curr));
    }, 1100);
  };

  const handleApplySuggestionQuery = (sample: string) => {
    setQuery(sample);
    setShowAllResults(false);
    setIsMenuOpen(false);
    setIsFocused(false);
  };

  const menuTabs: Array<{ id: SuggestionMenuTab; en: string; th: string }> = [
    { id: 'all', en: 'All', th: 'ทั้งหมด' },
    { id: 'soaps', en: 'Soaps', th: 'สบู่ทองคำ 24K' },
    { id: 'bath-bombs', en: 'Bath Bombs', th: 'บาธบอมบ์' },
    { id: 'skin', en: 'Skin Goal', th: 'เป้าหมายผิว' },
    { id: 'scent', en: 'Scent', th: 'แนวกลิ่น' },
  ];

  const skinGoals: Array<{ id: SkinConcernFilter; en: string; th: string }> = [
    { id: 'brightening', en: 'Vitamin C Glow', th: 'กระจ่างใส · วิตามินซี' },
    { id: 'hydrating', en: 'Butter Hydration', th: 'นุ่มชุ่มชื้น · บัตเตอร์' },
    { id: 'exfoliating', en: 'Mineral Detox', th: 'ผลัดผิว · แร่ธาตุ' },
    { id: 'calming', en: 'Calming Sensitive', th: 'ปลอบประโลม · ผิวแพ้ง่าย' },
  ];

  const scentFamilies: Array<{ id: ScentMoodFilter; en: string; th: string }> = [
    { id: 'floral', en: 'Damask Rose & Floral', th: 'กุหลาบและดอกไม้' },
    { id: 'gourmand', en: 'Cacao & Espresso', th: 'โกโก้และกาแฟ' },
    { id: 'citrus-tea', en: 'Mango Citrus & Tea', th: 'มะม่วง ซิตรัส และชา' },
    { id: 'herbal-mineral', en: 'Dead Sea & Spa Herbs', th: 'เดดซีและสมุนไพรสปา' },
  ];

  const infusions: Array<{ id: InfusionFilter; en: string; th: string }> = [
    { id: 'gold-yellow', en: '24K Yellow Gold', th: 'ทองคำเปลว 24K' },
    { id: 'gold-rose', en: '24K Rose Gold', th: 'โรสโกลด์ 24K' },
    { id: 'mineral-salt', en: 'Dead Sea Mineral', th: 'เกลือแร่เดดซี' },
    { id: 'vit-c', en: '5% Vitamin C', th: 'วิตามินซี 5%' },
  ];

  const priceRanges: Array<{ id: PriceRangeFilter; en: string; th: string }> = [
    { id: 'under-900', en: 'Under ฿900', th: 'ต่ำกว่า ฿900' },
    { id: '900-1500', en: '฿900 – ฿1,500', th: '฿900 – ฿1,500' },
    { id: '1500-plus', en: '฿1,500+', th: '฿1,500 ขึ้นไป' },
  ];

  const displayPlaceholder = reducedMotion
    ? lang === 'th'
      ? 'ค้นหา สบู่ทองคำ 24K, เกลือแร่เดดซี, บัตเตอร์มะม่วง...'
      : 'Search 24K gold scrub, Dead Sea mineral, mango butter...'
    : typedText;

  return (
    <section
      id="formula-finder"
      aria-label={lang === 'th' ? 'ค้นหาและกรองสูตรสบู่' : 'Search and filter formulas'}
      className="relative z-30 py-3 sm:py-4"
    >
      <div className="atelier-container">
        <div ref={containerRef} className="relative max-w-3xl mx-auto">
          {/* Single Sleek Search Input Bar (Zero Cluttered Pill Rows Outside) */}
          <div
            className="luxury-3d-card rounded-full px-3 sm:px-4 py-2 flex items-center gap-2.5 bg-[var(--surface-card)]/96 backdrop-blur-md transition-shadow"
            style={{
              borderColor: isFocused || isMenuOpen ? accentHex : undefined,
              boxShadow:
                isFocused || isMenuOpen
                  ? `0 12px 30px -12px rgba(42,33,28,0.22), 0 0 0 2px ${accentHex}26`
                  : undefined,
            }}
          >
            <Search
              className="w-4 h-4 shrink-0 ml-1"
              style={{ color: accentHex }}
              aria-hidden="true"
            />

            <div className="relative flex-1 min-w-0">
              <input
                ref={inputRef}
                type="search"
                value={query}
                onFocus={() => {
                  setIsFocused(true);
                  updateMenuDirection();
                  setIsMenuOpen(true);
                }}
                onClick={() => {
                  setIsFocused(true);
                  updateMenuDirection();
                  setIsMenuOpen(true);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowAllResults(false);
                }}
                data-testid="formula-search-input"
                aria-label={lang === 'th' ? 'ค้นหาสูตรสบู่และบาธบอมบ์' : 'Search formulas'}
                aria-expanded={isMenuOpen}
                aria-haspopup="listbox"
                className="w-full h-8 bg-transparent text-xs sm:text-sm text-[var(--ink)] focus:outline-none relative z-10"
              />

              {/* Smooth Animated Typewriter Placeholder (pauses on focus, clears immediately on typing) */}
              {!query && !isFocused && (
                <div
                  aria-hidden="true"
                  data-testid="animated-search-placeholder"
                  className="pointer-events-none absolute inset-0 flex items-center text-xs sm:text-sm text-[var(--muted)] truncate select-none"
                >
                  <span className="truncate">
                    {lang === 'th' ? 'ลองค้นหา: ' : 'Try: '}
                    <span className="text-[var(--ink)]/75 font-medium">{displayPlaceholder}</span>
                  </span>
                  {!reducedMotion && (
                    <span
                      className="inline-block w-[1.5px] h-3.5 ml-0.5 animate-pulse"
                      style={{ backgroundColor: accentHex }}
                    />
                  )}
                </div>
              )}

              {!query && isFocused && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center text-xs sm:text-sm text-[var(--muted)]/80 truncate select-none"
                >
                  {lang === 'th'
                    ? 'พิมพ์กลิ่น ส่วนผสม หรือเลือกจากเมนูด่วนด้านล่าง...'
                    : 'Type a scent, botanical, or pick a quick filter...'}
                </div>
              )}
            </div>

            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={lang === 'th' ? 'ล้างคำค้นหา' : 'Clear search'}
                className="w-7 h-7 rounded-full hover:bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)] inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              data-testid="search-suggestions-toggle"
              onClick={() => {
                updateMenuDirection();
                setIsMenuOpen((prev) => !prev);
              }}
              aria-expanded={isMenuOpen}
              className="h-8 px-3 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/30 text-[11px] font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: accentHex }} />
              <span className="hidden sm:inline">{lang === 'th' ? 'ตัวกรอง' : 'Filters'}</span>
              {activeFilterCount > 0 && (
                <span
                  className="px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-figures"
                  style={{ backgroundColor: accentHex, color: accentTextHex }}
                >
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  isMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Active Filters Compact Summary Row (ONLY shown when user actually applied a filter) */}
          {active && (
            <div className="mt-2 px-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[var(--muted)] tabular-figures">
                  {matches.length} {lang === 'th' ? 'สูตรที่ตรงกัน' : 'matching formulas'}
                </span>
                {kind !== 'all' && (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] font-medium">
                    {kind === 'soap' ? (lang === 'th' ? 'สบู่ทองคำ 24K' : 'Soaps') : lang === 'th' ? 'บาธบอมบ์' : 'Bath Bombs'}
                  </span>
                )}
                {skinConcern !== 'all' && (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] font-medium">
                    {lang === 'th'
                      ? skinGoals.find((g) => g.id === skinConcern)?.th
                      : skinGoals.find((g) => g.id === skinConcern)?.en}
                  </span>
                )}
                {scentMood !== 'all' && (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] font-medium">
                    {lang === 'th'
                      ? scentFamilies.find((s) => s.id === scentMood)?.th
                      : scentFamilies.find((s) => s.id === scentMood)?.en}
                  </span>
                )}
                {infusion !== 'all' && (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] font-medium">
                    {lang === 'th'
                      ? infusions.find((i) => i.id === infusion)?.th
                      : infusions.find((i) => i.id === infusion)?.en}
                  </span>
                )}
                {priceRange !== 'all' && (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] font-medium">
                    {lang === 'th'
                      ? priceRanges.find((p) => p.id === priceRange)?.th
                      : priceRanges.find((p) => p.id === priceRange)?.en}
                  </span>
                )}
                {giftReadyOnly && (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] font-medium">
                    {lang === 'th' ? 'พร้อมมอบเป็นของขวัญ' : 'Gift-Ready Sets'}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{lang === 'th' ? 'ล้างตัวกรอง' : 'Reset'}</span>
              </button>
            </div>
          )}

          {/* Smart Drop-Up / Drop-Down Suggestions & Filter Menu */}
          {isMenuOpen && (
            <div
              role="region"
              aria-label={lang === 'th' ? 'คำแนะนำและตัวกรองด่วน' : 'Quick filter suggestions'}
              data-testid="search-suggestions-menu"
              data-direction={dropDirection}
              className={`absolute inset-x-0 z-50 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/98 backdrop-blur-xl shadow-2xl p-3.5 sm:p-4 space-y-3.5 text-left ${
                dropDirection === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
              }`}
            >
              {/* Quick Category Tabs inside Menu */}
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                <div
                  role="tablist"
                  aria-label="Filter categories"
                  className="no-scrollbar flex items-center gap-1 overflow-x-auto flex-nowrap"
                >
                  {menuTabs.map((tab) => {
                    const selected = menuTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => {
                          setMenuTab(tab.id);
                          if (tab.id === 'all') setKind('all');
                          if (tab.id === 'soaps') setKind('soap');
                          if (tab.id === 'bath-bombs') setKind('bath-bomb');
                        }}
                        className="px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                        style={{
                          backgroundColor: selected ? accentHex : 'var(--surface)',
                          color: selected ? accentTextHex : 'var(--ink)',
                        }}
                      >
                        {lang === 'th' ? tab.th : tab.en}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsFocused(false);
                  }}
                  aria-label="Close suggestions"
                  className="w-7 h-7 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)] inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Suggestion Chips based on active Menu Tab */}
              {menuTab === 'skin' ? (
                <div className="space-y-2">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    {lang === 'th' ? 'เลือกเป้าหมายการบำรุงผิว' : 'Choose your skin goal'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {skinGoals.map((goal) => {
                      const selected = skinConcern === goal.id;
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          onClick={() => setSkinConcern(selected ? 'all' : goal.id)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                          style={{
                            borderColor: selected ? accentHex : 'var(--border)',
                            backgroundColor: selected ? accentHex : 'var(--surface)',
                            color: selected ? accentTextHex : 'var(--ink)',
                          }}
                        >
                          {lang === 'th' ? goal.th : goal.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : menuTab === 'scent' ? (
                <div className="space-y-2">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    {lang === 'th' ? 'เลือกแนวกลิ่นหอมที่ชอบ' : 'Choose a scent family'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {scentFamilies.map((scent) => {
                      const selected = scentMood === scent.id;
                      return (
                        <button
                          key={scent.id}
                          type="button"
                          onClick={() => setScentMood(selected ? 'all' : scent.id)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                          style={{
                            borderColor: selected ? accentHex : 'var(--border)',
                            backgroundColor: selected ? accentHex : 'var(--surface)',
                            color: selected ? accentTextHex : 'var(--ink)',
                          }}
                        >
                          {lang === 'th' ? scent.th : scent.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Popular Search Suggestions */}
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                      {lang === 'th' ? 'คำค้นหายอดนิยม' : 'Popular Searches'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {samples.map((sample) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => handleApplySuggestionQuery(sample)}
                          className="px-3 py-1 rounded-full text-xs font-medium border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/35 text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
                          <span>{sample}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gold & Mineral Infusion + Price Range + Gift-Ready Sets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]">
                    <div className="space-y-1.5">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        {lang === 'th' ? 'ทองคำและแร่ธาตุ' : 'Gold & Mineral Infusion'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {infusions.map((opt) => {
                          const selected = infusion === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setInfusion(selected ? 'all' : opt.id)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer"
                              style={{
                                borderColor: selected ? accentHex : 'var(--border)',
                                backgroundColor: selected ? accentHex : 'var(--surface)',
                                color: selected ? accentTextHex : 'var(--ink)',
                              }}
                            >
                              {lang === 'th' ? opt.th : opt.en}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        {lang === 'th' ? 'ช่วงราคา & ของขวัญ' : 'Price Range & Gifting'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {priceRanges.map((pr) => {
                          const selected = priceRange === pr.id;
                          return (
                            <button
                              key={pr.id}
                              type="button"
                              onClick={() => setPriceRange(selected ? 'all' : pr.id)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer tabular-figures"
                              style={{
                                borderColor: selected ? accentHex : 'var(--border)',
                                backgroundColor: selected ? accentHex : 'var(--surface)',
                                color: selected ? accentTextHex : 'var(--ink)',
                              }}
                            >
                              {lang === 'th' ? pr.th : pr.en}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setGiftReadyOnly((prev) => !prev)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-medium border inline-flex items-center gap-1 transition-colors cursor-pointer"
                          style={{
                            borderColor: giftReadyOnly ? accentHex : 'var(--border)',
                            backgroundColor: giftReadyOnly ? accentHex : 'var(--surface)',
                            color: giftReadyOnly ? accentTextHex : 'var(--ink)',
                          }}
                        >
                          <Gift className="w-3 h-3" />
                          <span>{lang === 'th' ? 'ชุดของขวัญ' : 'Gift-Ready'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer inside Suggestion Menu */}
              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 text-[11px]">
                <a
                  href="#marble-builder"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                  style={{ color: accentHex }}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'th'
                      ? 'จัดเซตหีบหินอ่อน 4 ชิ้น (ประหยัด 15%)'
                      : 'Build a 4-Piece Marble Chest (-15%)'}
                  </span>
                </a>
                {active && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[var(--muted)] hover:text-[var(--ink)] font-semibold cursor-pointer"
                  >
                    {lang === 'th' ? 'ล้างทั้งหมด' : 'Clear all'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Live Matching Results Grid (Only rendered when user searches or applies a filter) */}
        {active && (
          <div className="mt-4 space-y-3" data-testid="discovery-results-panel">
            {matches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-card)]/90 px-4 py-6 text-center space-y-2 max-w-2xl mx-auto">
                <p className="text-sm font-serif font-semibold text-[var(--ink)]">
                  {lang === 'th'
                    ? 'ยังไม่พบสูตรที่ตรงกับตัวกรองทั้งหมด'
                    : 'No formulas match every selected filter yet'}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {lang === 'th'
                    ? 'ลองปรับตัวกรอง หรือค้นหาคำเช่น กุหลาบ มะม่วง โกโก้ หรือเกลือแร่เดดซี'
                    : 'Try clearing one filter or searching rose, mango, cacao, or Dead Sea mineral.'}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: accentHex, color: accentTextHex }}
                >
                  {lang === 'th' ? 'แสดงสูตรทั้งหมด' : 'Reset Filters'}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {visibleMatches.map((item) => {
                    const title = lang === 'th' ? item.nameTh : item.nameEn;
                    const subtitle = lang === 'th' ? item.subtitleTh : item.subtitleEn;
                    const isAdded = recentAddedId === item.id;
                    return (
                      <article
                        key={`${item.kind}-${item.id}`}
                        className="luxury-3d-card rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden flex flex-col"
                      >
                        <div className="flex items-center gap-3 p-2.5">
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-[var(--surface)] shrink-0 relative">
                            <ResilientImage
                              src={item.imageUrl}
                              alt={title}
                              fallbackTitle={title}
                              fallbackGradient={item.fallbackGradient}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className="text-[9.5px] font-bold uppercase tracking-wider"
                                style={{ color: accentHex }}
                              >
                                {item.kind === 'bath-bomb'
                                  ? lang === 'th'
                                    ? 'บาธบอมบ์'
                                    : 'Bath Bomb'
                                  : lang === 'th'
                                    ? 'สบู่ทองคำ 24K'
                                    : '24K Gold Bar'}
                              </span>
                              <span className="text-xs font-bold tabular-figures text-[var(--ink)]">
                                {formatThb(item.priceThb)}
                              </span>
                            </div>
                            <h3 className="font-serif text-xs font-bold text-[var(--ink)] leading-snug line-clamp-2">
                              {title}
                            </h3>
                            <p className="text-[10.5px] text-[var(--muted)] truncate">{subtitle}</p>
                          </div>
                        </div>
                        <div className="mt-auto px-2.5 pb-2.5 pt-1.5 border-t border-[var(--border)] flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              item.kind === 'soap'
                                ? onInspectSoap(item.id)
                                : onInspectBomb(item.id)
                            }
                            className="flex-1 h-8 px-2 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/35 text-[11px] font-semibold text-[var(--ink)] inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>{lang === 'th' ? 'ดูสูตร' : 'Details'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(item)}
                            className="flex-1 h-8 px-2 rounded-full text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-opacity hover:opacity-90"
                            style={{ backgroundColor: accentHex, color: accentTextHex }}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>{lang === 'th' ? 'เพิ่มแล้ว' : 'Added'}</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3 h-3" />
                                <span>{lang === 'th' ? 'ใส่ถุง' : 'Add'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {matches.length > 8 && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllResults((prev) => !prev)}
                      className="px-4 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] hover:border-[var(--ink)]/35 text-xs font-semibold text-[var(--ink)] cursor-pointer"
                    >
                      {showAllResults
                        ? lang === 'th'
                          ? 'แสดงน้อยลง'
                          : 'Show fewer results'
                        : lang === 'th'
                          ? `ดูครบทั้งหมด ${matches.length} สูตร`
                          : `Show all ${matches.length} matching formulas`}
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
