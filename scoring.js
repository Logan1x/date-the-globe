export function parseYear(text) {
  const value = text.trim();
  return /^[1-9]\d{3}$/.test(value) ? Number(value) : null;
}

export function compareGuess(guess, { start, end }) {
  if ('year' in guess) {
    const offset = guess.year < start ? guess.year - start : Math.max(0, guess.year - end);
    return { correct: offset === 0, offset };
  }
  const startOffset = guess.start - start;
  const endOffset = guess.end - end;
  return { correct: startOffset === 0 && endOffset === 0, startOffset, endOffset };
}

export function describeOffset(offset) {
  if (!offset) return 'right on';
  const years = Math.abs(offset);
  return `${years} ${years === 1 ? 'year' : 'years'} ${offset < 0 ? 'early' : 'late'}`;
}
