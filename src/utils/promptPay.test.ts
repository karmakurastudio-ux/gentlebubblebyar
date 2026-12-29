import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildConciergeOrderMessage,
  buildInstagramConciergeUrl,
  buildLineConciergeUrl,
  crc16CcittFalse,
  generatePromptPayPayload,
  normalizePromptPayTarget,
} from './promptPay';

describe('promptPay EMVCo & concierge helpers', () => {
  it('computes standard CRC-16/CCITT-FALSE check value (123456789 -> 29B1)', () => {
    assert.equal(crc16CcittFalse('123456789'), '29B1');
  });

  it('normalizes Thai mobile numbers and 13-digit Tax IDs properly', () => {
    const mobile = normalizePromptPayTarget('089-142-8800');
    assert.equal(mobile.subTag, '01');
    assert.equal(mobile.formattedValue, '0066891428800');

    const taxId = normalizePromptPayTarget('1-1017-00123-45-6');
    assert.equal(taxId.subTag, '02');
    assert.equal(taxId.formattedValue, '1101700123456');
  });

  it('generates valid EMVCo Thai PromptPay payload with THB currency and dynamic amount', () => {
    const payload = generatePromptPayPayload({
      target: '0891428800',
      amountThb: 3490,
    });

    assert.ok(payload.startsWith('000201010212')); // Dynamic EMVCo QR
    assert.ok(payload.includes('A000000677010111')); // PromptPay AID
    assert.ok(payload.includes('01130066891428800')); // Mobile target
    assert.ok(payload.includes('5303764')); // THB currency
    assert.ok(payload.includes('54073490.00')); // Exact amount
    assert.ok(payload.includes('5802TH')); // Thailand

    const body = payload.slice(0, -4);
    const crc = payload.slice(-4);
    assert.equal(crc16CcittFalse(body), crc);
  });

  it('builds bilingual concierge messages and LINE / IG deep links', () => {
    const msgTh = buildConciergeOrderMessage(
      {
        orderNumber: 'GB-4821',
        paymentReference: 'TXN-GB-4821-9012',
        customerName: 'Archawee',
        shippingAddress: 'Sukhumvit 49, Bangkok',
        engravingNote: 'FOR MOM',
        paymentMethod: 'PromptPay QR',
        totalThb: 3490,
        items: [{ name: '4-Piece Marble Chest', quantity: 1, unitPriceThb: 3490 }],
      },
      'th',
    );
    assert.match(msgTh, /GB-4821/);
    assert.match(msgTh, /FOR MOM/);
    assert.match(msgTh, /3,490/);

    const lineUrl = buildLineConciergeUrl(msgTh, '@gentlebubble.ar');
    assert.ok(lineUrl.startsWith('https://line.me/R/oaMessage/%40gentlebubble.ar/?'));
    assert.equal(buildInstagramConciergeUrl('@gentlebubble.ar'), 'https://ig.me/m/gentlebubble.ar');
  });
});
