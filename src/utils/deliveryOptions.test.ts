import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateDeliveryFeeThb,
  DELIVERY_OPTIONS,
  getDeliveryOption,
} from './deliveryOptions';

describe('deliveryOptions pure logic', () => {
  it('provides all 3 Thailand & Bangkok shipping options', () => {
    assert.equal(DELIVERY_OPTIONS.length, 3);
    assert.equal(getDeliveryOption('bangkok-same-day').baseFeeThb, 120);
    assert.equal(getDeliveryOption('nationwide-express').baseFeeThb, 65);
  });

  it('applies free shipping threshold accurately', () => {
    assert.equal(calculateDeliveryFeeThb('bangkok-same-day', 0), 0);
    assert.equal(calculateDeliveryFeeThb('bangkok-same-day', 1200), 120);
    assert.equal(calculateDeliveryFeeThb('bangkok-same-day', 2500), 0);
    assert.equal(calculateDeliveryFeeThb('nationwide-express', 1999), 65);
    assert.equal(calculateDeliveryFeeThb('nationwide-express', 2000), 0);
  });
});
