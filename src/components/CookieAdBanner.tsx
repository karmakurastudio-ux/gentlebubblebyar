import React, { useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useLanguage } from '../data/i18n';
import { CookiePreferences } from '../services/atelierStoreService';

interface CookieAdBannerProps {
  preferences: CookiePreferences;
  isModalOpen: boolean;
  accentHex: string;
  accentTextHex?: string;
  onSavePreferences: (next: { savedHistory: boolean; adCookies: boolean }) => void;
  onCloseModal: () => void;
  onOpenModal: () => void;
}

/**
 * Slim, non-intrusive GDPR-compliant bottom cookie bar docked cleanly along the bottom edge
 * so it never floats over or clips the first row of macro soap cards or navigation.
 */
export const CookieAdBanner: React.FC<CookieAdBannerProps> = ({
  preferences,
  isModalOpen,
  accentHex,
  accentTextHex = '#FFFFFF',
  onSavePreferences,
  onCloseModal,
  onOpenModal,
}) => {
  const { lang, t } = useLanguage();
  const [savedHistoryToggle, setSavedHistoryToggle] = useState(preferences.savedHistory);
  const [adCookiesToggle, setAdCookiesToggle] = useState(preferences.adCookies);

  const showBottomBar = !preferences.configured && !isModalOpen;

  return (
    <>
      {showBottomBar && (
        <aside
          role="region"
          data-testid="gdpr-cookie-bar"
          aria-label={t.cookieTitle}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[#FCF8F0]/94 dark:bg-[#2B263E]/95 backdrop-blur-md shadow-[0_-6px_22px_-12px_rgba(42,33,28,0.18)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="atelier-container py-1.5 sm:py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Cookie
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: accentHex }}
                aria-hidden="true"
              />
              <p className="text-[11px] text-[var(--ink)] truncate sm:whitespace-normal sm:line-clamp-1 leading-snug">
                {lang === 'th'
                  ? 'เราใช้คุกกี้เพื่อดูแลถุงช้อปปิ้งและช่วยจดจำกลิ่นหอมที่คุณชื่นชอบอย่างปลอดภัย'
                  : 'We use gentle cookies to keep your shopping bag safe and remember your favourite rituals.'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 ml-auto">
              <button
                type="button"
                data-testid="cookie-preferences-btn"
                onClick={() => {
                  setSavedHistoryToggle(preferences.savedHistory);
                  setAdCookiesToggle(preferences.adCookies);
                  onOpenModal();
                }}
                className="h-7 px-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[11px] font-medium text-[var(--muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{t.cookieCustomize}</span>
              </button>

              <button
                type="button"
                data-testid="cookie-essential-btn"
                onClick={() => onSavePreferences({ savedHistory: true, adCookies: false })}
                className="h-7 px-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink)]/30 cursor-pointer whitespace-nowrap"
              >
                {t.cookieEssentialOnly}
              </button>

              <button
                type="button"
                data-testid="cookie-accept-all-btn"
                onClick={() => onSavePreferences({ savedHistory: true, adCookies: true })}
                className="luxury-3d-pill h-7 px-3 rounded-full text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-opacity hover:opacity-90"
                style={{ backgroundColor: accentHex, color: accentTextHex }}
              >
                {lang === 'th' ? 'ยอมรับทั้งหมด' : 'Accept All'}
              </button>
            </div>
          </div>
        </aside>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241E2C]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t.cookieTitle}
          onClick={onCloseModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto luxury-3d-card bg-[var(--surface-card)] border border-[var(--border)] p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p
                  className="text-[11px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5"
                  style={{ color: accentHex }}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t.cookieCustomize}</span>
                </p>
                <h2 className="font-serif text-xl font-medium text-[var(--ink)]">
                  {lang === 'th' ? 'การตั้งค่าความเป็นส่วนตัวและคุกกี้' : 'Your Privacy & Cookie Preferences'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Close"
                className="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--muted)] leading-relaxed">
              {lang === 'th'
                ? 'คุณสามารถเลือกเปิดหรือปิดคุกกี้ได้ทุกเมื่อ คุกกี้ที่จำเป็นจะช่วยดูแลรายการในถุงช้อปปิ้งและความปลอดภัยของบัญชีคุณ'
                : 'You are always in control of your privacy. Essential cookies simply keep your bag and account experience smooth and secure.'}
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70">
                <div>
                  <p className="text-xs font-semibold text-[var(--ink)]">
                    {lang === 'th' ? 'คุกกี้ที่จำเป็นต่อการใช้งาน' : 'Essential Storefront Cookies'}
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">
                    {lang === 'th' ? 'เปิดใช้งานเสมอสำหรับถุงสินค้าและภาษา' : 'Always active for your bag & language'}
                  </p>
                </div>
                <span className="text-[10.5px] font-semibold text-[var(--muted)] uppercase">
                  {lang === 'th' ? 'จำเป็น' : 'Required'}
                </span>
              </div>

              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] cursor-pointer">
                <span className="text-xs font-medium text-[var(--ink)]">
                  {lang === 'th'
                    ? 'จดจำกลิ่นที่เพิ่งชมและธีมที่ชอบ'
                    : 'Remember recently viewed rituals & visual theme'}
                </span>
                <input
                  type="checkbox"
                  checked={savedHistoryToggle}
                  onChange={(e) => setSavedHistoryToggle(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                  style={{ accentColor: accentHex }}
                />
              </label>

              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] cursor-pointer">
                <span className="text-xs font-medium text-[var(--ink)]">
                  {lang === 'th'
                    ? 'ข้อเสนอและคำแนะนำกลิ่นหอมเฉพาะคุณ'
                    : 'Tailored skincare & seasonal gift suggestions'}
                </span>
                <input
                  type="checkbox"
                  checked={adCookiesToggle}
                  onChange={(e) => setAdCookiesToggle(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                  style={{ accentColor: accentHex }}
                />
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onSavePreferences({ savedHistory: true, adCookies: false });
                  onCloseModal();
                }}
                className="h-10 px-4 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink)] cursor-pointer"
              >
                {t.cookieEssentialOnly}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSavePreferences({
                    savedHistory: savedHistoryToggle,
                    adCookies: adCookiesToggle,
                  });
                  onCloseModal();
                }}
                className="luxury-3d-pill flex-1 h-10 px-4 rounded-full text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: accentHex, color: accentTextHex }}
              >
                {t.cookieSavePrefs}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
