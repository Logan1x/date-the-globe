// Historical map rounds for Date the Globe.
// Each round references an era in src/map/eras.ts that redraws real country
// borders (Natural Earth) to match the period. Clues are placed by real
// latitude/longitude and projected onto the map at render time.

export const rounds = [
  {
    era: 'europe-ussr',
    difficulty: 'medium',
    mapLabel:
      'A world map with a single Germany and a vast Soviet Union still whole. Yugoslavia and Czechoslovakia appear as single countries.',
    start: 1990,
    end: 1991,
    hint: 'One country has only just come together while its enormous neighbour is coming apart. What narrow window do those two events share?',
    clues: [
      {
        title: 'A single Germany',
        description:
          'Germany is drawn as one country, with Berlin as its capital. East Germany and West Germany are not separate states on this map. Germany was formally reunited on 3 October 1990.',
        lng: 10.4,
        lat: 51.0,
        source: 'Wikipedia: German reunification',
        sourceUrl: 'https://en.wikipedia.org/wiki/German_reunification',
      },
      {
        title: 'The Soviet Union is still whole',
        description:
          'The vast eastern state is labelled U.S.S.R. as one country. The Soviet Union was dissolved in December 1991, so its presence here places the map before then.',
        lng: 37.6,
        lat: 55.75,
        source: 'Wikipedia: Dissolution of the Soviet Union',
        sourceUrl: 'https://en.wikipedia.org/wiki/Dissolution_of_the_Soviet_Union',
      },
      {
        title: 'Berlin, one capital',
        description:
          'Berlin is marked as the capital of the one Germany, consistent with a reunited country rather than a city split by a wall.',
        lng: 13.405,
        lat: 52.52,
        source: 'Wikipedia: Berlin',
        sourceUrl: 'https://en.wikipedia.org/wiki/Berlin',
      },
      {
        title: 'Yugoslavia still intact',
        description:
          'Yugoslavia appears as a single country in the Balkans, another state still united in this brief period before its breakup in the 1990s.',
        lng: 20.0,
        lat: 44.0,
        source: 'Wikipedia: Yugoslavia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Yugoslavia',
      },
    ],
  },
  {
    era: 'india-pakistan',
    difficulty: 'easy',
    mapLabel:
      'A world map of the Indian subcontinent after partition: India whole, and Pakistan shown as two wings, west and east, with the eastern wing labelled East Pakistan.',
    start: 1947,
    end: 1971,
    hint: 'Look at the country drawn in two pieces. Its eastern wing has a different name today. When did it stop being called that?',
    clues: [
      {
        title: 'A country in two wings',
        description:
          'Pakistan is drawn as two separated territories, a western and an eastern wing, created by the 1947 partition of British India.',
        lng: 69.0,
        lat: 27.0,
        source: 'Encyclopaedia Britannica: Partition of India',
        sourceUrl: 'https://www.britannica.com/event/Partition-of-India',
      },
      {
        title: 'East Pakistan',
        description:
          'The eastern wing is labelled East Pakistan. It became the independent country of Bangladesh in 1971, so this label fixes the map before that year.',
        lng: 90.4,
        lat: 23.8,
        source: 'Wikipedia: Bangladesh Liberation War',
        sourceUrl: 'https://en.wikipedia.org/wiki/Bangladesh_Liberation_War',
      },
      {
        title: 'An independent India',
        description:
          'India is shown as a single independent country, which it became at the same 1947 partition that created Pakistan.',
        lng: 79.0,
        lat: 22.0,
        source: 'Wikipedia: Partition of India',
        sourceUrl: 'https://en.wikipedia.org/wiki/Partition_of_India',
      },
      {
        title: 'The eastern city: Dacca',
        description:
          "The eastern wing's city is marked Dacca, the name used under Pakistan before the region became Bangladesh.",
        lng: 90.4,
        lat: 23.8,
        source: 'Encyclopaedia Britannica: Dhaka (Dacca)',
        sourceUrl: 'https://www.britannica.com/place/Dhaka',
      },
    ],
  },
  {
    era: 'divided-germany',
    difficulty: 'easy',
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
        source: 'Wikipedia: East Germany',
        sourceUrl: 'https://en.wikipedia.org/wiki/East_Germany',
      },
      {
        title: 'The Wall',
        description:
          'Berlin is divided by a wall. The Berlin Wall stood from August 1961 until it fell in November 1989, which narrows the possible dates to those years.',
        lng: 13.405,
        lat: 52.52,
        source: 'Wikipedia: Fall of the Berlin Wall',
        sourceUrl: 'https://en.wikipedia.org/wiki/Fall_of_the_Berlin_Wall',
      },
      {
        title: 'A divided city',
        description:
          'The boxed city shows West Berlin and East Berlin as separate halves, a situation that began when the wall went up in 1961.',
        lng: 13.405,
        lat: 52.52,
        source: 'Wikipedia: Berlin Wall',
        sourceUrl: 'https://en.wikipedia.org/wiki/Berlin_Wall',
      },
      {
        title: 'Czechoslovakia next door',
        description:
          'Czechoslovakia appears as one country to the south, another state of the era that was still united at the time.',
        lng: 15.5,
        lat: 49.8,
        source: 'Wikipedia: Czechoslovakia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Czechoslovakia',
      },
    ],
  },
  {
    era: 'africa-1970s',
    difficulty: 'medium',
    mapLabel:
      'A world map of Africa showing three countries under older names: Dahomey, Upper Volta and Zaire.',
    start: 1971,
    end: 1975,
    hint: 'Three African countries carry names that have since changed. When were all three in use at once?',
    clues: [
      {
        title: 'Dahomey',
        description:
          'The country now called Benin was named Dahomey until 30 November 1975.',
        lng: 2.3,
        lat: 9.3,
        source: 'Wikipedia: Benin',
        sourceUrl: 'https://en.wikipedia.org/wiki/Benin',
      },
      {
        title: 'Upper Volta',
        description:
          'Burkina Faso was called Upper Volta until 1984.',
        lng: -1.5,
        lat: 12.3,
        source: 'Wikipedia: Burkina Faso',
        sourceUrl: 'https://en.wikipedia.org/wiki/Burkina_Faso',
      },
      {
        title: 'Zaire',
        description:
          'The Democratic Republic of the Congo was named Zaire from 1971 until 1997.',
        lng: 22.0,
        lat: -3.0,
        source: 'Wikipedia: Zaire',
        sourceUrl: 'https://en.wikipedia.org/wiki/Zaire',
      },
    ],
  },
  {
    era: 'rhodesia',
    difficulty: 'hard',
    mapLabel:
      'A world map of southern Africa showing Rhodesia and South West Africa, older names for Zimbabwe and Namibia.',
    start: 1965,
    end: 1979,
    hint: 'One of these states declared independence on its own in 1965 under a name it kept for just over a decade.',
    clues: [
      {
        title: 'Rhodesia',
        description:
          'The country now called Zimbabwe was Rhodesia from 1965, when it declared independence, until it became Zimbabwe in 1980.',
        lng: 29.0,
        lat: -19.0,
        source: 'Wikipedia: Rhodesia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Rhodesia',
      },
      {
        title: 'South West Africa',
        description:
          'Namibia was administered as South West Africa until it became independent in 1990.',
        lng: 17.0,
        lat: -22.0,
        source: 'Wikipedia: South West Africa',
        sourceUrl: 'https://en.wikipedia.org/wiki/South_West_Africa',
      },
    ],
  },
  {
    era: 'british-raj',
    difficulty: 'easy',
    mapLabel:
      'A world map of South Asia showing British India as one territory, with Ceylon to its south.',
    start: 1858,
    end: 1947,
    hint: 'One administration ruled this whole subcontinent as a single territory for about ninety years, ending just after the Second World War.',
    clues: [
      {
        title: 'British India, one territory',
        description:
          'India, Pakistan and Bangladesh are drawn as a single highlighted region. This was British India, under Crown rule from 1858 until partition in 1947.',
        lng: 79.0,
        lat: 22.0,
        source: 'Wikipedia: British Raj',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Raj',
      },
      {
        title: 'Ceylon, administered separately',
        description:
          'Sri Lanka appears as Ceylon, a crown colony governed apart from British India rather than as part of it.',
        lng: 80.7,
        lat: 7.5,
        source: 'Wikipedia: British Ceylon',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Ceylon',
      },
      {
        title: 'No Pakistan or Bangladesh yet',
        description:
          'The lands that later became Pakistan and Bangladesh are still inside the single Indian territory, which ended with the 1947 partition.',
        lng: 69.0,
        lat: 27.0,
        source: 'Wikipedia: Partition of India',
        sourceUrl: 'https://en.wikipedia.org/wiki/Partition_of_India',
      },
    ],
  },
  {
    era: 'interwar-europe',
    difficulty: 'medium',
    mapLabel:
      'A world map of Europe between the wars: Czechoslovakia, Yugoslavia and Poland each drawn as a single country.',
    start: 1918,
    end: 1939,
    hint: 'Three central European states were founded at the end of one world war and swallowed at the start of the next.',
    clues: [
      {
        title: 'Czechoslovakia, one country',
        description:
          'Czechia and Slovakia are merged into one state. Czechoslovakia was founded in 1918 out of Austria-Hungary and was broken up by Nazi Germany in 1938–39.',
        lng: 15.5,
        lat: 49.8,
        source: 'Wikipedia: Czechoslovakia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Czechoslovakia',
      },
      {
        title: 'The Kingdom of Yugoslavia',
        description:
          'The western Balkans form one country: the state created in 1918 from the South Slavic lands of the collapsed Austro-Hungarian Empire.',
        lng: 20.0,
        lat: 44.0,
        source: 'Wikipedia: Kingdom of Yugoslavia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Kingdom_of_Yugoslavia',
      },
      {
        title: 'Poland, back on the map',
        description:
          'Poland appears as a single state again after 1918, when it regained independence after more than a century divided between Russia, Prussia and Austria.',
        lng: 19.0,
        lat: 52.0,
        source: 'Wikipedia: Second Polish Republic',
        sourceUrl: 'https://en.wikipedia.org/wiki/Second_Polish_Republic',
      },
    ],
  },
  {
    era: 'africa-1960s',
    difficulty: 'hard',
    mapLabel:
      'A world map of southern and eastern Africa showing Tanganyika, Nyasaland and Northern Rhodesia.',
    start: 1961,
    end: 1964,
    hint: 'Three colonial names disappear within a few years of each other in the early 1960s. When were all three still in use?',
    clues: [
      {
        title: 'Tanganyika',
        description:
          'Tanzania is labelled Tanganyika, its name from independence in 1961 until it united with Zanzibar to form Tanzania in 1964.',
        lng: 35.0,
        lat: -6.0,
        source: 'Wikipedia: Tanganyika',
        sourceUrl: 'https://en.wikipedia.org/wiki/Tanganyika',
      },
      {
        title: 'Nyasaland',
        description:
          'Malawi is labelled Nyasaland, its colonial name until independence in July 1964.',
        lng: 34.0,
        lat: -13.0,
        source: 'Wikipedia: Nyasaland',
        sourceUrl: 'https://en.wikipedia.org/wiki/Nyasaland',
      },
      {
        title: 'Northern Rhodesia',
        description:
          'Zambia is labelled Northern Rhodesia, which it was until independence in October 1964.',
        lng: 27.0,
        lat: -15.0,
        source: 'Wikipedia: Northern Rhodesia',
        sourceUrl: 'https://en.wikipedia.org/wiki/Northern_Rhodesia',
      },
    ],
  },
  {
    era: 'ceylon-burma',
    difficulty: 'hard',
    mapLabel:
      'A world map of South Asia showing Ceylon and Burma, older names for Sri Lanka and Myanmar.',
    start: 1948,
    end: 1972,
    hint: 'Two countries here kept their colonial-era names into the second half of the twentieth century. When did the first change?',
    clues: [
      {
        title: 'Ceylon',
        description:
          'Sri Lanka was called Ceylon until it changed its name in 1972.',
        lng: 80.7,
        lat: 7.5,
        source: 'Wikipedia: Sri Lanka',
        sourceUrl: 'https://en.wikipedia.org/wiki/Sri_Lanka',
      },
      {
        title: 'Burma',
        description:
          'Myanmar was known as Burma until 1989.',
        lng: 96.0,
        lat: 21.0,
        source: 'Wikipedia: Myanmar',
        sourceUrl: 'https://en.wikipedia.org/wiki/Myanmar',
      },
    ],
  },
];
