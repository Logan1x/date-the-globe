// Historical map rounds for Date the Globe.
// Each map is an original schematic SVG (viewBox 0 0 640 400) with no dates in the art.
// Clue x/y are percentages of the map's width/height, placed by the feature they describe.

export const rounds = [
  {
    map: './maps/europe-ussr.svg',
    mapLabel:
      'A parchment map of Europe and the western Soviet Union. A single Germany is shaded gold in the centre with Berlin marked as its capital; to the east a huge sage-green country is labelled U.S.S.R. France, Poland, Britain and an intact Yugoslavia appear as neighbours.',
    start: 1990,
    end: 1991,
    hint: 'One country has only just come together while its enormous neighbour is coming apart. What narrow window do those two events share?',
    clues: [
      {
        title: 'A single Germany',
        description:
          'Germany is drawn as one country with Berlin as its capital — no separate East and West states. Germany was formally reunited on 3 October 1990.',
        x: 44.1,
        y: 40.8,
        source: 'Wikipedia — German reunification',
        sourceUrl: 'https://en.wikipedia.org/wiki/German_reunification',
      },
      {
        title: 'The Soviet Union is still whole',
        description:
          'The vast eastern state is labelled U.S.S.R. as one country. The Soviet Union was dissolved in December 1991, so its presence here places the map before then.',
        x: 76.6,
        y: 45.5,
        source: 'Wikipedia — Dissolution of the Soviet Union',
        sourceUrl: 'https://en.wikipedia.org/wiki/Dissolution_of_the_Soviet_Union',
      },
      {
        title: 'Berlin, one capital',
        description:
          'Berlin is marked as the capital of the one Germany, consistent with a reunited country rather than a city split by a wall.',
        x: 45,
        y: 32.5,
        source: 'Wikipedia — Berlin',
        sourceUrl: 'https://en.wikipedia.org/wiki/Berlin',
      },
      {
        title: 'Yugoslavia still intact',
        description:
          'Yugoslavia appears as a single country in the Balkans, another state still united in this brief period before its breakup in the 1990s.',
        x: 60,
        y: 57,
        source: 'Wikipedia — Yugoslavia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Yugoslavia',
      },
    ],
  },
  {
    map: './maps/india-pakistan.svg',
    mapLabel:
      'A parchment map of the Indian subcontinent. India is one large pale country, while Pakistan appears as two matching brick-coloured wings — one in the north-west and one in the east — separated by Indian territory. A row of Himalayan peaks runs across the north and the eastern city is labelled Dacca.',
    start: 1947,
    end: 1971,
    hint: 'Look at the country drawn in two pieces. Its eastern wing has a different name today — when did it stop being called that?',
    clues: [
      {
        title: 'A country in two wings',
        description:
          'Pakistan is drawn as two separated territories, a western and an eastern wing, created by the 1947 partition of British India.',
        x: 33.8,
        y: 33,
        source: 'Encyclopaedia Britannica — Partition of India',
        sourceUrl: 'https://www.britannica.com/event/Partition-of-India',
      },
      {
        title: 'East Pakistan, not Bangladesh',
        description:
          'The eastern wing is labelled East Pakistan. It became the independent country of Bangladesh in 1971, so this label fixes the map before that year.',
        x: 73.6,
        y: 51,
        source: 'Wikipedia — Bangladesh Liberation War',
        sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Liberation_War',
      },
      {
        title: 'An independent India',
        description:
          'India is shown as a single independent country, which it became at the same 1947 partition that created Pakistan.',
        x: 51.6,
        y: 53.5,
        source: 'Wikipedia — Partition of India',
        sourceUrl: 'https://en.wikipedia.org/wiki/Partition_of_India',
      },
      {
        title: 'The eastern city: Dacca',
        description:
          'The eastern wing’s city is marked Dacca, the name used under Pakistan before the region became Bangladesh.',
        x: 73.4,
        y: 60,
        source: 'Encyclopaedia Britannica — Dhaka (Dacca)',
        sourceUrl: 'https://www.britannica.com/place/Dhaka',
      },
    ],
  },
  {
    map: './maps/divided-germany.svg',
    mapLabel:
      'A parchment map of central Europe. Two neighbouring states, West Germany in gold and East Germany in sage, are split by a dashed border. A small boxed view of Berlin shows the city divided into west and east halves by a bold red line labelled THE WALL. France, Poland and Czechoslovakia are neighbours.',
    start: 1961,
    end: 1989,
    hint: 'The city at the centre is cut in two by a wall. During which years did that barrier stand?',
    clues: [
      {
        title: 'Two Germanys',
        description:
          'Germany is split into West Germany and East Germany, two separate states that existed from 1949 until reunification in 1990.',
        x: 39.1,
        y: 44.8,
        source: 'Wikipedia — East Germany',
        sourceUrl: 'https://en.wikipedia.org/wiki/East_Germany',
      },
      {
        title: 'The Wall',
        description:
          'Berlin is divided by a wall. The Berlin Wall stood from August 1961 until it fell in November 1989, which narrows the possible dates to those years.',
        x: 53.8,
        y: 36.8,
        source: 'Wikipedia — Fall of the Berlin Wall',
        sourceUrl: 'https://en.wikipedia.org/wiki/Fall_of_the_Berlin_Wall',
      },
      {
        title: 'A divided city',
        description:
          'The boxed city shows West Berlin and East Berlin as separate halves, a situation that began when the wall went up in 1961.',
        x: 53.8,
        y: 29.5,
        source: 'Wikipedia — Berlin Wall',
        sourceUrl: 'https://en.wikipedia.org/wiki/Berlin_Wall',
      },
      {
        title: 'Czechoslovakia next door',
        description:
          'Czechoslovakia appears as one country to the south, another state of the era that was still united at the time.',
        x: 57.7,
        y: 67.3,
        source: 'Wikipedia — Czechoslovakia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Czechoslovakia',
      },
    ],
  },
];
