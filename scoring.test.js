import test from 'node:test';
import assert from 'node:assert/strict';
import { compareGuess, describeOffset, parseYear } from './scoring.js';

const round = { start: 1990, end: 1991 };

test('accepts either boundary as a valid single-year guess', () => {
  assert.deepEqual(compareGuess({ year: 1990 }, round), { correct: true, offset: 0 });
  assert.deepEqual(compareGuess({ year: 1991 }, round), { correct: true, offset: 0 });
});

test('reports distance from nearest boundary for a single year', () => {
  assert.equal(compareGuess({ year: 1989 }, round).offset, -1);
  assert.equal(compareGuess({ year: 1995 }, round).offset, 4);
  assert.equal(describeOffset(-1), '1 year early');
});

test('checks both ends of a range independently', () => {
  assert.deepEqual(compareGuess({ start: 1980, end: 1991 }, round), { correct: false, startOffset: -10, endOffset: 0 });
  assert.ok(compareGuess({ start: 1990, end: 1991 }, round).correct);
});

test('rejects malformed years', () => {
  for (const value of ['', '945', '1900.5', '2e03', '0000']) assert.equal(parseYear(value), null);
  assert.equal(parseYear(' 1991 '), 1991);
});
