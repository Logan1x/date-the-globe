import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { rounds } from '../rounds.js';
import { compareGuess, describeOffset } from '../scoring.js';
import { eraById, eras } from './map/eras';
import { toPercent, type Rotation } from './map/projection';
import { WorldMap } from './map/WorldMap';
type Mode = 'year' | 'range';
type Difficulty = 'easy' | 'medium' | 'hard';
type Guess = { year: number } | { start: number; end: number };
type Round = (typeof rounds)[number];

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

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
      ? `Too early. The answer is later than ${guess.year}. You were ${plural(years, 'year')} before the window.`
      : `Too late. The answer is earlier than ${guess.year}. You were ${plural(years, 'year')} after the window.`;
  } else {
    feedback = `Your decade was ${describeOffset(score.startOffset ?? 0)} at the start and ${describeOffset(score.endOffset ?? 0)} at the end.`;
  }
  return { correct: score.correct, feedback };
}

function clueCenter(round: Round): [number, number] {
  const lats = round.clues.map((c) => c.lat);
  const lngs = round.clues.map((c) => c.lng);
  const cy = lats.reduce((a, b) => a + b, 0) / lats.length;
  const cx = lngs.reduce((a, b) => a + b, 0) / lngs.length;
  return [cx, cy];
}

function Puzzle({ round, mode, setMode, onNext, last, focusMap }: {
  round: Round; mode: Mode; setMode: (mode: Mode) => void;
  onNext: (correct: boolean) => void; last: boolean; focusMap: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const [year, setYear] = useState(1946);
  const [rangeStart, setRangeStart] = useState(1960);
  const [result, setResult] = useState<ReturnType<typeof scoreGuess> | null>(null);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState<Rotation>(() => {
    const [cx, cy] = clueCenter(round);
    return [-cx, -cy];
  });
  const [revealedCountry, setRevealedCountry] = useState<string | null>(null);
  const [revealedClues, setRevealedClues] = useState(0);
  const era = eraById(round.era) ?? eras[0];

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
          const name = el?.getAttribute('data-country');
          if (name) setRevealedCountry(name);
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const guess: Guess = mode === 'year' ? { year } : { start: rangeStart, end: rangeStart + 10 };
    focusOnClues();
    setResult(scoreGuess(guess, round));
  }

  return <section aria-label="Map puzzle">
    <figure className="chart">
      <div ref={viewport} id="viewport" className="viewport" role="group" tabIndex={0} aria-label="Interactive globe" aria-describedby="map-help"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
        <div id="layer" className="layer" style={{ transform: `scale(${scale})` }}>
          <WorldMap era={era} rotation={rotation} scale={scale} revealed={revealedCountry} ariaLabel={round.mapLabel} />
          <div id="markers" aria-hidden="true">{result && round.clues.map((clue, i) => {
            const pos = toPercent(rotation, clue.lng, clue.lat);
            return <span key={clue.title} className="pin" style={{
              left: `${pos.x}%`, top: `${pos.y}%`,
              width: `${18 / scale}px`, height: `${18 / scale}px`,
              fontSize: `${10 / scale}px`,
              boxShadow: `0 0 0 ${1.5 / scale}px rgba(26, 26, 24, 0.2)`,
            }}>{i + 1}</span>;
          })}</div>
        </div>
      </div>
      <figcaption>
        <span>{revealedCountry ? `Inspecting: ${revealedCountry}` : 'Tap a country to read its name'}</span>
        <span className="map-note">International borders shown, simplified</span>
      </figcaption>
      <p id="map-help" className="sr-only">Drag to rotate the globe. Scroll or pinch to zoom. Tap a country to reveal its name.</p>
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
            setRotation([-clue.lng, -clue.lat]);
            viewport.current?.focus();
          }}>Find on map</Button>
        </li>)}
      </ol>
      <Button className="primary" onClick={() => onNext(result.correct)}>{last ? 'See results' : 'Next map'}</Button>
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
              <button type="button" className="step" aria-label="Previous year" onClick={() => setYear(y => Math.max(1, y - 1))}>−</button>
              <span className="year-display">{year}</span>
              <button type="button" className="step" aria-label="Next year" onClick={() => setYear(y => Math.min(2100, y + 1))}>+</button>
            </div>
            <div className="decade-jump">
              <button type="button" aria-label="Back ten years" onClick={() => setYear(y => Math.max(1, y - 10))}>−10</button>
              <button type="button" aria-label="Forward ten years" onClick={() => setYear(y => Math.min(2100, y + 10))}>+10</button>
            </div>
          </div>
        ) : (
          <div className="slider">
            <span className="range-display">{rangeStart} – {rangeStart + 10}</span>
            <input type="range" min={1800} max={2015} value={rangeStart} onChange={e => setRangeStart(Number(e.target.value))} aria-label="Starting year" />
            <span className="range-ticks"><span>1800</span><span>1950</span><span>2015</span></span>
          </div>
        )}
        {revealedClues > 0 && (
          <ul className="clue-chips" aria-label="Revealed clues">
            {round.clues.slice(0, revealedClues).map((clue) => <li key={clue.title}>{clue.title}</li>)}
          </ul>
        )}
        <Button className="primary" type="submit">Lock in guess</Button>
      </div>
      <div className="help-row">
        <Button variant="ghost" className="quiet" type="button" disabled={revealedClues >= round.clues.length}
          onClick={() => setRevealedClues((n) => Math.min(round.clues.length, n + 1))}>
          {revealedClues >= round.clues.length ? 'All clues shown' : `Reveal a clue (${revealedClues}/${round.clues.length})`}
        </Button>
      </div>
    </form>}
  </section>;
}

