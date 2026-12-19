// Narrative generation (Data Platform spec §3, §5): entity linking, claim-level
// narratives with evidence classification, and same-set card relationships.
//
// Evidence classes:
//   documented   — stated by the card itself (name, type line, flavor text, watermark,
//                  frame) or by a recorded official source
//   inferred     — an interpretation of documented material; always says what it is based on
//   undocumented — an explicit statement that no specific source has been identified

export const STOP_WORDS = new Set(('Hope Light Dawn Night Fate Death Life War King Queen Lord Lady Mother Father Child Avatar Spirit Ghost Shade Herald Voice Hand Eye Heart Soul Blade Sword Crown Mind Will Grace Glory Faith Truth Rage Wrath Storm Flame Fire Ice Stone Iron Gold Silver Blood Bone Ash Dust Shadow Sun Moon Star Sky Sea River Forest Mountain Lich Prophet Oracle General Captain Master Scion Heir Champion Hero Warden Keeper Guardian Sentinel First Last Old Young Great Grand High Black White Red Green Blue Gray Grey Dark Bright Sister Brother Saint Sage Seer Witch Wizard Knight Prince Princess Emperor Empress Pharaoh God Goddess Demon Angel Dragon Sphinx Hydra Titan Giant Beast Wolf Cat Dog Rat Mouse Bird Frog Otter Rabbit Bat Lizard Raccoon Squirrel Tree Root Bloom Thorn Vine Wild Feral Grim Doom Chaos Order Law Peace Rule Chain Veil Spark Void Echo Mirror Gate Door Room House Hall Tower Wall Road Path Way').split(' '));

