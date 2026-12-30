import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Grid2x2,
  Languages,
  LayoutGrid,
  Palette,
  Settings,
  Truck,
  UserCircle2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DREAM_PRESETS, DreamPreset, DreamPresetId } from '../data/palette';
import { useLanguage } from '../data/i18n';
import { AMBIENT_NATURE_TRACKS, AmbientNatureTrackId } from '../utils/harpAudio';
import { DELIVERY_OPTIONS, DeliveryPreferenceId } from '../utils/deliveryOptions';
import { formatThb } from '../data/soaps';

interface SettingsGearMenuProps {
  presetId: DreamPresetId;
  activePreset: DreamPreset;
  accentHex: string;
  accentTextHex: string;
  isSoundOn: boolean;
  ambientTrack: AmbientNatureTrackId;
  ambientVolume: number;
  deliveryPreference: DeliveryPreferenceId;
  isSpaciousLayout: boolean;
  onSelectPreset: (nextId: DreamPresetId) => void;
  onToggleSound: () => void;
  onSelectAmbientTrack: (track: AmbientNatureTrackId) => void;
  onChangeAmbientVolume: (vol: number) => void;
  onSelectDeliveryPreference: (pref: DeliveryPreferenceId) => void;
  onChangeSpaciousLayout: (spacious: boolean) => void;
  onOpenAccount?: () => void;
  accountLabel?: string;
}

