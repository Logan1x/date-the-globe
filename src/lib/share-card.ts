import { geoOrthographic, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import countriesRaw from '../data/countries-110m.json?raw';

type TopoGeometry = { type: string; arcs?: unknown; properties?: { name?: string } };
type Topology = { type: string; objects: { countries: { geometries: TopoGeometry[] } }; arcs: unknown[] };

const countries = JSON.parse(countriesRaw) as Topology;
const PALETTE = ['#6d8fb3', '#8ba36b', '#c2914f', '#bd6f6f', '#9a82bd', '#bfa243', '#63a39f', '#b376a0'];

/** The product's own globe, rendered small: real Natural Earth borders for the round's era view. */
function globeSvg(center: [number, number]): string {
  const collection = feature(countries as never, countries.objects.countries as never) as unknown as {
    features: { type: string; geometry: unknown }[];
  };
  const projection = geoOrthographic()
    .rotate([-center[0], -center[1]])
    .translate([200, 200])
    .scale(178)
    .clipAngle(90);
  const path = geoPath(projection);
  const sphere = path({ type: 'Sphere' }) ?? '';
  const graticule = path(geoGraticule10());
  const shapes = collection.features
    .map((f, i) => ({ d: path(f as never), fill: PALETTE[i % PALETTE.length] }))
    .filter((s) => s.d)
    .map((s) => `<path d="${s.d}" fill="${s.fill}" stroke="rgba(80,70,60,0.45)" stroke-width="0.6"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 400 400">
    <path d="${sphere}" fill="#d6e2ec"/>
    ${graticule ? `<path d="${graticule}" fill="none" stroke="#1a1a18" stroke-width="0.5" opacity=".18"/>` : ''}
    ${shapes}
    <path d="${sphere}" fill="none" stroke="#1a1a18" stroke-width="3.5"/>
  </svg>`;
}

export interface ShareCardData {
  dateLabel: string;
  answer: string;
  correct: boolean;
  yearsOff: number;
  streak: number;
  /** [lng, lat] the globe should face: the round's clue center. */
  center: [number, number];
}

const INK = '#1a1a18';
const MUTED = '#6b665f';
const ACCENT = '#ff3b00';
const PAPER = '#f8f6f2';

/** Renders the daily result card to a PNG blob. Returns null when the canvas is unavailable. */
export async function renderShareCard(data: ShareCardData): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('globe render failed'));
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(globeSvg(data.center));
  });
  ctx.drawImage(image, 76, 105, 420, 420);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = MUTED;
  ctx.font = '600 40px system-ui, sans-serif';
  ctx.fillText(`Date the Globe — ${data.dateLabel}`, 560, 200);

  ctx.fillStyle = INK;
  ctx.font = '800 116px system-ui, sans-serif';
  ctx.fillText(data.answer, 556, 330);

  ctx.fillStyle = data.correct ? INK : ACCENT;
  ctx.font = '650 46px system-ui, sans-serif';
  ctx.fillText(data.correct ? 'Got it.' : `Off by ${data.yearsOff} ${data.yearsOff === 1 ? 'year' : 'years'}.`, 560, 416);

  ctx.fillStyle = MUTED;
  ctx.font = '600 38px system-ui, sans-serif';
  ctx.fillText(data.streak > 0 ? `Streak: ${data.streak} ${data.streak === 1 ? 'day' : 'days'}.` : 'A new globe every day at 00:00 UTC.', 560, 484);

  ctx.fillStyle = ACCENT;
  ctx.font = '700 38px system-ui, sans-serif';
  ctx.fillText('globe.khushal.work/?daily', 560, 574);

  return await new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}
