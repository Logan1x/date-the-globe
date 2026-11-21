import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { rounds } from './rounds.js';

test('each round has a playable date window, a map and visible sourced clues', async () => {
  assert.equal(rounds.length, 3);
  const mapPaths = new Set();
  for (const round of rounds) {
    assert.ok(Number.isInteger(round.start) && Number.isInteger(round.end));
    assert.ok(round.start <= round.end);
    assert.ok(round.mapLabel && round.hint);
    assert.match(round.map, /^\.\/maps\/[\w-]+\.svg$/);
    assert.ok(!mapPaths.has(round.map), 'each round has different map artwork');
    mapPaths.add(round.map);
    const svg = await readFile(new URL(round.map, import.meta.url), 'utf8');
    assert.match(svg, /viewBox="0 0 640 400"/);
    assert.ok(round.clues.length >= 2);
    for (const clue of round.clues) {
      assert.ok(clue.title && clue.description && clue.source);
      assert.equal(new URL(clue.sourceUrl).protocol, 'https:');
      for (const coord of [clue.x, clue.y]) assert.ok(Number.isFinite(coord) && coord >= 0 && coord <= 100);
    }
  }
});