export function App() {
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState(0);
  const [mode, setMode] = useState<Mode>('year');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [focusMap, setFocusMap] = useState(false);
  const summaryTitle = useRef<HTMLHeadingElement>(null);

  const activeRounds = rounds.filter((r) => r.difficulty === difficulty);
  const finished = index >= activeRounds.length;

  useEffect(() => { if (finished) summaryTitle.current?.focus(); }, [finished]);

  function chooseDifficulty(next: Difficulty) {
    setDifficulty(next);
    setIndex(0);
    setHits(0);
    setFocusMap(false);
  }

  return <main className="app">
    <header className="masthead">
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" opacity=".45"/><path d="m26 10-4 12-8 8 4-12Z" fill="none" stroke="currentColor" strokeLinejoin="round"/><path d="m26 10-4 12-4-4Z" fill="currentColor"/></svg>
      <span>Date the Globe</span>
      <span className="round" id="round">{finished ? 'Finished' : `${index + 1} / ${activeRounds.length}`}</span>
    </header>

    <div className="difficulty" role="group" aria-label="Difficulty">
      {DIFFICULTIES.map((d) => (
        <button key={d} type="button" aria-pressed={difficulty === d} className={difficulty === d ? 'on' : ''}
          onClick={() => chooseDifficulty(d)}>
          {d[0].toUpperCase() + d.slice(1)}
        </button>
      ))}
    </div>

    {finished ? <section id="summary" aria-labelledby="summary-title">
      <h2 ref={summaryTitle} id="summary-title" tabIndex={-1}>All maps dated</h2>
      <p id="score">You dated {hits} of {activeRounds.length} {difficulty} maps correctly.</p>
      <Button className="primary" onClick={() => { setHits(0); setIndex(0); }}>Play again</Button>
    </section> : <Puzzle key={`${difficulty}-${index}`} round={activeRounds[index]} mode={mode} setMode={setMode} focusMap={focusMap}
      last={index === activeRounds.length - 1} onNext={correct => {
        if (correct) setHits(total => total + 1);
        setFocusMap(true);
        setIndex(current => current + 1);
      }} />}
  </main>;
}