import { TEXT } from './lang.mjs';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const slug = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const APOS = /^(['\u2019]s?)/;

// Find `alias` in `text` as a whole word. Returns { index, possessive } or null.
function findAlias(text, alias) {
  if (!text) return null;
  const re = new RegExp(`(^|[^A-Za-z\u00C0-\u024F])(${esc(alias)})(?=$|[^A-Za-z\u00C0-\u024F])`, 'g');
  const m = re.exec(text);
  if (!m) return null;
  const at = m.index + m[1].length;
  const after = text.slice(at + alias.length);
  return { index: at, possessive: APOS.test(after) };
}

// In "Karn, Scion of Urza" the depicted figure is the part before the comma; a name
// found in the epithet (Urza) is only a mention. Without a comma it must lead the name.
const isTitleName = (name, index) => (name.includes(',') ? index < name.indexOf(',') : index === 0);

export function parseType(typeLine = '') {
  const [left, right = ''] = typeLine.split(/\s+\u2014\s+|\s+-\s+/);
  const words = left.split(/\s+/).filter(Boolean);
  const supertypes = words.filter((w) => ['Legendary', 'Basic', 'Snow', 'World', 'Token', 'Ongoing'].includes(w));
  const types = words.filter((w) => !supertypes.includes(w));
  return { supertypes, types, subtypes: right.split(/\s+/).filter(Boolean) };
}

const faceList = (c) => (c.faces?.length ? c.faces : [{ name: c.name, type_line: c.type_line, flavor_text: c.flavor_text, oracle_text: c.oracle_text, watermark: c.watermark }]);

// Flavor text → { body, speaker }
export function splitFlavor(text) {
  if (!text) return { body: '', speaker: null };
  const lines = text.split('\n');
  const last = lines[lines.length - 1].trim();
  if (/^[\u2014\u2015-]{1,2}\s*\S/.test(last) && lines.length > 1) {
    return { body: lines.slice(0, -1).join('\n'), speaker: last.replace(/^[\u2014\u2015-]{1,2}\s*/, '').replace(/\*/g, '').trim() };
  }
  // A dash inside a sentence (“just that—attempts.”) is not an attribution: only a final line counts.
  return { body: text, speaker: null };
}

// Which kind of thing a non-creature card represents (key into TEXT[lang].meaning).
function typeMeaningKey(t) {
  const T = t.types; const S = t.subtypes;
  if (T.includes('Battle')) return 'battle';
  if (S.includes('Saga')) return 'saga';
  if (S.includes('Room')) return 'room';
  if (S.includes('Case')) return 'case';
  if (S.includes('Class')) return 'class';
  if (S.includes('Vehicle')) return 'vehicle';
  if (S.includes('Spacecraft')) return 'spacecraft';
  if (S.includes('Planet')) return 'planet';
  if (S.includes('Equipment')) return 'equipment';
  if (S.includes('Aura')) return 'aura';
  if (T.includes('Land') && t.supertypes.includes('Basic')) return 'basic';
  if (T.includes('Land')) return 'land';
  if (T.includes('Instant') || T.includes('Sorcery')) return 'spell';
  if (T.includes('Artifact') && !T.includes('Creature')) return 'artifact';
  if (T.includes('Enchantment') && !T.includes('Creature')) return 'enchantment';
  return null;
}

// The English view of a card: names, type words and flavor per face, as the templates use them.
export function englishView(card) {
  const faces = faceList(card).map((f) => {
    const t = parseType(f.type_line);
    return { name: f.name, type_line: f.type_line, flavor_text: f.flavor_text, types: t.types, subtypes: t.subtypes.filter((s) => s !== 'Ally') };
  });
  return { name: card.name, faces, subtype: (s) => s };
}

// ---------------------------------------------------------------------------
export function linkCard(card, ctx) {
  const { set, kb, autoChars } = ctx;
  const links = [];
  const add = (entity, role, cls, how, extra = {}) => {
    if (links.some((l) => l.entity === entity && l.role === role)) return;
    links.push({ entity, role, cls, how, ...extra });
  };
  const faces = faceList(card);

  for (const f of faces) {
    const t = parseType(f.type_line);
    const legendaryBeing = t.supertypes.includes('Legendary') && (t.types.includes('Creature') || t.types.includes('Planeswalker'));
    const flavor = splitFlavor(f.flavor_text);
    // Curated characters (global scope)
    for (const ch of kb.characters) {
      for (const alias of [ch.name, ...ch.aliases]) {
        const inName = findAlias(f.name, alias);
        if (inName) {
          if (inName.possessive) add(`character:${ch.id}`, 'named-after', 'documented', 'card name');
          else if ((legendaryBeing || t.types.includes('Planeswalker')) && isTitleName(f.name, inName.index)) add(`character:${ch.id}`, 'depicts', 'documented', 'card name', { face: f.name });
          else add(`character:${ch.id}`, 'named', 'documented', 'card name');
          break;
        }
      }
      for (const alias of [ch.name, ...ch.aliases]) {
        if (flavor.speaker && findAlias(flavor.speaker, alias)) { add(`character:${ch.id}`, 'quoted', 'documented', 'flavor attribution'); break; }
      }
      for (const alias of [ch.name, ...ch.aliases]) {
        if (findAlias(flavor.body, alias)) { add(`character:${ch.id}`, 'mentioned', 'documented', 'flavor text'); break; }
      }
    }
    // Automatically detected legendary figures (identity across cards is inferred)
    for (const a of autoChars) {
      if (links.some((l) => l.entity.startsWith('character:') && !l.entity.startsWith('character:auto-') && l.role === 'depicts' && l.face === f.name)) break;
      const inName = findAlias(f.name, a.alias);
      if (inName) {
        if (a.cardIds.includes(card.id) && !inName.possessive && isTitleName(f.name, inName.index)) add(`character:${a.id}`, 'depicts', 'documented', 'card name', { face: f.name });
        else add(`character:${a.id}`, inName.possessive ? 'named-after' : 'named', 'inferred', 'card name');
      }
      if (flavor.speaker && findAlias(flavor.speaker, a.alias)) add(`character:${a.id}`, 'quoted', 'inferred', 'flavor attribution');
      else if (findAlias(flavor.body, a.alias)) add(`character:${a.id}`, 'mentioned', 'inferred', 'flavor text');
    }
    // Factions and peoples
    for (const fa of ctx.factions) {
      const scoped = fa.plane === null || set.planes.includes(fa.plane) || fa.id in (set.factions ?? {});
      const wm = f.watermark ?? card.watermark;
      if (wm && fa.match.watermarks?.includes(wm)) add(`faction:${fa.id}`, 'member', 'documented', 'watermark', { watermark: wm });
      if (!scoped) continue;
      for (const n of fa.match.names ?? []) {
        const hit = findAlias(f.name, n);
        if (hit) { add(`faction:${fa.id}`, 'named', 'documented', 'card name'); break; }
        if (flavor.speaker && findAlias(flavor.speaker, n)) { add(`faction:${fa.id}`, 'quoted', 'documented', 'flavor attribution'); break; }
        if (findAlias(flavor.body, n)) { add(`faction:${fa.id}`, 'mentioned', 'documented', 'flavor text'); break; }
      }
      const sub = (fa.match.subtypes ?? []).find((s) => t.subtypes.includes(s));
      if (sub && (fa.plane === null || set.planes.includes(fa.plane))) add(`faction:${fa.id}`, 'member-by-type', 'documented', 'type line', { viaType: true, subtype: sub });
    }
    // Locations
    for (const lo of ctx.locations) {
      for (const n of lo.names) {
        if (findAlias(f.name, n)) { add(`location:${lo.id}`, t.types.includes('Land') ? 'depicts' : 'named', 'documented', 'card name'); break; }
        if (flavor.speaker && findAlias(flavor.speaker, n)) { add(`location:${lo.id}`, 'quoted', 'documented', 'flavor attribution'); break; }
        if (findAlias(flavor.body, n)) { add(`location:${lo.id}`, 'mentioned', 'documented', 'flavor text'); break; }
      }
    }
  }
  // Curated events
  const names = new Set([card.name, ...faces.map((f) => f.name)]);
  for (const ev of set.events ?? []) {
    if ((ev.cards ?? []).some((n) => names.has(n))) add(`event:${ev.id}`, 'depicts', 'documented', 'curated event');
  }
  if (card.story_spotlight) add(`event:${set.code}-story-spotlight`, 'depicts', 'documented', 'Story Spotlight frame');
  return links;
}

// ---------------------------------------------------------------------------
// `ctx` is language-specific (set text, entities and planes in that language);
// `view` is the card's text in that language (see englishView). Every decision
// below is made from language-neutral data, so both languages produce the same
// claims (ids, classes, sources, entities) with different wording.
export function narrate(card, links, ctx, lang = 'en', view = englishView(card)) {
  const T = TEXT[lang];
  const { set, entities, planesOf } = ctx;
  const claims = [];
  const cardSrc = `card-${card.id}`;
  const push = (topic, text, cls, sources = [], ents = [], basis = null) => claims.push({ id: `${card.id}#${claims.length + 1}`, topic, text, cls, sources, entities: ents, ...(basis ? { basis } : {}) });
  const faces = faceList(card);
  const vf = view.faces;
  const mainType = parseType(faces[0].type_line);
  const plane = set.planes.length === 1 ? ctx.planeById[set.planes[0]] : null;
  const realPlane = plane && plane.id !== 'multiverse' ? plane : null;
  const year = set.released_at?.slice(0, 4);
  const E = (id) => entities.get(id);
  const by = (pred) => links.filter(pred);
  const faceIndex = (name) => Math.max(0, faces.findIndex((f) => f.name === name));
  const who = (face) => T.who(faces.length > 1 && face ? vf[faceIndex(face)].name : null);

  // 1. Subject ---------------------------------------------------------------
  const depicted = by((l) => l.role === 'depicts' && l.entity.startsWith('character:'));
  if (faces.length > 1) {
    push('subject', T.multiFace(view.name, card.layout, vf), 'documented', [cardSrc]);
    if (card.layout === 'adventure') push('subject', T.adventure(vf[1].name, vf[0].name), 'inferred', [cardSrc], [], T.adventureBasis);
  }
  for (const l of depicted) {
    const ch = E(l.entity);
    const t = parseType(faces.find((f) => f.name === l.face)?.type_line ?? faces[0].type_line);
    if (ch.curated) {
      push('subject', T.depicts(who(l.face), ch), 'documented', [cardSrc], [l.entity]);
      if (t.types.includes('Planeswalker')) push('subject', T.planeswalker(ch), 'documented', [cardSrc], [l.entity]);
      push('character', ch.bio, 'documented', ch.sources, [l.entity]);
      const role = set.characters?.[ch.id.slice(10)];
      if (role) push('character', T.role(set.name, role), 'documented', set.sources, [l.entity]);
      const rel = (ch.relations ?? []).map((r) => ({ r, other: E(`character:${r.to}`) })).filter((x) => x.other).slice(0, 4);
      if (rel.length) push('relations', T.relations(ch, rel), 'documented', ch.sources, [l.entity, ...rel.map((x) => `character:${x.r.to}`)]);
    } else {
      push('subject', T.autoDepicts(who(l.face), ch, realPlane), 'documented', [cardSrc], [l.entity]);
      push('character', T.autoNoBio(ch), 'undocumented', [], [l.entity]);
    }
  }
  if (!depicted.length) {
    const key = typeMeaningKey(mainType);
    if (mainType.types.includes('Creature')) {
      const sub = mainType.subtypes.filter((s) => !['Ally'].includes(s));
      if (sub.length) push('subject', T.creatureSubject(view.name, vf[0].subtypes), 'documented', [cardSrc]);
      const people = by((l) => l.role === 'member-by-type').map((l) => E(l.entity));
      const legendary = mainType.supertypes.includes('Legendary');
      if (!legendary) push('interpretation', T.creatureGeneric(vf[0].subtypes, realPlane, people[0]), 'inferred', [cardSrc], people.map((p) => p.id), T.creatureGenericBasis);
    } else if (key) {
      const basic = mainType.types.includes('Land') && mainType.supertypes.includes('Basic');
      push('subject', T.typeSubject(view.name, vf[0].types, T.meaning(key, realPlane)), basic ? 'inferred' : 'documented', [cardSrc], [], basic ? T.basicLandBasis : null);
      if (!links.some((l) => !l.viaType && l.entity.startsWith('location:')) && !basic) {
        const what = mainType.types.includes('Land') ? 'place' : mainType.types.includes('Instant') || mainType.types.includes('Sorcery') ? 'moment' : 'subject';
        push('interpretation', T.whatDepicts(view.name, realPlane, what), 'inferred', [cardSrc], [], T.whatDepictsBasis);
      }
    }
  }

  // 2. Other character references -----------------------------------------------
  for (const l of by((l) => l.entity.startsWith('character:') && l.role !== 'depicts')) {
    if (depicted.some((d) => d.entity === l.entity)) continue;
    const ch = E(l.entity);
    if (l.role === 'context') {
      push('character', T.context(view.name, ch, T.ctxWhy(l, ch, set.name, entities)), 'inferred', [...set.sources, ...(ch.sources ?? [])], [l.entity, ...(l.via ? [l.via] : [])], T.contextBasis[l.viaKind]);
      continue;
    }
    if (ch.curated) {
      push('character', T.refCurated(l.role, ch), 'documented', [cardSrc, ...ch.sources], [l.entity]);
      if (l.role === 'named-after') push('interpretation', T.namedAfter(ch.name.split(/[ ,]/)[0]), 'inferred', [cardSrc], [l.entity], T.namedAfterBasis);
    } else {
      push('character', T.refAuto(l.role, ch, (ch.cardNames ?? []).slice(0, 2)), 'inferred', [cardSrc], [l.entity], T.refAutoBasis);
    }
  }

  // 3. Factions and peoples ------------------------------------------------------
  const seenF = new Set();
  for (const l of by((l) => l.entity.startsWith('faction:'))) {
    if (seenF.has(l.entity)) continue; seenF.add(l.entity);
    const fa = E(l.entity);
    const role = set.factions?.[fa.id.slice(8)];
    const lead = T.factionLead({ ...l, subtypeLang: l.subtype ? view.subtype(l.subtype) : null }, fa);
    push('faction', `${lead} ${fa.description}${role ? T.factionRole(set.name, role) : ''}`, 'documented', [cardSrc, ...fa.sources, ...(role ? set.sources : [])], [l.entity]);
  }

  // 4. Locations ------------------------------------------------------------------
  for (const l of by((l) => l.entity.startsWith('location:'))) {
    push('location', T.location(l, E(l.entity)), 'documented', [cardSrc, ...E(l.entity).sources], [l.entity]);
  }

  // 5. Events --------------------------------------------------------------------
  for (const l of by((l) => l.entity.startsWith('event:'))) {
    const ev = E(l.entity);
    if (ev.storySpotlight) push('event', T.spotlight(set.name), 'documented', [cardSrc], [l.entity]);
    else push('event', T.event(ev), 'documented', ev.sources?.length ? ev.sources : set.sources, [l.entity]);
  }

  // 6. Flavor attribution not tied to a known entity ------------------------------------
  faces.forEach((f, i) => {
    const { speaker } = splitFlavor(f.flavor_text);
    if (speaker && !links.some((l) => l.how === 'flavor attribution')) {
      const own = splitFlavor(vf[i].flavor_text).speaker ?? speaker;
      push('flavor', T.speaker(faces.length > 1 ? vf[i].name : null, own), 'documented', [cardSrc]);
    }
  });

  // 7. Set and plane context -------------------------------------------------------------
  if (set.status === 'stub') {
    push('setting', T.settingStub(view.name, set.name, year), 'undocumented', [cardSrc]);
  } else {
    push('setting', T.setting(view.name, set.name, year, set.headline), 'documented', set.sources, set.planes.map((p) => `plane:${p}`));
    for (const p of planesOf(set)) if (p.id !== 'multiverse') { push('setting', p.summary, 'documented', p.sources, [`plane:${p.id}`]); if (set.planes.length > 3) break; }
  }

  // 8. Gap statement ----------------------------------------------------------------------
  const specific = links.some((l) => !l.viaType && l.cls === 'documented' && !l.entity.startsWith('character:auto-'));
  if (!specific) push('gap', T.gap, 'undocumented');

  return claims;
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Story context. Every card is connected to the characters of its set: a card
// with no character of its own is linked to one of the set's characters through
// the strongest evidence available (an event of the set's story, a faction, a
// place, its colour of magic) or, failing those, through the set's story itself.
// These links are inferences, always marked as such and given with their basis.
const COLOURS = ['W', 'U', 'B', 'R', 'G'];
export function storyContext(cards, linksById, ctx) {
  const { set, entities } = ctx;
  const isChar = (l) => l.entity.startsWith('character:');
  const linked = new Map(); // character → [{ c, l }] for the cards that show, name, quote or mention it
  for (const c of cards) for (const l of linksById.get(c.id)) if (isChar(l)) { if (!linked.has(l.entity)) linked.set(l.entity, []); linked.get(l.entity).push({ c, l }); }
  // The cast: the curated characters of the set's story that appear on its cards;
  // without them, the legendary figures its cards depict most often.
  let cast = Object.keys(set.characters ?? {}).map((id) => `character:${id}`).filter((id) => entities.has(id) && linked.has(id));
  if (!cast.length) cast = [...linked.entries()].filter(([, a]) => a.some((x) => x.l.role === 'depicts')).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).slice(0, 8).map(([id]) => id);
  if (!cast.length) return 0;
  const info = new Map(cast.map((id) => {
    const arr = linked.get(id);
    const shown = arr.filter((x) => x.l.role === 'depicts').map((x) => x.c);
    const colours = new Set((shown.length ? shown : arr.map((x) => x.c)).flatMap((c) => c.colors ?? []));
    const factions = new Set((entities.get(id).affiliations ?? []).map((a) => `faction:${a}`));
    for (const x of arr) if (x.l.role === 'depicts') for (const l of linksById.get(x.c.id)) if (l.entity.startsWith('faction:') && l.role === 'member') factions.add(l.entity);
    const evs = (set.events ?? []).filter((e) => (e.characters ?? []).includes(id.slice(10)));
    return [id, { colours, factions, events: new Set(evs.map((e) => `event:${e.id}`)), places: new Set(evs.flatMap((e) => (e.locations ?? []).map((l) => `location:${l}`))), weight: Math.log2(1 + arr.length) }];
  }));
  let added = 0;
  for (const c of cards) {
    const links = linksById.get(c.id);
    // A card's own characters connect it to other cards only if they appear on them too.
    const own = new Set(links.filter(isChar).map((l) => l.entity));
    if ([...own].some((e) => linked.get(e).some((x) => x.c.id !== c.id))) continue;
    const cols = (c.colors ?? []).filter((x) => COLOURS.includes(x));
    const scored = cast.filter((id) => !own.has(id)).map((id) => {
      const X = info.get(id);
      let best = null;
      const take = (score, via) => { if (!best || score > best.score) best = { score, via }; };
      for (const l of links) {
        if (X.events.has(l.entity)) take(3, { viaKind: 'event', via: l.entity });
        if (X.factions.has(l.entity)) take(l.role === 'member-by-type' ? 1.5 : 2.5, { viaKind: 'faction', via: l.entity });
        if (X.places.has(l.entity)) take(2, { viaKind: 'location', via: l.entity });
      }
      if (cols.length && X.colours.size) {
        const shared = cols.filter((x) => X.colours.has(x));
        if (shared.length) take(shared.length / cols.length, { viaKind: 'colour', colours: shared });
      }
      return best ? { id, score: best.score + 0.1 * X.weight, via: best.via } : null;
    }).filter(Boolean).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    const picks = scored.slice(0, 1);
    const second = scored.find((x, i) => i > 0 && x.via.viaKind !== 'colour' && x.score >= 1.5);
    if (second) picks.push(second);
    const fallback = [...cast].filter((id) => !own.has(id)).sort((p, q) => info.get(q).weight - info.get(p).weight)[0];
    if (!picks.length && fallback) picks.push({ id: fallback, via: { viaKind: 'story' } });
    for (const p of picks) { links.push({ entity: p.id, role: 'context', cls: 'inferred', how: `story context (${p.via.viaKind})`, ...p.via }); added++; }
  }
  return added;
}

const ROLE_W = { depicts: 1, quoted: 0.75, named: 0.7, 'named-after': 0.7, mentioned: 0.55, member: 0.5 };
const KIND_W = { character: 1, event: 1, location: 0.8, faction: 0.55 };

// `nameOf(cardId)` gives a card's name in the output language.
export function relate(cards, linksById, ctx, max = 10, lang = 'en', nameOf = null) {
  const T = TEXT[lang];
  const { entities } = ctx;
  const byEntity = new Map();
  for (const c of cards) for (const l of linksById.get(c.id)) {
    if (l.viaType || l.role === 'context') continue;
    if (!byEntity.has(l.entity)) byEntity.set(l.entity, []);
    byEntity.get(l.entity).push({ card: c, l });
  }
  const spec = (e) => 1 / (1 + Math.log2(byEntity.get(e)?.length ?? 1));
  const depictsOf = new Map();
  for (const [e, arr] of byEntity) if (e.startsWith('character:')) for (const { card, l } of arr) if (l.role === 'depicts') {
    if (!depictsOf.has(card.id)) depictsOf.set(card.id, []);
    depictsOf.get(card.id).push(e);
  }
  const byCharDepicted = new Map();
  for (const [cid, es] of depictsOf) for (const e of es) { if (!byCharDepicted.has(e)) byCharDepicted.set(e, []); byCharDepicted.get(e).push(cid); }
  const cardById = new Map(cards.map((c) => [c.id, c]));
  const nm = nameOf ?? ((id) => cardById.get(id).name);

  const out = new Map();
  for (const a of cards) {
    const cand = new Map();
    const offer = (bId, score, reason) => {
      if (bId === a.id) return;
      const x = cand.get(bId) ?? { score: 0, reasons: [] };
      x.reasons.push({ score, ...reason });
      cand.set(bId, x);
    };
    for (const la of linksById.get(a.id)) {
      if (la.viaType || la.role === 'context') continue;
      const kind = la.entity.split(':')[0];
      const ent = entities.get(la.entity);
      for (const { card: b, l: lb } of byEntity.get(la.entity) ?? []) {
        if (b.id === a.id) continue;
        const isSpot = ent.storySpotlight;
        const s = (ROLE_W[la.role] ?? 0.5) * (ROLE_W[lb.role] ?? 0.5) * (isSpot ? 0.7 : KIND_W[kind]) * spec(la.entity);
        const cls = la.cls === 'documented' && lb.cls === 'documented' && ent.curated !== false ? 'documented' : 'inferred';
        let explanation, label, type;
        if (isSpot) { type = 'story_sequence'; label = T.spotLabel; explanation = T.spotExpl(ctx.set.name); }
        else {
          type = { character: 'shared_character', faction: 'shared_faction', location: 'shared_location', event: 'shared_event' }[kind];
          label = `${T.kindLabel[kind]}: ${ent.shortName ?? ent.name}`;
          explanation = la.role === lb.role ? T.both(la.role, ent, la.watermark) : T.pair(T.phrase(la.role, ent, la.watermark), nm(b.id), T.phrase(lb.role, ent, lb.watermark));
          if (ent.curated === false) explanation += T.assumed;
        }
        offer(b.id, s, { type, label, explanation, cls, entity: la.entity, sources: ent.sources ?? [] });
      }
    }
    // Relationships between depicted curated characters
    for (const ea of depictsOf.get(a.id) ?? []) {
      const ch = entities.get(ea);
      for (const r of ch.relations ?? []) {
        const eb = `character:${r.to}`;
        for (const bId of byCharDepicted.get(eb) ?? []) {
          if (bId === a.id) continue;
          const other = entities.get(eb);
          const s = 0.5 * spec(ea) * spec(eb);
          offer(bId, s, { type: 'character_relationship', label: `${T.relShort[r.type] ?? T.related}: ${other.shortName ?? other.name}`, explanation: T.relExpl(ch, nm(bId), other, r), cls: 'documented', entity: eb, sources: ch.sources });
        }
      }
    }
    // Story context: up to four cards that show the character this card is linked to.
    for (const la of linksById.get(a.id)) {
      if (la.role !== 'context') continue;
      const X = entities.get(la.entity);
      const why = T.ctxWhy(la, X, ctx.set.name, entities);
      const RW = { depicts: 0, 'named-after': 1, quoted: 2, named: 3 };
      const shown = (byEntity.get(la.entity) ?? []).filter(({ l }) => l.role in RW)
        .sort((p, q) => RW[p.l.role] - RW[q.l.role] || RAR[q.card.rarity] - RAR[p.card.rarity] || cmpCN(p.card, q.card)).slice(0, 4);
      shown.forEach(({ card: b, l: lb }, k) => offer(b.id, 0.06 - k * 0.002, { type: 'story_context', label: T.ctxLabel(X), explanation: T.ctxExpl(why, nm(b.id), T.phrase(lb.role, X, lb.watermark)), cls: 'inferred', entity: la.entity, sources: [...ctx.set.sources, ...(X.sources ?? [])] }));
    }
    const ranked = [...cand.entries()].map(([bId, x]) => {
      x.reasons.sort((p, q) => q.score - p.score);
      const total = x.reasons[0].score + 0.25 * x.reasons.slice(1).reduce((s, r) => s + r.score, 0);
      return { bId, total, top: x.reasons[0], n: x.reasons.length };
    }).filter((x) => x.total >= 0.04)
      .sort((p, q) => q.total - p.total || RAR[cardById.get(q.bId).rarity] - RAR[cardById.get(p.bId).rarity] || cmpCN(cardById.get(p.bId), cardById.get(q.bId)))
      .slice(0, max);
    out.set(a.id, ranked.map(({ bId, total, top }) => ({ card: bId, type: top.type, label: top.label, explanation: top.explanation, classification: top.cls, relevance: Math.round(total * 1000) / 1000, via: top.entity, sources: top.sources })));
  }
  return out;
}
const RAR = { mythic: 4, rare: 3, uncommon: 2, common: 1, special: 2, bonus: 2 };
export const cmpCN = (a, b) => (parseInt(a.collector_number, 10) || 0) - (parseInt(b.collector_number, 10) || 0) || a.collector_number.localeCompare(b.collector_number);

// Legendary figures not in the curated registry: base name rules.
export function autoBase(name) {
  let base = name;
  if (name.includes(',')) base = name.split(',')[0];
  else if (name.includes(' of ')) base = name.split(' of ')[0];
  else if (name.includes(' the ')) base = name.split(' the ')[0];
  base = base.trim();
  if (!base.includes(' ') && (base.length < 4 || STOP_WORDS.has(base))) return name; // too generic alone: keep full name
  return base;
}
export { cap };
