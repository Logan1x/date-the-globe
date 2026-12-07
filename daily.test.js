import test from 'node:test';
import assert from 'node:assert/strict';
import { rounds } from './rounds.js';
import { dailyRound, dayKey, previousDayKey, readStreak, recordResult, shareText } from './daily.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('day keys use UTC so everyone sees the same challenge', () => {
  assert.equal(dayKey(new Date('2026-12-07T23:59:00Z')), '2026-12-07');
  assert.equal(dayKey(new Date('2026-12-08T00:01:00Z')), '2026-12-08');
  assert.equal(previousDayKey('2026-01-01'), '2025-12-31');
});

test('daily round is stable per day and rotates over a year', () => {
  const day = new Date('2026-12-07T12:00:00Z');
  assert.equal(dailyRound(rounds, day), dailyRound(rounds, day));
  const picks = new Set();
  for (let i = 0; i < 365; i += 1) {
    picks.add(dailyRound(rounds, new Date(Date.UTC(2026, 0, 1 + i))));
  }
  assert.equal(picks.size, rounds.length);
  assert.deepEqual(dailyRound([], day), undefined);
});

test('streak grows on consecutive days and resets after a gap or a miss', () => {
  const storage = memoryStorage();
  assert.equal(recordResult(storage, '2026-12-05', true), 1);
  assert.equal(recordResult(storage, '2026-12-06', true), 2);
  assert.equal(readStreak(storage, '2026-12-06'), 2);
  assert.equal(readStreak(storage, '2026-12-08'), 0);
  assert.equal(recordResult(storage, '2026-12-07', false), 0);
  assert.equal(recordResult(storage, '2026-12-08', true), 1);
});

test('a second attempt on the same day does not double the streak', () => {
  const storage = memoryStorage();
  assert.equal(recordResult(storage, '2026-12-07', true), 1);
  assert.equal(recordResult(storage, '2026-12-07', true), 1);
  assert.equal(readStreak(storage, '2026-12-08'), 1);
});

test('share text includes the date, the answer and the site', () => {
  const round = rounds[0];
  const text = shareText({ key: '2026-12-07', round, correct: false, yearsOff: 4, streak: 3 });
  assert.match(text, /7 Dec 2026/);
  assert.match(text, /Off by 4 years/);
  assert.match(text, new RegExp(`${round.start}–${round.end}`));
  assert.match(text, /Streak: 3 days/);
  assert.match(text, /https:\/\/globe\.khushal\.work/);
  assert.match(shareText({ key: '2026-12-07', round, correct: true, yearsOff: 0 }), /Got it:/);
});
