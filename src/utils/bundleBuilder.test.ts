import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BUNDLE_SOAP_SIZE_PRICE_THB,
  calculateMarbleBundlePrice,
  formatBundleBagDetails,
  sanitizeEngravingText,
} from './bundleBuilder';

describe('bundleBuilder pure pricing and formatting', () => {
  it('applies 15% quartet bundle discount and rounds to nearest 10 THB', () => {
    const pricing = calculateMarbleBundlePrice({
      chestStyle: 'calacatta-white', // 1250
      soapPriceThb: BUNDLE_SOAP_SIZE_PRICE_THB.full, // 1000
      bathBombPriceThb: 750,
      candlePriceThb: 850,
      loofahIncluded: true, // 250
    });

    // Retail sum: 1250 + 1000 + 750 + 850 + 250 = 4100
    // 15% off -> 3485 -> rounded to nearest 10 -> 3490
    assert.equal(pricing.retailTotalThb, 4100);
    assert.equal(pricing.finalPriceThb, 3490);
    assert.equal(pricing.bundleDiscountThb, 610);
    assert.equal(pricing.savingsPercent, 15);
    assert.equal(pricing.qualifiesFreeShipping, true);
  });

  it('recalculates accurately when upgrading marble chest and mega soap bar', () => {
    const pricing = calculateMarbleBundlePrice({
      chestStyle: 'checkered-occasions', // 1450
      soapPriceThb: BUNDLE_SOAP_SIZE_PRICE_THB.mega, // 2500
    });

    // Retail sum: 1450 + 2500 + 750 + 850 + 250 = 5800
    // 15% off -> 4930
    assert.equal(pricing.retailTotalThb, 5800);
    assert.equal(pricing.finalPriceThb, 4930);
    assert.equal(pricing.bundleDiscountThb, 870);
  });

  it('sanitizes brass engraving notes and builds unique bag keys', () => {
    assert.equal(
      sanitizeEngravingText('   FOR   ARCHAWEE   2026   '),
      'FOR ARCHAWEE 2026',
    );
    assert.equal(sanitizeEngravingText('A'.repeat(60)).length, 36);

    const details = formatBundleBagDetails(
      {
        chestStyle: 'nero-dark',
        soapId: 'dark-red-wine',
        soapName: 'Bordeaux Reserve',
        soapSize: 'full',
        bathBombId: 'bb-dark-red-wine',
        bathBombName: 'Red Wine Resveratrol Soak',
        candleLine: 'dark',
        candleName: 'Velvet Cacao & Amber Botanical Candle',
        engravingText: 'HAPPY ANNIVERSARY',
      },
      'en',
    );

    assert.match(details.name, /4-Piece Marble Chest/i);
    assert.equal(details.giftNote, 'HAPPY ANNIVERSARY');
    assert.ok(details.cartKey.includes('nero-dark'));
    assert.ok(details.cartKey.includes('happy-anniversary'));
  });
});
