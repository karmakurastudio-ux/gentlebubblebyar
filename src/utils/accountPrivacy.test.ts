import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildAccountDataExportPayload, validateDateOfBirth } from './accountPrivacy';
import { FEMININE_AVATAR_STYLES, getFeminineAvatarById } from './profileAvatars';
import { JUNGLE_BIRD_LOTTIE_DATA } from './jungleBirdLottieData';

describe('accountPrivacy, feminine avatars, and Lottie bird integrity', () => {
  it('validates Date of Birth formats and rejects future dates', () => {
    const refNow = new Date('2026-06-15T00:00:00Z');
    assert.deepEqual(validateDateOfBirth('', refNow), { valid: true });
    assert.deepEqual(validateDateOfBirth('1996-04-22', refNow), { valid: true });
    assert.deepEqual(validateDateOfBirth('2028-01-01', refNow), {
      valid: false,
      reason: 'future-date',
    });
    assert.deepEqual(validateDateOfBirth('1996-02-31', refNow), {
      valid: false,
      reason: 'invalid-format',
    });
    assert.deepEqual(validateDateOfBirth('1880-05-05', refNow), {
      valid: false,
      reason: 'out-of-range',
    });
  });

  it('builds a clean JSON export summary for Download My Data', () => {
    const payload = buildAccountDataExportPayload({
      profile: {
        displayName: 'Archawee',
        email: 'archawee@example.com',
        avatarId: 'rose-petal-muse',
        dateOfBirth: '1995-08-19',
        authProvider: 'profile',
      },
      savedHistory: true,
      personalizedRecommendations: false,
      wishlistIds: ['bright-coconut-pearl'],
      viewedRituals: [
        {
          title: 'Coconut Pearl 24K Gold Bar',
          priceThb: 1000,
          viewedAtMs: Date.parse('2026-06-01T10:00:00Z'),
        },
      ],
      orders: [],
      exportedAt: new Date('2026-06-15T12:00:00Z'),
    });

    assert.equal(payload.brand, 'GentleBubble by AR');
    assert.equal(payload.profile.dateOfBirth, '1995-08-19');
    assert.equal(payload.viewedRitualsCount, 1);
    assert.deepEqual(payload.wishlistIds, ['bright-coconut-pearl']);
  });

  it('provides 6 distinct feminine art avatar styles with valid SVG data URIs', () => {
    assert.equal(FEMININE_AVATAR_STYLES.length, 6);
    for (const style of FEMININE_AVATAR_STYLES) {
      assert.ok(style.svgDataUri.startsWith('data:image/svg+xml;utf8,'));
    }
    assert.equal(getFeminineAvatarById('morning-lotus').id, 'morning-lotus');
    assert.equal(getFeminineAvatarById('missing').id, FEMININE_AVATAR_STYLES[0].id);
  });

  it('defines a valid Lottie vector bird animation with 5 animated layers', () => {
    assert.equal(JUNGLE_BIRD_LOTTIE_DATA.fr, 30);
    assert.equal(JUNGLE_BIRD_LOTTIE_DATA.op, 90);
    assert.equal(JUNGLE_BIRD_LOTTIE_DATA.layers.length, 5);
  });
});
