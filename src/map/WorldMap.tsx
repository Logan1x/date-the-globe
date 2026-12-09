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

const PALETTE = ['#6d8fb3', '#8ba36b', '#c2914f', '#bd6f6f', '#9a82bd', '#bfa243', '#63a39f', '#b376a0'];

const LABEL_SIZE = 11;

function labelFont(scale: number) {
  return Math.max(LABEL_SIZE / 1.4, LABEL_SIZE / Math.sqrt(scale));
}

interface CountryFeature { key: string; name: string; feature: unknown; fill: string; }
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
    countryFeatures.push({ key: `country-${i}`, name, feature: features[i], fill: colorOf[i] });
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

/** Front-hemisphere labels for the era's highlighted states (always shown unless tapped off). */
function regionLabels(candidates: Candidate[], rotation: Rotation, hiddenRegions: string[] = []): Label[] {
  const { projection } = createProjection(rotation);
  return candidates
    .filter((c) => c.isRegion && !hiddenRegions.includes(c.name) && isFront(rotation, c.anchor))
    .map((c) => {
      const p = projection(c.anchor);
      return { key: c.key, name: c.name, x: p?.[0] ?? 0, y: p?.[1] ?? 0 };
    });
}

export function WorldMap({ era, rotation, scale, revealed, hiddenRegions = [], ariaLabel }: {
  era: Era; rotation: Rotation; scale: number; revealed: string[]; hiddenRegions?: string[]; ariaLabel: string;
}) {
  const staticData = useMemo(() => buildStatic(era), [era]);
  const rendered = useMemo(() => {
    const { path, projection } = createProjection(rotation);
    const labels = regionLabels(staticData.candidates, rotation, hiddenRegions);

    let revealedLabels: Label[] = [];
    if (revealed.length > 0) {
      revealedLabels = revealed
        .map((name) => {
          const c = staticData.candidates.find((x) => !x.isRegion && x.name === name);
          if (!c || !isFront(rotation, c.anchor)) return null;
          const p = projection(c.anchor);
          return { key: c.key, name: c.name, x: p?.[0] ?? 0, y: p?.[1] ?? 0 };
        })
        .filter((l): l is Label => l !== null);
    }

    return {
      land: landD(rotation),
      countries: staticData.countryFeatures.map((c) => ({ key: c.key, name: c.name, d: (path(c.feature as never) as string | null) ?? '', fill: c.fill })),
      regions: staticData.regions.map((r) => ({ key: r.key, d: (path(r.geometry as never) as string | null) ?? '', fill: r.fill })),
      labels,
      revealedLabels,
    };
  }, [staticData, rotation, scale, revealed]);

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
      {rendered.countries.map((c) => <path key={c.key} d={c.d} fill={c.fill} data-country={c.name} className="map-country" />)}
      {rendered.regions.map((r) => <path key={r.key} d={r.d} fill={r.fill} className="map-region" data-region={r.key} />)}
      {rendered.labels.map((l) => (
        <text key={l.key} x={l.x} y={l.y} style={{ fontSize: labelFont(scale) }} className="map-region-label">{l.name}</text>
      ))}
      {rendered.revealedLabels.map((l) => (
        <text key={l.key} x={l.x} y={l.y} style={{ fontSize: labelFont(scale) }} className="map-country-label">{l.name}</text>
      ))}
    </svg>
  );
}
