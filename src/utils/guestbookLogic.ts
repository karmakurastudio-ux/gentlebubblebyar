export type GuestbookMoodId = 'radiant' | 'serene' | 'gifted' | 'delighted' | 'enchanted';

export interface GuestbookEntry {
  id: string;
  visitorName: string;
  note: string;
  rating: number;
  mood: GuestbookMoodId;
  favoriteScent: string;
  createdAtIso: string;
  source?: 'firestore' | 'local' | 'curated';
}

export interface GuestbookDraftInput {
  visitorName?: string;
  note: string;
  rating: number;
  mood: GuestbookMoodId;
  favoriteScent: string;
}

export interface GuestbookValidationResult {
  ok: boolean;
  errorCode?:
    | 'note-too-short'
    | 'note-too-long'
    | 'profanity-detected'
    | 'spam-link-detected'
    | 'invalid-rating';
  sanitized?: {
    visitorName: string;
    note: string;
    rating: number;
    mood: GuestbookMoodId;
    favoriteScent: string;
  };
}

export const GUESTBOOK_SCENT_OPTIONS: ReadonlyArray<{
  id: string;
  en: string;
  th: string;
}> = [
  { id: 'coconut-24k', en: 'Thai Coconut Milk & 24K Gold', th: 'น้ำนมมะพร้าวไทยและทองคำ 24K' },
  { id: 'damask-rose', en: 'Damask Rose & Silk Milk', th: 'กุหลาบดามัสก์และน้ำนมไหม' },
  { id: 'alphonso-mango', en: 'Alphonso Mango & 5% Vitamin C', th: 'มะม่วงอัลฟองโซและวิตามินซี 5%' },
  { id: 'dark-cacao-espresso', en: 'Dark Cacao & Espresso Velvet', th: 'ดาร์กโกโก้และเอสเปรสโซ่กำมะหยี่' },
  { id: 'saffron-coronation', en: 'Royal Saffron & Jasmine Mist', th: 'หญ้าฝรั่นและดอกมะลิยามเช้า' },
  { id: 'dead-sea-kelp', en: 'Dead Sea Mineral & Sea Kelp', th: 'เกลือแร่เดดซีและสาหร่ายทะเล' },
  { id: 'strawberry-champagne', en: 'Strawberry Champagne & Rose Gold', th: 'สตรอว์เบอร์รีแชมเปญและโรสโกลด์' },
];

export const GUESTBOOK_MOODS: ReadonlyArray<{
  id: GuestbookMoodId;
  labelEn: string;
  labelTh: string;
}> = [
  { id: 'radiant', labelEn: 'Glowing', labelTh: 'ผิวเปล่งปลั่ง' },
  { id: 'serene', labelEn: 'Calm & Soothed', labelTh: 'ผ่อนคลายละมุน' },
  { id: 'delighted', labelEn: 'Delighted', labelTh: 'ประทับใจมาก' },
  { id: 'gifted', labelEn: 'Loved as a Gift', labelTh: 'ของขวัญสุดพิเศษ' },
  { id: 'enchanted', labelEn: 'Spa Sanctuary', labelTh: 'เหมือนยกสปามาบ้าน' },
];

const BLOCKED_TERMS_EN = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'cunt',
  'slut',
  'whore',
  'dickhead',
  'motherfucker',
  'porn',
  'viagra',
  'casino',
  'crypto giveaway',
];

const BLOCKED_TERMS_TH = [
  'ควย',
  'เหี้ย',
  'สัส',
  'มึง',
  'กู',
  'เย็ด',
  'อีดอก',
  'พนันออนไลน์',
  'สล็อตเว็บตรง',
];

const URL_SPAM_REGEX = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|xyz|ru|cn|info)\b)/i;

export function containsBlockedLanguage(text: string): boolean {
  const normalized = text.toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, '');
  for (const term of BLOCKED_TERMS_EN) {
    const pattern = new RegExp(`\\b${term.replace(/\s+/g, '\\s+')}\\b`, 'i');
    if (pattern.test(normalized)) {
      return true;
    }
  }
  for (const term of BLOCKED_TERMS_TH) {
    if (normalized.includes(term)) {
      return true;
    }
  }
  return false;
}

export function containsSpamLink(text: string): boolean {
  return URL_SPAM_REGEX.test(text);
}

