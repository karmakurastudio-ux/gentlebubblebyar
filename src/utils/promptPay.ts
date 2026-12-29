export interface PromptPayPayloadInput {
  target?: string;
  amountThb?: number;
}

export interface ConciergeOrderSummary {
  orderNumber: string;
  paymentReference: string;
  customerName: string;
  shippingAddress: string;
  engravingNote?: string;
  paymentMethod: string;
  totalThb: number;
  items: Array<{
    name: string;
    quantity: number;
    unitPriceThb: number;
  }>;
}

export const DEFAULT_PROMPTPAY_TARGET = '0891428800';
export const DEFAULT_PROMPTPAY_MERCHANT_NAME = 'GentleBubble by AR · Atelier Archawee';
export const DEFAULT_LINE_OA_ID = '@gentlebubble.ar';
export const DEFAULT_INSTAGRAM_HANDLE = 'gentlebubble.ar';

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

/**
 * Standard CRC-16/CCITT-FALSE (polynomial 0x1021, initial value 0xFFFF)
 * required by EMVCo & Bank of Thailand PromptPay QR specification.
 */
export function crc16CcittFalse(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i += 1) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function normalizePromptPayTarget(rawTarget: string): {
  subTag: '01' | '02' | '03';
  formattedValue: string;
  displayMasked: string;
} {
  const digits = rawTarget.replace(/\D/g, '');

  // Thai 10-digit mobile number starting with 0 (e.g. 0891428800 -> 0066891428800)
  if (digits.length === 10 && digits.startsWith('0')) {
    return {
      subTag: '01',
      formattedValue: `0066${digits.slice(1)}`,
      displayMasked: `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`,
    };
  }

  // Already prefixed with 66 mobile (11 digits)
  if (digits.length === 11 && digits.startsWith('66')) {
    const local = `0${digits.slice(2)}`;
    return {
      subTag: '01',
      formattedValue: `00${digits}`,
      displayMasked: `${local.slice(0, 3)}-${local.slice(3, 6)}-${local.slice(6)}`,
    };
  }

  // 13-digit Thai National ID or Corporate Tax ID
  if (digits.length === 13) {
    return {
      subTag: '02',
      formattedValue: digits,
      displayMasked: `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10, 12)}-${digits.slice(12)}`,
    };
  }

  // 15-digit e-Wallet ID
  if (digits.length === 15) {
    return {
      subTag: '03',
      formattedValue: digits,
      displayMasked: digits,
    };
  }

  // Safe fallback to default boutique mobile target
  const fallback = DEFAULT_PROMPTPAY_TARGET;
  return {
    subTag: '01',
    formattedValue: `0066${fallback.slice(1)}`,
    displayMasked: `${fallback.slice(0, 3)}-${fallback.slice(3, 6)}-${fallback.slice(6)}`,
  };
}

/**
 * Generates an EMVCo-compliant Thai PromptPay QR payload string.
 */
export function generatePromptPayPayload({
  target = DEFAULT_PROMPTPAY_TARGET,
  amountThb,
}: PromptPayPayloadInput = {}): string {
  const normalized = normalizePromptPayTarget(target);
  const hasAmount = typeof amountThb === 'number' && Number.isFinite(amountThb) && amountThb > 0;

  // Tag 29: PromptPay Merchant Account Information (AID A000000677010111)
  const merchantAccountInfo =
    tlv('00', 'A000000677010111') + tlv(normalized.subTag, normalized.formattedValue);

  const chunks: string[] = [
    tlv('00', '01'), // Payload Format Indicator
    tlv('01', hasAmount ? '12' : '11'), // 12 = dynamic amount, 11 = static
    tlv('29', merchantAccountInfo),
    tlv('53', '764'), // Currency code: THB (ISO 4217 = 764)
  ];

  if (hasAmount) {
    chunks.push(tlv('54', amountThb.toFixed(2)));
  }

  chunks.push(tlv('58', 'TH')); // Country code

  const bodyWithCrcTag = `${chunks.join('')}6304`;
  const checksum = crc16CcittFalse(bodyWithCrcTag);
  return `${bodyWithCrcTag}${checksum}`;
}

export function buildConciergeOrderMessage(
  summary: ConciergeOrderSummary,
  lang: 'th' | 'en',
): string {
  const itemLines = summary.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} x${item.quantity} (฿${(item.unitPriceThb * item.quantity).toLocaleString('en-US')})`,
    )
    .join('\n');

  if (lang === 'th') {
    const lines = [
      `ยืนยันคำสั่งซื้อ GentleBubble by AR`,
      `เลขที่คำสั่งซื้อ: #${summary.orderNumber}`,
      `รหัสอ้างอิง: ${summary.paymentReference}`,
      `ยอดชำระ: ฿${summary.totalThb.toLocaleString('en-US')} (${summary.paymentMethod})`,
      `ผู้รับ: ${summary.customerName}`,
      `ที่อยู่จัดส่ง: ${summary.shippingAddress}`,
    ];
    if (summary.engravingNote) {
      lines.push(`ข้อความสลักเลเซอร์: "${summary.engravingNote}"`);
    }
    lines.push('รายการสินค้า:', itemLines, 'แนบสลิปการโอน PromptPay เพื่อยืนยันการจัดส่งค่ะ');
    return lines.join('\n');
  }

  const lines = [
    `GentleBubble by AR — Order Confirmation`,
    `Order #: ${summary.orderNumber}`,
    `Ref: ${summary.paymentReference}`,
    `Total: ฿${summary.totalThb.toLocaleString('en-US')} THB (${summary.paymentMethod})`,
    `Recipient: ${summary.customerName}`,
    `Shipping: ${summary.shippingAddress}`,
  ];
  if (summary.engravingNote) {
    lines.push(`Laser Engraving: "${summary.engravingNote}"`);
  }
  lines.push('Items:', itemLines, 'Attaching my PromptPay transfer slip for concierge dispatch.');
  return lines.join('\n');
}

export function buildLineConciergeUrl(
  message: string,
  lineOaId: string = DEFAULT_LINE_OA_ID,
): string {
  const cleanedId = lineOaId.startsWith('@') ? lineOaId : `@${lineOaId}`;
  return `https://line.me/R/oaMessage/${encodeURIComponent(cleanedId)}/?${encodeURIComponent(message)}`;
}

export function buildInstagramConciergeUrl(handle: string = DEFAULT_INSTAGRAM_HANDLE): string {
  const cleaned = handle.replace(/^@+/, '').trim() || DEFAULT_INSTAGRAM_HANDLE;
  return `https://ig.me/m/${encodeURIComponent(cleaned)}`;
}
