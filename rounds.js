// Historical map rounds for Date the Globe.
// Each round references an era in src/map/eras.ts that redraws real country
// borders (Natural Earth) to match the period. Clues are placed by real
// latitude/longitude and projected onto the map at render time.

export const rounds = [
  {
    era: 'europe-ussr',
    mapLabel:
      'A world map with a single Germany and a vast Soviet Union still whole. Yugoslavia and Czechoslovakia appear as single countries.',
    start: 1990,
    end: 1991,
    hint: 'One country has only just come together while its enormous neighbour is coming apart. What narrow window do those two events share?',
    clues: [
      {
        title: 'A single Germany',
        description:
          'Germany is drawn as one country with Berlin as its capital — no separate East and West states. Germany was formally reunited on 3 October 1990.',
        lng: 10.4,
        lat: 51.0,
        source: 'Wikipedia — German reunification',
        sourceUrl: 'https://en.wikipedia.org/wiki/German_reunification',
      },
      {
        title: 'The Soviet Union is still whole',
        description:
          'The vast eastern state is labelled U.S.S.R. as one country. The Soviet Union was dissolved in December 1991, so its presence here places the map before then.',
        lng: 37.6,
        lat: 55.75,
        source: 'Wikipedia — Dissolution of the Soviet Union',
        sourceUrl: 'https://en.wikipedia.org/wiki/Dissolution_of_the_Soviet_Union',
      },
      {
        title: 'Berlin, one capital',
        description:
          'Berlin is marked as the capital of the one Germany, consistent with a reunited country rather than a city split by a wall.',
        lng: 13.405,
        lat: 52.52,
        source: 'Wikipedia — Berlin',
        sourceUrl: 'https://en.wikipedia.org/wiki/Berlin',
      },
      {
        title: 'Yugoslavia still intact',
        description:
          'Yugoslavia appears as a single country in the Balkans, another state still united in this brief period before its breakup in the 1990s.',
        lng: 20.0,
        lat: 44.0,
        source: 'Wikipedia — Yugoslavia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Yugoslavia',
      },
    ],
  },
  {
    era: 'india-pakistan',
    mapLabel:
      'A world map of the Indian subcontinent after partition: India whole, and Pakistan shown as two wings — west and east — with the eastern wing labelled East Pakistan.',
    start: 1947,
    end: 1971,
    hint: 'Look at the country drawn in two pieces. Its eastern wing has a different name today — when did it stop being called that?',
    clues: [
      {
        title: 'A country in two wings',
        description:
          'Pakistan is drawn as two separated territories, a western and an eastern wing, created by the 1947 partition of British India.',
        lng: 69.0,
        lat: 27.0,
        source: 'Encyclopaedia Britannica — Partition of India',
        sourceUrl: 'https://www.britannica.com/event/Partition-of-India',
      },
      {
        title: 'East Pakistan, not Bangladesh',
        description:
          'The eastern wing is labelled East Pakistan. It became the independent country of Bangladesh in 1971, so this label fixes the map before that year.',
        lng: 90.4,
        lat: 23.8,
        source: 'Wikipedia — Bangladesh Liberation War',
        sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Liberation_War',
      },
      {
        title: 'An independent India',
        description:
          'India is shown as a single independent country, which it became at the same 1947 partition that created Pakistan.',
        lng: 79.0,
        lat: 22.0,
        source: 'Wikipedia — Partition of India',
        sourceUrl: 'https://en.wikipedia.org/wiki/Partition_of_India',
      },
      {
        title: 'The eastern city: Dacca',
        description:
          'The eastern wing’s city is marked Dacca, the name used under Pakistan before the region became Bangladesh.',
        lng: 90.4,
        lat: 23.8,
        source: 'Encyclopaedia Britannica — Dhaka (Dacca)',
        sourceUrl: 'https://www.britannica.com/place/Dhaka',
      },
    ],
  },
  {
    era: 'divided-germany',
    mapLabel:
      'A world map of Europe split by the Cold War: Germany divided into East and West, with Czechoslovakia, Yugoslavia and the Soviet Union as single states.',
    start: 1961,
    end: 1989,
    hint: 'The city at the centre is cut in two by a wall. During which years did that barrier stand?',
    clues: [
      {
        title: 'Two Germanys',
        description:
          'Germany is split into West Germany and East Germany, two separate states that existed from 1949 until reunification in 1990.',
        lng: 10.4,
        lat: 51.0,
        source: 'Wikipedia — East Germany',
        sourceUrl: 'https://en.wikipedia.org/wiki/East_Germany',
      },
      {
        title: 'The Wall',
        description:
          'Berlin is divided by a wall. The Berlin Wall stood from August 1961 until it fell in November 1989, which narrows the possible dates to those years.',
        lng: 13.405,
        lat: 52.52,
        source: 'Wikipedia — Fall of the Berlin Wall',
        sourceUrl: 'https://en.wikipedia.org/wiki/Fall_of_the_Berlin_Wall',
      },
      {
        title: 'A divided city',
        description:
          'The boxed city shows West Berlin and East Berlin as separate halves, a situation that began when the wall went up in 1961.',
        lng: 13.405,
        lat: 52.52,
        source: 'Wikipedia — Berlin Wall',
        sourceUrl: 'https://en.wikipedia.org/wiki/Berlin_Wall',
      },
      {
        title: 'Czechoslovakia next door',
        description:
          'Czechoslovakia appears as one country to the south, another state of the era that was still united at the time.',
        lng: 15.5,
        lat: 49.8,
        source: 'Wikipedia — Czechoslovakia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Czechoslovakia',
      },
    ],
  },
];
