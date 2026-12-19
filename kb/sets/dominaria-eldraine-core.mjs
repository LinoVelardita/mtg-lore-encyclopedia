// Set narratives — Dominaria, Eldraine and core sets.
// Core sets are not tied to a single story; their entries say so explicitly.
const CORE_NOTE = 'Core sets gather cards from across the Multiverse rather than telling a single story on one plane. Cards in this set are best understood individually: each card entry explains what its name, type line, flavor text and any named character reveal.';
export default [
  {
    code: 'dom', planes: ['dominaria'],
    headline: 'Gideon and Liliana come to Dominaria to destroy the demon Belzenlok, aided by the new crew of the Weatherlight.',
    overview: [
      'Dominaria returns to Magic\u2019s original plane in the modern era. Jhoira rebuilds the legendary skyship Weatherlight and gathers a new crew, including Shanna Sisay, Raff Capashen, Tiana and the saproling Slimefoot, with Teferi and Karn among her allies.',
      'Gideon Jura and Liliana Vess join the crew to destroy Belzenlok, the demon who rules the Cabal and holds Liliana\u2019s last contract. Liliana also confronts her brother Josu, whom she had raised as a lich long ago. Karn, searching the plane, discovers signs of a Phyrexian presence. The set introduced Saga cards, which recount episodes of Dominaria\u2019s long history.',
    ],
    setting: 'Modern Dominaria: Benalia, New Argive, Llanowar, Tolaria, Keld, Urborg and the waters and skies crossed by the Weatherlight.',
    characters: { jhoira: 'captain of the Weatherlight', teferi: 'aids the crew', karn: 'discovers Phyrexian activity', 'gideon-jura': 'joins the hunt for Belzenlok', 'liliana-vess': 'seeks to free herself from her last contract', belzenlok: 'demon of the Cabal, destroyed' },
    factions: { weatherlight: 'the new crew', cabal: 'Belzenlok\u2019s cult', benalish: 'knightly nation', keldons: 'northern warriors', phyrexia: 'hidden presence' },
    locations: ['tolaria', 'llanowar', 'urborg', 'keld', 'new-argive', 'shiv', 'yavimaya'],
    events: [
      { id: 'rebuilding-weatherlight', name: 'The rebuilding of the Weatherlight', text: 'Jhoira rebuilds the Weatherlight and assembles a new crew.', characters: ['jhoira'], locations: [] },
      { id: 'destruction-of-belzenlok', name: 'The destruction of Belzenlok', text: 'Gideon and Liliana destroy the demon Belzenlok, freeing Liliana from her final contract.', characters: ['gideon-jura', 'liliana-vess', 'belzenlok'], locations: [] },
    ],
    sources: ['story-dom', 'artbook-dominaria'],
  },
  {
    code: 'dmu', planes: ['dominaria'],
    headline: 'A Phyrexian infiltration threatens Dominaria, and a coalition of its nations forms to resist.',
    overview: [
      'Dominaria United shows Dominaria facing a renewed Phyrexian threat. Phyrexian sleeper agents have infiltrated the plane, and the Praetor Sheoldred leads an incursion. Dominarian heroes and nations, with Karn, Teferi and Jaya Ballard, form a coalition to fight back.',
      'In the course of the war, Ajani Goldmane is revealed as a compleated Phyrexian sleeper agent. The coalition defeats Sheoldred\u2019s forces on Dominaria, but the conflict sets the stage for the full invasion of the Multiverse.',
    ],
    setting: 'Dominaria\u2019s many nations, from Benalia and New Argive to Llanowar and the forests of Yavimaya.',
    characters: { sheoldred: 'leads the Phyrexian incursion', karn: 'coalition ally', teferi: 'coalition ally', 'ajani-goldmane': 'revealed as a sleeper agent', jhoira: 'Weatherlight captain' },
    factions: { phyrexia: 'the invaders', weatherlight: 'Dominarian heroes', benalish: 'coalition nation', keldons: 'coalition nation' },
    locations: ['llanowar', 'yavimaya', 'new-argive', 'tolaria', 'urborg', 'shiv', 'keld'],
    events: [
      { id: 'dominarian-coalition', name: 'The Dominarian coalition', text: 'Dominaria\u2019s nations unite against the Phyrexian incursion.', characters: ['karn', 'teferi'], locations: [] },
      { id: 'sleeper-revealed', name: 'The sleeper revealed', text: 'Ajani Goldmane is revealed as a compleated Phyrexian sleeper agent.', characters: ['ajani-goldmane'], locations: [] },
    ],
    sources: ['story-dmu', 'pg-dmu'],
  },
  {
    code: 'bro', planes: ['dominaria'],
    headline: 'The ancient Brothers\u2019 War between Urza and Mishra, which reshaped Dominaria.',
    overview: [
      'The Brothers\u2019 War revisits one of Magic\u2019s oldest stories. Urza and Mishra, brothers and artificers obsessed with the ancient Thran, become bitter rivals, and their conflict grows into a war that devastates Dominaria\u2019s land and peoples. Mishra, leading the Fallaji, falls under Phyrexian corruption.',
      'The war ends when Urza detonates the Sylex, an event that devastated the continent of Terisiare and ignited Urza\u2019s spark. In the modern frame story, Karn and Teferi look into this era in search of a weapon against Phyrexia.',
    ],
    setting: 'Ancient Dominaria: Kroog, Argoth, the Fallaji lands and the battlefields of Terisiare.',
    characters: { urza: 'artificer and war leader', mishra: 'Urza\u2019s brother, corrupted by Phyrexia', karn: 'investigates the past', teferi: 'investigates the past' },
    factions: { fallaji: 'Mishra\u2019s people', phyrexia: 'corrupts Mishra' },
    locations: ['argoth', 'kroog', 'new-argive'],
    events: [
      { id: 'brothers-war', name: 'The Brothers\u2019 War', text: 'The rivalry between Urza and Mishra becomes a devastating war.', characters: ['urza', 'mishra'], locations: ['kroog', 'argoth'] },
      { id: 'sylex-blast', name: 'The Sylex Blast', text: 'Urza detonates the Sylex, ending the war and igniting his spark.', characters: ['urza'], locations: ['argoth'] },
    ],
    sources: ['story-bro'],
  },
  {
    code: 'eld', planes: ['eldraine'],
    headline: 'Rowan and Will Kenrith search for their missing father, the High King of Eldraine.',
    overview: [
      'Throne of Eldraine introduces a fairy-tale plane divided between the Realm, with its five knightly courts, and the Wilds, home to witches, giants and fae. High King Algenus Kenrith has disappeared, and the courts grow restless.',
      'His children, the twin planeswalkers Rowan and Will Kenrith, search for him and uncover a plot involving the fae trickster Oko. Garruk Wildspeaker, still cursed, is also on Eldraine. The story is told in the novel The Wildered Quest by Kate Elliott.',
    ],
    setting: 'The Realm\u2019s courts of Ardenvale, Vantress, Locthwain, Embereth and Garenbrig, and the enchanted Wilds beyond them.',
    characters: { 'rowan-kenrith': 'searches for her father', 'will-kenrith': 'searches for his father', oko: 'fae trickster', 'garruk-wildspeaker': 'cursed huntsman on Eldraine' },
    factions: { ardenvale: 'court', vantress: 'court', locthwain: 'court', embereth: 'court', garenbrig: 'court', 'eldraine-fae': 'the Wilds\u2019 fae' },
    locations: ['edgewall', 'lochmere'],
    events: [{ id: 'missing-high-king', name: 'The missing High King', text: 'Rowan and Will search for High King Algenus, uncovering Oko\u2019s scheme.', characters: ['rowan-kenrith', 'will-kenrith', 'oko'], locations: [] }],
    sources: ['novel-wildered-quest', 'pg-eld'],
  },
  {
    code: 'woe', planes: ['eldraine'],
    headline: 'A sleeping curse spreads across Eldraine in the wake of the Phyrexian invasion.',
    overview: [
      'Wilds of Eldraine returns to Eldraine after the Phyrexian invasion. A sleeping curse, the Wicked Slumber, spreads through the Realm. The witch Eriette and the nightmare-weaver Ashiok are behind dark schemes, while the fae court of Talion, the Kindly Lord, and the Ice Queen Hylda play their own parts.',
      'Kellan, a young hero with fae blood, journeys through the Wilds seeking his father, while Rowan and Will Kenrith struggle with the aftermath of the invasion.',
    ],
    setting: 'The Wilds of Eldraine and its fairy-tale locales, from enchanted forests to the fae court.',
    characters: { kellan: 'seeks his father', ashiok: 'conspirator', 'rowan-kenrith': 'Eldraine\u2019s royal family', 'will-kenrith': 'Eldraine\u2019s royal family', oko: 'Kellan\u2019s father' },
    factions: { 'eldraine-fae': 'the fae court', ardenvale: 'court', vantress: 'court', locthwain: 'court', embereth: 'court', garenbrig: 'court' },
    locations: ['edgewall', 'lochmere'],
    events: [{ id: 'wicked-slumber', name: 'The Wicked Slumber', text: 'A sleeping curse spreads across the Realm.', characters: ['ashiok'], locations: [] }],
    sources: ['story-woe'],
  },
  // ---- Core sets and multiverse sets ----
  ...['m11', 'm12', 'm13', 'm14', 'm15'].map((code) => ({
    code, planes: ['multiverse'], kind: 'core',
    headline: 'A core set: a collection of cards drawn from across the Multiverse rather than a single story.',
    overview: [CORE_NOTE, 'Core sets of this period feature the planeswalkers of the time and characters from many planes; where a card names a known character or place, its entry links to that record.'],
    setting: 'Multiple planes; individual cards may depict characters and places from specific worlds.',
    characters: {}, factions: {}, locations: [], events: [], sources: [`story-${code}`],
  })),
  {
    code: 'ori', planes: ['multiverse', 'vryn', 'kaladesh', 'regatha', 'theros', 'zendikar', 'lorwyn', 'dominaria', 'ravnica', 'innistrad'], kind: 'core',
    headline: 'The origin stories of five planeswalkers: Gideon, Jace, Chandra, Nissa and Liliana.',
    overview: [
      'Magic Origins tells how the sparks of five planeswalkers ignited. Kytheon Iora (Gideon) on Theros; Jace Beleren on Vryn; Chandra Nalaar on Kaladesh and at Keral Keep on Regatha; Nissa Revane on Zendikar and Lorwyn; and Liliana Vess on Dominaria. Each character appears on a double-faced card that transforms from mortal to planeswalker.',
      'The set also shows where each of the five stands in the present day, just before they meet on Zendikar.',
    ],
    setting: 'Theros, Vryn, Kaladesh, Regatha, Zendikar, Lorwyn and Dominaria, among others.',
    characters: { 'gideon-jura': 'origin on Theros', 'jace-beleren': 'origin on Vryn', 'chandra-nalaar': 'origin on Kaladesh and Regatha', 'nissa-revane': 'origin on Zendikar', 'liliana-vess': 'origin on Dominaria', 'pia-nalaar': 'Chandra\u2019s mother', 'kiran-nalaar': 'Chandra\u2019s father', baral: 'Consulate officer' },
    factions: {},
    locations: ['akros', 'ghirapur'],
    events: [
      { id: 'kytheon-spark', name: 'Kytheon\u2019s spark ignites', text: 'Kytheon Iora\u2019s spark ignites on Theros and he becomes Gideon.', characters: ['gideon-jura'], locations: ['akros'], cards: ['Kytheon, Hero of Akros'] },
      { id: 'jace-spark', name: 'Jace\u2019s spark ignites', text: 'Jace\u2019s spark ignites on Vryn.', characters: ['jace-beleren'], locations: [], cards: ['Jace, Vryn\u2019s Prodigy', "Jace, Vryn's Prodigy"] },
      { id: 'chandra-spark', name: 'Chandra\u2019s spark ignites', text: 'Chandra\u2019s spark ignites as the Consulate tries to execute her.', characters: ['chandra-nalaar', 'baral'], locations: ['ghirapur'], cards: ['Chandra, Fire of Kaladesh'] },
      { id: 'nissa-spark', name: 'Nissa\u2019s spark ignites', text: 'Nissa\u2019s spark ignites on Zendikar.', characters: ['nissa-revane'], locations: [], cards: ['Nissa, Vastwood Seer'] },
      { id: 'liliana-spark', name: 'Liliana\u2019s spark ignites', text: 'Liliana\u2019s spark ignites on Dominaria.', characters: ['liliana-vess'], locations: [], cards: ['Liliana, Heretical Healer'] },
    ],
    sources: ['story-ori'],
  },
  {
    code: 'm19', planes: ['multiverse', 'dominaria'], kind: 'core',
    headline: 'A core set framed by the return of Nicol Bolas, the elder dragon.',
    overview: [CORE_NOTE, 'Core Set 2019 gives prominence to Nicol Bolas, presented as an elder dragon, and to the planeswalkers of the period, including the debut of Vivien Reid.'],
    setting: 'Multiple planes, with emphasis on Dominaria and its elder dragons.',
    characters: { 'nicol-bolas': 'featured elder dragon', 'vivien-reid': 'debut', 'ajani-goldmane': 'featured planeswalker', 'sarkhan-vol': 'featured planeswalker', tezzeret: 'featured planeswalker', 'liliana-vess': 'featured planeswalker' },
    factions: {}, locations: [], events: [], sources: ['story-m19'],
  },
  ...['m20', 'm21', 'fdn'].map((code) => ({
    code, planes: ['multiverse'], kind: 'core',
    headline: code === 'fdn' ? 'Foundations: a long-lived core set of cards from across the Multiverse.' : 'A core set: a collection of cards drawn from across the Multiverse.',
    overview: [CORE_NOTE],
    setting: 'Multiple planes.',
    characters: {}, factions: {}, locations: [], events: [], sources: [`story-${code}`],
  })),
];
