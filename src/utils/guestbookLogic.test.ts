import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  containsBlockedLanguage,
  containsSpamLink,
  formatGuestbookTimestamp,
  validateGuestbookDraft,
} from './guestbookLogic';

describe('guestbookLogic pure helpers', () => {
  it('validates clean notes and defaults empty visitor names safely', () => {
    const res = validateGuestbookDraft(
      {
        visitorName: '   ',
        note: 'Such a calming Damask Rose scent and silky foam!',
        rating: 5,
        mood: 'serene',
        favoriteScent: 'Damask Rose & Silk Milk',
      },
      'en',
    );
    assert.equal(res.ok, true);
    assert.equal(res.sanitized?.visitorName, 'Guest');
    assert.equal(res.sanitized?.rating, 5);
    assert.equal(res.sanitized?.mood, 'serene');

    const resTh = validateGuestbookDraft(
      {
        note: 'กลิ่นหอมละมุนมาก ผิวนุ่มชุ่มชื้นสุดๆ',
        rating: 5,
        mood: 'radiant',
        favoriteScent: 'น้ำนมมะพร้าวไทยและทองคำ 24K',
      },
      'th',
    );
    assert.equal(resTh.ok, true);
    assert.equal(resTh.sanitized?.visitorName, 'แขกผู้มาเยือน');
  });

  it('blocks English and Thai profanity and spam URLs cleanly', () => {
    assert.equal(containsBlockedLanguage('This is total bullshit!'), false);
    assert.equal(containsBlockedLanguage('What the fuck is this'), true);
    assert.equal(containsBlockedLanguage('เว็บพนันออนไลน์ สล็อตเว็บตรง'), true);
    assert.equal(containsSpamLink('Visit https://spam-shop.xyz now'), true);
    assert.equal(containsSpamLink('Loved the 24K gold mango soap bar!'), false);

    const blocked = validateGuestbookDraft({
      visitorName: 'Test',
      note: 'Check out https://evil-promo.com for free stuff',
      rating: 5,
      mood: 'delighted',
      favoriteScent: 'Damask Rose & Silk Milk',
    });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.errorCode, 'spam-link-detected');
  });

  it('rejects too-short notes and invalid ratings', () => {
    const shortRes = validateGuestbookDraft({
      note: 'Hi',
      rating: 5,
      mood: 'radiant',
      favoriteScent: 'Thai Coconut Milk & 24K Gold',
    });
    assert.equal(shortRes.ok, false);
    assert.equal(shortRes.errorCode, 'note-too-short');

    const badRating = validateGuestbookDraft({
      note: 'Lovely handmade gold soap!',
      rating: 7,
      mood: 'radiant',
      favoriteScent: 'Thai Coconut Milk & 24K Gold',
    });
    assert.equal(badRating.ok, false);
    assert.equal(badRating.errorCode, 'invalid-rating');
  });

  it('formats relative timestamps accurately in EN and TH', () => {
    const now = Date.parse('2026-12-30T12:00:00.000Z');
    assert.equal(formatGuestbookTimestamp('2026-12-30T11:59:40.000Z', 'en', now), 'Just now');
    assert.equal(formatGuestbookTimestamp('2026-12-30T11:45:00.000Z', 'en', now), '15m ago');
    assert.equal(formatGuestbookTimestamp('2026-12-30T09:00:00.000Z', 'th', now), '3 ชั่วโมงที่แล้ว');
    assert.equal(formatGuestbookTimestamp('2026-12-27T12:00:00.000Z', 'en', now), '3d ago');
  });
});
