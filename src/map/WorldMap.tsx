import { useMemo } from 'react';
import { geoArea } from 'd3-geo';
import { feature, merge, neighbors } from 'topojson-client';
import countriesRaw from '../data/countries-110m.json?raw';
import { createProjection, isFront, labelAnchor, landD, SPHERE_D, VIEWBOX, type Rotation } from './projection';
import type { Era } from './eras';

type TopoGeometry = { type: string; id?: string; arcs?: unknown; properties?: { name?: string } };
type TopoObject = { type: string; geometries?: TopoGeometry[] };
type Topology = { type: string; objects: Record<string, TopoObject>; arcs: unknown[]; transform?: unknown };

const countries = JSON.parse(countriesRaw) as Topology;

// Distinct country colours (greedy colouring so neighbours never match).
const PALETTE = ['#6d8fb3', '#8ba36b', '#c2914f', '#bd6f6f', '#9a82bd', '#bfa243', '#63a39f', '#b376a0'];

const LABEL_SIZE = 7;
const CHAR_W = 0.58;
const LINE_H = 1.15;
const PAD = 4;

interface CountryFeature { key: string; feature: unknown; fill: string; }
interface RegionGeom { key: string; geometry: unknown; fill: string; }
interface Candidate { key: string; name: string; anchor: [number, number]; area: number; isRegion: boolean; }
interface StaticData { countryFeatures: CountryFeature[]; regions: RegionGeom[]; candidates: Candidate[]; }
interface Label { key: string; name: string; x: number; y: number; }

function buildStatic(era: Era): StaticData {
  const geometries = countries.objects.countries.geometries ?? [];
  const names = geometries.map((g) => g.properties?.name ?? '');
  const memberNames = new Set(era.regions.flatMap((r) => r.merge ?? []));
  const hidden = new Set(era.hide ?? []);

  const collection = feature(countries as never, countries.objects.countries as never) as unknown as {
    features: { type: string; geometry: unknown; properties?: { name?: string } }[];
  };
  const features = collection.features ?? [];

  const adjacency = neighbors(geometries as never) as number[][];
  const colorOf: string[] = new Array(geometries.length).fill('');
  for (let i = 0; i < geometries.length; i++) {
    const used = new Set((adjacency[i] ?? []).filter((j) => j < i).map((j) => colorOf[j]));
    colorOf[i] = PALETTE.find((c) => !used.has(c)) ?? PALETTE[0];
  }

  const countryFeatures: CountryFeature[] = [];
  const candidates: Candidate[] = [];
  for (let i = 0; i < geometries.length; i++) {
    const name = names[i];
    if (!name || hidden.has(name)) continue;
    countryFeatures.push({ key: `country-${i}`, feature: features[i], fill: colorOf[i] });
    if (!memberNames.has(name)) {
      candidates.push({
        key: `country-${i}`, name,
        anchor: labelAnchor(features[i]),
        area: geoArea(features[i] as never),
        isRegion: false,
      });
    }
  }

  const regions: RegionGeom[] = [];
  for (const region of era.regions) {
    const geometry = region.geometry ?? merge(
      countries as never,
      geometries.filter((g) => (region.merge ?? []).includes(g.properties?.name ?? '')) as never,
    );
    regions.push({ key: region.name, geometry, fill: region.color });
    const anchor: [number, number] = region.label
      ? [region.label[0], region.label[1]]
      : labelAnchor(geometry);
    candidates.push({
      key: `region-${region.name}`, name: region.name, anchor,
      area: geoArea(geometry as never),
      isRegion: true,
    });
  }

  return { countryFeatures, regions, candidates };
}

function declutter(candidates: Candidate[], rotation: Rotation, scale: number): Label[] {
  const { projection } = createProjection(rotation);
  const projected = candidates
    .filter((c) => isFront(rotation, c.anchor))
    .map((c) => {
      const p = projection(c.anchor);
      return { key: c.key, name: c.name, x: p?.[0] ?? 0, y: p?.[1] ?? 0, area: c.area, isRegion: c.isRegion };
    })
    .sort((a, b) => {
      if (a.isRegion !== b.isRegion) return a.isRegion ? -1 : 1;
      return b.area - a.area;
    });

  const kept: typeof projected = [];
  for (const c of projected) {
    const cw = c.name.length * LABEL_SIZE * CHAR_W + PAD;
    const ch = LABEL_SIZE * LINE_H + PAD;
    let ok = true;
    for (const k of kept) {
      const kw = k.name.length * LABEL_SIZE * CHAR_W + PAD;
      const kh = LABEL_SIZE * LINE_H + PAD;
      if (
        Math.abs(c.x - k.x) < (cw + kw) / (2 * scale) &&
        Math.abs(c.y - k.y) < (ch + kh) / (2 * scale)
      ) { ok = false; break; }
    }
    if (ok) kept.push(c);
  }
  return kept.map((c) => ({ key: c.key, name: c.name, x: c.x, y: c.y }));
}

export function WorldMap({ era, rotation, scale, ariaLabel }: {
  era: Era; rotation: Rotation; scale: number; ariaLabel: string;
}) {
  const staticData = useMemo(() => buildStatic(era), [era]);
  const rendered = useMemo(() => {
    const { path } = createProjection(rotation);
    return {
      land: landD(rotation),
      countries: staticData.countryFeatures.map((c) => ({ key: c.key, d: (path(c.feature as never) as string | null) ?? '', fill: c.fill })),
      regions: staticData.regions.map((r) => ({ key: r.key, d: (path(r.geometry as never) as string | null) ?? '', fill: r.fill })),
      labels: declutter(staticData.candidates, rotation, scale),
    };
  }, [staticData, rotation, scale]);

  return (
    <svg viewBox={VIEWBOX} preserveAspectRatio="xMidYMid meet" className="world-map" role="img" aria-label={ariaLabel}>
      <defs>
        <radialGradient id="ocean" cx="38%" cy="34%" r="74%">
          <stop offset="0%" stopColor="#E4EDF3" />
          <stop offset="55%" stopColor="#D6E2EC" />
          <stop offset="100%" stopColor="#BDD0DE" />
        </radialGradient>
      </defs>
      <path d={SPHERE_D} fill="url(#ocean)" className="map-sphere" />
      <path d={rendered.land} className="map-land" />
      {rendered.countries.map((c) => <path key={c.key} d={c.d} fill={c.fill} className="map-country" />)}
      {rendered.regions.map((r) => <path key={r.key} d={r.d} fill={r.fill} className="map-region" />)}
      {rendered.labels.map((l) => (
        <text key={l.key} x={l.x} y={l.y} style={{ fontSize: LABEL_SIZE / scale }} className="map-country-label">{l.name}</text>
      ))}
    </svg>
  );
}