export function cleanGuestbookText(raw: string, maxLength: number): string {
  return raw
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateGuestbookDraft(
  draft: GuestbookDraftInput,
  lang: 'en' | 'th' = 'en',
): GuestbookValidationResult {
  const cleanedNote = cleanGuestbookText(draft.note, 280);
  if (cleanedNote.length < 3) {
    return { ok: false, errorCode: 'note-too-short' };
  }
  if (draft.note.trim().length > 280) {
    return { ok: false, errorCode: 'note-too-long' };
  }

  const rawName = cleanGuestbookText(draft.visitorName ?? '', 48);
  const combinedForCheck = `${rawName} ${cleanedNote}`;

  if (containsSpamLink(combinedForCheck)) {
    return { ok: false, errorCode: 'spam-link-detected' };
  }
  if (containsBlockedLanguage(combinedForCheck)) {
    return { ok: false, errorCode: 'profanity-detected' };
  }

  const roundedRating = Math.round(Number(draft.rating));
  if (!Number.isFinite(roundedRating) || roundedRating < 1 || roundedRating > 5) {
    return { ok: false, errorCode: 'invalid-rating' };
  }

  const validMoodIds = new Set<GuestbookMoodId>(GUESTBOOK_MOODS.map((m) => m.id));
  const safeMood: GuestbookMoodId = validMoodIds.has(draft.mood) ? draft.mood : 'delighted';
  const fallbackName = lang === 'th' ? 'แขกผู้มาเยือน' : 'Guest';
  const safeScent = cleanGuestbookText(draft.favoriteScent, 80) || GUESTBOOK_SCENT_OPTIONS[0].en;

  return {
    ok: true,
    sanitized: {
      visitorName: rawName || fallbackName,
      note: cleanedNote,
      rating: roundedRating,
      mood: safeMood,
      favoriteScent: safeScent,
    },
  };
}

export function formatGuestbookTimestamp(
  isoString: string,
  lang: 'en' | 'th',
  nowMs: number = Date.now(),
): string {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) {
    return lang === 'th' ? 'เมื่อสักครู่' : 'Just now';
  }
  const diffSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  if (diffSec < 60) {
    return lang === 'th' ? 'เมื่อสักครู่' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === 'th' ? `${diffMin} นาทีที่แล้ว` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return lang === 'th' ? `${diffHr} ชั่วโมงที่แล้ว` : `${diffHr}h ago`;
  }
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) {
    return lang === 'th' ? `${diffDays} วันที่แล้ว` : `${diffDays}d ago`;
  }
  try {
    return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(parsed));
  } catch {
    return isoString.slice(0, 10);
  }
}

export const CURATED_GUESTBOOK_ENTRIES: ReadonlyArray<GuestbookEntry> = [
  {
    id: 'curated-ploi-bkk',
    visitorName: 'Ploy N.',
    note: 'The Thai Coconut & 24K Gold bar lathers like silk butter and leaves my bathroom smelling like a sunlit spa in Thonglor.',
    rating: 5,
    mood: 'radiant',
    favoriteScent: 'Thai Coconut Milk & 24K Gold',
    createdAtIso: '2026-12-26T09:15:00.000Z',
    source: 'curated',
  },
  {
    id: 'curated-kanya-gift',
    visitorName: 'Kanya W.',
    note: 'Ordered the 4-piece marble chest for my sister’s birthday with same-day Bangkok courier—arrived wrapped in satin ribbon within 3 hours.',
    rating: 5,
    mood: 'gifted',
    favoriteScent: 'Damask Rose & Silk Milk',
    createdAtIso: '2026-12-27T14:40:00.000Z',
    source: 'curated',
  },
  {
    id: 'curated-mira-chiangmai',
    visitorName: 'Mira T.',
    note: 'Dead Sea Kelp & Dark Cacao gently polishes without stripping dry skin. Already planning my next marble chest refill.',
    rating: 5,
    mood: 'serene',
    favoriteScent: 'Dead Sea Mineral & Sea Kelp',
    createdAtIso: '2026-12-28T18:20:00.000Z',
    source: 'curated',
  },
  {
    id: 'curated-claire-sg',
    visitorName: 'Claire L.',
    note: 'Fell in love with the Alphonso Mango 5% Vitamin C bar—warm, bright, joyful scent and zero tightness after an evening soak.',
    rating: 5,
    mood: 'enchanted',
    favoriteScent: 'Alphonso Mango & 5% Vitamin C',
    createdAtIso: '2026-12-29T11:05:00.000Z',
    source: 'curated',
  },
];