export const SettingsGearMenu: React.FC<SettingsGearMenuProps> = ({
  presetId,
  accentHex,
  accentTextHex,
  isSoundOn,
  ambientTrack,
  ambientVolume,
  deliveryPreference,
  isSpaciousLayout,
  onSelectPreset,
  onToggleSound,
  onSelectAmbientTrack,
  onChangeAmbientVolume,
  onSelectDeliveryPreference,
  onChangeSpaciousLayout,
  onOpenAccount,
  accountLabel,
}) => {
  const { lang, activeButtonLang, setLang, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const volumePercent = Math.round(ambientVolume * 100);

  const drawerContent =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {isOpen && (
              <>
                <motion.div
                  key="settings-drawer-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => setIsOpen(false)}
                  aria-hidden="true"
                  className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-[2px]"
                />
                <motion.aside
                  key="settings-drawer-panel"
                  role="dialog"
                  aria-modal="true"
                  aria-label={t.settingsGearLabel}
                  data-testid="settings-drawer"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed inset-y-0 right-0 z-[75] w-full max-w-[400px] bg-[var(--surface-card)] text-[var(--ink)] border-l border-[var(--border)] shadow-2xl flex flex-col overflow-x-hidden"
                >
                  {/* Drawer Header */}
                  <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3 shrink-0 bg-[var(--surface-card)]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--accent-soft)' }}
                      >
                        <Settings className="w-4 h-4" style={{ color: accentHex }} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-serif text-base font-bold text-[var(--ink)] truncate">
                          {lang === 'th' ? 'การตั้งค่าและบรรยากาศ' : 'Storefront Preferences'}
                        </h2>
                        <p className="text-[11px] text-[var(--muted)] truncate">
                          {lang === 'th'
                            ? 'ปรับธีม เสียงธรรมชาติ การจัดส่ง และมุมมอง'
                            : 'Theme mood, nature sound, delivery & layout'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      aria-label={lang === 'th' ? 'ปิดการตั้งค่า' : 'Close settings'}
                      className="w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/35 text-[var(--ink)] inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Spacious Scrollable Drawer Body (Strict Zero Horizontal Overflow) */}
                  <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 space-y-6">
                    {/* 1. Theme Mood */}
                    <section className="space-y-3" aria-label={t.settingsPaletteSection}>
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                        <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                        <span>{lang === 'th' ? 'โทนสีและบรรยากาศ' : 'Theme Mood'}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {DREAM_PRESETS.map((preset) => {
                          const selected = preset.id === presetId;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              data-testid={`theme-option-${preset.id}`}
                              onClick={() => onSelectPreset(preset.id)}
                              aria-pressed={selected}
                              className="p-3 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 min-w-0"
                              style={{
                                borderColor: selected ? preset.accentHex : 'var(--border)',
                                backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface)',
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center -space-x-1 shrink-0">
                                  <span
                                    aria-hidden="true"
                                    className="w-4 h-4 rounded-full border border-white/60 shadow-xs"
                                    style={{ backgroundColor: preset.swatchPrimary }}
                                  />
                                  <span
                                    aria-hidden="true"
                                    className="w-4 h-4 rounded-full border border-white/60 shadow-xs"
                                    style={{ backgroundColor: preset.swatchSecondary }}
                                  />
                                </span>
                                {selected && (
                                  <span
                                    className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0"
                                    style={{
                                      backgroundColor: preset.accentHex,
                                      color: preset.accentTextHex,
                                    }}
                                  >
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-semibold text-[var(--ink)] truncate">
                                {lang === 'th' ? preset.labelTh : preset.label}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* 2. Ambient Sound & Volume (Strictly Synced with Header Sound Indicator) */}
                    <section
                      className="space-y-3 pt-5 border-t border-[var(--border)]"
                      aria-label={t.settingsAudioSection}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                          {isSoundOn ? (
                            <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                          ) : (
                            <VolumeX className="w-3.5 h-3.5 shrink-0 text-[var(--muted)]" />
                          )}
                          <span>
                            {lang === 'th' ? 'เสียงธรรมชาติและระดับเสียง' : 'Ambient Sound & Volume'}
                          </span>
                        </div>
                        <button
                          type="button"
                          data-testid="drawer-sound-toggle"
                          role="switch"
                          aria-checked={isSoundOn}
                          onClick={onToggleSound}
                          className="px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer shrink-0"
                          style={{
                            borderColor: isSoundOn ? accentHex : 'var(--border)',
                            backgroundColor: isSoundOn ? accentHex : 'var(--surface)',
                            color: isSoundOn ? accentTextHex : 'var(--ink)',
                          }}
                        >
                          {isSoundOn
                            ? lang === 'th'
                              ? 'เปิดอยู่'
                              : 'Playing'
                            : lang === 'th'
                              ? 'ปิดเสียง'
                              : 'Muted'}
                        </button>
                      </div>

                      {/* Volume Slider */}
                      <div className="p-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--ink)]">
                            {lang === 'th' ? 'ระดับเสียงธรรมชาติ' : 'Soundscape Volume'}
                          </span>
                          <span
                            data-testid="drawer-volume-label"
                            className="font-bold tabular-figures"
                            style={{ color: accentHex }}
                          >
                            {isSoundOn ? `${volumePercent}%` : lang === 'th' ? 'ปิดเสียง' : 'Muted'}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={volumePercent}
                          aria-label={lang === 'th' ? 'ปรับระดับเสียงธรรมชาติ' : 'Ambient volume'}
                          onChange={(e) => onChangeAmbientVolume(Number(e.target.value) / 100)}
                          className="w-full h-2 rounded-full cursor-pointer accent-[var(--accent)]"
                        />
                      </div>

                      {/* 4 Looping Nature Tracks */}
                      <div className="grid grid-cols-1 gap-2">
                        {AMBIENT_NATURE_TRACKS.map((track) => {
                          const selected = ambientTrack === track.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              data-testid={`sound-track-${track.id}`}
                              onClick={() => onSelectAmbientTrack(track.id)}
                              aria-pressed={selected && isSoundOn}
                              className="w-full p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
                              style={{
                                borderColor: selected ? accentHex : 'var(--border)',
                                backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface)',
                              }}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[var(--ink)] truncate">
                                  {lang === 'th' ? track.labelTh : track.labelEn}
                                </p>
                                <p className="text-[11px] text-[var(--muted)] truncate">
                                  {lang === 'th' ? track.descTh : track.descEn}
                                </p>
                              </div>
                              {selected && (
                                <span
                                  className="w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0"
                                  style={{ backgroundColor: accentHex, color: accentTextHex }}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* 3. Language (EN / ไทย) */}
                    <section
                      className="pt-5 border-t border-[var(--border)] flex items-center justify-between gap-3"
                      aria-label={t.settingsLangSection}
                    >
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                        <Languages className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                        <span>{lang === 'th' ? 'ภาษา' : 'Language'}</span>
                      </div>

                      <div
                        role="group"
                        aria-label="Language Switcher"
                        className="inline-flex items-center p-1 rounded-full border border-[var(--border)] bg-[var(--surface)] shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => setLang('en')}
                          aria-pressed={activeButtonLang === 'en'}
                          className="px-3.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                          style={{
                            backgroundColor: activeButtonLang === 'en' ? accentHex : 'transparent',
                            color: activeButtonLang === 'en' ? accentTextHex : 'var(--muted)',
                          }}
                        >
                          EN
                        </button>
                        <button
                          type="button"
                          onClick={() => setLang('th')}
                          aria-pressed={activeButtonLang === 'th'}
                          className="px-3.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                          style={{
                            backgroundColor: activeButtonLang === 'th' ? accentHex : 'transparent',
                            color: activeButtonLang === 'th' ? accentTextHex : 'var(--muted)',
                          }}
                        >
                          ไทย
                        </button>
                      </div>
                    </section>

                    {/* 4. Delivery Preferences */}
                    <section
                      className="space-y-2.5 pt-5 border-t border-[var(--border)]"
                      aria-label={lang === 'th' ? 'ตัวเลือกการจัดส่ง' : 'Delivery Preferences'}
                    >
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                        <Truck className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                        <span>
                          {lang === 'th' ? 'รูปแบบการจัดส่งที่ต้องการ' : 'Delivery Preferences'}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {DELIVERY_OPTIONS.map((opt) => {
                          const selected = deliveryPreference === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              data-testid={`delivery-pref-${opt.id}`}
                              onClick={() => onSelectDeliveryPreference(opt.id)}
                              aria-pressed={selected}
                              className="w-full p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1"
                              style={{
                                borderColor: selected ? accentHex : 'var(--border)',
                                backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface)',
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[var(--ink)]">
                                  {lang === 'th' ? opt.labelTh : opt.labelEn}
                                </span>
                                <span
                                  className="text-[11px] font-bold tabular-figures shrink-0"
                                  style={{ color: accentHex }}
                                >
                                  {formatThb(opt.baseFeeThb)}
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--muted)] leading-snug">
                                {lang === 'th' ? opt.etaTh : opt.etaEn}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* 5. View Layout (Grid / Spacious Gallery) */}
                    <section
                      className="space-y-2.5 pt-5 border-t border-[var(--border)]"
                      aria-label={t.settingsTvSection}
                    >
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                        <LayoutGrid className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                        <span>{lang === 'th' ? 'รูปแบบแกลเลอรี' : 'View Layout'}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          data-testid="layout-grid-btn"
                          onClick={() => onChangeSpaciousLayout(false)}
                          aria-pressed={!isSpaciousLayout}
                          className="p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1"
                          style={{
                            borderColor: !isSpaciousLayout ? accentHex : 'var(--border)',
                            backgroundColor: !isSpaciousLayout
                              ? 'var(--accent-soft)'
                              : 'var(--surface)',
                          }}
                        >
                          <Grid2x2 className="w-4 h-4" style={{ color: accentHex }} />
                          <p className="text-xs font-semibold text-[var(--ink)]">
                            {lang === 'th' ? 'ตารางมาตรฐาน' : 'Grid'}
                          </p>
                          <p className="text-[10.5px] text-[var(--muted)]">
                            {lang === 'th' ? 'โฟกัสทีละคอลเลกชัน' : 'Focused catalog view'}
                          </p>
                        </button>

                        <button
                          type="button"
                          data-testid="layout-spacious-btn"
                          onClick={() => onChangeSpaciousLayout(true)}
                          aria-pressed={isSpaciousLayout}
                          className="p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1"
                          style={{
                            borderColor: isSpaciousLayout ? accentHex : 'var(--border)',
                            backgroundColor: isSpaciousLayout
                              ? 'var(--accent-soft)'
                              : 'var(--surface)',
                          }}
                        >
                          <LayoutGrid className="w-4 h-4" style={{ color: accentHex }} />
                          <p className="text-xs font-semibold text-[var(--ink)]">
                            {lang === 'th' ? 'แกลเลอรีโปร่งกว้าง' : 'Spacious Gallery'}
                          </p>
                          <p className="text-[10.5px] text-[var(--muted)]">
                            {lang === 'th' ? 'ชมครบทุกคอลเลกชัน' : 'Full showcase gallery'}
                          </p>
                        </button>
                      </div>
                    </section>

                    {/* Optional Account Quick Link inside Drawer */}
                    {onOpenAccount && (
                      <section className="pt-5 border-t border-[var(--border)]">
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onOpenAccount();
                          }}
                          className="w-full p-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/35 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                        >
                          <span className="inline-flex items-center gap-2.5 text-xs font-semibold text-[var(--ink)]">
                            <UserCircle2 className="w-4 h-4" style={{ color: accentHex }} />
                            <span>
                              {accountLabel ||
                                (lang === 'th' ? 'บัญชีสมาชิกและประวัติสั่งซื้อ' : 'Account & Order History')}
                            </span>
                          </span>
                          <span className="text-[11px] font-semibold" style={{ color: accentHex }}>
                            {lang === 'th' ? 'เปิด' : 'Open'}
                          </span>
                        </button>
                      </section>
                    )}
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )
      : null;

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        data-testid="settings-gear-btn"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={t.settingsGearLabel}
        title={t.settingsGearLabel}
        className="luxury-3d-pill w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--surface-card)] hover:border-[var(--ink)]/35 text-[var(--ink)] inline-flex items-center justify-center transition-transform duration-150 cursor-pointer shrink-0"
      >
        <Settings
          className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
          style={{ color: accentHex }}
        />
      </button>
      {drawerContent}
    </div>
  );
};
