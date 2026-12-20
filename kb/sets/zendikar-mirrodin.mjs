// Set narratives — Zendikar and Mirrodin / New Phyrexia.
// characters / factions: { id: 'role in this set' }. events: chronological.
// events[].cards: card names in this set that depict or represent the event.
export default [
  {
    code: 'wwk', planes: ['zendikar'],
    headline: 'Zendikar\u2019s adventure world grows more violent as the ancient prison beneath it weakens.',
    overview: [
      'Worldwake is the second set of the Zendikar block. It continues to present Zendikar as a plane of explorers, ruin-delvers and treasure-seekers who brave a land that seems to fight back: earthquakes, floating stone and the mana storms known as the Roil.',
      'Beneath the adventure, the plane is stirring. The hedron network that Ugin, Sorin Markov and Nahiri built millennia ago to imprison the Eldrazi is failing, and planeswalkers drawn by rumors of power converge on Zendikar. Jace Beleren appears in this set in his most famous form, Jace, the Mind Sculptor.',
    ],
    setting: 'Zendikar\u2019s continents — Akoum, Bala Ged, Guul Draz, Murasa, Ondu, Sejiri and Tazeem — are linked by danger rather than roads. Expedition parties of kor, merfolk, elves, goblins, vampires and humans form alliances to survive.',
    characters: { 'jace-beleren': 'appears on Zendikar as Jace, the Mind Sculptor', 'nissa-revane': 'protagonist of the block novel In the Teeth of Akoum', 'sorin-markov': 'travels Zendikar in the block novel' },
    factions: { kor: 'nomadic explorers', 'zendikar-vampires': 'the bloodchiefs of Malakir', 'zendikar-elves': 'forest nations', 'zendikar-merfolk': 'scholars of the Roil' },
    locations: ['akoum', 'guul-draz', 'tazeem', 'ondu', 'bala-ged', 'murasa', 'sejiri', 'malakir'],
    events: [
      { id: 'zendikar-roil-intensifies', name: 'The Roil intensifies', text: 'Zendikar\u2019s wild mana grows more violent as the hedron prison weakens, presaging the release of the Eldrazi.', characters: [], locations: [] },
      { id: 'journey-to-the-eye', name: 'The journey toward the Eye of Ugin', text: 'In the novel In the Teeth of Akoum, Nissa Revane travels across Zendikar with Sorin Markov and the vampire scholar Anowon toward the Eye of Ugin on Akoum.', characters: ['nissa-revane', 'sorin-markov'], locations: ['akoum', 'eye-of-ugin'], sources: ['novel-teeth-of-akoum'] },
    ],
    sources: ['story-wwk', 'novel-teeth-of-akoum', 'artbook-zendikar'],
  },
  {
    code: 'roe', planes: ['zendikar'],
    headline: 'The Eldrazi titans are released from their prison and begin to consume Zendikar.',
    overview: [
      'Rise of the Eldrazi tells of the release of the Eldrazi. Nicol Bolas, seeking to unleash the titans, manipulated Sarkhan Vol into drawing Jace Beleren and Chandra Nalaar to the Eye of Ugin on Akoum. The conflict between the planeswalkers inside the Eye triggered the opening of the prison; Sorin Markov, one of its original builders, could not prevent the release.',
      'The three titans — Ulamog, Kozilek and Emrakul — and their broods spread across the plane, devouring land and life and leaving chalky ruin behind them. The set introduces the titans and their spawn alongside the Zendikari who rise to resist them.',
    ],
    setting: 'The Eldrazi broods attack Zendikar\u2019s continents; vampires of Guul Draz, kor of Ondu and the elves of the forests are forced to fight for survival. Some vampire lineages are revealed to have served the Eldrazi in ancient times.',
    characters: { emrakul: 'the largest titan, released from the prison', kozilek: 'released titan', ulamog: 'released titan', 'sarkhan-vol': 'Bolas\u2019s agent at the Eye of Ugin; appears as Sarkhan the Mad', 'jace-beleren': 'present at the opening of the Eye of Ugin', 'chandra-nalaar': 'present at the opening of the Eye of Ugin', 'sorin-markov': 'one of the original jailers, too late to stop the release', 'nicol-bolas': 'orchestrated the release from afar', 'gideon-jura': 'first appears as a planeswalker card in this set' },
    factions: { eldrazi: 'the released titans and their broods', 'zendikar-vampires': 'some bloodchiefs revealed as ancient servants of the Eldrazi', kor: 'resisting the broods', 'zendikar-elves': 'resisting the broods' },
    locations: ['eye-of-ugin', 'akoum', 'emeria', 'guul-draz'],
    events: [
      { id: 'release-of-the-eldrazi', name: 'The release of the Eldrazi at the Eye of Ugin', text: 'Inside the Eye of Ugin on Akoum, the clash of Jace, Chandra and Sarkhan opened the Eldrazi prison, freeing the titans that Ugin, Sorin and Nahiri had bound thousands of years earlier.', characters: ['jace-beleren', 'chandra-nalaar', 'sarkhan-vol', 'sorin-markov', 'nicol-bolas'], locations: ['eye-of-ugin'] },
      { id: 'rise-of-the-broods', name: 'The rise of the Eldrazi broods', text: 'The titans and their spawn spread across Zendikar, consuming the land and its mana.', characters: ['ulamog', 'kozilek', 'emrakul'], locations: [], cards: ['Emrakul, the Aeons Torn', 'Kozilek, Butcher of Truth', 'Ulamog, the Infinite Gyre'] },
    ],
    sources: ['story-roe', 'novel-teeth-of-akoum', 'artbook-zendikar'],
  },
  {
    code: 'bfz', planes: ['zendikar'],
    headline: 'The peoples of Zendikar gather at Sea Gate to make a stand against Ulamog\u2019s broods.',
    overview: [
      'Battle for Zendikar returns to the plane years after the release of the Eldrazi. Ulamog\u2019s broods have devastated whole continents, beginning with Bala Ged, and the survivors gather at the coastal city of Sea Gate. Gideon Jura fights alongside the Zendikari forces led by General Tazri, while Jace Beleren arrives to study the hedrons and how they once bound the titans.',
      'Kiora returns with giant sea creatures, Nissa Revane fights to restore the living soul of her plane, and the demon Ob Nixilis regains his planeswalker spark. The story builds toward the alliance and the strategy that would allow Zendikar to fight back.',
    ],
    setting: 'Large parts of Zendikar have been drained into the chalk-white wasteland left by Ulamog\u2019s broods. The Zendikari coalition gathers around Sea Gate in Tazeem.',
    characters: { ulamog: 'the titan ravaging the plane', 'gideon-jura': 'fights with the Zendikari coalition', 'jace-beleren': 'studies the hedrons', kiora: 'brings sea monsters against the Eldrazi', 'nissa-revane': 'defends the soul of Zendikar', 'ob-nixilis': 'regains his spark', 'ugin': 'reappears on Zendikar and speaks with Jace about the hedrons' },
    factions: { eldrazi: 'Ulamog\u2019s broods', kor: 'part of the coalition', 'zendikar-merfolk': 'part of the coalition', 'zendikar-elves': 'part of the coalition', 'zendikar-vampires': 'part of the coalition', 'zendikar-goblins': 'part of the coalition' },
    locations: ['sea-gate', 'bala-ged', 'tazeem', 'guul-draz', 'murasa', 'ondu', 'akoum'],
    events: [
      { id: 'devastation-of-bala-ged', name: 'The devastation of Bala Ged', text: 'Ulamog\u2019s broods drain the jungles of Bala Ged, leaving a lifeless wasteland.', characters: ['ulamog'], locations: ['bala-ged'] },
      { id: 'fall-of-sea-gate', name: 'The struggle for Sea Gate', text: 'The Zendikari coalition gathers at Sea Gate, which becomes the focal point of the war against Ulamog.', characters: ['gideon-jura', 'jace-beleren', 'kiora'], locations: ['sea-gate'] },
      { id: 'ob-nixilis-reignited', name: 'Ob Nixilis regains his spark', text: 'The demon Ob Nixilis, long trapped on Zendikar without his spark, reignites it.', characters: ['ob-nixilis'], locations: [], cards: ['Ob Nixilis Reignited'] },
    ],
    sources: ['story-bfz', 'artbook-zendikar'],
  },
  {
    code: 'ogw', planes: ['zendikar'],
    headline: 'The Gatewatch is founded and destroys the titans Ulamog and Kozilek.',
    overview: [
      'Oath of the Gatewatch concludes the war against the Eldrazi on Zendikar. The titan Kozilek emerges, warping reality, while Ulamog continues its devastation. Chandra Nalaar arrives to join Gideon, Jace and Nissa.',
      'Facing the titans together, the four planeswalkers swear oaths to protect the Multiverse, founding the Gatewatch. Using the hedron network to bind the titans, they destroy Ulamog and Kozilek near Sea Gate, though the third titan, Emrakul, remains unaccounted for.',
    ],
    setting: 'The final battle takes place around Sea Gate and the hedron fields of Zendikar. Kozilek\u2019s influence introduces reality-twisting colorless magic.',
    characters: { kozilek: 'emerges and is destroyed', ulamog: 'destroyed at the end of the war', 'gideon-jura': 'first to swear the oath', 'jace-beleren': 'devises the plan and swears the oath', 'chandra-nalaar': 'arrives and swears the oath', 'nissa-revane': 'swears the oath', 'ob-nixilis': 'confronts the planeswalkers' },
    factions: { gatewatch: 'founded in this set', eldrazi: 'Kozilek\u2019s and Ulamog\u2019s broods' },
    locations: ['sea-gate'],
    events: [
      { id: 'emergence-of-kozilek', name: 'The emergence of Kozilek', text: 'Kozilek rises from beneath Zendikar, warping the world around it.', characters: ['kozilek'], locations: [] },
      { id: 'oaths-of-the-gatewatch', name: 'The oaths of the Gatewatch', text: 'Gideon, Jace, Chandra and Nissa each swear an oath to protect the Multiverse, forming the Gatewatch.', characters: ['gideon-jura', 'jace-beleren', 'chandra-nalaar', 'nissa-revane'], locations: ['sea-gate'] },
      { id: 'destruction-of-the-titans', name: 'The destruction of Ulamog and Kozilek', text: 'Bound by the hedron network, Ulamog and Kozilek are destroyed by the Gatewatch.', characters: ['ulamog', 'kozilek', 'gideon-jura', 'jace-beleren', 'chandra-nalaar', 'nissa-revane'], locations: ['sea-gate'] },
    ],
    sources: ['story-ogw', 'artbook-zendikar'],
  },
  {
    code: 'znr', planes: ['zendikar'],
    headline: 'Adventurers return to a recovering Zendikar, where Nahiri hunts an ancient relic.',
    overview: [
      'Zendikar Rising returns to the plane after its victory over the Eldrazi. Zendikar is again a world of expeditions: adventuring parties of clerics, rogues, warriors and wizards explore newly risen ruins, including the Skyclave relics of the ancient kor.',
      'The planeswalker Nahiri searches for the Lithoform Core, a powerful artifact of Zendikar\u2019s ancient past, bringing her into conflict with Nissa Revane and Jace Beleren, who fear what the artifact could do to the plane.',
    ],
    setting: 'A Zendikar healing after the Eldrazi war: adventurers, rebuilt settlements and ancient Skyclaves rising from the earth.',
    characters: { nahiri: 'seeks the Lithoform Core', 'nissa-revane': 'protects Zendikar from the artifact\u2019s misuse', 'jace-beleren': 'opposes Nahiri\u2019s plans' },
    factions: { kor: 'heirs of the Skyclave builders', 'zendikar-merfolk': 'explorers', 'zendikar-elves': 'forest nations', 'zendikar-vampires': 'Malakir\u2019s bloodchiefs' },
    locations: ['akoum', 'murasa', 'ondu', 'tazeem', 'malakir', 'emeria', 'agadeem'],
    events: [
      { id: 'rising-of-the-skyclaves', name: 'The rising of the Skyclaves', text: 'Ancient kor Skyclaves rise from the earth, drawing adventurers across Zendikar.', characters: [], locations: [] },
      { id: 'hunt-for-the-lithoform-core', name: 'The hunt for the Lithoform Core', text: 'Nahiri pursues the Lithoform Core, opposed by Nissa and Jace.', characters: ['nahiri', 'nissa-revane', 'jace-beleren'], locations: [] },
    ],
    sources: ['story-znr', 'pg-znr'],
  },
  {
    code: 'som', planes: ['mirrodin'],
    headline: 'Phyrexia rises from within Mirrodin and begins to conquer the metal plane.',
    overview: [
      'Scars of Mirrodin reveals that the Phyrexian oil carried by Karn has corrupted the plane he created. Phyrexians, grown in secret beneath Mirrodin\u2019s surface, emerge and begin to compleat the plane\u2019s peoples and landscapes.',
      'The planeswalkers Elspeth Tirel, Koth of the Hammer and Venser come to Mirrodin and fight alongside the native Mirrans, while the novel The Quest for Karn follows the search for the missing creator of the plane. Cards in this set bear Mirran or Phyrexian watermarks, marking the side each belongs to.',
    ],
    setting: 'Mirrodin\u2019s regions — the Razor Fields, the Tangle, the Oxidda Chain, the Mephidross and the Quicksilver Sea — are increasingly infected by phyresis.',
    characters: { 'elspeth-tirel': 'fights with the Mirrans', koth: 'leads Mirran resistance', venser: 'searches for Karn', karn: 'missing creator of Mirrodin', tezzeret: 'pursues his own goals on Mirrodin' },
    factions: { mirrans: 'native resistance', phyrexia: 'the rising invaders' },
    locations: ['mephidross', 'oxidda-chain', 'tangle', 'quicksilver-sea', 'kuldotha', 'lumengrid', 'taj-nar', 'glimmervoid'],
    events: [
      { id: 'phyrexian-emergence', name: 'The Phyrexian emergence', text: 'Phyrexians, born from the oil within Mirrodin, emerge and begin to spread phyresis.', characters: [], locations: [] },
      { id: 'quest-for-karn', name: 'The quest for Karn', text: 'Venser, Elspeth and Koth search for Karn, hoping he can save the plane he created.', characters: ['venser', 'elspeth-tirel', 'koth', 'karn'], locations: [], sources: ['novel-quest-for-karn'] },
    ],
    sources: ['story-som', 'novel-quest-for-karn'],
  },
  {
    code: 'mbs', planes: ['mirrodin'],
    headline: 'Open war between the Mirrans and Phyrexia, with Phyrexia gaining the upper hand.',
    overview: [
      'Mirrodin Besieged turns the Phyrexian emergence into open war. The Mirrans, united against a common enemy, fight across the plane while Phyrexian forces advance and compleat their victims.',
      'The set presents the conflict through its two watermarked sides, Mirran and Phyrexian, and shows the growing desperation of the resistance as Phyrexia gains ground.',
    ],
    setting: 'Mirrodin\u2019s battlefields, from the Razor Fields to the Oxidda Chain, as Phyrexia advances across the plane.',
    characters: { 'elspeth-tirel': 'fights for the Mirrans', koth: 'leads the resistance', venser: 'continues the search for Karn', tezzeret: 'acts amid the war' },
    factions: { mirrans: 'the resistance', phyrexia: 'the invaders' },
    locations: ['oxidda-chain', 'mephidross', 'tangle', 'quicksilver-sea'],
    events: [{ id: 'war-for-mirrodin', name: 'The war for Mirrodin', text: 'Mirrans and Phyrexians fight across the plane; Phyrexia steadily gains ground.', characters: ['koth', 'elspeth-tirel'], locations: [] }],
    sources: ['story-mbs', 'novel-quest-for-karn'],
  },
  {
    code: 'nph', planes: ['mirrodin'],
    headline: 'Phyrexia completes its conquest: Mirrodin becomes New Phyrexia.',
    overview: [
      'New Phyrexia depicts the plane after the Phyrexian victory. Mirrodin is now New Phyrexia, ruled by five Praetors — Elesh Norn, Jin-Gitaxias, Sheoldred, Urabrask and Vorinclex — each leading a faction aligned with one color of mana.',
      'Karn, corrupted by Phyrexian oil, has become the "Father of Machines" for the Phyrexians. In the story\u2019s climax Venser gives his spark to cleanse Karn of the corruption; Karn leaves the plane, while Koth and the surviving Mirrans retreat underground.',
    ],
    setting: 'New Phyrexia\u2019s layers are organized around the five Praetors and their factions; the surviving Mirrans hide within the plane.',
    characters: { 'elesh-norn': 'Praetor of the Machine Orthodoxy', 'jin-gitaxias': 'Praetor of the Progress Engine', sheoldred: 'Praetor of the black faction', urabrask: 'Praetor of the Quiet Furnace', vorinclex: 'Praetor of the Vicious Swarm', karn: 'corrupted, then cleansed', venser: 'sacrifices his spark for Karn', koth: 'continues the resistance', 'elspeth-tirel': 'escapes the fall of Mirrodin' },
    factions: { phyrexia: 'victorious', mirrans: 'surviving resistance' },
    locations: ['mephidross', 'oxidda-chain', 'tangle', 'quicksilver-sea'],
    events: [
      { id: 'fall-of-mirrodin', name: 'The fall of Mirrodin', text: 'Phyrexia completes its conquest and the plane becomes New Phyrexia.', characters: ['elesh-norn'], locations: [] },
      { id: 'venser-sacrifice', name: 'Venser\u2019s sacrifice', text: 'Venser gives his spark to purge Karn of Phyrexian corruption, dying in the process.', characters: ['venser', 'karn'], locations: [] },
    ],
    sources: ['story-nph', 'novel-quest-for-karn'],
  },
  {
    code: 'one', planes: ['mirrodin'],
    headline: 'A strike team of planeswalkers invades New Phyrexia to stop Elesh Norn \u2014 and fails.',
    overview: [
      'Phyrexia: All Will Be One returns to New Phyrexia years after its conquest. Elesh Norn, now the unchallenged leader of the Praetors, prepares to invade the whole Multiverse. A strike team of planeswalkers and allies travels to the plane to stop her before the invasion can begin.',
      'The mission goes wrong: Ajani Goldmane, unmasked on Dominaria as a compleated sleeper agent, fights for Phyrexia, and several members of the team, including Vraska, Jace Beleren and Nissa Revane, are compleated. Mirran survivors led by Koth and the phyresis-immune Melira fight alongside the team. The set ends with Phyrexia poised to invade the Multiverse in March of the Machine.',
    ],
    setting: 'New Phyrexia is organized in spheres dominated by five factions: the Machine Orthodoxy (white), the Progress Engine (blue), the Seventh Sphere (black), the Quiet Furnace (red) and the Vicious Swarm (green).',
    characters: { 'elesh-norn': 'Mother of Machines, preparing the invasion', 'jin-gitaxias': 'Praetor', sheoldred: 'Praetor', urabrask: 'Praetor at odds with Norn', vorinclex: 'Praetor', koth: 'leads Mirran survivors', 'ajani-goldmane': 'compleated, fights for Phyrexia', vraska: 'compleated', 'jace-beleren': 'compleated', 'nissa-revane': 'compleated', 'kaya': 'member of the strike team', 'kaito-shizuki': 'member of the strike team', 'nahiri': 'compleated' },
    factions: { phyrexia: 'the five Phyrexian factions', mirrans: 'the last Mirran survivors' },
    locations: [],
    events: [
      { id: 'strike-team-assault', name: 'The strike team\u2019s assault', text: 'Planeswalkers and Mirran survivors try to destroy Phyrexia\u2019s invasion plans from within.', characters: ['koth', 'kaya', 'kaito-shizuki', 'vraska', 'jace-beleren', 'nissa-revane'], locations: [] },
      { id: 'compleation-of-the-team', name: 'The compleation of the strike team', text: 'Several planeswalkers on the team are compleated and join Phyrexia.', characters: ['vraska', 'jace-beleren', 'nissa-revane', 'nahiri', 'ajani-goldmane'], locations: [] },
    ],
    sources: ['story-one'],
  },
];
