import test from 'node:test';
import assert from 'node:assert/strict';
import { rounds } from './rounds.js';

test('each round has a playable date window, an era and visible sourced clues', () => {
  assert.ok(rounds.length >= 3);
  const eras = new Set();
  const difficulties = new Set();
  for (const round of rounds) {
    assert.ok(Number.isInteger(round.start) && Number.isInteger(round.end));
    assert.ok(round.start <= round.end);
    assert.ok(round.mapLabel && round.hint);
    assert.match(round.era, /^[\w-]+$/);
    assert.ok(!eras.has(round.era), 'each round has a different era');
    eras.add(round.era);
    assert.ok(['easy', 'medium', 'hard'].includes(round.difficulty), 'difficulty is easy/medium/hard');
    difficulties.add(round.difficulty);
    assert.ok(round.clues.length >= 2);
    for (const clue of round.clues) {
      assert.ok(clue.title && clue.description && clue.source);
      assert.equal(new URL(clue.sourceUrl).protocol, 'https:');
      assert.ok(Number.isFinite(clue.lng) && clue.lng >= -180 && clue.lng <= 180);
      assert.ok(Number.isFinite(clue.lat) && clue.lat >= -90 && clue.lat <= 90);
    }
  }
  assert.deepEqual([...difficulties].sort(), ['easy', 'hard', 'medium'], 'all difficulties present');
});
