import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { rounds } from '../rounds.js';
import { compareGuess, describeOffset } from '../scoring.js';
import { dailyRound, dayKey, readPlayed, readStreak, recordPlayed, recordResult, shareText } from '../daily.js';
import { eraById, eras } from './map/eras';
import { isFront, toPercent, type Rotation } from './map/projection';
import { WorldMap } from './map/WorldMap';
import { renderShareCard } from './lib/share-card';
type Mode = 'year' | 'range';
type Difficulty = 'easy' | 'medium' | 'hard';
type Selection = Difficulty | 'daily';
type Guess = { year: number } | { start: number; end: number };
type Round = (typeof rounds)[number];
type DailyResult = { correct: boolean; yearsOff: number };

const SELECTIONS: Selection[] = ['easy', 'medium', 'hard', 'daily'];

function initialSelection(): Selection {
  if (window.location.pathname.replace(/\/+$/, '') === '/daily') return 'daily';
  try {
    const stored = window.localStorage.getItem('dtg:mode');
    if (stored && (SELECTIONS as string[]).includes(stored)) return stored as Selection;
  } catch { /* storage can be blocked */ }
  return 'easy';
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function scoreGuess(guess: Guess, round: Round) {
  const score = compareGuess(guess, round);
  let feedback: string;
  if (score.correct) {
    feedback = round.start === round.end
      ? `Spot on. The year is ${round.start}.`
      : `Spot on. This world is from ${round.start}–${round.end}.`;
  } else if ('year' in guess) {
    const off = score.offset ?? 0;
    const years = Math.abs(off);
    feedback = off < 0
      ? `Too early — the answer is after ${guess.year}. Off by ${plural(years, 'year')}.`
      : `Too late — the answer is before ${guess.year}. Off by ${plural(years, 'year')}.`;
  } else {
    feedback = `Your decade was ${describeOffset(score.startOffset ?? 0)} at the start and ${describeOffset(score.endOffset ?? 0)} at the end.`;
  }
  const yearsOff = 'offset' in score
    ? Math.abs(score.offset ?? 0)
    : Math.max(Math.abs(score.startOffset ?? 0), Math.abs(score.endOffset ?? 0));
  return { correct: score.correct, feedback, yearsOff };
}

function clueCenter(round: Round): [number, number] {
  const lats = round.clues.map((c) => c.lat);
  const lngs = round.clues.map((c) => c.lng);
  const cy = lats.reduce((a, b) => a + b, 0) / lats.length;
  const cx = lngs.reduce((a, b) => a + b, 0) / lngs.length;
  return [cx, cy];
}

function roundLabel(round: Round) {
  return round.start === round.end ? String(round.start) : `${round.start}–${round.end}`;
}

function Puzzle({ round, mode, setMode, onNext, last, focusMap, coach, onDismissCoach }: {
  round: Round; mode: Mode; setMode: (mode: Mode) => void;
  onNext: (correct: boolean, yearsOff: number) => void; last: boolean; focusMap: boolean;
  coach: boolean; onDismissCoach: () => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const [year, setYear] = useState(1946);
  const [yearDraft, setYearDraft] = useState('1946');
  const [rangeStart, setRangeStart] = useState(1960);
  const [result, setResult] = useState<ReturnType<typeof scoreGuess> | null>(null);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState<Rotation>(() => {
    const [cx, cy] = clueCenter(round);
    return [-cx, -cy];
  });
  const [revealedCountries, setRevealedCountries] = useState<string[]>([]);
  const [hiddenRegions, setHiddenRegions] = useState<string[]>([]);
  const [revealedClues, setRevealedClues] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [armed, setArmed] = useState(false);
  const era = eraById(round.era) ?? eras[0];

  useEffect(() => setArmed(false), [year, rangeStart, mode]);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragStart = useRef<{ x: number; y: number; rot: Rotation } | null>(null);
  const pinchStart = useRef<{ dist: number; scale: number } | null>(null);
  const tapStart = useRef<{ x: number; y: number } | null>(null);
  const animRef = useRef<number | null>(null);

  function stopAnimation() {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }

  function animateTo(targetRot: Rotation, targetScale: number) {
    stopAnimation();
    const fromRot = rotation;
    const fromScale = scale;
    let dLng = targetRot[0] - fromRot[0];
    while (dLng > 180) dLng -= 360;
    while (dLng < -180) dLng += 360;
    const start = performance.now();
    const duration = 700;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      setRotation([fromRot[0] + dLng * e, fromRot[1] + (targetRot[1] - fromRot[1]) * e]);
      setScale(fromScale + (targetScale - fromScale) * e);
      if (t < 1) animRef.current = requestAnimationFrame(step);
      else animRef.current = null;
    };
    animRef.current = requestAnimationFrame(step);
  }

  function focusOnClues() {
    const [cx, cy] = clueCenter(round);
    const spread = Math.max(...round.clues.map((c) => Math.max(Math.abs(c.lat - cy), Math.abs(c.lng - cx))));
    const targetScale = Math.max(1.8, Math.min(4.5, 75 / (spread + 10)));
    animateTo([-cx, -cy], targetScale);
  }

  useEffect(() => () => stopAnimation(), []);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stopAnimation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      dragStart.current = { x: e.clientX, y: e.clientY, rot: rotation };
      tapStart.current = { x: e.clientX, y: e.clientY };
      pinchStart.current = null;
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
      dragStart.current = null;
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1 && dragStart.current) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      const [l0, p0] = dragStart.current.rot;
      setRotation([l0 + dx * 0.25, Math.max(-90, Math.min(90, p0 - dy * 0.25))]);
    } else if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      setScale(Math.max(1, Math.min(8, (pinchStart.current.scale * dist) / Math.max(pinchStart.current.dist, 1))));
    }
  }

  function onPointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      if (tapStart.current) {
        const moved = Math.hypot(e.clientX - tapStart.current.x, e.clientY - tapStart.current.y);
        if (moved < 6) {
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const region = el?.getAttribute('data-region');
          const name = el?.getAttribute('data-country');
          if (region) {
            setHiddenRegions((regions) => regions.includes(region) ? regions.filter((r) => r !== region) : [...regions, region]);
          } else if (name) {
            setRevealedCountries((names) => names.includes(name) ? names.filter((n) => n !== name) : [...names, name]);
          }
        }
        tapStart.current = null;
      }
      dragStart.current = null;
      pinchStart.current = null;
    } else if (pointers.current.size === 1) {
      const [p] = [...pointers.current.values()];
      dragStart.current = { x: p.x, y: p.y, rot: rotation };
      pinchStart.current = null;
      tapStart.current = null;
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const [lng, lat] = rotation;
    let next: Rotation | null = null;
    if (e.key === 'ArrowLeft') next = [lng - 15, lat];
    else if (e.key === 'ArrowRight') next = [lng + 15, lat];
    else if (e.key === 'ArrowUp') next = [lng, Math.min(90, lat + 10)];
    else if (e.key === 'ArrowDown') next = [lng, Math.max(-90, lat - 10)];
    else if (e.key === '+' || e.key === '=') setScale(s => Math.min(8, s * 1.25));
    else if (e.key === '-' || e.key === '_') setScale(s => Math.max(1, s / 1.25));
    else return;
    e.preventDefault();
    stopAnimation();
    if (next) setRotation(next);
  }

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      setScale((s) => Math.max(1, Math.min(8, s * Math.pow(1.2, -e.deltaY / 100))));
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  useEffect(() => {
    if (focusMap) viewport.current?.focus();
  }, [focusMap]);

  useEffect(() => {
    if (result) resultTitle.current?.focus();
  }, [result]);

  function applyYear(next: number) {
    const clamped = Math.max(1, Math.min(2100, Math.round(next)));
    setYear(clamped);
    setYearDraft(String(clamped));
  }

  function commitYearDraft(text: string) {
    setYearDraft(text);
    const n = Number(text);
    if (Number.isInteger(n) && n >= 1 && n <= 2100) setYear(n);
  }

  function resetView() {
    const [cx, cy] = clueCenter(round);
    animateTo([-cx, -cy], 1);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!armed) {
      setArmed(true);
      return;
    }
    const guess: Guess = mode === 'year' ? { year } : { start: rangeStart, end: rangeStart + 10 };
    setArmed(false);
    focusOnClues();
    setResult(scoreGuess(guess, round));
  }

  return <section aria-label="Map puzzle">
    <figure className="chart">
      <div ref={viewport} id="viewport" className="viewport" role="group" tabIndex={0} aria-label="Interactive globe" aria-describedby="map-help"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown + -"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}>
        <div id="layer" className="layer" style={{ transform: `scale(${scale})` }}>
          <WorldMap era={era} rotation={rotation} scale={scale} revealed={revealedCountries} hiddenRegions={hiddenRegions} ariaLabel={round.mapLabel} />
          <div id="markers" aria-hidden="true">{result && (() => {
            const stacked = new Map<string, number>();
            return round.clues.map((clue, i) => {
              if (!isFront(rotation, [clue.lng, clue.lat])) return null;
              const key = `${clue.lng},${clue.lat}`;
              const stack = stacked.get(key) ?? 0;
              stacked.set(key, stack + 1);
              const pos = toPercent(rotation, clue.lng, clue.lat);
              return <span key={clue.title} className="pin" style={{
                left: `${pos.x + stack * 4}%`, top: `${pos.y - stack * 4}%`,
                width: `${18 / scale}px`, height: `${18 / scale}px`,
                fontSize: `${10 / scale}px`,
                boxShadow: `0 0 0 ${1.5 / scale}px rgba(26, 26, 24, 0.2)`,
              }}>{i + 1}</span>;
            });
          })()}</div>
        </div>
        <div className="map-controls" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" aria-label="Zoom in" onClick={() => setScale(s => Math.min(8, s * 1.25))}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => setScale(s => Math.max(1, s / 1.25))}>−</button>
          <button type="button" aria-label="Reset view" onClick={resetView}>Reset</button>
        </div>
      </div>
      {coach && <div className="coach" role="note">
        <p>Drag to spin the globe. Pinch or scroll to zoom.</p>
        <Button className="coach-ok" onClick={onDismissCoach}>Got it</Button>
      </div>}
      <figcaption>
        <span>{revealedCountries.length === 0 && hiddenRegions.length === 0
          ? 'Tap a country to read its name'
          : `Tap again to hide a name · ${revealedCountries.length} name${revealedCountries.length === 1 ? '' : 's'}${hiddenRegions.length ? ` · ${hiddenRegions.length} hidden` : ''}`}</span>
        <span className="map-note">International borders shown, simplified</span>
      </figcaption>
      <p id="map-help" className="sr-only">Drag to rotate the globe, or focus it and use the arrow keys. Scroll, pinch, or press plus and minus to zoom. Tap a country to toggle its name.</p>
    </figure>

    {result ? <section id="result" aria-labelledby="result-title">
      <p id="verdict" className="eyebrow">{result.correct ? 'You got it' : "Here's the date range"}</p>
      <h2 ref={resultTitle} id="result-title" tabIndex={-1}>{round.start === round.end ? round.start : `${round.start}–${round.end}`}</h2>
      <p id="feedback">{result.feedback}</p>
      <p className="clues-heading">What gave it away</p>
      <ol className="clues">
        {round.clues.map(clue => <li key={clue.title}>
          <strong>{clue.title}</strong><p>{clue.description}</p>
          <a href={clue.sourceUrl} target="_blank" rel="noopener noreferrer">{clue.source}</a><br />
          <Button variant="ghost" className="quiet" aria-label={`Find on map: ${clue.title}`} onClick={() => {
            animateTo([-clue.lng, -clue.lat], 2.6);
            viewport.current?.focus();
          }}>Find on map</Button>
        </li>)}
      </ol>
      <div className="action-bar">
        <Button className="primary" onClick={() => onNext(result.correct, result.yearsOff)}>{last ? 'See results' : 'Next map'}</Button>
      </div>
    </section> : <form id="guess" onSubmit={submit}>
      <div className="guess-card" role="group" aria-labelledby="guess-label">
        <div id="guess-label" className="guess-label">When is this map set?</div>
        <ToggleGroup type="single" value={mode} onValueChange={(value: string) => {
          if (value === 'year' || value === 'range') setMode(value);
        }} className="mode" aria-label="Guess format">
          <ToggleGroupItem value="year">Year</ToggleGroupItem>
          <ToggleGroupItem value="range">Decade</ToggleGroupItem>
        </ToggleGroup>
        {mode === 'year' ? (
          <div className="stepper-wrap">
            <div className="stepper">
              <button type="button" className="step" aria-label="Previous year" onClick={() => applyYear(year - 1)}>−</button>
              <input className="year-display" type="number" min={1} max={2100} step={1} value={yearDraft}
                aria-label="Year" inputMode="numeric"
                onChange={(e) => commitYearDraft(e.target.value)}
                onBlur={() => setYearDraft(String(year))}
                onKeyDown={(e) => { if (e.key === 'Enter') setYearDraft(String(year)); }} />
              <button type="button" className="step" aria-label="Next year" onClick={() => applyYear(year + 1)}>+</button>
            </div>
            <div className="decade-jump">
              <button type="button" aria-label="Back ten years" onClick={() => applyYear(year - 10)}>−10</button>
              <button type="button" aria-label="Forward ten years" onClick={() => applyYear(year + 10)}>+10</button>
            </div>
          </div>
        ) : (
          <div className="slider">
            <span className="range-display">{rangeStart} – {rangeStart + 10}</span>
            <input type="range" min={1} max={2100} value={rangeStart} onChange={e => setRangeStart(Number(e.target.value))} aria-label="Starting year" />
            <span className="range-ticks"><span>1</span><span>1950</span><span>2100</span></span>
          </div>
        )}
        {revealedClues > 0 && (
          <ul className="clue-chips" aria-label="Revealed clues">
            {round.clues.slice(0, revealedClues).map((clue) => <li key={clue.title}>{clue.title}</li>)}
          </ul>
        )}
        <div className="help-row">
          <Button variant="ghost" className="quiet" type="button" disabled={showHint} aria-expanded={showHint}
            aria-controls="hint" onClick={() => setShowHint(true)}>
            {showHint ? 'Hint shown' : 'Give me a hint'}
          </Button>
          <Button variant="ghost" className="quiet" type="button" disabled={revealedClues >= round.clues.length}
            onClick={() => setRevealedClues((n) => Math.min(round.clues.length, n + 1))}>
            {revealedClues >= round.clues.length ? 'All clues shown' : `Reveal a clue (${revealedClues}/${round.clues.length})`}
          </Button>
        </div>
        <Button className="primary" type="submit" aria-live="polite">
          {armed ? (mode === 'year' ? `Lock in ${year}?` : `Lock in ${rangeStart}–${rangeStart + 10}?`) : 'Lock in guess'}
        </Button>
      </div>
      {showHint && <p id="hint">{round.hint}</p>}
    </form>}
  </section>;
}

