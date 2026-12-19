// Locations (Data Platform spec §2.5). `names` are matched in card names and
// flavor text of sets on the same plane.
const L = (id, name, plane, names, description, sources = []) => ({ id, name, plane, names, description, sources });

export const locations = [
  // ---- Zendikar ----
  L('akoum', 'Akoum', 'zendikar', ['Akoum'], 'a continent of jagged mountains and volcanic activity, site of the Eye of Ugin', ['artbook-zendikar']),
  L('bala-ged', 'Bala Ged', 'zendikar', ['Bala Ged'], 'a lush continent of jungles, among the first lands devastated by Ulamog\u2019s broods', ['artbook-zendikar']),
  L('guul-draz', 'Guul Draz', 'zendikar', ['Guul Draz'], 'a swampy continent, home of the vampire city of Malakir', ['artbook-zendikar']),
  L('murasa', 'Murasa', 'zendikar', ['Murasa'], 'a continent of towering forests and plateaus', ['artbook-zendikar']),
  L('ondu', 'Ondu', 'zendikar', ['Ondu'], 'a continent of cliffs and sky-ruins, near the angelic realm of Emeria', ['artbook-zendikar']),
  L('sejiri', 'Sejiri', 'zendikar', ['Sejiri'], 'a frozen continent of glaciers and ice-bound ruins', ['artbook-zendikar']),
  L('tazeem', 'Tazeem', 'zendikar', ['Tazeem'], 'a continent of chasms and rivers, home of the merfolk city of Sea Gate', ['artbook-zendikar']),
  L('emeria', 'Emeria', 'zendikar', ['Emeria'], 'the sky realm of Zendikar\u2019s angels, also the name of a goddess in kor myth', ['artbook-zendikar']),
  L('eye-of-ugin', 'the Eye of Ugin', 'zendikar', ['Eye of Ugin'], 'the ancient chamber on Akoum that served as the key to the Eldrazi prison', ['story-roe']),
  L('sea-gate', 'Sea Gate', 'zendikar', ['Sea Gate'], 'the great coastal city and lighthouse of Tazeem, where the Gatewatch defeated Ulamog and Kozilek', ['story-bfz', 'story-ogw']),
  L('malakir', 'Malakir', 'zendikar', ['Malakir'], 'the vampire city of Guul Draz', ['artbook-zendikar']),
  L('halimar', 'Halimar', 'zendikar', ['Halimar'], 'a sea and coastal region of Tazeem', ['artbook-zendikar']),
  L('valakut', 'Valakut', 'zendikar', ['Valakut'], 'a molten mountain region of Akoum', ['artbook-zendikar']),
  L('turntimber', 'Turntimber', 'zendikar', ['Turntimber'], 'a shifting forest of Zendikar', ['artbook-zendikar']),
  L('agadeem', 'Agadeem', 'zendikar', ['Agadeem'], 'a ruined region of Guul Draz', ['artbook-zendikar']),
  // ---- Mirrodin ----
  L('mephidross', 'the Mephidross', 'mirrodin', ['Mephidross'], 'Mirrodin\u2019s swamp of necrogen, later the domain of Phyrexia\u2019s black faction', ['story-som']),
  L('oxidda-chain', 'the Oxidda Chain', 'mirrodin', ['Oxidda'], 'Mirrodin\u2019s range of rust-red mountains, home of the Vulshok', ['story-som']),
  L('tangle', 'the Tangle', 'mirrodin', ['Tangle'], 'Mirrodin\u2019s forest of metal trees', ['story-som']),
  L('quicksilver-sea', 'the Quicksilver Sea', 'mirrodin', ['Quicksilver Sea'], 'Mirrodin\u2019s sea of liquid metal', ['story-som']),
  L('kuldotha', 'Kuldotha', 'mirrodin', ['Kuldotha'], 'a volcanic region of Mirrodin, home of goblin tribes', ['story-som']),
  L('lumengrid', 'the Lumengrid', 'mirrodin', ['Lumengrid'], 'the Neurok tower-city at the Quicksilver Sea', ['story-som']),
  L('taj-nar', 'Taj-Nar', 'mirrodin', ['Taj-Nar'], 'a leonin stronghold of the Razor Fields', ['story-som']),
  L('glimmervoid', 'the Glimmervoid', 'mirrodin', ['Glimmervoid'], 'a vast metal plain at the heart of Mirrodin', ['story-som']),
  // ---- Innistrad ----
  L('gavony', 'Gavony', 'innistrad', ['Gavony'], 'the central province of Innistrad and seat of the Church of Avacyn', ['story-isd']),
  L('kessig', 'Kessig', 'innistrad', ['Kessig'], 'Innistrad\u2019s farming province bordered by the Ulvenwald forest and haunted by werewolves', ['story-isd']),
  L('nephalia', 'Nephalia', 'innistrad', ['Nephalia'], 'Innistrad\u2019s coastal province of fog, trade and stitched-together skaabs', ['story-isd']),
  L('stensia', 'Stensia', 'innistrad', ['Stensia'], 'Innistrad\u2019s mountain province dominated by vampire bloodlines', ['story-isd']),
  L('thraben', 'Thraben', 'innistrad', ['Thraben'], 'the high city of Gavony and center of the Church of Avacyn', ['story-isd']),
  L('helvault', 'the Helvault', 'innistrad', ['Helvault'], 'the silver monolith in Thraben that imprisoned demons, Avacyn and later Nahiri', ['story-isd', 'story-avr']),
  L('ulvenwald', 'the Ulvenwald', 'innistrad', ['Ulvenwald'], 'the vast forest of Kessig, home of werewolves and ancient powers', ['story-isd']),
  L('hanweir', 'Hanweir', 'innistrad', ['Hanweir'], 'a Gavony town that was merged with its garrison into a monstrous meld creature during Emrakul\u2019s arrival', ['story-emn']),
  L('selhoff', 'Selhoff', 'innistrad', ['Selhoff'], 'a Nephalian town', ['story-soi']),
  L('estwald', 'Estwald', 'innistrad', ['Estwald'], 'a Gavony town', ['story-isd']),
  // ---- Ravnica ----
  L('tenth-district', 'the Tenth District', 'ravnica', ['Tenth District'], 'the central district of Ravnica\u2019s city, where many guild headquarters stand', ['story-rtr']),
  L('implicit-maze', 'the Implicit Maze', 'ravnica', ['Implicit Maze', 'Maze\u2019s End', "Maze's End"], 'a hidden path across Ravnica created by the Guildpact\u2019s founders and raced through in Dragon\u2019s Maze', ['story-dgm']),
  L('vitu-ghazi', 'Vitu-Ghazi', 'ravnica', ['Vitu-Ghazi'], 'the great tree that houses the Selesnya Conclave', ['story-rtr']),
  L('nivix', 'Nivix', 'ravnica', ['Nivix'], 'the Izzet League\u2019s guildhall', ['story-rtr']),
  L('prahv', 'Prahv', 'ravnica', ['Prahv'], 'the Azorius guildhall', ['story-rtr']),
  L('rix-maadi', 'Rix Maadi', 'ravnica', ['Rix Maadi'], 'the Rakdos guildhall in the depths of the city', ['story-rtr']),
  L('svogthos', 'Svogthos', 'ravnica', ['Svogthos'], 'the Golgari guildhall', ['story-rtr']),
  L('vizkopa', 'Vizkopa', 'ravnica', ['Vizkopa'], 'the Orzhov bank and guild seat', ['story-gtc']),
  L('sunhome', 'Sunhome', 'ravnica', ['Sunhome'], 'the Boros guildhall', ['story-gtc']),
  L('novijen', 'Novijen', 'ravnica', ['Novijen'], 'a Simic guild seat', ['story-gtc']),
  L('skarrg', 'Skarrg', 'ravnica', ['Skarrg'], 'the Gruul ruins and gathering place', ['story-gtc']),
  L('zonot', 'the zonots', 'ravnica', ['Zonot', 'zonot'], 'great sinkholes in Ravnica\u2019s city, used by the Simic', ['story-rna']),
  L('karlov-manor', 'Karlov Manor', 'ravnica', ['Karlov Manor'], 'the Orzhov estate where the murders of Murders at Karlov Manor took place', ['story-mkm']),
  L('undercity', 'the Undercity', 'ravnica', ['Undercity'], 'the subterranean realm of the Golgari', ['story-rtr']),
  // ---- Theros ----
  L('meletis', 'Meletis', 'theros', ['Meletis'], 'the polis of philosophers and Heliod\u2019s faithful', ['story-ths']),
  L('akros', 'Akros', 'theros', ['Akros', 'Akroan'], 'the warrior polis of Theros, Gideon\u2019s birthplace', ['story-ths']),
  L('setessa', 'Setessa', 'theros', ['Setessa', 'Setessan'], 'the forest polis devoted to Karametra and Nylea', ['story-ths']),
  L('nyx', 'Nyx', 'theros', ['Nyx'], 'the starfield of the night sky, realm of the gods', ['story-ths']),
  L('underworld', 'the Underworld', 'theros', ['Underworld'], 'the realm of the dead ruled by Erebos', ['story-ths', 'story-thb']),
  L('oreskos', 'Oreskos', 'theros', ['Oreskos'], 'the leonin realm of Theros', ['story-ths']),
  L('skophos', 'Skophos', 'theros', ['Skophos'], 'the minotaur realm of Theros', ['story-ths']),
  L('nessian-wood', 'the Nessian Wood', 'theros', ['Nessian'], 'the great forest of Theros', ['story-ths']),
  // ---- Kaladesh ----
  L('ghirapur', 'Ghirapur', 'kaladesh', ['Ghirapur'], 'the capital city of Kaladesh, site of the Inventors\u2019 Fair', ['story-kld', 'pg-kld']),
  L('inventors-fair', 'the Inventors\u2019 Fair', 'kaladesh', ['Inventors\u2019 Fair', "Inventors' Fair"], 'the great exhibition of invention held in Ghirapur', ['story-kld']),
  // ---- Amonkhet ----
  L('naktamun', 'Naktamun', 'amonkhet', ['Naktamun'], 'the last city of Amonkhet', ['story-akh', 'pg-akh']),
  L('hekma', 'the Hekma', 'amonkhet', ['Hekma'], 'the magical barrier that protected Naktamun from the desert', ['story-akh']),
  L('luxa', 'the Luxa River', 'amonkhet', ['Luxa'], 'the river flowing through Naktamun', ['story-akh']),
  L('necropolis', 'the Necropolis', 'amonkhet', ['Necropolis'], 'the vast monument where the honored dead of Naktamun were embalmed', ['story-akh']),
  // ---- Ixalan ----
  L('orazca', 'Orazca', 'ixalan', ['Orazca'], 'the golden city that housed the Immortal Sun', ['story-xln', 'story-rix']),
  L('high-and-dry', 'High and Dry', 'ixalan', ['High and Dry'], 'the pirate port of the Brazen Coalition', ['pg-xln']),
  L('torrezon', 'Torrezon', 'ixalan', ['Torrezon'], 'the continent ruled by the vampire Legion of Dusk', ['pg-xln']),
  L('the-core', 'the Core', 'ixalan', ['the Core'], 'the subterranean world inside Ixalan explored in The Lost Caverns of Ixalan', ['story-lci']),
  // ---- Dominaria ----
  L('tolaria', 'Tolaria', 'dominaria', ['Tolaria', 'Tolarian'], 'an island of scholars and the site of the Tolarian Academy', ['story-dom']),
  L('llanowar', 'Llanowar', 'dominaria', ['Llanowar'], 'a great elven forest of Dominaria', ['story-dom']),
  L('yavimaya', 'Yavimaya', 'dominaria', ['Yavimaya'], 'a sentient forest of Dominaria', ['story-dom']),
  L('urborg', 'Urborg', 'dominaria', ['Urborg'], 'a volcanic swamp island of Dominaria', ['story-dom']),
  L('shiv', 'Shiv', 'dominaria', ['Shiv', 'Shivan'], 'a volcanic island of Dominaria, home of dragons and viashino', ['story-dom']),
  L('keld', 'Keld', 'dominaria', ['Keld'], 'the frozen homeland of the Keldons', ['story-dom']),
  L('new-argive', 'New Argive', 'dominaria', ['New Argive', 'Argivian'], 'a Dominarian city-state', ['story-dom', 'story-bro']),
  L('zhalfir', 'Zhalfir', 'dominaria', ['Zhalfir', 'Zhalfirin'], 'a nation of Jamuraa that Teferi phased out of time and later restored', ['story-dom', 'story-mom']),
  L('argoth', 'Argoth', 'dominaria', ['Argoth', 'Argothian'], 'the ancient forest island devastated in the Brothers\u2019 War', ['story-bro']),
  L('kroog', 'Kroog', 'dominaria', ['Kroog'], 'the ancient city ruled by Urza in the Brothers\u2019 War', ['story-bro']),
  // ---- Eldraine ----
  L('edgewall', 'Edgewall', 'eldraine', ['Edgewall'], 'a village of the Realm at the edge of the Wilds', ['pg-eld']),
  L('lochmere', 'Lochmere', 'eldraine', ['Lochmere'], 'a loch of Eldraine', ['pg-eld']),
  // ---- Ikoria ----
  ...[['savai', 'Savai'], ['ketria', 'Ketria'], ['zagoth', 'Zagoth'], ['raugrin', 'Raugrin'], ['indatha', 'Indatha']].map(([id, n]) => L(id, n, 'ikoria', [n], `one of the five triomes of Ikoria, regions where monsters of three colors of mana thrive`, ['pg-iko'])),
  L('drannith', 'Drannith', 'ikoria', ['Drannith'], 'the walled human city of Ikoria that opposes bonders', ['story-iko', 'pg-iko']),
  // ---- Kaldheim ----
  ...['Axgard', 'Bretagard', 'Gnottvold', 'Immersturm', 'Istfell', 'Karfell', 'Littjara', 'Skemfar', 'Starnheim'].map((n) => L(n.toLowerCase(), n, 'kaldheim', [n], `one of the realms of Kaldheim`, ['story-khm', 'pg-khm'])),
  // ---- Arcavios ----
  L('strixhaven', 'Strixhaven', 'arcavios', ['Strixhaven'], 'the university of magic on Arcavios', ['story-stx']),
  L('biblioplex', 'the Biblioplex', 'arcavios', ['Biblioplex'], 'the great library at the center of Strixhaven', ['story-stx']),
  // ---- Kamigawa ----
  ...[['towashi', 'Towashi', 'the neon capital city of modern Kamigawa'], ['eiganjo', 'Eiganjo', 'the seat of the Imperial samurai'], ['otawara', 'Otawara', 'the soaring city of the Moonfolk'], ['takenuma', 'Takenuma', 'an abandoned district taken over by gangs'], ['boseiju', 'Boseiju', 'the ancient sacred tree of the Jukai forest'], ['sokenzan', 'Sokenzan', 'the mountain range of Kamigawa'], ['minamo', 'Minamo', 'the academy and waters of Kamigawa']].map(([id, n, d]) => L(id, n, 'kamigawa', [n], d, ['pg-neo'])),
];
