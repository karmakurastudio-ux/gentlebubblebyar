export type DeliveryPreferenceId =
  | 'bangkok-same-day'
  | 'bangkok-scheduled'
  | 'nationwide-express';

export interface DeliveryOptionSpec {
  id: DeliveryPreferenceId;
  labelEn: string;
  labelTh: string;
  shortLabelEn: string;
  shortLabelTh: string;
  etaEn: string;
  etaTh: string;
  baseFeeThb: number;
  freeOverThb: number;
  descriptionEn: string;
  descriptionTh: string;
}

export const DELIVERY_OPTIONS: ReadonlyArray<DeliveryOptionSpec> = [
  {
    id: 'bangkok-same-day',
    labelEn: 'Same-Day Bangkok Courier',
    labelTh: 'แมสเซนเจอร์กรุงเทพฯ ภายในวันเดียว',
    shortLabelEn: 'Bangkok Same-Day',
    shortLabelTh: 'กทม. ส่งด่วนวันนี้',
    etaEn: '2–4 hours (Order before 17:00)',
    etaTh: '2–4 ชม. (สั่งก่อน 17:00 น.)',
    baseFeeThb: 120,
    freeOverThb: 2500,
    descriptionEn: 'Temperature-safe messenger hand-delivery across Bangkok & perimeter.',
    descriptionTh: 'ส่งตรงถึงมือด้วยแมสเซนเจอร์ดูแลความเย็นทั่วกรุงเทพฯ และปริมณฑล',
  },
  {
    id: 'bangkok-scheduled',
    labelEn: 'Scheduled Bangkok Time-Slot',
    labelTh: 'นัดเวลารับในกรุงเทพฯ ล่วงหน้า',
    shortLabelEn: 'Scheduled Bangkok',
    shortLabelTh: 'กทม. นัดเวลาส่ง',
    etaEn: 'Pick morning (10–13h) or afternoon (14–18h)',
    etaTh: 'เลือกรอบเช้า (10–13 น.) หรือบ่าย (14–18 น.)',
    baseFeeThb: 90,
    freeOverThb: 2000,
    descriptionEn: 'Ideal for birthday surprises, hotel concierge drop-offs, and gift gifting.',
    descriptionTh: 'เหมาะสำหรับเซอร์ไพรส์วันเกิด ส่งโรงแรม หรือของขวัญนัดเวลาพิเศษ',
  },
  {
    id: 'nationwide-express',
    labelEn: 'Nationwide Thailand Express',
    labelTh: 'จัดส่งด่วนทั่วประเทศไทย (EMS / Flash)',
    shortLabelEn: 'Thailand Express',
    shortLabelTh: 'ส่งด่วนทั่วไทย',
    etaEn: '1–3 business days with cushioned cold-wrap',
    etaTh: '1–3 วันทำการ พร้อมห่อกันกระแทกและกันความร้อน',
    baseFeeThb: 65,
    freeOverThb: 2000,
    descriptionEn: 'Tracked parcel across all 77 Thai provinces, free on orders ฿2,000+.',
    descriptionTh: 'จัดส่งพร้อมเลขพัสดุครบ 77 จังหวัด ส่งฟรีเมื่อยอดสั่งซื้อ ฿2,000 ขึ้นไป',
  },
];

export const DELIVERY_PREF_STORAGE_KEY = 'gentlebubble_delivery_pref_v1';
export const GIFT_NOTE_STORAGE_KEY = 'gentlebubble_gift_note_v1';

export function getDeliveryOption(id: DeliveryPreferenceId): DeliveryOptionSpec {
  return DELIVERY_OPTIONS.find((opt) => opt.id === id) ?? DELIVERY_OPTIONS[0];
}

export function calculateDeliveryFeeThb(
  optionId: DeliveryPreferenceId,
  subtotalThb: number,
): number {
  const spec = getDeliveryOption(optionId);
  if (subtotalThb <= 0) return 0;
  return subtotalThb >= spec.freeOverThb ? 0 : spec.baseFeeThb;
}

export function loadSavedDeliveryPreference(): DeliveryPreferenceId {
  if (typeof window === 'undefined') return 'bangkok-same-day';
  try {
    const saved = window.localStorage.getItem(DELIVERY_PREF_STORAGE_KEY) as DeliveryPreferenceId | null;
    if (saved && DELIVERY_OPTIONS.some((opt) => opt.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'bangkok-same-day';
}

export function saveDeliveryPreference(id: DeliveryPreferenceId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DELIVERY_PREF_STORAGE_KEY, id);
  } catch {
    // Ignore storage access restrictions
  }
}

export function loadSavedGiftNote(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(GIFT_NOTE_STORAGE_KEY) ?? '').slice(0, 200);
  } catch {
    return '';
  }
}

export function saveGiftNote(note: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GIFT_NOTE_STORAGE_KEY, note.slice(0, 200));
  } catch {
    // Ignore storage access restrictions
  }
}
