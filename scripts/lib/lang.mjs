// Sentence templates for the card narratives and relationship explanations, in
// English and Italian. Both languages are rendered from the same claims: the
// generator decides what to say (and its evidence class) once, and each language
// only decides how to say it, so claim ids, classes and sources stay aligned.

const article = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const listJoinEn = (a) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const listJoinIt = (a) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`);
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const q = (s) => `\u201c${s}\u201d`;

// Italian articulated prepositions: prep('a', 'i Guardiani') → 'ai Guardiani'.
const ART = [
  ['gli ', { a: 'agli ', da: 'dagli ', di: 'degli ', su: 'sugli ', in: 'negli ', con: 'con gli ' }],
  ['il ', { a: 'al ', da: 'dal ', di: 'del ', su: 'sul ', in: 'nel ', con: 'con il ' }],
  ['lo ', { a: 'allo ', da: 'dallo ', di: 'dello ', su: 'sullo ', in: 'nello ', con: 'con lo ' }],
  ['la ', { a: 'alla ', da: 'dalla ', di: 'della ', su: 'sulla ', in: 'nella ', con: 'con la ' }],
  ['l\u2019', { a: 'all\u2019', da: 'dall\u2019', di: 'dell\u2019', su: 'sull\u2019', in: 'nell\u2019', con: 'con l\u2019' }],
  ['i ', { a: 'ai ', da: 'dai ', di: 'dei ', su: 'sui ', in: 'nei ', con: 'con i ' }],
  ['le ', { a: 'alle ', da: 'dalle ', di: 'delle ', su: 'sulle ', in: 'nelle ', con: 'con le ' }],
];
export function prep(p, n) {
  for (const [art, m] of ART) if (n.startsWith(art)) return m[p] + n.slice(art.length);
  if (p === 'a' && /^[Aa]/.test(n)) return `ad ${n}`;
  return `${p} ${n}`;
}
export const stripArticle = (n) => {
  for (const [art] of ART) if (n.startsWith(art)) return n.slice(art.length);
  return n;
};

const COLOUR_EN = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' };
const COLOUR_IT = { W: 'bianca', U: 'blu', B: 'nera', R: 'rossa', G: 'verde' };
const RELATION_LABEL_EN = { ally: 'ally of', enemy: 'opposed to', family: 'family of', mentor: 'mentor or student of', creator: 'creator or creation of', rival: 'rival of', bond: 'closely bound to' };

export const TEXT = {
  en: {
    who: (face) => (face ? `The face ${q(face)}` : 'The card'),
    multiFace: (name, layout, faces) => {
      const verb = layout === 'transform' || layout === 'modal_dfc' ? 'is a double-faced card' : layout === 'adventure' ? 'combines a creature with an Adventure' : 'has two halves';
      return `${name} ${verb}: ${listJoinEn(faces.map((f) => `${q(f.name)} (${f.type_line})`))}.`;
    },
    adventure: (adv, main) => `The Adventure half, \u201c${adv},\u201d tells a story episode connected with ${main}.`,
    adventureBasis: 'Adventure cards pair a character with an episode from their tale; the specific link is read from the two names.',
    depicts: (who, ch) => `${who} depicts ${ch.name}, ${ch.summary}.`,
    planeswalker: (ch) => `As a planeswalker card, it shows ${ch.name} as a planeswalker \u2014 one of the rare beings whose spark allows travel between the planes of the Multiverse.`,
    role: (setName, role) => `Role in ${setName}: ${role}.`,
    relations: (ch, items) => `${ch.name}\u2019s relationships: ${items.map(({ r, other }) => `${RELATION_LABEL_EN[r.type] ?? r.type} ${other.name}${r.note ? ` (${r.note})` : ''}`).join('; ')}.`,
    autoDepicts: (who, ch, plane) => `${who} depicts ${ch.name}, a legendary figure${plane ? ` of ${plane.name}` : ''}.`,
    autoNoBio: (ch) => `This encyclopedia has not yet recorded an official biography for ${ch.name}; what is known here comes from the card itself.`,
    creatureSubject: (name, sub) => `${name} is a creature card; its type line identifies the subject as ${article(sub[0])} ${sub.join(' ')}.`,
    creatureGeneric: (sub, plane, people) => `It most likely represents an unnamed ${sub.join(' ').toLowerCase() || 'creature'}${plane ? ` of ${plane.name}` : ''}${people ? ` \u2014 one of ${people.name} \u2014` : ','} rather than a specific character from the official story.`,
    creatureGenericBasis: 'Card name, type line and the set\u2019s setting; no source names this individual.',
    typeSubject: (name, types, meaning) => `${name} is ${article(types.join(' '))} ${types.join(' ').toLowerCase()} card: it represents ${meaning}.`,
    basicLandBasis: 'Basic land illustrations in a plane-specific set conventionally show that plane.',
    whatDepicts: (name, plane, what) => `What ${q(name)} depicts${plane ? ` on ${plane.name}` : ''} is inferred from its name and text; no official source describing this specific ${{ place: 'place', moment: 'moment', subject: 'subject' }[what]} has been identified.`,
    whatDepictsBasis: 'Card name, rules text and the set\u2019s setting.',
    meaning: (key, plane) => {
      const on = plane ? ` of ${plane.name}` : '';
      return {
        battle: 'a battle: a site under attack or siege',
        saga: `a Saga: its chapters recount an episode of history or legend${on}`,
        room: 'a Room: a part of a haunted house',
        case: 'a Case: an investigation to be solved',
        class: 'a Class: a path of training and growing ability',
        vehicle: 'a vehicle', spacecraft: 'a spacecraft', planet: 'a planet',
        equipment: 'a weapon, armor or tool carried into battle',
        aura: 'a magical effect bound to a creature, object or place',
        basic: `one of the landscapes${on} from which mana is drawn`,
        land: `a place or region${on}`,
        spell: 'a spell, maneuver or sudden event rather than a lasting person, place or object',
        artifact: 'an object, device or relic',
        enchantment: 'a lasting magical effect, blessing, curse or condition',
      }[key];
    },
    refCurated: (role, ch) => `${{ 'named-after': 'Its name ties it to', named: 'Its name refers to', quoted: 'Its flavor text is attributed to', mentioned: 'Its flavor text mentions' }[role]} ${ch.name}, ${ch.summary}.`,
    namedAfter: (first) => `The card most likely shows something associated with ${first} \u2014 a follower, creation, possession, spell or deed \u2014 rather than the character in person.`,
    namedAfterBasis: 'Possessive card name.',
    refAuto: (role, ch, cardNames) => `${{ 'named-after': 'Its name ties it to', named: 'Its name refers to', quoted: 'Its flavor text is attributed to', mentioned: 'Its flavor text mentions' }[role]} ${ch.name}; this is presumably the legendary figure of that name${cardNames.length ? ` shown on ${listJoinEn(cardNames.map(q))}` : ''}.`,
    refAutoBasis: 'Same name as a legendary card; identity is not confirmed by a story source.',
    factionLead: (l, fa) => (l.role === 'member' ? `The card bears the ${l.watermark} watermark, the official mark of ${fa.name}.` :
      l.role === 'member-by-type' ? `Its type line marks the subject as ${article(l.subtype)} ${l.subtype}, one of ${fa.name}.` :
      l.role === 'named' ? `Its name refers to ${fa.name}.` : l.role === 'quoted' ? `Its flavor text is attributed to a voice of ${fa.name}.` : `Its flavor text mentions ${fa.name}.`),
    factionRole: (setName, role) => ` In ${setName}: ${role}.`,
    location: (l, lo) => `${l.role === 'depicts' ? `The card depicts ${lo.name},` : l.role === 'named' ? `Its name refers to ${lo.name},` : `Its flavor text ${l.role === 'quoted' ? 'is attributed to a voice from' : 'mentions'} ${lo.name},`} ${lo.description}.`,
    spotlight: (setName) => `This is a Story Spotlight card: it illustrates a key moment of ${setName}\u2019s official story.`,
    event: (ev) => `The card represents ${lowerFirst(ev.name)}: ${ev.text}`,
    speaker: (face, speaker) => `${face ? `The flavor text of ${q(face)}` : 'Its flavor text'} is attributed to \u201c${speaker}.\u201d`,
    settingStub: (name, setName, year) => `${name} belongs to ${setName} (${year}). This encyclopedia has not yet documented the story of this set.`,
    setting: (name, setName, year, headline) => `${name} belongs to ${setName} (${year}). ${headline}`,
    gap: 'No official story source specific to this card has been identified. This entry is limited to what the card itself states and to its set\u2019s documented context.',
    // Relationships
    spotLabel: 'Story Spotlight',
    spotExpl: (setName) => `Both are Story Spotlight cards of ${setName}: each illustrates a key moment of the set\u2019s official story.`,
    kindLabel: { character: 'Character', faction: 'Faction', location: 'Place', event: 'Event' },
    phrase: (role, ent, wm) => (role === 'member' ? `bears the ${wm} watermark of ${ent.name}` : `${{ depicts: 'depicts', quoted: 'quotes', named: 'names', 'named-after': 'is named after', mentioned: 'mentions' }[role]} ${ent.name}`),
    both: (role, ent, wm) => `Both cards ${TEXT.en.phrase(role, ent, wm).replace(/^is /, 'are ').replace(/^bears /, 'bear ').replace(/^depicts /, 'depict ').replace(/^quotes /, 'quote ').replace(/^names /, 'name ').replace(/^mentions /, 'mention ')}.`,
    pair: (pa, bName, pb) => `This card ${pa}; ${q(bName)} ${pb}.`,
    assumed: ' (The two references are assumed to concern the same figure.)',
    relShort: { ally: 'Allies', enemy: 'Enemies', family: 'Family', mentor: 'Mentorship', creator: 'Creator', rival: 'Rivals', bond: 'Bond' },
    related: 'Related',
    relExpl: (ch, bName, other, r) => `This card depicts ${ch.name}; ${q(bName)} depicts ${other.name}. ${ch.name} is ${RELATION_LABEL_EN[r.type] ?? 'related to'} ${other.name}${r.note ? ` (${r.note})` : ''}.`,
    // Story context: a card linked to one of its set's characters by inference (see storyContext).
    ctxWhy: (v, X, setName, E) => ({
      event: () => `it belongs to the event ${q(E.get(v.via).name)}, in which ${X.name} takes part`,
      faction: () => `it belongs to ${E.get(v.via).name}, the faction of ${X.name}`,
      location: () => `it shows or names ${E.get(v.via).name}, where ${X.name} acts in this story`,
      colour: () => `it shares the ${listJoinEn(v.colours.map((c) => COLOUR_EN[c]))} magic that ${X.name} wields in ${setName}`,
      story: () => `it is part of the story of ${setName}, in which ${X.name} has a central role`,
    }[v.viaKind]()),
    context: (name, X, why) => `In the story of its set, ${q(name)} is connected to ${X.name}${X.summary ? `, ${X.summary}` : ''}: ${why}.`,
    contextBasis: {
      event: 'The card is tied to this event of the set\u2019s story, and the character takes part in it.',
      faction: 'The card belongs to the character\u2019s faction (by watermark, name or creature type).',
      location: 'The card shows or names a place where the character acts in this set.',
      colour: 'The card\u2019s colour of magic matches the character\u2019s in this set: a link the encyclopedia proposes, not one stated by an official source.',
      story: 'Every card of the set belongs to its story; with no closer evidence, the encyclopedia links it to one of its central characters.',
    },
    ctxLabel: (X) => `Story context: ${X.shortName ?? X.name}`,
    ctxExpl: (why, bName, pb) => `This card is connected to the character because ${why}; ${q(bName)} ${pb}.`,
    spotlightEvent: (setName) => ({ name: `${setName} Story Spotlight sequence`, text: 'Story Spotlight cards illustrate key moments of the set\u2019s official story.' }),
    stubHeadline: 'Story not yet documented in this encyclopedia.',
  },

  it: {
    who: (face) => (face ? `La faccia ${q(face)}` : 'La carta'),
    multiFace: (name, layout, faces) => {
      const verb = layout === 'transform' || layout === 'modal_dfc' ? 'è una carta bifronte' : layout === 'adventure' ? 'unisce una creatura a un\u2019Avventura' : 'ha due metà';
      return `${q(name)} ${verb}: ${listJoinIt(faces.map((f) => `${q(f.name)} (${f.type_line})`))}.`;
    },
    adventure: (adv, main) => `La metà Avventura, ${q(adv)}, racconta un episodio legato a ${q(main)}.`,
    adventureBasis: 'Le carte Avventura abbinano un personaggio a un episodio della sua storia; il legame specifico si ricava dai due nomi.',
    depicts: (who, ch) => `${who} raffigura ${ch.name}, ${ch.summary}.`,
    planeswalker: (ch) => `In quanto carta planeswalker, mostra ${ch.name} come planeswalker: uno dei rari esseri la cui scintilla permette di viaggiare tra i piani del Multiverso.`,
    role: (setName, role) => `Ruolo in ${setName}: ${role}.`,
    relations: (ch, items) => `Relazioni di ${ch.name}: ${items.map(({ r, other }) => `${other.name} (${TEXT.it.relNoun[r.type] ?? 'legame'}${r.note ? `: ${r.note}` : ''})`).join('; ')}.`,
    relNoun: { ally: 'alleanza', enemy: 'inimicizia', family: 'legame familiare', mentor: 'maestro e allievo', creator: 'creatore e creazione', rival: 'rivalità', bond: 'legame stretto' },
    autoDepicts: (who, ch, plane) => `${who} raffigura ${ch.name}, una figura leggendaria${plane ? ` ${plane.d}` : ''}.`,
    autoNoBio: (ch) => `Questa enciclopedia non ha ancora registrato una biografia ufficiale di ${ch.name}; ciò che si sa qui proviene dalla carta stessa.`,
    creatureSubject: (name, sub) => `${q(name)} è una carta creatura; la riga del tipo identifica il soggetto come ${q(sub.join(' '))}.`,
    creatureGeneric: (sub, plane, people) => `Probabilmente raffigura un essere anonimo${plane ? ` ${plane.d}` : ''}${sub.length ? ` del tipo ${q(sub.join(' '))}` : ''}${people ? `, uno ${people.d},` : ''} e non un personaggio specifico della storia ufficiale.`,
    creatureGenericBasis: 'Nome della carta, riga del tipo e ambientazione del set; nessuna fonte nomina questo individuo.',
    typeSubject: (name, types, meaning) => `${q(name)} è una carta di tipo ${q(types.join(' '))}: rappresenta ${meaning}.`,
    basicLandBasis: 'Nei set legati a un piano specifico, le illustrazioni delle terre base mostrano per convenzione quel piano.',
    whatDepicts: (name, plane, what) => `Ciò che ${q(name)} raffigura${plane ? ` nell\u2019ambientazione ${plane.d}` : ''} è dedotto dal nome e dal testo; non è stata individuata alcuna fonte ufficiale che descriva questo specifico ${{ place: 'luogo', moment: 'momento', subject: 'soggetto' }[what]}.`,
    whatDepictsBasis: 'Nome della carta, testo delle regole e ambientazione del set.',
    meaning: (key, plane) => {
      const on = plane ? ` ${plane.d}` : '';
      return {
        battle: 'una battaglia: un luogo sotto attacco o sotto assedio',
        saga: `una Saga: i suoi capitoli raccontano un episodio della storia o delle leggende${on}`,
        room: 'una Stanza: una parte di una casa infestata',
        case: 'un Caso: un\u2019indagine da risolvere',
        class: 'una Classe: un percorso di addestramento e di abilità crescenti',
        vehicle: 'un veicolo', spacecraft: 'un\u2019astronave', planet: 'un pianeta',
        equipment: 'un\u2019arma, un\u2019armatura o uno strumento portato in battaglia',
        aura: 'un effetto magico legato a una creatura, a un oggetto o a un luogo',
        basic: `uno dei paesaggi${on} da cui si attinge il mana`,
        land: `un luogo o una regione${on}`,
        spell: 'un incantesimo, una manovra o un evento improvviso, non una persona, un luogo o un oggetto duraturi',
        artifact: 'un oggetto, un congegno o una reliquia',
        enchantment: 'un effetto magico duraturo, una benedizione, una maledizione o una condizione',
      }[key];
    },
    refCurated: (role, ch) => `${TEXT.it.refLead(role, ch.name)}, ${ch.summary}.`,
    refLead: (role, ref) => ({ 'named-after': `Il suo nome la lega ${prep('a', ref)}`, named: `Il suo nome si riferisce ${prep('a', ref)}`, quoted: `Il suo testo di colore è attribuito ${prep('a', ref)}`, mentioned: `Il suo testo di colore menziona ${ref}` }[role]),
    namedAfter: (first) => `Probabilmente la carta mostra qualcosa legato a ${first} (un seguace, una creazione, un possesso, un incantesimo o un\u2019impresa) e non il personaggio in persona.`,
    namedAfterBasis: 'Il nome inglese della carta è in forma possessiva (\u201c\u2026\u2019s\u201d).',
    refAuto: (role, ch, cardNames) => `${TEXT.it.refLead(role, ch.name)}; presumibilmente si tratta della figura leggendaria con quel nome${cardNames.length ? ` raffigurata su ${listJoinIt(cardNames.map(q))}` : ''}.`,
    refAutoBasis: 'Stesso nome di una carta leggendaria; l\u2019identità non è confermata da una fonte narrativa.',
    factionLead: (l, fa) => (l.role === 'member' ? `La carta porta il simbolo ${q(l.watermark)}, il segno ufficiale ${fa.d}.` :
      l.role === 'member-by-type' ? `La riga del tipo indica un soggetto di tipo ${q(l.subtypeLang ?? l.subtype)}, uno ${fa.d}.` :
      l.role === 'named' ? `Il suo nome si riferisce ${prep('a', fa.ref)}.` : l.role === 'quoted' ? `Il suo testo di colore è attribuito a una voce ${fa.d}.` : `Il suo testo di colore menziona ${fa.ref}.`),
    factionRole: (setName, role) => ` In ${setName}: ${role}.`,
    location: (l, lo) => `${l.role === 'depicts' ? `La carta raffigura ${lo.ref},` : l.role === 'named' ? `Il suo nome si riferisce ${prep('a', lo.ref)},` : l.role === 'quoted' ? `Il suo testo di colore è attribuito a una voce che viene ${prep('da', lo.ref)},` : `Il suo testo di colore menziona ${lo.ref},`} ${lo.description}.`,
    spotlight: (setName) => `Questa è una carta Story Spotlight: illustra un momento chiave della storia ufficiale di ${setName}.`,
    event: (ev) => `La carta rappresenta ${lowerFirst(ev.name)}: ${ev.text}`,
    speaker: (face, speaker) => `${face ? `Il testo di colore di ${q(face)}` : 'Il suo testo di colore'} è attribuito a ${q(speaker)}.`,
    settingStub: (name, setName, year) => `${q(name)} fa parte del set ${setName} (${year}). Questa enciclopedia non ha ancora documentato la storia di questo set.`,
    setting: (name, setName, year, headline) => `${q(name)} fa parte del set ${setName} (${year}). ${headline}`,
    gap: 'Non è stata individuata alcuna fonte narrativa ufficiale specifica per questa carta. Questa scheda si limita a ciò che la carta stessa dichiara e al contesto documentato del suo set.',
    // Relationships
    spotLabel: 'Story Spotlight',
    spotExpl: (setName) => `Entrambe sono carte Story Spotlight di ${setName}: ognuna illustra un momento chiave della storia ufficiale del set.`,
    kindLabel: { character: 'Personaggio', faction: 'Fazione', location: 'Luogo', event: 'Evento' },
    phrase: (role, ent, wm, plural = false) => {
      const v = { depicts: ['raffigura', 'raffigurano'], quoted: ['cita', 'citano'], named: ['nomina', 'nominano'], 'named-after': ['prende il nome', 'prendono il nome'], mentioned: ['menziona', 'menzionano'], member: ['porta', 'portano'] }[role][plural ? 1 : 0];
      if (role === 'member') return `${v} il simbolo ${q(wm)} ${ent.d ?? `di ${ent.ref}`}`;
      if (role === 'named-after') return `${v} ${prep('da', ent.ref)}`;
      return `${v} ${ent.ref}`;
    },
    both: (role, ent, wm) => `Entrambe le carte ${TEXT.it.phrase(role, ent, wm, true)}.`,
    pair: (pa, bName, pb) => `Questa carta ${pa}; ${q(bName)} ${pb}.`,
    assumed: ' (Si presume che i due riferimenti riguardino la stessa figura.)',
    relShort: { ally: 'Alleati', enemy: 'Nemici', family: 'Famiglia', mentor: 'Maestro e allievo', creator: 'Creatore', rival: 'Rivali', bond: 'Legame' },
    related: 'Collegati',
    relExpl: (ch, bName, other, r) => `Questa carta raffigura ${ch.name}; ${q(bName)} raffigura ${other.name}. ${ch.name} e ${other.name}: ${TEXT.it.relNoun[r.type] ?? 'legame'}${r.note ? ` (${r.note})` : ''}.`,
    ctxWhy: (v, X, setName, E) => ({
      event: () => `appartiene all\u2019evento ${q(E.get(v.via).name)}, a cui partecipa ${X.name}`,
      faction: () => `appartiene ${prep('a', E.get(v.via).ref ?? E.get(v.via).name)}, la fazione di ${X.name}`,
      location: () => `mostra o nomina ${E.get(v.via).ref ?? E.get(v.via).name}, dove ${X.name} agisce in questa storia`,
      colour: () => `condivide la magia ${listJoinIt(v.colours.map((c) => COLOUR_IT[c]))} che ${X.name} usa in ${setName}`,
      story: () => `fa parte della storia di ${setName}, in cui ${X.name} ha un ruolo centrale`,
    }[v.viaKind]()),
    context: (name, X, why) => `Nella storia del suo set, ${q(name)} si collega a ${X.name}${X.summary ? `, ${X.summary}` : ''}: ${why}.`,
    contextBasis: {
      event: 'La carta è legata a questo evento della storia del set, a cui il personaggio partecipa.',
      faction: 'La carta appartiene alla fazione del personaggio (per simbolo, nome o tipo di creatura).',
      location: 'La carta mostra o nomina un luogo in cui il personaggio agisce in questo set.',
      colour: 'Il colore di magia della carta coincide con quello del personaggio in questo set: un legame proposto dall\u2019enciclopedia, non dichiarato da una fonte ufficiale.',
      story: 'Ogni carta del set fa parte della sua storia; in mancanza di indizi più precisi, l\u2019enciclopedia la collega a uno dei personaggi centrali.',
    },
    ctxLabel: (X) => `Contesto narrativo: ${X.shortName ?? X.name}`,
    ctxExpl: (why, bName, pb) => `Questa carta si collega al personaggio perché ${why}; ${q(bName)} ${pb}.`,
    spotlightEvent: (setName) => ({ name: `Sequenza Story Spotlight di ${setName}`, text: 'Le carte Story Spotlight illustrano momenti chiave della storia ufficiale del set.' }),
    stubHeadline: 'Storia non ancora documentata in questa enciclopedia.',
  },
};
