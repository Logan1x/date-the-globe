// Deterministic daily challenge and share text for Date the Globe.
// Kept pure (storage is passed in) so the same code runs in Node tests and the browser.

const DAY_MS = 86_400_000;
const STREAK_KEY = 'dtg:streak';
const PLAYED_KEY = 'dtg:daily-played';

export function dayKey(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function previousDayKey(key) {
  return dayKey(new Date(Date.parse(`${key}T00:00:00Z`) - DAY_MS));
}

function hash(text) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function dailyRound(rounds, date = new Date()) {
  if (rounds.length === 0) return undefined;
  return rounds[hash(dayKey(date)) % rounds.length];
}

function readRecord(storage) {
  try {
    const value = JSON.parse(storage.getItem(STREAK_KEY) ?? 'null');
    if (!value || typeof value !== 'object') return null;
    return typeof value.day === 'string' && Number.isInteger(value.count) && value.count >= 0 ? value : null;
  } catch {
    return null;
  }
}

export function readStreak(storage, today = dayKey()) {
  const record = readRecord(storage);
  if (!record) return 0;
  if (record.day === today || record.day === previousDayKey(today)) return record.count;
  return 0;
}

export function readPlayed(storage, today = dayKey()) {
  try {
    const value = JSON.parse(storage.getItem(PLAYED_KEY) ?? 'null');
    if (!value || typeof value !== 'object' || value.day !== today) return null;
    return { correct: !!value.correct, yearsOff: Number(value.yearsOff) || 0 };
  } catch {
    return null;
  }
}

export function recordPlayed(storage, today, correct, yearsOff) {
  const value = { day: today, correct: !!correct, yearsOff: Number(yearsOff) || 0 };
  try {
    storage.setItem(PLAYED_KEY, JSON.stringify(value));
  } catch {
    // Private browsing can reject writes; the game still works without it.
  }
  return value;
}

export function recordResult(storage, today, correct) {
  const record = readRecord(storage);
  let count;
  if (record?.day === today) {
    count = record.count;
  } else if (record?.day === previousDayKey(today)) {
    count = correct ? record.count + 1 : 0;
  } else {
    count = correct ? 1 : 0;
  }
  try {
    storage.setItem(STREAK_KEY, JSON.stringify({ day: today, count }));
  } catch {
    // Private browsing can reject writes; the game still works without a streak.
  }
  return count;
}

export function shareText({ key, round, correct, yearsOff = 0, streak = 0 }) {
  const date = new Date(`${key}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
  const answer = round.start === round.end ? String(round.start) : `${round.start}–${round.end}`;
  const result = correct
    ? `Got it: ${answer}.`
    : `Off by ${yearsOff} ${yearsOff === 1 ? 'year' : 'years'}. Answer: ${answer}.`;
  const streakLine = streak > 0
    ? `Streak: ${streak} ${streak === 1 ? 'day' : 'days'}.`
    : '';
  return [
    `Date the Globe — ${date}`,
    result,
    streakLine,
    'A new globe every day at 00:00 UTC.',
    'https://globe.khushal.work/?daily',
  ].filter(Boolean).join('\n');
}
