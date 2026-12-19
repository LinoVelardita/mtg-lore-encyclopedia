// Source repository (Data Platform spec §4).
// `verified` is the last date on which the reference was checked against the
// original publication. null = recorded from editorial knowledge, not yet
// re-verified against the original (shown as such on the site).
//
// Per-set story sources (`story-<code>`) are generated in the build from the
// set records; the entries below are the additional named publications.
const WOTC = 'Wizards of the Coast';
const STORY_HUB = 'https://magic.wizards.com/en/story';

export const staticSources = [
  { id: 'novel-teeth-of-akoum', title: 'Zendikar: In the Teeth of Akoum', author: 'Robert B. Wintermute', type: 'novel', date: '2010', publisher: WOTC, url: null },
  { id: 'novel-quest-for-karn', title: 'Scars of Mirrodin: The Quest for Karn', author: 'Robert B. Wintermute', type: 'novel', date: '2011', publisher: WOTC, url: null },
  { id: 'novel-secretist', title: 'The Secretist (Parts 1\u20133)', author: 'Doug Beyer', type: 'novel', date: '2013\u20132014', publisher: WOTC, url: null },
  { id: 'novel-godsend', title: 'Theros: Godsend (Parts 1\u20132)', author: 'Jenna Helland', type: 'novel', date: '2014', publisher: WOTC, url: null },
  { id: 'novel-war-ravnica', title: 'War of the Spark: Ravnica', author: 'Greg Weisman', type: 'novel', date: '2019', publisher: 'Del Rey', url: null },
  { id: 'novel-war-forsaken', title: 'War of the Spark: Forsaken', author: 'Greg Weisman', type: 'novel', date: '2019', publisher: 'Del Rey', url: null },
  { id: 'novel-wildered-quest', title: 'Throne of Eldraine: The Wildered Quest', author: 'Kate Elliott', type: 'novel', date: '2019', publisher: 'Del Rey', url: null },
  { id: 'artbook-zendikar', title: 'The Art of Magic: The Gathering \u2014 Zendikar', author: 'James Wyatt', type: 'art book', date: '2016', publisher: 'VIZ Media', url: null },
  { id: 'artbook-innistrad', title: 'The Art of Magic: The Gathering \u2014 Innistrad', author: 'James Wyatt', type: 'art book', date: '2016', publisher: 'VIZ Media', url: null },
  { id: 'artbook-kaladesh', title: 'The Art of Magic: The Gathering \u2014 Kaladesh', author: 'James Wyatt', type: 'art book', date: '2017', publisher: 'VIZ Media', url: null },
  { id: 'artbook-amonkhet', title: 'The Art of Magic: The Gathering \u2014 Amonkhet', author: 'James Wyatt', type: 'art book', date: '2017', publisher: 'VIZ Media', url: null },
  { id: 'artbook-ixalan', title: 'The Art of Magic: The Gathering \u2014 Ixalan', author: 'James Wyatt', type: 'art book', date: '2017', publisher: 'VIZ Media', url: null },
  { id: 'artbook-dominaria', title: 'The Art of Magic: The Gathering \u2014 Dominaria', author: 'James Wyatt', type: 'art book', date: '2018', publisher: 'VIZ Media', url: null },
  { id: 'artbook-war', title: 'The Art of Magic: The Gathering \u2014 War of the Spark', author: 'James Wyatt', type: 'art book', date: '2019', publisher: 'VIZ Media', url: null },
  ...[
    ['pg-kld', 'Kaladesh', '2016'], ['pg-akh', 'Amonkhet', '2017'], ['pg-xln', 'Ixalan', '2017'],
    ['pg-grn', 'Guilds of Ravnica', '2018'], ['pg-rna', 'Ravnica Allegiance', '2019'], ['pg-eld', 'Throne of Eldraine', '2019'],
    ['pg-thb', 'Theros Beyond Death', '2020'], ['pg-iko', 'Ikoria', '2020'], ['pg-znr', 'Zendikar Rising', '2020'],
    ['pg-khm', 'Kaldheim', '2021'], ['pg-stx', 'Strixhaven', '2021'], ['pg-mid', 'Innistrad: Midnight Hunt', '2021'],
    ['pg-neo', 'Kamigawa: Neon Dynasty', '2022'], ['pg-snc', 'Streets of New Capenna', '2022'], ['pg-dmu', 'Dominaria United', '2022'],
  ].map(([id, name, date]) => ({ id, title: `Planeswalker\u2019s Guide to ${name}`, author: null, type: 'worldbuilding guide', date, publisher: WOTC, url: STORY_HUB, note: 'Official worldbuilding article series on magic.wizards.com.' })),
];

export function storySource(set) {
  const year = set.released_at ? set.released_at.slice(0, 4) : null;
  const early = year && year < '2014';
  return {
    id: `story-${set.code}`,
    title: `${set.name} \u2014 official story and worldbuilding articles`,
    author: null,
    type: early ? 'official web fiction (Savor the Flavor / Uncharted Realms columns)' : 'official web fiction (Magic Story)',
    date: set.released_at ? set.released_at.slice(0, 7) : null,
    publisher: WOTC,
    url: STORY_HUB,
    note: `Collected in the Magic Story archive on magic.wizards.com under ${set.name}.`,
  };
}

// Official card data itself is a primary source for statements derived from a
// card's name, type line, rules text, flavor text, watermark or frame.
export function cardSource(card, setName) {
  return {
    id: `card-${card.id}`,
    title: `${card.name} (${setName} #${card.collector_number}) \u2014 official card text`,
    author: null,
    type: 'official card',
    date: card.released_at ?? null,
    publisher: WOTC,
    url: card.scryfall_uri,
    note: 'Retrieved through Scryfall, a mirror of official card data.',
  };
}
