// Italian text for kb/sets/other-planes.mjs.
const SUMMARY = 'Questa enciclopedia riporta la premessa del set solo in forma di riassunto; le schede dei personaggi con nome sono documentate a partire dalle carte stesse.';
const COLLEGE = 'collegio';
const FAMILY = 'famiglia';
const RESISTS = 'resiste all’invasione';
const PRAETOR = 'Pretore';
const ENTERS = 'entra nella Casa';

export default {
  iko: {
    headline: 'Su un piano dominato dai mostri, il soldato esiliato Lukka si rivolta contro le creature di Ikoria.',
    overview: [
      'Ikoria: Lair of Behemoths presenta un piano dove mostri giganteschi dominano e mutano di continuo. Gli umani si rifugiano in città fortificate come Drannith, la cui Guardia del Santuario respinge i legati, persone che stringono profondi legami con i mostri.',
      'Lukka, soldato di Drannith segretamente legato al mostro Mowu, viene esiliato. La sua scintilla si accende e lui si rivolta contro i mostri di Ikoria, mentre la planeswalker Vivien Reid arriva a proteggerli e gli si oppone.',
    ],
    setting: 'I cinque triomi di Ikoria — Savai, Ketria, Zagoth, Raugrin e Indatha — e la città murata di Drannith.',
    characters: { lukka: 'legato esiliato diventato cacciatore di mostri', 'vivien-reid': 'difende i mostri' },
    factions: {},
    events: {
      'lukka-exile': { name: 'L’esilio di Lukka', text: 'Lukka viene esiliato da Drannith per essersi legato a un mostro; la sua scintilla si accende.' },
    },
  },
  khm: {
    headline: 'Una minaccia phyrexiana e l’ingannatore Tibalt spingono i reami di Kaldheim verso il Doomskar.',
    overview: [
      'Kaldheim presenta un piano di ispirazione norrena con dieci reami collegati dal Cosmo. Kaya giunge su Kaldheim con l’incarico di dare la caccia a una creatura pericolosa e scopre una presenza phyrexiana: il Pretore Vorinclex.',
      'Il planeswalker diavolo Tibalt, travestito da dio Valki, trama per infrangere i confini tra i reami. L’elfo Tyvar Kell e Niko Aris vengono coinvolti, e il piano affronta il Doomskar, una catastrofe predetta.',
    ],
    setting: 'I reami di Kaldheim, tra cui Axgard, Bretagard, Karfell, Skemfar, Littjara, Immersturm, Istfell, Gnottvold e Starnheim.',
    characters: { kaya: 'dà la caccia a una minaccia phyrexiana', tibalt: 'travestito da Valki', vorinclex: 'presenza phyrexiana', 'niko-aris': 'planeswalker di Theros', 'tyvar-kell': 'guerriero elfo' },
    factions: { phyrexia: 'l’incursione di Vorinclex' },
    events: {
      'tibalt-deception': { name: 'L’inganno di Tibalt', text: 'Tibalt si spaccia per il dio Valki per seminare il caos tra i reami.' },
      doomskar: { name: 'Il Doomskar', text: 'La catastrofe predetta di Kaldheim si abbatte sul piano mentre i reami entrano in collisione.' },
    },
  },
  stx: {
    headline: 'All’università di magia di Strixhaven, la società segreta degli Oriq trama contro i collegi.',
    overview: [
      'Strixhaven: School of Mages si svolge in un’università di magia su Arcavios, fondata da cinque draghi anziani. I suoi cinque collegi — Lorehold, Prismari, Quandrix, Silverquill e Witherbloom — combinano ciascuno due scuole di magia.',
      'Gli studenti, tra cui Rowan e Will Kenrith, scoprono le attività degli Oriq, una società segreta di maghi-assassini guidata dall’Avatar del Sangue, Extus. Il complotto culmina in un attacco all’università.',
    ],
    setting: 'Il campus di Strixhaven, i suoi cinque collegi e la grande biblioteca, il Biblioplex.',
    characters: { 'rowan-kenrith': 'studentessa', 'will-kenrith': 'studente', 'liliana-vess': 'presente a Strixhaven sotto falso nome' },
    factions: { lorehold: COLLEGE, prismari: COLLEGE, quandrix: COLLEGE, silverquill: COLLEGE, witherbloom: COLLEGE, oriq: 'società segreta' },
    events: {
      'oriq-plot': { name: 'Il complotto degli Oriq', text: 'Gli Oriq, guidati da Extus, tramano e attaccano Strixhaven.' },
    },
  },
  afr: {
    headline: 'Un set crossover con Dungeons & Dragons ambientato nei Forgotten Realms.',
    overview: [
      'Adventures in the Forgotten Realms porta in Magic l’ambientazione di Dungeons & Dragons del Faerûn: i suoi eroi, le classi, i mostri, i dungeon e le divinità.',
      'La sua storia proviene dalle pubblicazioni di Dungeons & Dragons e non dalla trama del Multiverso di Magic, perciò le schede di questo set descrivono ciò che ogni carta mostra e nomina senza attingere a fonti narrative di Magic.',
    ],
    setting: 'Il Faerûn, il mondo dei Forgotten Realms di Dungeons & Dragons.',
    characters: {},
    factions: {},
    events: {},
  },
  neo: {
    headline: 'Kaito Shizuki cerca l’Imperatrice scomparsa in una Kamigawa tecnologica illuminata dai neon.',
    overview: [
      'Kamigawa: Neon Dynasty torna su Kamigawa dodici secoli dopo la Guerra dei Kami. Il piano è diventato una società di tecnologia avanzata incentrata sulla città di Towashi, dove i kami restano sacri.',
      'Il planeswalker ninja Kaito Shizuki cerca l’Imperatrice, una planeswalker scomparsa dal suo trono. Il phyrexiano Jin-Gitaxias è giunto su Kamigawa, dove Tamiyo viene completata e Tezzeret persegue i propri intrighi. L’Imperatrice ritorna per riprendere il suo ruolo.',
    ],
    setting: 'Towashi, Eiganjo, Otawara, Takenuma, la foresta di Jukai, Boseiju e Sokenzan.',
    characters: { 'kaito-shizuki': 'cerca l’Imperatrice', 'the-wandering-emperor': 'l’Imperatrice scomparsa', tamiyo: 'completata da Phyrexia', 'jin-gitaxias': 'Pretore phyrexiano', tezzeret: 'intrigante' },
    factions: { kami: 'spiriti sacri', futurists: 'fazione', reckoners: 'sindacato', asari: 'banda', jukai: 'popolo della foresta', phyrexia: 'l’incursione di Jin-Gitaxias' },
    events: {
      'emperor-returns': { name: 'Il ritorno dell’Imperatrice', text: 'Kaito trova l’Imperatrice scomparsa, che torna sul suo trono.' },
    },
  },
  snc: {
    headline: 'Elspeth cerca i segreti di Nuova Capenna, una città di famiglie criminali costruita su un passato phyrexiano.',
    overview: [
      'Streets of New Capenna è ambientato in una città art déco fondata dagli angeli e governata da cinque famiglie criminali guidate da demoni: Brokers, Cabaretti, Maestros, Obscura e Riveteers. L’Halo, una misteriosa sostanza di origine angelica, è la merce più preziosa della città.',
      'Elspeth Tirel giunge a Nuova Capenna in cerca di un modo per sconfiggere Phyrexia, mentre Vivien Reid e il planeswalker demone Ob Nixilis perseguono i propri obiettivi nel mezzo della lotta per il potere tra le famiglie.',
    ],
    setting: 'La città verticale di Nuova Capenna e i suoi quartieri, controllati dalle cinque famiglie.',
    characters: { 'elspeth-tirel': 'cerca un’arma contro Phyrexia', 'vivien-reid': 'persegue la propria missione', 'ob-nixilis': 'trama tra le famiglie' },
    factions: { brokers: FAMILY, cabaretti: FAMILY, maestros: FAMILY, obscura: FAMILY, riveteers: FAMILY },
    events: {
      'struggle-for-halo': { name: 'La lotta per l’Halo', text: 'Le famiglie si contendono l’Halo mentre Elspeth ne cerca il segreto.' },
    },
  },
  mom: {
    headline: 'Phyrexia invade l’intero Multiverso, e i piani si uniscono per fermare Elesh Norn.',
    overview: [
      'March of the Machine raffigura l’invasione del Multiverso da parte di Phyrexia. I rami dell’Albero dell’Invasione trafiggono un piano dopo l’altro, portando gli eserciti phyrexiani su mondi come Ravnica, Dominaria, Zendikar, Kaldheim, Kamigawa, Theros e molti altri. Le carte battaglia rappresentano l’invasione dei singoli piani.',
      'Gli eroi di tutto il Multiverso reagiscono mentre una forza d’assalto porta la guerra su Nuova Phyrexia. Elesh Norn viene sconfitta, e i resti dell’Albero dell’Invasione lasciano i sentieri dei presagi, che permettono di viaggiare tra i piani senza una scintilla.',
    ],
    setting: 'Decine di piani invasi contemporaneamente, e la stessa Nuova Phyrexia.',
    characters: { 'elesh-norn': 'guida l’invasione', 'elspeth-tirel': 'porta la battaglia su Phyrexia', 'jin-gitaxias': PRAETOR, sheoldred: 'Pretrice', vorinclex: PRAETOR, urabrask: PRAETOR, 'ajani-goldmane': 'completato', 'jace-beleren': 'completato', 'nissa-revane': 'completata', vraska: 'completata', tamiyo: 'completata', 'kaito-shizuki': RESISTS, kaya: RESISTS, 'chandra-nalaar': RESISTS, teferi: RESISTS, karn: RESISTS },
    factions: { phyrexia: 'gli invasori' },
    events: {
      'invasion-of-the-multiverse': { name: 'L’invasione del Multiverso', text: 'Phyrexia invade innumerevoli piani attraverso l’Albero dell’Invasione.' },
      'defeat-of-elesh-norn': { name: 'La sconfitta di Elesh Norn', text: 'I difensori del Multiverso sconfiggono Elesh Norn e l’invasione crolla.' },
    },
  },
  mat: {
    headline: 'Storie di epilogo in tutto il Multiverso all’indomani dell’invasione phyrexiana.',
    overview: [
      'March of the Machine: The Aftermath è un piccolo set di epilogo. Le sue carte mostrano personaggi e piani alle prese con le conseguenze dell’invasione: le perdite, le scintille cambiate e i nuovi sentieri dei presagi che collegano i mondi.',
    ],
    setting: 'Più piani dopo l’invasione.',
    characters: {},
    factions: { phyrexia: 'gli invasori sconfitti' },
    events: {},
  },
  otj: {
    headline: 'Oko riunisce una banda di fuorilegge per un colpo sul piano di frontiera di Thunder Junction.',
    overview: [
      'Outlaws of Thunder Junction porta Magic su un piano di frontiera che i sentieri dei presagi hanno trasformato in un crocevia del Multiverso. Bande di fuorilegge ne controllano gran parte.',
      'Oko riunisce una banda di fuorilegge, tra cui suo figlio Kellan, per svaligiare il caveau di Akul, il capo della banda degli Hellspur.',
    ],
    setting: 'I deserti, le città nate dal nulla e le ferrovie di Thunder Junction.',
    characters: { oko: 'capo della banda del colpo', kellan: 'si unisce alla banda', vraska: 'appare su Thunder Junction' },
    factions: { 'hellspur-posse': 'la banda di Akul', freestriders: 'banda di fuorilegge', outcasters: 'banda di fuorilegge' },
    events: {
      'great-heist': { name: 'Il colpo al caveau di Akul', text: 'La banda di Oko pianifica e mette a segno un colpo contro Akul.' },
    },
  },
  big: {
    headline: 'I tesori del colpo di Thunder Junction.',
    overview: [
      'The Big Score è un foglio bonus di Outlaws of Thunder Junction che mette in mostra tesori e artefatti legati ai colpi del piano.',
    ],
    setting: 'Thunder Junction.',
    characters: {},
    factions: {},
    events: {},
  },
  blb: {
    headline: 'In una valle di animali, la topolina Mabel raccoglie l’eredità di un eroe contro le Bestie della Calamità.',
    overview: [
      'Bloomburrow presenta un piano di piccoli animali — topi, conigli, rane, lontre, pipistrelli, uccelli, lucertole, procioni, ratti e scoiattoli — che vivono nella Valle, minacciati da enormi Bestie della Calamità.',
      'Mabel, una topolina, eredita il retaggio del guerriero Cragflame e parte per proteggere la Valle insieme a compagni delle sue molte comunità.',
    ],
    setting: 'La Valle e le sue comunità di animali.',
    characters: {},
    factions: {},
    events: {
      'mabels-quest': { name: 'L’impresa di Mabel', text: 'Mabel raccoglie l’eredità di Cragflame per difendere la Valle.' },
    },
  },
  dsk: {
    headline: 'Alcuni planeswalker entrano nella Casa di Duskmourn, una dimora infestata e vivente governata dal demone Valgavoth.',
    overview: [
      'Duskmourn: House of Horror è ambientato all’interno di una casa infestata grande quanto un piano, che si nutre della paura. I sopravvissuti si uniscono per resistere alle sue stanze e ai suoi incubi, mentre un culto serve Valgavoth, il demone che ne è il cuore.',
      'Kaito Shizuki, Niko Aris, Tyvar Kell, Zimone e Nashi entrano nella Casa per affrontare Valgavoth. Le carte stanza rappresentano parti della Casa.',
    ],
    setting: 'Le stanze, i corridoi e gli incubi della Casa.',
    characters: { valgavoth: 'demone signore della Casa', 'kaito-shizuki': ENTERS, 'niko-aris': ENTERS, 'tyvar-kell': ENTERS },
    factions: { 'duskmourn-survivors': 'i sopravvissuti' },
    events: {
      'into-the-house': { name: 'Dentro la Casa', text: 'Un gruppo di planeswalker e alleati entra in Duskmourn per affrontare Valgavoth.' },
    },
  },
  dft: {
    headline: 'Una corsa mortale attraverso Avishkar, Amonkhet e Muraganda lungo i sentieri dei presagi.',
    overview: [
      'Aetherdrift ruota intorno a una corsa interplanare che attraversa Avishkar (l’antica Kaladesh), Amonkhet e Muraganda, resa possibile dai sentieri dei presagi rimasti dopo l’invasione phyrexiana. Le squadre gareggiano con veicoli alimentati dall’etere.',
      SUMMARY,
    ],
    setting: 'Percorsi di gara attraverso Avishkar, Amonkhet e Muraganda.',
    characters: {},
    factions: {},
    events: {},
  },
  eoe: {
    headline: 'Magic va nello spazio, ai confini del Multiverso.',
    overview: [
      'Edge of Eternities porta Magic nella fantascienza, con astronavi, pianeti e stazioni al margine estremo del Multiverso.',
      SUMMARY,
    ],
    setting: 'Sistemi stellari ai confini del Multiverso.',
    characters: {},
    factions: {},
    events: {},
  },
  ecl: {
    headline: 'Un ritorno sul piano di Lorwyn-Shadowmoor.',
    overview: [
      'Lorwyn Eclipsed torna su Lorwyn-Shadowmoor, il piano di kithkin, elfi, folletti, boggart, merrow, giganti, popoli-albero ed elementali, le cui ere si alternano tra la solare Lorwyn e la crepuscolare Shadowmoor.',
      SUMMARY,
    ],
    setting: 'Lorwyn-Shadowmoor.',
    characters: {},
    factions: {},
    events: {},
  },
};
