import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { createMapView } from '../map-view.js';
import { rounds } from '../rounds.js';
import { compareGuess, describeOffset, parseYear } from '../scoring.js';

const maps = import.meta.glob<string>('../maps/*.svg', { eager: true, import: 'default', query: '?url' });
type Mode = 'year' | 'range';
type Field = 'year' | 'start' | 'end';
type Guess = { year: number } | { start: number; end: number };
type Round = (typeof rounds)[number];

function scoreGuess(guess: Guess, round: Round) {
  const score = compareGuess(guess, round);
  const feedback = 'offset' in score && typeof score.offset === 'number' && 'year' in guess
    ? `${guess.year} was ${score.correct ? 'inside the range' : describeOffset(score.offset)}.`
    : 'start' in guess
      ? `Your start (${guess.start}) was ${describeOffset(score.startOffset ?? 0)}. Your end (${guess.end}) was ${describeOffset(score.endOffset ?? 0)}.`
      : '';
  return { correct: score.correct, feedback };
}

function Puzzle({ round, mode, setMode, onNext, last, focusMap }: {
  round: Round; mode: Mode; setMode: (mode: Mode) => void;
  onNext: (correct: boolean) => void; last: boolean; focusMap: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const mapView = useRef<ReturnType<typeof createMapView> | null>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const [hint, setHint] = useState(false);
  const [error, setError] = useState<{ field: Field; message: string } | null>(null);
  const [result, setResult] = useState<ReturnType<typeof scoreGuess> | null>(null);

  useEffect(() => {
    if (!viewport.current || !layer.current) return;
    const view = createMapView(viewport.current, layer.current);
    mapView.current = view;
    if (focusMap) viewport.current.focus();
    return () => { view.destroy(); mapView.current = null; };
  }, [focusMap]);

  useEffect(() => {
    if (result) resultTitle.current?.focus();
  }, [result]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (field: Field) => parseYear(String(data.get(field) ?? ''));
    const fail = (field: Field, message: string) => {
      setError({ field, message });
      const input = form.elements.namedItem(field);
      if (input instanceof HTMLInputElement) input.focus();
    };
    let guess: Guess;
    if (mode === 'year') {
      const year = read('year');
      if (year === null) return fail('year', 'Enter a four-digit year.');
      guess = { year };
    } else {
      const start = read('start');
      const end = read('end');
      if (start === null) return fail('start', 'Enter a four-digit starting year.');
      if (end === null) return fail('end', 'Enter a four-digit ending year.');
      if (end < start) return fail('end', 'The end year can’t be before the start year.');
      guess = { start, end };
    }
    mapView.current?.reset();
    setResult(scoreGuess(guess, round));
  }

  const fields: [Field, string][] = [['year', 'Year'], ['start', 'From'], ['end', 'To']];

  return <section aria-label="Map puzzle">
    <figure className="chart">
      <div ref={viewport} id="viewport" className="viewport" role="group" tabIndex={0} aria-label="Interactive map" aria-describedby="map-help">
        <div ref={layer} id="layer" className="layer">
          <img id="map" alt={round.mapLabel} src={maps[`../${round.map.slice(2)}`]} />
          <div id="markers" aria-hidden="true">{result && round.clues.map((clue, i) => (
            <span key={clue.title} className="pin" style={{ left: `${clue.x}%`, top: `${clue.y}%` }}>{i + 1}</span>
          ))}</div>
        </div>
      </div>
      <figcaption>
        <span>Reconstructed map</span>
        <div className="zoom" aria-label="Map controls" role="group">
          <Button variant="ghost" aria-label="Zoom out" onClick={() => mapView.current?.zoomOut()}>−</Button>
          <Button variant="ghost" aria-label="Zoom in" onClick={() => mapView.current?.zoomIn()}>+</Button>
          <Button variant="ghost" aria-label="Fit map" onClick={() => mapView.current?.reset()}>Fit</Button>
        </div>
      </figcaption>
      <p id="map-help" className="sr-only">Drag or use the arrow keys to pan. Pinch or use the plus and minus keys to zoom.</p>
    </figure>

    {result ? <section id="result" aria-labelledby="result-title">
      <p id="verdict" className="eyebrow">{result.correct ? 'You got it' : 'Here’s the date range'}</p>
      <h2 ref={resultTitle} id="result-title" tabIndex={-1}>{round.start === round.end ? round.start : `${round.start}–${round.end}`}</h2>
      <p id="feedback">{result.feedback}</p>
      <ol className="clues">
        {round.clues.map(clue => <li key={clue.title}>
          <strong>{clue.title}</strong><p>{clue.description}</p>
          <a href={clue.sourceUrl} target="_blank" rel="noopener noreferrer">{clue.source}</a><br />
          <Button variant="ghost" className="quiet" aria-label={`Find on map: ${clue.title}`} onClick={() => {
            mapView.current?.focus(clue.x, clue.y);
            viewport.current?.focus();
          }}>Find on map</Button>
        </li>)}
      </ol>
      <Button className="primary" onClick={() => onNext(result.correct)}>{last ? 'See results' : 'Next map'}</Button>
    </section> : <form id="guess" noValidate onSubmit={submit} onInput={() => setError(null)}>
      <fieldset>
        <legend>When is this map set?</legend>
        <ToggleGroup type="single" value={mode} onValueChange={(value: string) => {
          if (value === 'year' || value === 'range') { setMode(value); setError(null); }
        }} className="mode" aria-label="Guess format">
          <ToggleGroupItem value="year">Year</ToggleGroupItem>
          <ToggleGroupItem value="range">Year range</ToggleGroupItem>
        </ToggleGroup>
        <div className="fields">
          {fields.map(([field, label]) => {
            const visible = (field === 'year') === (mode === 'year');
            return <label key={field} hidden={!visible}>{label}
              <Input name={field} id={field} disabled={!visible} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="YYYY"
                aria-invalid={error?.field === field || undefined} aria-describedby={error?.field === field ? 'error' : undefined} />
            </label>;
          })}
        </div>
        <p id="error" className="error" role="alert">{error?.message}</p>
        <Button className="primary" type="submit">Lock in guess</Button>
      </fieldset>
      <Button variant="ghost" className="quiet" aria-expanded={hint} aria-controls="hint" onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Show hint'}</Button>
      <p id="hint" hidden={!hint}>{round.hint}</p>
    </form>}
  </section>;
}

export function App() {
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState(0);
  const [mode, setMode] = useState<Mode>('year');
  const [focusMap, setFocusMap] = useState(false);
  const summaryTitle = useRef<HTMLHeadingElement>(null);
  const finished = index >= rounds.length;

  useEffect(() => { if (finished) summaryTitle.current?.focus(); }, [finished]);

  return <main className="app">
    <header className="masthead">
      <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" opacity=".45"/><path d="m26 10-4 12-8 8 4-12Z" fill="none" stroke="currentColor" strokeLinejoin="round"/><path d="m26 10-4 12-4-4Z" fill="currentColor"/></svg>
      <span>Historical map puzzle</span>
      <span className="round" id="round">{finished ? 'Finished' : `Map ${index + 1} of ${rounds.length}`}</span>
    </header>
    <h1>Date the Globe</h1>
    <p className="intro">Use borders and place names to guess when this map’s world existed.</p>
    {finished ? <section id="summary" aria-labelledby="summary-title">
      <h2 ref={summaryTitle} id="summary-title" tabIndex={-1}>All maps dated</h2>
      <p id="score">You dated {hits} of {rounds.length} maps correctly.</p>
      <Button className="primary" onClick={() => { setHits(0); setIndex(0); }}>Play again</Button>
    </section> : <Puzzle key={index} round={rounds[index]} mode={mode} setMode={setMode} focusMap={focusMap}
      last={index === rounds.length - 1} onNext={correct => {
        if (correct) setHits(total => total + 1);
        setFocusMap(true);
        setIndex(current => current + 1);
      }} />}
  </main>;
}
