import germanyRaw from '../data/germany-split.json?raw';

export interface EraRegion {
  /** Label drawn on the map. */
  name: string;
  /** Fill colour for the highlighted state. */
  color: string;
  /** Natural Earth country names to merge into one historical state. */
  merge?: string[];
  /** A vendored GeoJSON geometry (used for the East/West Germany split). */
  geometry?: unknown;
  /** Optional [lng, lat] to place the on-map label; defaults to the region centroid. */
  label?: [number, number];
}

export interface Era {
  id: string;
  label: string;
  regions: EraRegion[];
  /** Natural Earth country names to hide from the neutral borders (replaced by a split). */
  hide?: string[];
}

const USSR = [
  'Russia', 'Ukraine', 'Belarus', 'Lithuania', 'Latvia', 'Estonia', 'Moldova',
  'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan',
  'Kyrgyzstan', 'Tajikistan',
];
const YUGOSLAVIA = ['Serbia', 'Croatia', 'Bosnia and Herz.', 'Slovenia', 'Macedonia', 'Montenegro', 'Kosovo'];
const CZECHOSLOVAKIA = ['Czechia', 'Slovakia'];

const germanySplit = JSON.parse(germanyRaw) as {
  features: { properties: { name: string }; geometry: unknown }[];
};
const eastGermany = germanySplit.features.find((f) => f.properties.name === 'East Germany')?.geometry;
const westGermany = germanySplit.features.find((f) => f.properties.name === 'West Germany')?.geometry;

export const eras: Era[] = [
  {
    id: 'europe-ussr',
    label: '1990–91, a reunited Germany and a dissolving USSR',
    regions: [
      { name: 'Soviet Union', color: '#c8553d', merge: USSR },
      { name: 'Yugoslavia', color: '#7fb069', merge: YUGOSLAVIA },
      { name: 'Czechoslovakia', color: '#4f9da6', merge: CZECHOSLOVAKIA },
      { name: 'Germany', color: '#f1ca7d', merge: ['Germany'] },
    ],
  },
  {
    id: 'india-pakistan',
    label: '1947–71, a Pakistan in two wings',
    regions: [
      { name: 'India', color: '#f1ca7d', merge: ['India'] },
      { name: 'West Pakistan', color: '#c8553d', merge: ['Pakistan'] },
      { name: 'East Pakistan', color: '#c8553d', merge: ['Bangladesh'] },
    ],
  },
  {
    id: 'divided-germany',
    label: '1961–89, Germany split by the Wall',
    regions: [
      { name: 'East Germany', color: '#4f9da6', geometry: eastGermany, label: [13.8, 53.2] },
      { name: 'West Germany', color: '#f1ca7d', geometry: westGermany, label: [7.0, 47.6] },
      { name: 'Soviet Union', color: '#c8553d', merge: USSR },
      { name: 'Yugoslavia', color: '#7fb069', merge: YUGOSLAVIA },
      { name: 'Czechoslovakia', color: '#5a7d9a', merge: CZECHOSLOVAKIA },
    ],
    hide: ['Germany'],
  },
  {
    id: 'africa-1970s',
    label: '1971–75, old names in Africa',
    regions: [
      { name: 'Dahomey', color: '#c8553d', merge: ['Benin'] },
      { name: 'Upper Volta', color: '#7fb069', merge: ['Burkina Faso'] },
      { name: 'Zaire', color: '#5a7d9a', merge: ['Dem. Rep. Congo'] },
    ],
  },
  {
    id: 'rhodesia',
    label: '1965–79, Rhodesia and South West Africa',
    regions: [
      { name: 'Rhodesia', color: '#c8553d', merge: ['Zimbabwe'] },
      { name: 'South West Africa', color: '#7fb069', merge: ['Namibia'] },
    ],
  },
  {
    id: 'ceylon-burma',
    label: '1948–72, Ceylon and Burma',
    regions: [
      { name: 'Ceylon', color: '#c8553d', merge: ['Sri Lanka'] },
      { name: 'Burma', color: '#7fb069', merge: ['Myanmar'] },
    ],
  },
  {
    id: 'british-raj',
    label: '1858–1947, British India',
    regions: [
      { name: 'British India', color: '#c8553d', merge: ['India', 'Pakistan', 'Bangladesh'] },
      { name: 'Ceylon', color: '#7fb069', merge: ['Sri Lanka'] },
    ],
  },
  {
    id: 'interwar-europe',
    label: '1918–39, interwar Europe',
    regions: [
      { name: 'Czechoslovakia', color: '#4f9da6', merge: CZECHOSLOVAKIA },
      { name: 'Yugoslavia', color: '#7fb069', merge: YUGOSLAVIA },
      { name: 'Poland', color: '#c8553d', merge: ['Poland'] },
    ],
  },
  {
    id: 'africa-1960s',
    label: '1961–64, Tanganyika, Nyasaland and Northern Rhodesia',
    regions: [
      { name: 'Tanganyika', color: '#c8553d', merge: ['Tanzania'] },
      { name: 'Nyasaland', color: '#7fb069', merge: ['Malawi'] },
      { name: 'Northern Rhodesia', color: '#5a7d9a', merge: ['Zambia'] },
    ],
  },
];

export function eraById(id: string): Era | undefined {
  return eras.find((e) => e.id === id);
}
