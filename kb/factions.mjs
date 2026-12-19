// Factions, organizations and peoples (Data Platform spec §2.7).
// match.watermarks: official faction watermarks printed on cards (strong, documented evidence)
// match.names:      words that, when they appear in a card's name or flavor text, name the faction
// match.subtypes:   creature types identifying members of a people; used to explain a card, but
//                   never as the sole basis of a card-to-card relationship (spec §5).
// plane: null = multiplanar (matched in every set); otherwise matched only in sets on that plane.
const F = (id, name, plane, kind, description, match = {}, sources = []) => ({ id, name, plane, kind, description, match, sources });

export const factions = [
  // ---- Multiplanar ---------------------------------------------------------
  F('gatewatch', 'the Gatewatch', null, 'alliance', 'An alliance of planeswalkers formed on Zendikar — Gideon, Jace, Chandra and Nissa, later joined by others — who swore oaths to protect the Multiverse from threats such as the Eldrazi and Nicol Bolas.', { names: ['Gatewatch'] }, ['story-ogw']),
  F('phyrexia', 'Phyrexia', null, 'civilization', 'Phyrexia is a biomechanical civilization that "compleats" living beings by fusing flesh and metal. Born on the plane of Phyrexia, it invaded Dominaria in ancient times, conquered Mirrodin as New Phyrexia and later invaded the whole Multiverse.', { watermarks: ['phyrexian'], names: ['Phyrexian', 'Phyrexia'], subtypes: ['Phyrexian'] }, ['story-nph', 'story-one', 'story-mom']),
  F('eldrazi', 'the Eldrazi', null, 'species', 'The Eldrazi are vast, alien beings from the Blind Eternities that consume the mana and life of planes. Three titans — Ulamog, Kozilek and Emrakul — and their broods were imprisoned on Zendikar.', { names: ['Eldrazi'], subtypes: ['Eldrazi'] }, ['story-roe', 'story-bfz']),
  // ---- Zendikar ------------------------------------------------------------
  F('kor', 'the kor', 'zendikar', 'people', 'The kor are a nomadic people of Zendikar, expert climbers who move with ropes and hooks and avoid putting down roots on land they consider sacred.', { subtypes: ['Kor'], names: ['Kor'] }, ['artbook-zendikar']),
  F('zendikar-merfolk', 'the merfolk of Zendikar', 'zendikar', 'people', 'Zendikar\u2019s merfolk are scholars and explorers organized in creeds and later in clans, who study the plane\u2019s shifting nature.', { subtypes: ['Merfolk'] }, ['artbook-zendikar']),
  F('zendikar-vampires', 'the vampires of Zendikar', 'zendikar', 'people', 'Zendikar\u2019s vampire bloodchiefs rule from Malakir; their lineage was shaped by the Eldrazi, and some vampires served the titans as their masters.', { subtypes: ['Vampire'], names: ['Kalastria', 'Malakir'] }, ['artbook-zendikar']),
  F('zendikar-elves', 'the elves of Zendikar', 'zendikar', 'people', 'Zendikar\u2019s elves live in nations such as the Joraga, Tajuru and Mul Daya, bound to forests that move and change.', { subtypes: ['Elf'], names: ['Joraga', 'Tajuru', 'Mul Daya'] }, ['artbook-zendikar']),
  F('zendikar-goblins', 'the goblins of Zendikar', 'zendikar', 'people', 'Zendikar\u2019s goblin tribes are reckless scavengers and ruin-runners.', { subtypes: ['Goblin'] }, ['artbook-zendikar']),
  // ---- Mirrodin / New Phyrexia ---------------------------------------------
  F('mirrans', 'the Mirrans', 'mirrodin', 'alliance', 'The Mirrans are the native peoples of Mirrodin — Auriok, Vulshok, Sylvok, Neurok, leonin and others — who fought the Phyrexian takeover of their plane.', { watermarks: ['mirran'], names: ['Mirran', 'Mirrodin', 'Auriok', 'Vulshok', 'Sylvok', 'Neurok'] }, ['story-som', 'story-mbs']),
  // ---- Innistrad -------------------------------------------------------------
  F('church-of-avacyn', 'the Church of Avacyn', 'innistrad', 'religion', 'The Church of Avacyn organized humanity\u2019s defense on Innistrad through clerics, cathars and holy wards in the archangel\u2019s name.', { names: ['Avacynian', 'Cathar', 'Lunarch', 'Inquisitor'] }, ['story-isd']),
  F('vampires-innistrad', 'the vampires of Innistrad', 'innistrad', 'people', 'Innistrad\u2019s vampires descend from Edgar Markov and are divided into bloodlines such as Markov, Voldaren, Falkenrath and Stromkirk.', { subtypes: ['Vampire'], names: ['Voldaren', 'Falkenrath', 'Stromkirk', 'Markov'] }, ['story-isd', 'story-vow']),
  F('werewolves-innistrad', 'the werewolves of Innistrad', 'innistrad', 'people', 'Innistrad\u2019s werewolves are humans cursed to transform under the moon, most numerous in the Kessig wilds.', { subtypes: ['Werewolf'], names: ['Werewolf', 'Howlpack'] }, ['story-isd', 'story-mid']),
  F('geists', 'the geists', 'innistrad', 'people', 'Geists are the restless spirits of Innistrad\u2019s dead, from benevolent protectors to vengeful hauntings.', { subtypes: ['Spirit'], names: ['Geist'] }, ['story-isd']),
  F('innistrad-undead', 'the walking dead of Innistrad', 'innistrad', 'people', 'Innistrad\u2019s zombies include ghouls raised by necromancers and skaabs stitched together by the skaberen of Nephalia.', { subtypes: ['Zombie'], names: ['Skaab', 'Ghoul'] }, ['story-isd']),
  F('innistrad-humans', 'the humans of Innistrad', 'innistrad', 'people', 'Innistrad\u2019s humans survive in fortified towns, relying on faith, folk wards and hard-won courage.', { subtypes: ['Human'] }, ['story-isd']),
  F('innistrad-angels', 'the angels of Innistrad', 'innistrad', 'people', 'Innistrad\u2019s angels were created to serve Avacyn and organized in flights led by archangels such as Gisela, Bruna and Sigarda.', { subtypes: ['Angel'] }, ['story-avr', 'story-emn']),
  // ---- Ravnica -------------------------------------------------------------------
  ...[
    ['azorius', 'the Azorius Senate', 'Ravnica\u2019s guild of law and legislation, founded by the sphinx Azor.'],
    ['boros', 'the Boros Legion', 'Ravnica\u2019s guild of soldiers and justice, an army devoted to order and righteous force.'],
    ['dimir', 'House Dimir', 'Ravnica\u2019s guild of spies and secrets, operating in the shadows.'],
    ['golgari', 'the Golgari Swarm', 'Ravnica\u2019s guild of the undercity, embracing the cycle of decay and rebirth.'],
    ['gruul', 'the Gruul Clans', 'Ravnica\u2019s guild of wild clans who reject the city and its order.'],
    ['izzet', 'the Izzet League', 'Ravnica\u2019s guild of inventors and experimental magic, led by the dragon Niv-Mizzet.'],
    ['orzhov', 'the Orzhov Syndicate', 'Ravnica\u2019s guild of church and commerce, ruled by debt and ghostly oligarchs.'],
    ['rakdos', 'the Cult of Rakdos', 'Ravnica\u2019s guild of hedonism and performance, devoted to the demon Rakdos.'],
    ['selesnya', 'the Selesnya Conclave', 'Ravnica\u2019s guild of community and nature, united in one harmonious voice.'],
    ['simic', 'the Simic Combine', 'Ravnica\u2019s guild of biomancy and adaptation.'],
  ].map(([id, name, d]) => F(id, name, 'ravnica', 'guild', d, { watermarks: [id], names: [id[0].toUpperCase() + id.slice(1)] }, ['story-rtr', 'pg-grn', 'pg-rna'])),
  F('agency', 'the Agency', 'ravnica', 'organization', 'The Agency is the detective organization that investigates the murders at Karlov Manor, independent of the guilds.', { names: ['Agency'] }, ['story-mkm']),
  // ---- Theros -------------------------------------------------------------------------
  F('theros-pantheon', 'the Theran pantheon', 'theros', 'pantheon', 'The gods of Theros are born from mortal belief and reside in Nyx; their power waxes and wanes with the devotion of their worshipers.', { subtypes: ['God'] }, ['story-ths', 'pg-thb']),
  F('the-returned', 'the Returned', 'theros', 'people', 'The Returned are the dead who escaped the Underworld, losing their faces and memories in the process.', { names: ['Returned'] }, ['story-ths']),
  F('nyxborn', 'the Nyxborn', 'theros', 'people', 'Nyxborn creatures are beings of the starfield of Nyx, sent into the mortal world by the gods.', { names: ['Nyxborn'] }, ['story-ths']),
  // ---- Tarkir -------------------------------------------------------------------------
  ...[
    ['abzan', 'the Abzan Houses', 'The Abzan value endurance and family, guarding their ancestral kin-trees in the deserts of Tarkir.'],
    ['jeskai', 'the Jeskai Way', 'The Jeskai are a clan of monks and mystics who seek enlightenment through cunning and discipline.'],
    ['sultai', 'the Sultai Brood', 'The Sultai are a decadent clan of ruthless nobles and necromancers served by naga and the undead.'],
    ['mardu', 'the Mardu Horde', 'The Mardu are a clan of fierce raiders who prize speed and victory in battle.'],
    ['temur', 'the Temur Frontier', 'The Temur are a clan of hunters and shamans of the frozen mountains who value savagery and instinct.'],
  ].map(([id, name, d]) => F(id, name, 'tarkir', 'clan', d, { watermarks: [id], names: [id[0].toUpperCase() + id.slice(1)] }, ['story-ktk', 'story-tdm'])),
  ...['Atarka', 'Dromoka', 'Kolaghan', 'Ojutai', 'Silumgar'].map((n) => F(`${n.toLowerCase()}-brood`, `the brood of ${n}`, 'tarkir', 'brood', `In the timeline where Ugin survived, the clan once led by humans serves the dragonlord ${n} as one of the five dragon broods.`, { watermarks: [n.toLowerCase()] }, ['story-dtk'])),
  // ---- Kaladesh ------------------------------------------------------------------------
  F('consulate', 'the Consulate', 'kaladesh', 'government', 'The Consulate governs Kaladesh\u2019s aether supply and became increasingly authoritarian, culminating in Tezzeret\u2019s rule in Aether Revolt.', { names: ['Consulate'] }, ['story-kld', 'pg-kld']),
  F('renegades', 'the renegades', 'kaladesh', 'movement', 'The renegades are inventors and dissidents of Ghirapur who resisted the Consulate\u2019s control of aether.', { names: ['Renegade'] }, ['story-aer']),
  F('aetherborn', 'the aetherborn', 'kaladesh', 'people', 'Aetherborn are short-lived beings formed from refined aether, who live intensely in the time they have.', { subtypes: ['Aetherborn'] }, ['pg-kld']),
  // ---- Amonkhet ------------------------------------------------------------------------------
  F('amonkhet-gods', 'the gods of Amonkhet', 'amonkhet', 'pantheon', 'Oketra, Kefnet, Rhonas, Bontu and Hazoret presided over Naktamun\u2019s trials; Nicol Bolas had corrupted their purpose, and most of them fell in the Hour of Devastation.', { subtypes: ['God'] }, ['story-akh', 'pg-akh']),
  F('eternals', 'the Eternals', 'amonkhet', 'army', 'The Eternals are the lazotep-armored undead army that Nicol Bolas created from Amonkhet\u2019s worthy dead, later used in the War of the Spark.', { names: ['Eternal'] }, ['story-hou', 'novel-war-ravnica']),
  // ---- Ixalan -------------------------------------------------------------------------------
  F('legion-of-dusk', 'the Legion of Dusk', 'ixalan', 'empire', 'The Legion of Dusk is the conquering vampire army of Torrezon, which crossed the sea seeking the golden city of Orazca and its Immortal Sun.', { subtypes: ['Vampire'], names: ['Legion', 'Dusk Legion'] }, ['story-xln', 'pg-xln']),
  F('brazen-coalition', 'the Brazen Coalition', 'ixalan', 'alliance', 'The Brazen Coalition is the loose alliance of pirate crews based in the free port of High and Dry.', { subtypes: ['Pirate'], names: ['Brazen'] }, ['story-xln', 'pg-xln']),
  F('river-heralds', 'the River Heralds', 'ixalan', 'people', 'The River Heralds are the merfolk of Ixalan who protect the continent\u2019s jungles and rivers and once hid the golden city.', { subtypes: ['Merfolk'], names: ['Herald'] }, ['story-xln', 'pg-xln']),
  F('sun-empire', 'the Sun Empire', 'ixalan', 'empire', 'The Sun Empire is Ixalan\u2019s human empire, whose warriors ride dinosaurs and whose rulers seek to reclaim Orazca.', { names: ['Sun Empire', 'Sun-Blessed'] }, ['story-xln', 'pg-xln']),
  F('oltec', 'the Oltec', 'ixalan', 'people', 'The Oltec are an ancient people living in the Core beneath Ixalan, encountered in The Lost Caverns of Ixalan.', { names: ['Oltec'] }, ['story-lci']),
  // ---- Dominaria -----------------------------------------------------------------------------
  F('cabal', 'the Cabal', 'dominaria', 'cult', 'The Cabal is a Dominarian cult that worshiped the demon Belzenlok in the modern era.', { names: ['Cabal'] }, ['story-dom']),
  F('weatherlight', 'the crew of the Weatherlight', 'dominaria', 'crew', 'The Weatherlight is a legendary skyship of Dominaria; its new crew, assembled by Jhoira, fought the Cabal and later Phyrexia.', { names: ['Weatherlight'] }, ['story-dom']),
  F('keldons', 'the Keldons', 'dominaria', 'people', 'The Keldons are a warrior people from the frozen north of Dominaria.', { names: ['Keldon'] }, ['story-dom']),
  F('benalish', 'the Benalish', 'dominaria', 'nation', 'Benalia is a knightly Dominarian nation ruled through its castes and its warlord families.', { names: ['Benalish', 'Benalia'] }, ['story-dom']),
  F('fallaji', 'the Fallaji', 'dominaria', 'people', 'The Fallaji are a desert people of ancient Dominaria whom Mishra led during the Brothers\u2019 War.', { names: ['Fallaji'] }, ['story-bro']),
  // ---- Eldraine ---------------------------------------------------------------------
  ...[
    ['ardenvale', 'Ardenvale', 'the court of the white virtue of loyalty and chivalry'],
    ['vantress', 'Vantress', 'the court of the blue virtue of knowledge, home of scrying pools'],
    ['locthwain', 'Locthwain', 'the court of the black virtue of persistence and ambition'],
    ['embereth', 'Embereth', 'the court of the red virtue of courage and passion'],
    ['garenbrig', 'Garenbrig', 'the court of the green virtue of strength and growth'],
  ].map(([id, n, d]) => F(id, `the court of ${n}`, 'eldraine', 'court', `${n} is ${d} in the Realm of Eldraine.`, { names: [n] }, ['novel-wildered-quest', 'pg-eld'])),
  F('eldraine-fae', 'the fae of Eldraine', 'eldraine', 'people', 'The fae are capricious magical beings of Eldraine\u2019s Wilds, ruled in Wilds of Eldraine by Talion, the Kindly Lord.', { subtypes: ['Faerie'] }, ['pg-eld', 'story-woe']),
  // ---- Strixhaven ---------------------------------------------------------------------
  ...[
    ['lorehold', 'Lorehold', 'history and archaeomancy'],
    ['prismari', 'Prismari', 'elemental arts and performance'],
    ['quandrix', 'Quandrix', 'mathematics and the patterns of nature'],
    ['silverquill', 'Silverquill', 'eloquence and the magic of words'],
    ['witherbloom', 'Witherbloom', 'the cycle of life and death, alchemy and swamp lore'],
  ].map(([id, n, d]) => F(id, `${n} College`, 'arcavios', 'college', `${n} is the Strixhaven college devoted to ${d}.`, { watermarks: [id], names: [n] }, ['story-stx', 'pg-stx'])),
  F('oriq', 'the Oriq', 'arcavios', 'secret society', 'The Oriq is a secret society of mage-assassins led by the Blood Avatar, Extus, which infiltrated Strixhaven.', { names: ['Oriq'] }, ['story-stx']),
  // ---- Kamigawa ----------------------------------------------------------------------
  F('kami', 'the kami', 'kamigawa', 'people', 'Kami are the spirits of Kamigawa, embodying places, forces and objects; they remain sacred in the modern era.', { subtypes: ['Spirit'], names: ['Kami'] }, ['story-neo', 'pg-neo']),
  F('futurists', 'the Futurists', 'kamigawa', 'faction', 'The Futurists of Kamigawa embrace technological progress and augmentation.', { names: ['Futurist'] }, ['pg-neo']),
  F('reckoners', 'the Reckoners', 'kamigawa', 'gang', 'The Reckoners are Kamigawa\u2019s organized crime syndicate.', { names: ['Reckoner'] }, ['pg-neo']),
  F('asari', 'the Asari', 'kamigawa', 'gang', 'The Asari are a gang of Kamigawa\u2019s streets.', { names: ['Asari'] }, ['pg-neo']),
  F('jukai', 'the Jukai', 'kamigawa', 'people', 'The Jukai are the forest-dwelling people of Kamigawa who keep tradition alive.', { names: ['Jukai'] }, ['pg-neo']),
  // ---- New Capenna --------------------------------------------------------------------
  ...[
    ['brokers', 'the Brokers', 'the family of contracts and deals'],
    ['cabaretti', 'the Cabaretti', 'the family of nightlife and entertainment'],
    ['maestros', 'the Maestros', 'the family of art and assassination'],
    ['obscura', 'the Obscura', 'the family of secrets and information'],
    ['riveteers', 'the Riveteers', 'the family of builders and laborers'],
  ].map(([id, n, d]) => F(id, n, 'new-capenna', 'family', `T${n.slice(1)} are ${d} of New Capenna.`, { watermarks: [id], names: [n.slice(4)] }, ['story-snc', 'pg-snc'])),
  // ---- Thunder Junction ---------------------------------------------------------------
  F('hellspur-posse', 'the Hellspur Posse', 'thunder-junction', 'gang', 'The Hellspur Posse is the outlaw gang led by Akul.', { names: ['Hellspur'] }, ['story-otj']),
  F('freestriders', 'the Freestriders', 'thunder-junction', 'gang', 'The Freestriders are an outlaw gang of Thunder Junction.', { names: ['Freestrider'] }, ['story-otj']),
  F('outcasters', 'the Outcasters', 'thunder-junction', 'gang', 'The Outcasters are an outlaw gang of Thunder Junction.', { names: ['Outcaster'] }, ['story-otj']),
  // ---- Duskmourn ------------------------------------------------------------------------
  F('duskmourn-survivors', 'the survivors of Duskmourn', 'duskmourn', 'people', 'Survivors are the people trapped in the House who band together to endure its horrors.', { subtypes: ['Survivor'] }, ['story-dsk']),
];
