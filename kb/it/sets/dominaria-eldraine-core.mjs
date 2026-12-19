// Italian text for kb/sets/dominaria-eldraine-core.mjs.
const CORE_NOTE = 'I set base raccolgono carte da tutto il Multiverso invece di raccontare un’unica storia su un solo piano. Le carte di questo set vanno lette una per una: ogni scheda spiega che cosa rivelano il nome, la riga del tipo, il testo di colore e gli eventuali personaggi nominati.';
const CORE_HEAD = 'Un set base: una raccolta di carte provenienti da tutto il Multiverso invece di un’unica storia.';
const CORE_ERA = 'I set base di questo periodo presentano i planeswalker dell’epoca e personaggi di molti piani; quando una carta nomina un personaggio o un luogo noto, la sua scheda rimanda a quella voce.';
const COURT = 'corte';
const ROYALS = 'la famiglia reale di Eldraine';
const FEATURED = 'planeswalker in primo piano';

const core = (headline, overview, setting) => ({ headline, overview, setting, characters: {}, factions: {}, events: {} });

export default {
  dom: {
    headline: 'Gideon e Liliana giungono su Dominaria per distruggere il demone Belzenlok, aiutati dal nuovo equipaggio della Weatherlight.',
    overview: [
      'Dominaria riporta Magic sul suo piano originale, in epoca moderna. Jhoira ricostruisce la leggendaria aeronave Weatherlight e riunisce un nuovo equipaggio, che comprende Shanna Sisay, Raff Capashen, Tiana e il saprolino Slimefoot, con Teferi e Karn tra i suoi alleati.',
      'Gideon Jura e Liliana Vess si uniscono all’equipaggio per distruggere Belzenlok, il demone che governa la Cabala e detiene l’ultimo contratto di Liliana. Liliana affronta anche suo fratello Josu, che molto tempo prima aveva rianimato come lich. Karn, esplorando il piano, scopre segni di una presenza phyrexiana. Il set ha introdotto le carte Saga, che raccontano episodi della lunga storia di Dominaria.',
    ],
    setting: 'La Dominaria moderna: Benalia, Nuova Argive, Llanowar, Tolaria, Keld, Urborg e i mari e i cieli solcati dalla Weatherlight.',
    characters: { jhoira: 'capitana della Weatherlight', teferi: 'aiuta l’equipaggio', karn: 'scopre l’attività phyrexiana', 'gideon-jura': 'si unisce alla caccia a Belzenlok', 'liliana-vess': 'cerca di liberarsi dal suo ultimo contratto', belzenlok: 'demone della Cabala, distrutto' },
    factions: { weatherlight: 'il nuovo equipaggio', cabal: 'il culto di Belzenlok', benalish: 'nazione cavalleresca', keldons: 'guerrieri del nord', phyrexia: 'una presenza nascosta' },
    events: {
      'rebuilding-weatherlight': { name: 'La ricostruzione della Weatherlight', text: 'Jhoira ricostruisce la Weatherlight e riunisce un nuovo equipaggio.' },
      'destruction-of-belzenlok': { name: 'La distruzione di Belzenlok', text: 'Gideon e Liliana distruggono il demone Belzenlok, liberando Liliana dal suo ultimo contratto.' },
    },
  },
  dmu: {
    headline: 'Un’infiltrazione phyrexiana minaccia Dominaria, e una coalizione delle sue nazioni si forma per resistere.',
    overview: [
      'Dominaria United mostra Dominaria di fronte a una rinnovata minaccia phyrexiana. Agenti dormienti phyrexiani si sono infiltrati nel piano, e la Pretrice Sheoldred guida un’incursione. Eroi e nazioni di Dominaria, con Karn, Teferi e Jaya Ballard, formano una coalizione per reagire.',
      'Nel corso della guerra, Ajani Goldmane si rivela un agente dormiente phyrexiano completato. La coalizione sconfigge le forze di Sheoldred su Dominaria, ma il conflitto prepara il terreno per l’invasione totale del Multiverso.',
    ],
    setting: 'Le molte nazioni di Dominaria, da Benalia e Nuova Argive fino a Llanowar e alle foreste di Yavimaya.',
    characters: { sheoldred: 'guida l’incursione phyrexiana', karn: 'alleato della coalizione', teferi: 'alleato della coalizione', 'ajani-goldmane': 'si rivela un agente dormiente', jhoira: 'capitana della Weatherlight' },
    factions: { phyrexia: 'gli invasori', weatherlight: 'eroi di Dominaria', benalish: 'nazione della coalizione', keldons: 'nazione della coalizione' },
    events: {
      'dominarian-coalition': { name: 'La coalizione di Dominaria', text: 'Le nazioni di Dominaria si uniscono contro l’incursione phyrexiana.' },
      'sleeper-revealed': { name: 'L’agente dormiente svelato', text: 'Ajani Goldmane si rivela un agente dormiente phyrexiano completato.' },
    },
  },
  bro: {
    headline: 'L’antica Guerra dei Fratelli tra Urza e Mishra, che rimodellò Dominaria.',
    overview: [
      'The Brothers’ War torna su una delle storie più antiche di Magic. Urza e Mishra, fratelli e artefici ossessionati dagli antichi Thran, diventano rivali acerrimi, e il loro conflitto si trasforma in una guerra che devasta le terre e i popoli di Dominaria. Mishra, alla guida dei Fallaji, cade sotto la corruzione phyrexiana.',
      'La guerra finisce quando Urza fa detonare il Sylex, un evento che devastò il continente di Terisiare e accese la scintilla di Urza. Nella cornice moderna, Karn e Teferi osservano quest’epoca in cerca di un’arma contro Phyrexia.',
    ],
    setting: 'L’antica Dominaria: Kroog, Argoth, le terre dei Fallaji e i campi di battaglia di Terisiare.',
    characters: { urza: 'artefice e condottiero', mishra: 'fratello di Urza, corrotto da Phyrexia', karn: 'indaga sul passato', teferi: 'indaga sul passato' },
    factions: { fallaji: 'il popolo di Mishra', phyrexia: 'corrompe Mishra' },
    events: {
      'brothers-war': { name: 'La Guerra dei Fratelli', text: 'La rivalità tra Urza e Mishra diventa una guerra devastante.' },
      'sylex-blast': { name: 'L’esplosione del Sylex', text: 'Urza fa detonare il Sylex, ponendo fine alla guerra e accendendo la propria scintilla.' },
    },
  },
  eld: {
    headline: 'Rowan e Will Kenrith cercano il padre scomparso, l’Alto Re di Eldraine.',
    overview: [
      'Throne of Eldraine presenta un piano da fiaba diviso tra il Reame, con le sue cinque corti cavalleresche, e le Terre Selvagge, patria di streghe, giganti e fatati. L’Alto Re Algenus Kenrith è scomparso, e le corti si fanno inquiete.',
      'I suoi figli, i gemelli planeswalker Rowan e Will Kenrith, lo cercano e scoprono un complotto che coinvolge l’ingannatore fatato Oko. Anche Garruk Wildspeaker, ancora maledetto, si trova su Eldraine. La storia è raccontata nel romanzo The Wildered Quest di Kate Elliott.',
    ],
    setting: 'Le corti del Reame — Ardenvale, Vantress, Locthwain, Embereth e Garenbrig — e le Terre Selvagge incantate oltre i loro confini.',
    characters: { 'rowan-kenrith': 'cerca suo padre', 'will-kenrith': 'cerca suo padre', oko: 'ingannatore fatato', 'garruk-wildspeaker': 'cacciatore maledetto su Eldraine' },
    factions: { ardenvale: COURT, vantress: COURT, locthwain: COURT, embereth: COURT, garenbrig: COURT, 'eldraine-fae': 'i fatati delle Terre Selvagge' },
    events: {
      'missing-high-king': { name: 'L’Alto Re scomparso', text: 'Rowan e Will cercano l’Alto Re Algenus, scoprendo il piano di Oko.' },
    },
  },
  woe: {
    headline: 'Una maledizione del sonno si diffonde su Eldraine all’indomani dell’invasione phyrexiana.',
    overview: [
      'Wilds of Eldraine torna su Eldraine dopo l’invasione phyrexiana. Una maledizione del sonno, il Sonno Malvagio, si diffonde nel Reame. La strega Eriette e Ashiok, tessitore di incubi, sono dietro a oscuri intrighi, mentre la corte fatata di Talion, il Signore Gentile, e la Regina dei Ghiacci Hylda hanno i loro ruoli.',
      'Kellan, giovane eroe con sangue fatato, attraversa le Terre Selvagge in cerca di suo padre, mentre Rowan e Will Kenrith fanno i conti con le conseguenze dell’invasione.',
    ],
    setting: 'Le Terre Selvagge di Eldraine e i loro luoghi da fiaba, dalle foreste incantate alla corte fatata.',
    characters: { kellan: 'cerca suo padre', ashiok: 'cospiratore', 'rowan-kenrith': ROYALS, 'will-kenrith': ROYALS, oko: 'il padre di Kellan' },
    factions: { 'eldraine-fae': 'la corte fatata', ardenvale: COURT, vantress: COURT, locthwain: COURT, embereth: COURT, garenbrig: COURT },
    events: {
      'wicked-slumber': { name: 'Il Sonno Malvagio', text: 'Una maledizione del sonno si diffonde nel Reame.' },
    },
  },
  m11: core(CORE_HEAD, [CORE_NOTE, CORE_ERA], 'Più piani; le singole carte possono raffigurare personaggi e luoghi di mondi specifici.'),
  m12: core(CORE_HEAD, [CORE_NOTE, CORE_ERA], 'Più piani; le singole carte possono raffigurare personaggi e luoghi di mondi specifici.'),
  m13: core(CORE_HEAD, [CORE_NOTE, CORE_ERA], 'Più piani; le singole carte possono raffigurare personaggi e luoghi di mondi specifici.'),
  m14: core(CORE_HEAD, [CORE_NOTE, CORE_ERA], 'Più piani; le singole carte possono raffigurare personaggi e luoghi di mondi specifici.'),
  m15: core(CORE_HEAD, [CORE_NOTE, CORE_ERA], 'Più piani; le singole carte possono raffigurare personaggi e luoghi di mondi specifici.'),
  ori: {
    headline: 'Le storie delle origini di cinque planeswalker: Gideon, Jace, Chandra, Nissa e Liliana.',
    overview: [
      'Magic Origins racconta come si accesero le scintille di cinque planeswalker: Kytheon Iora (Gideon) su Theros; Jace Beleren su Vryn; Chandra Nalaar su Kaladesh e alla Fortezza di Keral su Regatha; Nissa Revane su Zendikar e Lorwyn; e Liliana Vess su Dominaria. Ogni personaggio appare su una carta bifronte che si trasforma da mortale a planeswalker.',
      'Il set mostra anche dove si trova ciascuno dei cinque nel presente, poco prima del loro incontro su Zendikar.',
    ],
    setting: 'Theros, Vryn, Kaladesh, Regatha, Zendikar, Lorwyn e Dominaria, tra gli altri.',
    characters: { 'gideon-jura': 'origine su Theros', 'jace-beleren': 'origine su Vryn', 'chandra-nalaar': 'origine su Kaladesh e Regatha', 'nissa-revane': 'origine su Zendikar', 'liliana-vess': 'origine su Dominaria', 'pia-nalaar': 'la madre di Chandra', 'kiran-nalaar': 'il padre di Chandra', baral: 'ufficiale del Consolato' },
    factions: {},
    events: {
      'kytheon-spark': { name: 'Si accende la scintilla di Kytheon', text: 'La scintilla di Kytheon Iora si accende su Theros e lui diventa Gideon.' },
      'jace-spark': { name: 'Si accende la scintilla di Jace', text: 'La scintilla di Jace si accende su Vryn.' },
      'chandra-spark': { name: 'Si accende la scintilla di Chandra', text: 'La scintilla di Chandra si accende mentre il Consolato cerca di giustiziarla.' },
      'nissa-spark': { name: 'Si accende la scintilla di Nissa', text: 'La scintilla di Nissa si accende su Zendikar.' },
      'liliana-spark': { name: 'Si accende la scintilla di Liliana', text: 'La scintilla di Liliana si accende su Dominaria.' },
    },
  },
  m19: {
    headline: 'Un set base incentrato sul ritorno di Nicol Bolas, il drago anziano.',
    overview: [CORE_NOTE, 'Core Set 2019 dà risalto a Nicol Bolas, presentato come drago anziano, e ai planeswalker del periodo, compreso il debutto di Vivien Reid.'],
    setting: 'Più piani, con particolare attenzione a Dominaria e ai suoi draghi anziani.',
    characters: { 'nicol-bolas': 'drago anziano in primo piano', 'vivien-reid': 'debutto', 'ajani-goldmane': FEATURED, 'sarkhan-vol': FEATURED, tezzeret: FEATURED, 'liliana-vess': FEATURED },
    factions: {},
    events: {},
  },
  m20: core('Un set base: una raccolta di carte provenienti da tutto il Multiverso.', [CORE_NOTE], 'Più piani.'),
  m21: core('Un set base: una raccolta di carte provenienti da tutto il Multiverso.', [CORE_NOTE], 'Più piani.'),
  fdn: core('Foundations: un set base di lunga durata, con carte provenienti da tutto il Multiverso.', [CORE_NOTE], 'Più piani.'),
};