export function App() {
  const emptyPractice = { index: 0, hits: 0, results: [] as boolean[] };
  const [practice, setPractice] = useState<Record<Difficulty, typeof emptyPractice>>({
    easy: emptyPractice, medium: emptyPractice, hard: emptyPractice,
  });
  const [index, setIndex] = useState(() => initialSelection() === 'daily' && readPlayed(window.localStorage) ? 1 : 0);
  const [mode, setMode] = useState<Mode>('year');
  const [selection, setSelection] = useState<Selection>(initialSelection);
  const [focusMap, setFocusMap] = useState(false);
  const [dailyResult, setDailyResult] = useState<DailyResult | null>(() =>
    initialSelection() === 'daily' ? readPlayed(window.localStorage) : null);
  const [streak, setStreak] = useState(() => readStreak(window.localStorage));
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [savedCard, setSavedCard] = useState(false);
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [cardUrl, setCardUrl] = useState('');
  const [showCoach, setShowCoach] = useState(() => {
    try { return window.localStorage.getItem('dtg:coach') !== 'seen'; } catch { return true; }
  });
  const summaryTitle = useRef<HTMLHeadingElement>(null);
  const today = dayKey();
  const daily = selection === 'daily';

  const activeRounds: Round[] = daily
    ? [dailyRound(rounds, new Date(today))!]
    : rounds.filter((r) => r.difficulty === selection);
  const pIndex = daily ? index : practice[selection].index;
  const finished = pIndex >= activeRounds.length;
  const dailyRoundData = activeRounds[0];
  const share = daily && dailyResult && dailyRoundData
    ? shareText({ key: today, round: dailyRoundData, ...dailyResult, streak })
    : '';

  useEffect(() => { if (finished) summaryTitle.current?.focus(); }, [finished]);

  function dismissCoach() {
    setShowCoach(false);
    try { window.localStorage.setItem('dtg:coach', 'seen'); } catch { /* storage can be blocked */ }
  }

  function choose(next: Selection) {
    setSelection(next);
    setIndex(next === 'daily' && readPlayed(window.localStorage) ? 1 : 0);
    setDailyResult(next === 'daily' ? readPlayed(window.localStorage) : null);
    setCopied(false);
    setCopyFailed(false);
    setSavedCard(false);
    setCardBlob(null);
    setCardUrl('');
    setFocusMap(false);
    try { window.localStorage.setItem('dtg:mode', next); } catch { /* storage can be blocked */ }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(share);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  async function shareResult() {
    if (cardBlob) {
      const file = new File([cardBlob], 'date-the-globe.png', { type: 'image/png' });
      const shareData: ShareData = { files: [file], text: share };
      if (navigator.canShare?.(shareData)) {
        try {
          await navigator.share(shareData);
          return;
        } catch (error) {
          if ((error as Error).name === 'AbortError') return;
        }
      }
      const link = document.createElement('a');
      link.href = cardUrl;
      link.download = 'date-the-globe.png';
      link.click();
      setSavedCard(true);
      return;
    }
    await copyText();
  }

  useEffect(() => {
    if (!daily || !finished || !dailyResult || !dailyRoundData) return;
    let url = '';
    const dateLabel = new Date(`${today}T00:00:00Z`).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    });
    renderShareCard({
      dateLabel,
      answer: roundLabel(dailyRoundData),
      correct: dailyResult.correct,
      yearsOff: dailyResult.yearsOff,
      streak,
      center: clueCenter(dailyRoundData),
    }).then((blob) => {
      if (!blob) return;
      url = URL.createObjectURL(blob);
      setCardBlob(blob);
      setCardUrl(url);
    }).catch(() => { /* card is optional; the text share still works */ });
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [daily, finished, dailyResult, dailyRoundData, today, streak]);

  return <main className="app">
    <header className="masthead">
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" opacity=".45"/><path d="m26 10-4 12-8 8 4-12Z" fill="none" stroke="currentColor" strokeLinejoin="round"/><path d="m26 10-4 12-4-4Z" fill="currentColor"/></svg>
      <span>Date the Globe</span>
      {!finished && <button type="button" className="help-toggle" aria-label="Show map controls"
        onClick={() => setShowCoach(true)}>?</button>}
      <span className="round" id="round">{finished
        ? (daily ? 'Daily done' : 'Finished')
        : (daily ? `Daily · ${today}` : `${pIndex + 1} / ${activeRounds.length}`)}</span>
    </header>

    <div className="difficulty" role="group" aria-label="Mode">
      {SELECTIONS.map((s) => (
        <button key={s} type="button" aria-pressed={selection === s} className={selection === s ? 'on' : ''}
          onClick={() => choose(s)}>
          {s === 'daily' ? 'Daily' : s[0].toUpperCase() + s.slice(1)}
        </button>
      ))}
    </div>

    <p id="mode-note" aria-live="polite">{selection === 'easy'
      ? 'Well-known border changes — a good place to start.'
      : selection === 'medium'
        ? 'Older names and narrower windows.'
        : selection === 'hard'
          ? 'Subtle borders for careful eyes.'
          : 'One globe for everyone, once a day.'}</p>

    {finished ? (daily ? <section id="summary" aria-labelledby="summary-title">
      <p className="eyebrow">Daily challenge · {today}</p>
      <h2 ref={summaryTitle} id="summary-title" tabIndex={-1}>{dailyRoundData ? roundLabel(dailyRoundData) : ''}</h2>
      <p id="score">{dailyResult?.correct
        ? 'You nailed it.'
        : dailyResult ? `So close — off by ${dailyResult.yearsOff} ${dailyResult.yearsOff === 1 ? 'year' : 'years'}.` : ''}</p>
      <p id="streak">Streak: {streak} {streak === 1 ? 'day' : 'days'}. A new globe lands at 00:00 UTC.</p>
      {cardUrl && <img id="share-card" src={cardUrl} width={420} height={221}
        alt={`Your result card: ${dailyRoundData ? roundLabel(dailyRoundData) : ''}, ${dailyResult?.correct ? 'correct' : `off by ${dailyResult?.yearsOff} years`}`} />}
      {copyFailed && <>
        <p id="copy-note" role="status">Copying is blocked here. Select the text below and copy it manually.</p>
        <textarea id="share-text" readOnly value={share} rows={5} aria-label="Result to share"
          onClick={(e) => e.currentTarget.select()} />
      </>}
      <Button className="primary" onClick={shareResult}>
        {savedCard ? 'Card saved' : copied ? 'Copied' : cardBlob ? 'Share result' : 'Copy result'}
      </Button>
      <Button variant="ghost" className="quiet" onClick={copyText}>{copied ? 'Copied' : 'Copy text'}</Button>
      <Button variant="ghost" className="quiet" onClick={() => choose('easy')}>Back to practice</Button>
    </section> : <section id="summary" aria-labelledby="summary-title">
      <h2 ref={summaryTitle} id="summary-title" tabIndex={-1}>All maps dated</h2>
      <p id="score">You dated {practice[selection].hits} of {activeRounds.length} {selection} maps correctly.
        {practice[selection].hits === activeRounds.length ? ' A clean sweep.' : ''}</p>
      <ul className="recap">
        {activeRounds.map((r, i) => (
          <li key={r.era} className={practice[selection].results[i] ? 'hit' : 'miss'}>
            <span>{roundLabel(r)}</span><span>{practice[selection].results[i] ? 'Got it' : 'Missed'}</span>
          </li>
        ))}
      </ul>
      <Button className="primary" onClick={() => {
        setPractice((p) => ({ ...p, [selection]: { index: 0, hits: 0, results: [] } }));
      }}>Play again</Button>
    </section>) : <Puzzle key={`${selection}-${pIndex}`} round={activeRounds[pIndex]} mode={mode} setMode={setMode} focusMap={focusMap}
      coach={showCoach} onDismissCoach={dismissCoach}
      last={pIndex === activeRounds.length - 1} onNext={(correct, yearsOff) => {
        if (daily) {
          if (pIndex === activeRounds.length - 1) {
            setDailyResult({ correct, yearsOff });
            setStreak(recordResult(window.localStorage, today, correct));
            recordPlayed(window.localStorage, today, correct, yearsOff);
          }
          setIndex(current => current + 1);
        } else {
          setPractice((p) => ({
            ...p,
            [selection]: {
              index: p[selection].index + 1,
              hits: p[selection].hits + (correct ? 1 : 0),
              results: [...p[selection].results, correct],
            },
          }));
        }
        setFocusMap(true);
      }} />}
  </main>;
}
