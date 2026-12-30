import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Feather, Send, Sparkles, Star } from 'lucide-react';
import { useLanguage } from '../data/i18n';
import {
  formatGuestbookTimestamp,
  GUESTBOOK_MOODS,
  GUESTBOOK_SCENT_OPTIONS,
  GuestbookEntry,
  GuestbookMoodId,
} from '../utils/guestbookLogic';
import {
  fetchGuestbookEntries,
  getInitialGuestbookEntries,
  submitGuestbookEntry,
} from '../utils/guestbookStore';
import { CornerPerchedBird } from './TropicalWildlifeLayer';

interface VisitorGuestbookSectionProps {
  accentHex: string;
  accentTextHex: string;
}

export const VisitorGuestbookSection: React.FC<VisitorGuestbookSectionProps> = ({
  accentHex,
  accentTextHex,
}) => {
  const { lang } = useLanguage();
  const [entries, setEntries] = useState<GuestbookEntry[]>(() => getInitialGuestbookEntries());
  const [visitorName, setVisitorName] = useState('');
  const [note, setNote] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [mood, setMood] = useState<GuestbookMoodId>('radiant');
  const [favoriteScent, setFavoriteScent] = useState<string>(GUESTBOOK_SCENT_OPTIONS[0].en);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [justPosted, setJustPosted] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchGuestbookEntries().then((loaded) => {
      if (active && loaded.length > 0) {
        setEntries(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const mapErrorMessage = (code?: string): string => {
    if (code === 'note-too-short') {
      return lang === 'th'
        ? 'กรุณาเขียนข้อความอย่างน้อย 3 ตัวอักษรค่ะ'
        : 'Please write at least 3 characters for your guestbook note.';
    }
    if (code === 'note-too-long') {
      return lang === 'th'
        ? 'ข้อความต้องไม่เกิน 280 ตัวอักษรค่ะ'
        : 'Please keep your note under 280 characters.';
    }
    if (code === 'profanity-detected') {
      return lang === 'th'
        ? 'กรุณาใช้ถ้อยคำสุภาพเพื่อรักษาบรรยากาศอบอุ่นของสมุดเยี่ยมชมค่ะ'
        : 'Please keep language warm and respectful for fellow visitors.';
    }
    if (code === 'spam-link-detected') {
      return lang === 'th'
        ? 'ขออภัย ไม่สามารถใส่ลิงก์หรือเว็บไซต์ในสมุดเยี่ยมชมได้ค่ะ'
        : 'Links and promotional URLs are not allowed in the guestbook.';
    }
    return lang === 'th'
      ? 'ไม่สามารถบันทึกข้อความได้ กรุณาลองอีกครั้งค่ะ'
      : 'Could not post your note. Please try again.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setJustPosted(false);
    setIsSubmitting(true);

    try {
      const result = await submitGuestbookEntry(
        {
          visitorName,
          note,
          rating,
          mood,
          favoriteScent,
        },
        lang,
      );

      if (!result.ok || !result.entry) {
        setErrorMessage(mapErrorMessage(result.errorCode));
        return;
      }

      setEntries((prev) => [
        result.entry!,
        ...prev.filter((item) => item.id !== result.entry!.id),
      ]);
      setNote('');
      setVisitorName('');
      setJustPosted(true);
      window.setTimeout(() => setJustPosted(false), 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMoodLabel = (moodId: GuestbookMoodId) => {
    const found = GUESTBOOK_MOODS.find((m) => m.id === moodId);
    if (!found) return lang === 'th' ? 'ประทับใจ' : 'Delighted';
    return lang === 'th' ? found.labelTh : found.labelEn;
  };

  return (
    <section
      id="guestbook"
      data-testid="visitor-guestbook-section"
      aria-labelledby="guestbook-heading"
      className="relative py-10 sm:py-14"
    >
      <div className="atelier-container space-y-6">
        {/* Section Header with Subtle Perched Tropical Bird */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: accentHex }}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'สมุดเยี่ยมชมผู้มาเยือน' : 'Visitor Guestbook'}</span>
              <CornerPerchedBird accentHex={accentHex} className="w-8 h-6 -mt-1" />
            </div>
            <h2
              id="guestbook-heading"
              className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)] tracking-tight"
            >
              {lang === 'th'
                ? 'ฝากข้อความและกลิ่นหอมที่ประทับใจ'
                : 'Leave a Note & Your Favorite Scent'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              {lang === 'th'
                ? 'แบ่งปันความรู้สึกหลังอาบน้ำ กลิ่นที่ชอบ หรือประสบการณ์มอบหีบหินอ่อนเป็นของขวัญให้เพื่อนๆ ได้อ่าน'
                : 'Share a warm bath ritual note, your favorite 24K gold bar scent, or a gift story with fellow guests.'}
            </p>
          </div>
          <p className="text-xs font-semibold text-[var(--muted)] tabular-figures">
            {entries.length} {lang === 'th' ? 'ข้อความจากผู้มาเยือน' : 'visitor notes'}
          </p>
        </div>

        {/* Two-Column Editorial Layout: Form Left + Card Wall Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Guestbook Submission Card */}
          <form
            onSubmit={handleSubmit}
            data-testid="guestbook-form"
            className="lg:col-span-5 luxury-3d-card rounded-3xl p-5 sm:p-6 bg-[var(--surface-card)]/96 space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
              <Feather className="w-4 h-4" style={{ color: accentHex }} />
              <span>{lang === 'th' ? 'ลงชื่อในสมุดเยี่ยมชม' : 'Sign the Guestbook'}</span>
            </div>

            {/* Star Rating + Mood Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {lang === 'th' ? 'คะแนนความประทับใจ' : 'Star Mood'}
                </label>
                <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} stars`}
                      aria-checked={rating === star}
                      role="radio"
                      className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-[var(--muted)]/40'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {GUESTBOOK_MOODS.map((m) => {
                  const selected = mood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer"
                      style={{
                        borderColor: selected ? accentHex : 'var(--border)',
                        backgroundColor: selected ? accentHex : 'var(--surface)',
                        color: selected ? accentTextHex : 'var(--ink)',
                      }}
                    >
                      {lang === 'th' ? m.labelTh : m.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Short Note Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <label
                  htmlFor="guestbook-note-input"
                  className="font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                >
                  {lang === 'th' ? 'ข้อความสั้นๆ ของคุณ *' : 'Your Short Note *'}
                </label>
                <span className="text-[var(--muted)] tabular-figures">{note.length}/280</span>
              </div>
              <textarea
                id="guestbook-note-input"
                data-testid="guestbook-note-input"
                rows={3}
                maxLength={280}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder={
                  lang === 'th'
                    ? 'เช่น กลิ่นมะพร้าวทอง 24K หอมละมุนมาก อาบแล้วผิวนุ่มสุดๆ...'
                    : 'e.g. The Damask Rose 24K Gold bar lathers like silk and made my evening soak feel like a spa...'
                }
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/75 focus:outline-none focus:border-[var(--accent)] resize-none"
              />
            </div>

            {/* Optional Name + Favorite Scent */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="guestbook-name-input"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                >
                  {lang === 'th' ? 'ชื่อของคุณ (ไม่บังคับ)' : 'Your Name (Optional)'}
                </label>
                <input
                  id="guestbook-name-input"
                  data-testid="guestbook-name-input"
                  type="text"
                  maxLength={48}
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder={lang === 'th' ? 'เช่น นิดา กทม.' : 'e.g. Nida · Bangkok'}
                  className="w-full h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)]/75 focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="guestbook-scent-select"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                >
                  {lang === 'th' ? 'กลิ่นที่ชื่นชอบ' : 'Favorite Scent'}
                </label>
                <select
                  id="guestbook-scent-select"
                  data-testid="guestbook-scent-select"
                  value={favoriteScent}
                  onChange={(e) => setFavoriteScent(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {GUESTBOOK_SCENT_OPTIONS.map((scent) => (
                    <option key={scent.id} value={scent.en}>
                      {lang === 'th' ? scent.th : scent.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                data-testid="guestbook-error"
                className="text-xs font-medium text-rose-600 dark:text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2"
              >
                {errorMessage}
              </p>
            )}

            {justPosted && (
              <p
                role="status"
                data-testid="guestbook-success"
                className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3 py-2 inline-flex items-center gap-1.5 w-full"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'th'
                    ? 'ขอบคุณสำหรับข้อความอันแสนอบอุ่น! บันทึกลงบนผนังเยี่ยมชมแล้วค่ะ'
                    : 'Thank you for your warm note! It is now live on our guestbook wall.'}
                </span>
              </p>
            )}

            <button
              type="submit"
              data-testid="guestbook-submit-btn"
              disabled={isSubmitting}
              className="luxury-3d-pill w-full h-10 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-92 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: accentHex, color: accentTextHex }}
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {isSubmitting
                  ? lang === 'th'
                    ? 'กำลังบันทึก...'
                    : 'Posting...'
                  : lang === 'th'
                    ? 'โพสต์ลงสมุดเยี่ยมชม'
                    : 'Post to Guestbook'}
              </span>
            </button>
          </form>

          {/* Clean Masonry / Grid Card Wall */}
          <div
            data-testid="guestbook-wall"
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            {entries.slice(0, 8).map((entry) => (
              <article
                key={entry.id}
                data-testid="guestbook-entry-card"
                className="luxury-3d-card rounded-2xl p-4 bg-[var(--surface-card)]/95 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-0.5" aria-label={`${entry.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx <= entry.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-[var(--muted)]/30'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10.5px] font-medium text-[var(--muted)] tabular-figures">
                      {formatGuestbookTimestamp(entry.createdAtIso, lang)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[var(--ink)] leading-relaxed">
                    “{entry.note}”
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-serif text-xs font-bold text-[var(--ink)] truncate">
                      {entry.visitorName}
                    </p>
                    <p
                      className="text-[10.5px] font-medium truncate inline-flex items-center gap-1"
                      style={{ color: accentHex }}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span className="truncate">{entry.favoriteScent}</span>
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] whitespace-nowrap shrink-0">
                    {getMoodLabel(entry.mood)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
