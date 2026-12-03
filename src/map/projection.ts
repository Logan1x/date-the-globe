import { geoArea, geoCentroid, geoDistance, geoOrthographic, geoPath } from 'd3-geo';
import polylabel from 'polylabel';
import { feature } from 'topojson-client';
import landRaw from '../data/land-110m.json?raw';

type Topology = { type: string; objects: Record<string, unknown>; arcs: unknown[]; transform?: unknown };

/** Square viewBox that the globe (a circle) is inscribed in. */
export const GLOBE_SIZE = 700;
export const VIEWBOX = `0 0 ${GLOBE_SIZE} ${GLOBE_SIZE}`;

/** [lambda, phi] rotation in degrees (d3 geo convention). */
export type Rotation = [number, number];

const topology = JSON.parse(landRaw) as Topology;
const land = feature(topology as never, topology.objects.land as never) as unknown;

// The sphere outline is a circle regardless of rotation.
const baseProjection = geoOrthographic().fitExtent([[0, 0], [GLOBE_SIZE, GLOBE_SIZE]], { type: 'Sphere' });
export const SPHERE_D = (geoPath(baseProjection)({ type: 'Sphere' } as never) as string | null) ?? '';

/** Build an orthographic projection for the given rotation and zoom. */
export function createProjection(rotation: Rotation, scale = 1) {
  const projection = geoOrthographic()
    .rotate(rotation)
    .clipAngle(90)
    .fitExtent([[0, 0], [GLOBE_SIZE, GLOBE_SIZE]], { type: 'Sphere' });
  if (scale !== 1) projection.scale(projection.scale() * scale);
  return { projection, path: geoPath(projection) };
}

/** Land outline path for a given rotation (coastline base under country fills). */
export function landD(rotation: Rotation, scale = 1): string {
  const { path } = createProjection(rotation, scale);
  return (path(land as never) as string | null) ?? '';
}

/** Whether a point is on the currently visible (front) hemisphere. */
export function isFront(rotation: Rotation, point: [number, number]): boolean {
  return geoDistance(point, [-rotation[0], -rotation[1]]) < Math.PI / 2;
}

/**
 * A geographic label anchor [lng, lat] guaranteed to sit inside the geometry:
 * the pole of inaccessibility of the largest polygon (polylabel in plate carrée
 * space). Falls back to the spherical centroid for antimeridian-crossing shapes.
 */
export function labelAnchor(geometry: unknown): [number, number] {
  const g = (geometry as { type?: string; geometry?: unknown }).type === 'Feature'
    ? (geometry as { geometry: unknown }).geometry
    : geometry;
  const polys: { type: 'Polygon'; coordinates: number[][][] }[] = [];
  const type = (g as { type?: string })?.type;
  const coords = (g as { coordinates?: unknown })?.coordinates as unknown;
  if (type === 'Polygon') polys.push({ type: 'Polygon', coordinates: coords as number[][][] });
  else if (type === 'MultiPolygon') {
    for (const c of coords as number[][][][]) polys.push({ type: 'Polygon', coordinates: c });
  }
  if (polys.length === 0) return [0, 0];

  let largest = polys[0];
  let largestArea = -Infinity;
  for (const p of polys) {
    const a = geoArea(p as never);
    if (a > largestArea) { largestArea = a; largest = p; }
  }

  const crosses = largest.coordinates.some((ring) =>
    ring.some((pt, i) => i > 0 && Math.abs(pt[0] - ring[i - 1][0]) > 180),
  );
  if (crosses) return geoCentroid(largest as never) as [number, number];

  const planar: [number, number][][] = (largest.coordinates as [number, number][][]).map((ring) =>
    ring.map(([lng, lat]) => [lng, lat] as [number, number]),
  );
  const [x, y] = polylabel(planar);
  return [x, y];
}

/** Project a geographic point to a percentage (0 to 100) of the globe's square. */
export function toPercent(rotation: Rotation, lng: number, lat: number): { x: number; y: number } {
  const { projection } = createProjection(rotation);
  const p = projection([lng, lat]);
  return { x: ((p?.[0] ?? 0) / GLOBE_SIZE) * 100, y: ((p?.[1] ?? 0) / GLOBE_SIZE) * 100 };
}
