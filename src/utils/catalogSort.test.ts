import test from 'node:test';
import assert from 'node:assert/strict';
import { sortCatalogItems, type SortableDescriptor } from './catalogSort';

const SAMPLE_ITEMS: SortableDescriptor[] = [
  { id: 'c', name: 'Matcha Hinoki', price: 42, soldCount: 80, scentIntensity: 3, goldToneRank: 2 },
  { id: 'a', name: 'Anchan Sky', price: 28, soldCount: 210, scentIntensity: 5, goldToneRank: 1 },
  { id: 'b', name: 'Velvet Rose', price: 55, soldCount: 140, scentIntensity: 4, goldToneRank: 3 },
];

test('curated mode preserves original catalog order without mutating input', () => {
  const result = sortCatalogItems(SAMPLE_ITEMS, 'curated', (item) => item);
  assert.deepEqual(result.map((i) => i.id), ['c', 'a', 'b']);
  assert.notEqual(result, SAMPLE_ITEMS);
});

test('price-asc and price-desc order items correctly', () => {
  const asc = sortCatalogItems(SAMPLE_ITEMS, 'price-asc', (item) => item);
  const desc = sortCatalogItems(SAMPLE_ITEMS, 'price-desc', (item) => item);
  assert.deepEqual(asc.map((i) => i.id), ['a', 'c', 'b']);
  assert.deepEqual(desc.map((i) => i.id), ['b', 'c', 'a']);
});

test('bestselling, scent-desc, gold-tone, and name-asc sort deterministically', () => {
  assert.deepEqual(
    sortCatalogItems(SAMPLE_ITEMS, 'bestselling', (item) => item).map((i) => i.id),
    ['a', 'b', 'c'],
  );
  assert.deepEqual(
    sortCatalogItems(SAMPLE_ITEMS, 'scent-desc', (item) => item).map((i) => i.id),
    ['a', 'b', 'c'],
  );
  assert.deepEqual(
    sortCatalogItems(SAMPLE_ITEMS, 'gold-tone', (item) => item).map((i) => i.id),
    ['a', 'c', 'b'],
  );
  assert.deepEqual(
    sortCatalogItems(SAMPLE_ITEMS, 'name-asc', (item) => item).map((i) => i.id),
    ['a', 'c', 'b'],
  );
});
