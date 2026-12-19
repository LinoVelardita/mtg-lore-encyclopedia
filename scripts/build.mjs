// Steps 3–11 of the production process (Data Platform spec §7):
// card inventory + lore knowledge base → validated, versioned set exports that
// power both the public website and the future API (one source of truth).
//
// Output: dist/ (website + data/*.json). Revision history: ledger.json.
import { readFile, writeFile, mkdir, readdir, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { config } from './lib/config.mjs';
import { planes } from '../kb/planes.mjs';
import { characters } from '../kb/characters.mjs';
import { factions } from '../kb/factions.mjs';
import { locations } from '../kb/locations.mjs';
import { staticSources, storySource, cardSource } from '../kb/sources.mjs';
import { loadRetellings, resolveRetelling, normName } from './lib/retellings.mjs';
import { linkCard, storyContext, narrate, relate, parseType, autoBase, slug, cmpCN, englishView, cap } from './lib/generate.mjs';
import { TEXT, stripArticle } from './lib/lang.mjs';
import itPlanes from '../kb/it/planes.mjs';
import itCharacters from '../kb/it/characters.mjs';
import itFactions from '../kb/it/factions.mjs';
import itLocations from '../kb/it/locations.mjs';

const LANGS = ['en', 'it'];
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// Card types for Italian text when a card has no Italian printing.
const TYPE_IT = { Creature: 'Creatura', Land: 'Terra', Instant: 'Istantaneo', Sorcery: 'Stregoneria', Artifact: 'Artefatto', Enchantment: 'Incantesimo', Planeswalker: 'Planeswalker', Battle: 'Battaglia', Kindred: 'Tribale', Tribal: 'Tribale' };

const NOW = new Date().toISOString();
const TODAY = NOW.slice(0, 10);
const hash = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);

async function loadSetKb() {
  const out = new Map(); const it = new Map();
  for (const f of (await readdir('kb/sets')).filter((f) => f.endsWith('.mjs'))) {
    for (const s of (await import(`../kb/sets/${f}`)).default) out.set(s.code, s);
    if (existsSync(`kb/it/sets/${f}`)) for (const [code, t] of Object.entries((await import(`../kb/it/sets/${f}`)).default)) it.set(code, t);
  }
  return { setKb: out, setKbIt: it };
}

// Italian printing → the card's Italian view (names, type words, flavor per face).
// Without an Italian printing the English text is kept, with card types translated.
// English → Italian subtype names, learned from printings that have exactly one
// subtype (Italian type lines may reorder subtypes, so positions cannot be used).
const SUBTYPE_IT = new Map();
const LEFT_IT = new Map(); // "Legendary Creature" → "Creatura Leggendaria"
function learnSubtypes(invs, itInvs) {
  const lv = new Map();
  const vote = (m, k, v) => { if (!m.has(k)) m.set(k, new Map()); m.get(k).set(v, (m.get(k).get(v) ?? 0) + 1); };
  const best = (m) => [...m].sort((x, y) => y[1] - x[1])[0][0];
  const right = (tl) => (tl ?? '').split(/\s+\u2014\s+/)[1] ?? '';
  const pairs = [];
  for (const inv of invs) {
    const it = new Map((itInvs.get(inv.set.code)?.cards ?? []).map((c) => [c.collector_number, c]));
    for (const c of inv.cards) {
      const ic = it.get(c.collector_number);
      if (!ic) continue;
      const fp = c.faces?.length ? c.faces.map((f, i) => [f.type_line, ic.faces?.[i]?.printed_type_line]) : [[c.type_line, ic.printed_type_line]];
      for (const [en, itl] of fp) {
        if (!en || !itl) continue;
        vote(lv, en.split(/\s+\u2014\s+/)[0], itl.split(/\s+\u2014\s+/)[0]);
        const e = right(en).split(/\s+/).filter(Boolean); const t = right(itl).split(/\s+/).filter(Boolean);
        if (e.length && e.length === t.length) pairs.push([e, t]);
      }
    }
  }
  // Single-subtype lines first; then lines where all but one subtype are known.
  for (let pass = 0; pass < 4; pass++) {
    const votes = new Map();
    for (const [e, t] of pairs) {
      const unknownE = e.filter((x) => !SUBTYPE_IT.has(x));
      const known = new Set(e.filter((x) => SUBTYPE_IT.has(x)).map((x) => SUBTYPE_IT.get(x)));
      const unknownT = t.filter((x) => !known.has(x));
      if (unknownE.length === 1 && unknownT.length === 1) vote(votes, unknownE[0], unknownT[0]);
    }
    if (!votes.size) break;
    for (const [en, m] of votes) SUBTYPE_IT.set(en, best(m));
  }
  for (const [en, m] of lv) LEFT_IT.set(en, best(m));
}

// Type words for the Italian narrative when a printing lacks its Italian type line.
// The card record itself keeps the official English line in that case.
const leftIt = (typeLine) => {
  const left = (typeLine ?? '').split(/\s+\u2014\s+/)[0];
  if (LEFT_IT.has(left)) return LEFT_IT.get(left).split(/\s+/);
  return parseType(typeLine).types.map((t) => TYPE_IT[t] ?? t);
};

function italianView(card, itCard) {
  const en = englishView(card);
  const split = (tl) => { const [l, r = ''] = (tl ?? '').split(/\s+\u2014\s+|\s+-\s+/); return { left: l.split(/\s+/).filter(Boolean), right: r.split(/\s+/).filter(Boolean) }; };
  if (!itCard) return { ...en, print: 'en', subtype: (s) => SUBTYPE_IT.get(s) ?? s, faces: en.faces.map((f) => ({ ...f, types: leftIt(f.type_line) })) };
  const itFaces = card.faces?.length ? (itCard.faces ?? []) : [itCard];
  const faces = en.faces.map((f, i) => {
    const it = itFaces[i] ?? {};
    const tl = it.printed_type_line ?? null;
    const sp = split(tl);
    return {
      name: it.printed_name ?? f.name, type_line: tl ?? f.type_line, flavor_text: it.flavor_text ?? f.flavor_text,
      types: tl ? sp.left : leftIt(f.type_line),
      subtypes: tl ? sp.right.filter((s) => s !== 'Alleato') : f.subtypes.map((s) => SUBTYPE_IT.get(s) ?? s),
    };
  });
  return { name: card.faces?.length && !itCard.printed_name ? faces.map((f) => f.name).join(' // ') : (itCard.printed_name ?? card.name), faces, subtype: (s) => SUBTYPE_IT.get(s) ?? s, print: 'it' };
}

// Main entries vs alternate-art entries (Data Platform spec §2.2, card identity rule).
function selectEntries(inv) {
  const ps = inv.set.printed_size;
  // Names that also exist under a plain numeric collector number: "97★" is then an alternate of "97".
  const numericNames = new Set(inv.cards.filter((c) => !c.promo && /^\d+$/.test(c.collector_number)).map((c) => c.name));
  const isMain = (c) => {
    if (c.promo) return false;
    if (!/^\d+$/.test(c.collector_number) && numericNames.has(c.name)) return false;
    if (ps && /^\d+$/.test(c.collector_number)) return +c.collector_number <= ps;
    if (ps) return false;
    return !c.variation && c.border_color !== 'borderless' && !(c.frame_effects ?? []).some((e) => ['showcase', 'extendedart', 'inverted', 'etched'].includes(e));
  };
  const main = inv.cards.filter(isMain);
  const names = new Map(main.map((c) => [c.name, c]));
  const alternates = new Map();
  const extra = [];
  for (const c of inv.cards.filter((c) => !isMain(c) && !c.promo)) {
    const m = names.get(c.name);
    if (m) { if (!alternates.has(m.collector_number)) alternates.set(m.collector_number, []); alternates.get(m.collector_number).push(c.collector_number); }
    else { extra.push(c); names.set(c.name, c); }
  }
  return { entries: [...main, ...extra].sort(cmpCN), alternates, assessed: inv.cards.length };
}

const pathOnly = (svg) => {
  if (!svg) return null;
  const vb = svg.match(/viewBox="([\d.\s-]+)"/)?.[1] ?? '0 0 32 32';
  const d = [...svg.matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]).filter((p) => /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-eE]+$/.test(p));
  return d.length ? { viewBox: vb, paths: d } : null;
};

async function main() {
  const { setKb, setKbIt } = await loadSetKb();
  const ledger = existsSync('ledger.json') ? JSON.parse(await readFile('ledger.json', 'utf8')) : { records: {} };
  const invFiles = existsSync('cache/inventory') ? (await readdir('cache/inventory')).filter((f) => f.endsWith('.json')) : [];
  if (!invFiles.length) throw new Error('No card inventory found in cache/inventory. Run: npm run fetch');

  const kb = { planeById: Object.fromEntries(planes.map((p) => [p.id, p])), characters, factions, locations };
  const planeByIdIt = Object.fromEntries(planes.map((p) => [p.id, { ...p, ...itPlanes[p.id] }]));
  const charById = new Map(characters.map((c) => [c.id, c]));
  const kbAliases = new Set(characters.flatMap((c) => [c.name, ...c.aliases]));
  const sourceById = new Map(staticSources.map((s) => [s.id, { ...s, verified: null }]));

  // Load inventories; derive the release-ordered list of supported sets.
  const invs = [];
  for (const f of invFiles) invs.push(JSON.parse(await readFile(`cache/inventory/${f}`, 'utf8')));
  invs.sort((a, b) => a.set.released_at.localeCompare(b.set.released_at));
  for (const inv of invs) sourceById.set(`story-${inv.set.code}`, { ...storySource(inv.set), verified: null });
  for (const s of setKb.values()) if (!sourceById.has(`story-${s.code}`)) sourceById.set(`story-${s.code}`, { ...storySource({ code: s.code, name: s.code.toUpperCase(), released_at: null }), verified: null });

  // Automatically detected legendary figures across all sets (stable ids by base name).
  const autoByBase = new Map();
  for (const inv of invs) for (const c of inv.cards) for (const f of c.faces ?? [c]) {
    const t = parseType(f.type_line);
    if (!(t.supertypes.includes('Legendary') && (t.types.includes('Creature') || t.types.includes('Planeswalker')))) continue;
    const base = autoBase(f.name);
    if ([...kbAliases].some((a) => f.name === a || f.name.startsWith(`${a},`) || f.name.startsWith(`${a} `) || base === a)) continue;
    if (!autoByBase.has(base)) autoByBase.set(base, { id: `auto-${slug(base)}`, alias: base, name: base, cardNames: [], planes: new Set() });
    const a = autoByBase.get(base);
    if (!a.cardNames.includes(f.name)) a.cardNames.push(f.name);
  }

  // English names → Italian printed names, across all sets (for figures named on other cards).
  const itNameOf = new Map();
  const itInvs = new Map();
  for (const inv of invs) {
    const f = `cache/inventory-it/${inv.set.code}.json`;
    if (!existsSync(f)) continue;
    const d = JSON.parse(await readFile(f, 'utf8'));
    itInvs.set(inv.set.code, d);
    for (const c of d.cards) {
      if (c.printed_name && !itNameOf.has(c.name)) itNameOf.set(c.name, c.printed_name);
      for (const fc of c.faces ?? []) if (fc.printed_name && !itNameOf.has(fc.name)) itNameOf.set(fc.name, fc.printed_name);
    }
  }
  learnSubtypes(invs, itInvs);
  const autoNameIt = (a) => {
    if (itNameOf.has(a.alias)) return itNameOf.get(a.alias);
    for (const n of a.cardNames) {
      const it = itNameOf.get(n);
      if (it && n.startsWith(`${a.alias},`) && it.includes(',')) return it.split(',')[0].trim();
    }
    return a.alias;
  };

  const report = { generated_at: NOW, sets: [], errors: [], warnings: [] };

  // Retellings, and every card's id and name by set, for the card references in them.
  const RT = await loadRetellings();
  const cardIndex = new Map();
  for (const inv of invs) {
    const m = new Map();
    const itBy = new Map((itInvs.get(inv.set.code)?.cards ?? []).map((c) => [c.collector_number, c]));
    const used = new Set();
    for (const c of selectEntries(inv).entries) {
      let id = `${inv.set.code}-${slug(c.collector_number) || 'x'}`;
      while (used.has(id)) id += 'b';
      used.add(id);
      const itc = itBy.get(c.collector_number);
      const rec = { id, en: c.name, it: itc?.printed_name ?? (c.faces?.length ? c.faces.map((f, i) => itc?.faces?.[i]?.printed_name ?? f.name).join(' // ') : c.name), img: { en: c.image ?? c.faces?.[0]?.image ?? null, it: itc?.image ?? itc?.faces?.[0]?.image ?? c.image ?? c.faces?.[0]?.image ?? null } };
      for (const n of [c.name, ...(c.faces ?? []).map((f) => f.name)]) if (!m.has(normName(n))) m.set(normName(n), rec);
    }
    cardIndex.set(inv.set.code, m);
  }
  const cardOfLang = (lang) => (code, name) => { const r = cardIndex.get(code)?.get(normName(name)); return r ? { id: r.id, name: r[lang], image: r.img[lang] } : null; };
  const retelling = (lang, kind, id, code) => {
    const doc = RT[lang][kind].get(id);
    if (!doc) return null;
    const r = resolveRetelling(doc, code, cardOfLang(lang), (m) => report.warnings.push(`retelling ${lang}/${kind}/${id}: ${m}`));
    for (const s of r.cited) if (!sourceById.has(s)) report.errors.push(`retelling ${lang}/${kind}/${id}: unknown source ${s}`);
    return r;
  };
  const out = Object.fromEntries(LANGS.map((l) => [l, { sets: [], search: [] }]));
  const planeSets = new Map();
  await rm('dist', { recursive: true, force: true });
  for (const l of LANGS) await mkdir(`dist/data/${l}/sets`, { recursive: true });

  // Italian KB coverage
  for (const p of planes) if (!itPlanes[p.id]) report.errors.push(`it: plane ${p.id} not translated`);
  for (const c of characters) {
    const t = itCharacters[c.id];
    if (!t?.summary || !t?.bio) report.errors.push(`it: character ${c.id} not translated`);
    for (const r of c.relations ?? []) if (r.note && !t?.notes?.[r.to]) report.warnings.push(`it: character ${c.id}: relation note to ${r.to} not translated`);
  }
  for (const f of factions) if (!itFactions[f.id]) report.errors.push(`it: faction ${f.id} not translated`);
  for (const l of locations) if (!itLocations[l.id]) report.errors.push(`it: location ${l.id} not translated`);

  const SRC_TYPE_IT = { novel: 'romanzo', 'art book': 'libro illustrato', 'worldbuilding guide': 'guida all\u2019ambientazione', 'official card': 'carta ufficiale', 'official web fiction (Magic Story)': 'narrativa web ufficiale (Magic Story)', 'official web fiction (Savor the Flavor / Uncharted Realms columns)': 'narrativa web ufficiale (rubriche Savor the Flavor / Uncharted Realms)' };
  const localizeSource = (src, lang, setNameOf) => {
    if (lang === 'en') return src;
    const o = { ...src, type: SRC_TYPE_IT[src.type] ?? src.type };
    if (src.id.startsWith('story-')) {
      const n = setNameOf(src.id.slice(6));
      o.title = `${n} \u2014 articoli ufficiali di storia e ambientazione`;
      o.note = `Raccolti nell\u2019archivio Magic Story su magic.wizards.com, alla voce ${n}.`;
    } else if (src.note === 'Official worldbuilding article series on magic.wizards.com.') o.note = 'Serie ufficiale di articoli sull\u2019ambientazione, su magic.wizards.com.';
    return o;
  };
  const setNameOf = (code) => invs.find((i) => i.set.code === code)?.set.name ?? code.toUpperCase();
  const TXT = (s) => typeof s === 'string' && /undefined|\[object|NaN/.test(s);

  for (const inv of invs) {
    const code = inv.set.code;
    const k = setKb.get(code);
    const kIt = setKbIt.get(code);
    if (k && !kIt) report.errors.push(`it: set ${code} not translated`);
    const set = {
      code, name: inv.set.name, released_at: inv.set.released_at, set_type: inv.set.set_type, printed_size: inv.set.printed_size,
      planes: k?.planes ?? config.stubPlanes?.[code] ?? [], kind: k?.kind ?? (inv.set.set_type === 'core' ? 'core' : 'expansion'),
      status: !k ? 'stub' : (/summary level/.test(k.overview.join(' ')) || k.planes.includes('multiverse') && k.kind === 'core' && !Object.keys(k.characters).length ? 'summary' : 'authored'),
      headline: k?.headline ?? TEXT.en.stubHeadline, overview: k?.overview ?? [], setting: k?.setting ?? null,
      characters: k?.characters ?? {}, factions: k?.factions ?? {}, locations: k?.locations ?? [], events: k?.events ?? [],
      sources: k?.sources ?? [],
    };
    const setIt = {
      ...set, headline: kIt?.headline ?? TEXT.it.stubHeadline, overview: kIt?.overview ?? [], setting: kIt?.setting ?? null,
      characters: kIt?.characters ?? {}, factions: kIt?.factions ?? {},
      events: set.events.map((ev) => ({ ...ev, name: kIt?.events?.[ev.id]?.name ?? ev.name, text: kIt?.events?.[ev.id]?.text ?? ev.text })),
    };
    if (kIt) {
      if (kIt.overview.length !== set.overview.length) report.errors.push(`it: set ${code}: overview paragraphs differ`);
      for (const id of Object.keys(set.characters)) if (!kIt.characters?.[id]) report.errors.push(`it: set ${code}: role of ${id} not translated`);
      for (const id of Object.keys(set.factions)) if (!kIt.factions?.[id]) report.errors.push(`it: set ${code}: role of ${id} not translated`);
      for (const ev of set.events) if (!kIt.events?.[ev.id]) report.errors.push(`it: set ${code}: event ${ev.id} not translated`);
    }
    const S = { en: set, it: setIt };
    for (const s of set.sources) if (!sourceById.has(s)) report.errors.push(`${code}: unknown source ${s}`);
    const { entries, alternates, assessed } = selectEntries(inv);

    // Card ids
    const used = new Set();
    const cards = entries.map((c) => {
      let id = `${code}-${slug(c.collector_number) || 'x'}`;
      while (used.has(id)) id += 'b';
      used.add(id);
      return { ...c, id, set: code };
    });
    const itByCN = new Map((itInvs.get(code)?.cards ?? []).map((c) => [c.collector_number, c]));
    const itOf = (c) => itByCN.get(c.collector_number) ?? null;

    // Entities available in this set (English)
    const entities = new Map();
    for (const ch of characters) entities.set(`character:${ch.id}`, { ...ch, id: `character:${ch.id}`, kind: 'character', subkind: ch.kind ?? null, curated: true, shortName: ch.name.split(/[ ,]/)[0] });
    const autoChars = [...autoByBase.values()].map((a) => ({ ...a, cardIds: cards.filter((c) => (c.faces ?? [c]).some((f) => a.cardNames.includes(f.name))).map((c) => c.id) }));
    for (const a of autoChars) entities.set(`character:${a.id}`, { id: `character:${a.id}`, kind: 'character', curated: false, name: a.name, alias: a.alias, cardNames: a.cardNames, summary: null, bio: null, sources: [], relations: [] });
    const scopedFactions = factions;
    for (const f of factions) entities.set(`faction:${f.id}`, { ...f, id: `faction:${f.id}`, kind: 'faction', subkind: f.kind ?? null, curated: true, shortName: f.name.replace(/^the /, '') });
    const scopedLocations = locations.filter((l) => set.planes.includes(l.plane) || set.locations.includes(l.id));
    for (const l of locations) entities.set(`location:${l.id}`, { ...l, id: `location:${l.id}`, kind: 'location', curated: true });
    for (const ev of set.events) entities.set(`event:${ev.id}`, { ...ev, id: `event:${ev.id}`, kind: 'event', curated: true, sources: ev.sources ?? set.sources });
    entities.set(`event:${code}-story-spotlight`, { id: `event:${code}-story-spotlight`, kind: 'event', curated: true, storySpotlight: true, ...TEXT.en.spotlightEvent(set.name), sources: set.sources });
    for (const p of planes) entities.set(`plane:${p.id}`, { ...p, id: `plane:${p.id}`, kind: 'plane', curated: true });

    // The same entities with Italian text
    const entitiesIt = new Map();
    for (const [id, e] of entities) {
      const key = id.slice(id.indexOf(':') + 1);
      let t = {};
      if (e.kind === 'character' && e.curated) {
        const it = itCharacters[key] ?? {};
        const name = it.name ?? e.name;
        t = { name, ref: name, summary: it.summary ?? e.summary, bio: it.bio ?? e.bio, shortName: name.split(/[ ,]/)[0], relations: (e.relations ?? []).map((r) => ({ ...r, note: r.note ? (it.notes?.[r.to] ?? r.note) : r.note })) };
      } else if (e.kind === 'character') {
        const a = autoByBase.get(e.alias);
        const name = a ? autoNameIt(a) : e.name;
        t = { name, ref: name, cardNames: e.cardNames.map((n) => itNameOf.get(n) ?? n) };
      } else if (e.kind === 'faction' || e.kind === 'location') {
        const it = (e.kind === 'faction' ? itFactions : itLocations)[key];
        if (it) t = { name: cap(it.n), ref: it.n, d: it.d, shortName: cap(stripArticle(it.n)), description: it.description };
      } else if (e.kind === 'event') {
        const ev = e.storySpotlight ? TEXT.it.spotlightEvent(set.name) : setIt.events.find((x) => x.id === key) ?? e;
        t = { name: ev.name, text: ev.text, ref: lowerFirst(ev.name) };
      } else if (e.kind === 'plane') t = { ...planeByIdIt[key] };
      entitiesIt.set(id, { ...e, ...t });
    }

    const planesOfL = (byId) => (s) => s.planes.map((p) => byId[p]).filter(Boolean);
    const ctx = { set, kb, entities, autoChars, factions: scopedFactions, locations: scopedLocations, planeById: kb.planeById, planesOf: planesOfL(kb.planeById) };
    const ctxIt = { ...ctx, set: setIt, entities: entitiesIt, planeById: planeByIdIt, planesOf: planesOfL(planeByIdIt) };
    const CTX = { en: ctx, it: ctxIt };
    const linksById = new Map(cards.map((c) => [c.id, linkCard(c, ctx)]));
    // Every card is connected to its set's characters (inferred where nothing closer exists).
    storyContext(cards, linksById, ctx);
    const views = { en: new Map(cards.map((c) => [c.id, englishView(c)])), it: new Map(cards.map((c) => [c.id, italianView(c, itOf(c))])) };
    const related = { en: relate(cards, linksById, ctx), it: relate(cards, linksById, ctxIt, 10, 'it', (id) => views.it.get(id).name) };

    // Events → card ids; warn about curated card names that are not in the set
    const cardByName = new Map(); for (const c of cards) { cardByName.set(c.name, c.id); for (const f of c.faces ?? []) cardByName.set(f.name, c.id); }
    for (const ev of set.events) for (const n of ev.cards ?? []) if (!cardByName.has(n) && !n.includes('\u2019')) report.warnings.push(`${code}: event ${ev.id} names card not in set: ${n}`);

    // Card records, in both languages from one set of decisions
    const fetchedOn = inv.fetched_at.slice(0, 10);
    const outCards = { en: [], it: [] };
    for (const c of cards) {
      const links = linksById.get(c.id);
      const claims = Object.fromEntries(LANGS.map((l) => [l, narrate(c, links, CTX[l], l, views[l].get(c.id))]));
      const rel = Object.fromEntries(LANGS.map((l) => [l, related[l].get(c.id)]));
      const itc = itOf(c);
      const content = { claims: claims.en, rel: rel.en, links, it: { claims: claims.it, rel: rel.it, card: itc ? [itc.printed_name, itc.printed_type_line, itc.printed_text, itc.flavor_text, itc.image] : null } };
      const h = hash(content);
      const rec = ledger.records[c.id] ?? { published: TODAY, revision: 0, history: [] };
      if (rec.hash !== h) { rec.revision += 1; rec.updated = TODAY; rec.hash = h; rec.history = [...(rec.history ?? []), { revision: rec.revision, date: TODAY, hash: h }].slice(-20); }
      ledger.records[c.id] = rec;
      const usedSources = [...new Set(claims.en.flatMap((x) => x.sources))].filter((s) => s !== `card-${c.id}`);
      const verified = usedSources.every((s) => sourceById.get(s)?.verified) ? fetchedOn : null;
      const meta = { published: rec.published, updated: rec.updated ?? rec.published, story_sources_verified: verified, card_data_verified: fetchedOn, revision: `${c.id}@${rec.revision}`, content_hash: h, history: rec.history.map(({ revision, date }) => ({ revision, date })) };
      const base = {
        id: c.id, set: code, collector_number: c.collector_number, layout: c.layout, mana_cost: c.mana_cost, rarity: c.rarity,
        power: c.power, toughness: c.toughness, loyalty: c.loyalty, defense: c.defense, colors: c.colors,
        artist: c.artist, watermark: c.watermark, story_spotlight: c.story_spotlight,
        alternate_entries: alternates.get(c.collector_number) ?? [],
        entities: links.map((l) => ({ id: l.entity, role: l.role, classification: l.cls, basis: l.how })),
      };
      const enFaces = c.faces ? c.faces.map((f) => ({ name: f.name, mana_cost: f.mana_cost, type_line: f.type_line, oracle_text: f.oracle_text, flavor_text: f.flavor_text, power: f.power, toughness: f.toughness, loyalty: f.loyalty, defense: f.defense, image: f.image })) : null;
      const src = { ...cardSource(c, set.name), verified: fetchedOn };
      const v = views.it.get(c.id);
      const itFaces = c.faces ? c.faces.map((f, i) => { const it = itc?.faces?.[i] ?? {}; return { name: v.faces[i].name, name_en: f.name, mana_cost: f.mana_cost, type_line: it.printed_type_line ?? f.type_line, oracle_text: it.printed_text ?? f.oracle_text, flavor_text: it.flavor_text ?? f.flavor_text, power: f.power, toughness: f.toughness, loyalty: f.loyalty, defense: f.defense, image: it.image ?? f.image }; }) : null;
      const recs = {
        en: { ...base, name: c.name, type_line: c.type_line, oracle_text: c.oracle_text, flavor_text: c.flavor_text, image: c.image, faces: enFaces, source: src },
        it: {
          ...base, name: v.name, name_en: c.name, print_language: itc ? 'it' : 'en',
          type_line: itc?.printed_type_line ?? (c.faces && itFaces ? itFaces.map((f) => f.type_line).join(' // ') : c.type_line),
          oracle_text: itc?.printed_text ?? c.oracle_text, flavor_text: itc?.flavor_text ?? c.flavor_text,
          image: itc?.image ?? itFaces?.[0]?.image ?? c.image, faces: itFaces,
          source: { ...src, title: `${v.name} (${set.name} #${c.collector_number}) \u2014 testo ufficiale della carta`, type: 'carta ufficiale', url: itc?.scryfall_uri ?? c.scryfall_uri, note: itc ? 'Stampa italiana, ottenuta tramite Scryfall, che riproduce i dati ufficiali delle carte.' : 'Nessuna stampa italiana disponibile: testo inglese, ottenuto tramite Scryfall.' },
        },
      };
      for (const l of LANGS) {
        outCards[l].push({ ...recs[l], narrative: { claims: claims[l] }, evidence: { has_inferred: claims[l].some((x) => x.cls === 'inferred'), has_gaps: claims[l].some((x) => x.cls === 'undocumented') }, related: rel[l], meta });
      }
      out.en.search.push([c.name, code, c.id.slice(code.length + 1)]);
      out.it.search.push(v.name !== c.name ? [v.name, code, c.id.slice(code.length + 1), c.name] : [c.name, code, c.id.slice(code.length + 1)]);
      // Both languages must make the same claims and the same links.
      const sig = (x) => `${x.id}|${x.cls}|${x.sources.join(',')}|${x.entities.join(',')}|${!!x.basis}`;
      if (claims.en.map(sig).join('\n') !== claims.it.map(sig).join('\n')) report.errors.push(`${c.id}: Italian claims do not match English claims`);
      if (rel.en.map((r) => `${r.card}|${r.type}`).join() !== rel.it.map((r) => `${r.card}|${r.type}`).join()) report.errors.push(`${c.id}: Italian related cards differ`);
      for (const l of LANGS) for (const x of claims[l]) if (TXT(x.text) || TXT(x.basis)) report.errors.push(`${x.id} (${l}): malformed text: ${x.text.slice(0, 80)}`);
      for (const l of LANGS) for (const r of rel[l]) if (TXT(r.explanation) || TXT(r.label)) report.errors.push(`${c.id} (${l}): malformed relation text: ${r.explanation.slice(0, 80)}`);
    }

    // Entities referenced by this set (self-contained export, spec §6.2)
    const refIds = new Set([
      ...outCards.en.flatMap((c) => c.entities.map((e) => e.id)),
      ...outCards.en.flatMap((c) => c.narrative.claims.flatMap((x) => x.entities)),
      ...Object.keys(set.characters).map((id) => `character:${id}`), ...Object.keys(set.factions).map((id) => `faction:${id}`),
      ...set.locations.map((id) => `location:${id}`), ...set.events.map((e) => `event:${e.id}`), ...set.planes.map((p) => `plane:${p}`),
      ...set.events.flatMap((e) => [...(e.characters ?? []).map((x) => `character:${x}`), ...(e.locations ?? []).map((x) => `location:${x}`)]),
    ]);
    if (outCards.en.some((c) => c.story_spotlight)) refIds.add(`event:${code}-story-spotlight`);
    for (const id of [...refIds]) if (id.startsWith('character:') && charById.has(id.slice(10))) for (const r of charById.get(id.slice(10)).relations ?? []) refIds.add(`character:${r.to}`);
    for (const id of [...refIds]) if (id.startsWith('character:') && charById.has(id.slice(10))) for (const a of charById.get(id.slice(10)).affiliations ?? []) refIds.add(`faction:${a}`);
    const appearances = (eid) => outCards.en.filter((c) => c.entities.some((e) => e.id === eid && e.role !== 'context')).map((c) => c.id);

    const setHash = hash({ set, it: kIt ?? null, n: outCards.en.length, rt: LANGS.map((l) => RT[l].sets.get(code) ?? null) });
    const srec = ledger.records[`set:${code}`] ?? { published: TODAY, revision: 0, history: [] };
    if (srec.hash !== setHash) { srec.revision += 1; srec.updated = TODAY; srec.hash = setHash; srec.history = [...(srec.history ?? []), { revision: srec.revision, date: TODAY, hash: setHash }].slice(-20); }
    ledger.records[`set:${code}`] = srec;

    for (const lang of LANGS) {
      const E = CTX[lang].entities; const SL = S[lang];
      const pick = (kind) => [...refIds].filter((id) => id.startsWith(`${kind}:`) && E.has(id)).map((id) => E.get(id));
      const charsOut = pick('character').map((e) => ({ id: e.id, name: e.name, curated: e.curated, aliases: e.aliases ?? [], summary: e.summary ?? null, biography: e.bio ?? null, plane: e.plane ? `plane:${e.plane}` : null, kind: e.subkind ?? null, affiliations: (e.affiliations ?? []).map((a) => `faction:${a}`), relations: (e.relations ?? []).map((r) => ({ to: `character:${r.to}`, type: r.type, note: r.note ?? null })), role_in_set: SL.characters[e.id.slice(10)] ?? null, card_names: e.cardNames ?? undefined, appearances_in_set: appearances(e.id), sources: e.sources ?? [], retelling: e.curated ? retelling(lang, 'characters', e.id.slice(10), null) : null }));
      const setRetelling = retelling(lang, 'sets', code, code);
      const factionsOut = pick('faction').map((e) => ({ id: e.id, name: e.name, kind: e.subkind ?? null, plane: e.plane ? `plane:${e.plane}` : null, description: e.description, watermarks: e.match.watermarks ?? [], role_in_set: SL.factions[e.id.slice(8)] ?? null, appearances_in_set: appearances(e.id), sources: e.sources }));
      const locationsOut = pick('location').map((e) => ({ id: e.id, name: e.name, plane: `plane:${e.plane}`, description: e.description, appearances_in_set: appearances(e.id), sources: e.sources }));
      const eventsOut = SL.events.map((ev, i) => ({ id: `event:${ev.id}`, name: ev.name, order: i + 1, description: ev.text, characters: (ev.characters ?? []).map((x) => `character:${x}`), locations: (ev.locations ?? []).map((x) => `location:${x}`), cards: [...new Set((ev.cards ?? []).map((n) => cardByName.get(n)).filter(Boolean))], sources: ev.sources ?? set.sources }));
      if (refIds.has(`event:${code}-story-spotlight`)) { const sp = TEXT[lang].spotlightEvent(set.name); eventsOut.push({ id: `event:${code}-story-spotlight`, name: sp.name, order: null, description: sp.text, characters: [], locations: [], cards: outCards[lang].filter((c) => c.story_spotlight).map((c) => c.id), sources: set.sources }); }
      const planesOut = set.planes.map((p) => CTX[lang].planeById[p]).filter(Boolean).map((p) => ({ id: `plane:${p.id}`, name: p.name, summary: p.summary, description: p.description, sources: p.sources }));
      // Explicit entity relationships (spec §2.8)
      const relationships = [
        ...charsOut.flatMap((c) => c.relations.filter((r) => refIds.has(r.to)).map((r) => ({ from: c.id, to: r.to, type: `character_${r.type}`, explanation: r.note, classification: 'documented', sources: c.sources }))),
        ...charsOut.flatMap((c) => c.affiliations.map((f) => ({ from: c.id, to: f, type: 'belongs_to_faction', explanation: null, classification: 'documented', sources: c.sources }))),
        ...eventsOut.flatMap((e) => [...e.characters.map((c) => ({ from: c, to: e.id, type: 'participates_in', explanation: null, classification: 'documented', sources: e.sources })), ...e.locations.map((l) => ({ from: e.id, to: l, type: 'occurs_at', explanation: null, classification: 'documented', sources: e.sources }))]),
        ...locationsOut.map((l) => ({ from: l.id, to: l.plane, type: 'located_on', explanation: null, classification: 'documented', sources: l.sources })),
      ];
      const allSourceIds = new Set([...(setRetelling?.cited ?? []), ...charsOut.flatMap((c) => c.retelling?.cited ?? []), ...set.sources, ...planesOut.flatMap((p) => p.sources), ...charsOut.flatMap((c) => c.sources), ...factionsOut.flatMap((f) => f.sources), ...locationsOut.flatMap((l) => l.sources), ...eventsOut.flatMap((e) => e.sources), ...outCards[lang].flatMap((c) => c.narrative.claims.flatMap((x) => x.sources))]);
      const sourcesOut = [...allSourceIds].filter((s) => !s.startsWith('card-')).map((s) => (sourceById.has(s) ? localizeSource({ id: s, ...sourceById.get(s) }, lang, setNameOf) : (lang === 'en' && report.errors.push(`${code}: unknown source ${s}`), null))).filter(Boolean);

      const exportDoc = {
        schema_version: config.schemaVersion, api_version: config.apiVersion, language: lang, generated_at: NOW,
        set: {
          id: `set:${code}`, code, name: set.name, released_at: set.released_at, set_type: set.set_type, kind: set.kind,
          planes: set.planes.map((p) => `plane:${p}`), status: set.status, headline: SL.headline,
          overview: SL.overview.map((text, i) => ({ id: `set:${code}#${i + 1}`, text, classification: set.status === 'stub' ? 'undocumented' : 'documented', sources: set.sources })),
          setting: SL.setting, retelling: setRetelling, card_count: outCards[lang].length, printed_size: set.printed_size, entries_assessed: assessed,
          characters: Object.entries(SL.characters).map(([id, role]) => ({ id: `character:${id}`, role })),
          factions: Object.entries(SL.factions).map(([id, role]) => ({ id: `faction:${id}`, role })),
          locations: set.locations.map((id) => `location:${id}`), events: eventsOut.map((e) => e.id), sources: set.sources,
          card_inventory_source: inv.source, card_inventory_retrieved: inv.fetched_at,
          ...(lang === 'it' ? { italian_prints_source: itInvs.get(code)?.source ?? null, italian_prints_retrieved: itInvs.get(code)?.fetched_at ?? null, italian_prints: outCards.it.filter((c) => c.print_language === 'it').length } : {}),
          meta: { published: srec.published, updated: srec.updated ?? srec.published, story_sources_verified: null, card_data_verified: fetchedOn, revision: `set:${code}@${srec.revision}`, history: srec.history.map(({ revision, date }) => ({ revision, date })) },
        },
        planes: planesOut, characters: charsOut, factions: factionsOut, locations: locationsOut, events: eventsOut,
        relationships, sources: sourcesOut, cards: outCards[lang],
      };

      // ---- Publication checks (spec §9) ----
      const ids = new Set(outCards[lang].map((c) => c.id));
      if (ids.size !== outCards[lang].length) report.errors.push(`${code}: duplicate card ids`);
      for (const c of outCards[lang]) {
        if (!c.narrative.claims.length) report.errors.push(`${c.id}: no narrative`);
        for (const x of c.narrative.claims) {
          if (!['documented', 'inferred', 'undocumented'].includes(x.cls)) report.errors.push(`${x.id}: unclassified claim`);
          if (x.cls === 'documented' && !x.sources.length) report.errors.push(`${x.id}: documented claim without source`);
          if (x.cls === 'inferred' && !x.basis) report.errors.push(`${x.id}: inferred claim without stated basis`);
        }
        if (c.related.length > 10) report.errors.push(`${c.id}: more than 10 related cards`);
        for (const r of c.related) if (!ids.has(r.card)) report.errors.push(`${c.id}: related card outside the set: ${r.card}`);
        for (const e of c.entities) if (!refIds.has(e.id)) report.errors.push(`${c.id}: entity missing from export: ${e.id}`);
      }
      if (lang === 'en') for (const id of refIds) if (!entities.has(id)) report.errors.push(`${code}: referenced entity not defined: ${id}`);
      for (const [kind, list] of [['plane', planesOut], ['character', charsOut], ['faction', factionsOut], ['location', locationsOut], ['event', eventsOut]]) for (const e of list) if (!e.id.startsWith(`${kind}:`)) report.errors.push(`${code}: malformed ${kind} id ${e.id}`);

      // One card record per line, so the export stays readable and diffable.
      const { cards: cardLines, ...head } = exportDoc;
      await writeFile(`dist/data/${lang}/sets/${code}.json`, `${JSON.stringify(head).slice(0, -1)},"cards":[\n${cardLines.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`);
      // Cover card for set tiles: a Story Spotlight, else a card showing a known character, else the first mythic.
      const oc = outCards[lang];
      const cover = oc.find((c) => c.story_spotlight && c.image) ?? oc.find((c) => c.image && c.entities.some((e) => e.role === 'depicts' && e.id.startsWith('character:') && !e.id.startsWith('character:auto-'))) ?? oc.find((c) => c.rarity === 'mythic' && c.image) ?? oc.find((c) => c.image);
      out[lang].sets.push({ cover: cover ? { id: cover.id, name: cover.name, image: cover.image } : null, code, name: set.name, released_at: set.released_at, set_type: set.set_type, kind: set.kind, planes: set.planes, status: set.status, headline: SL.headline, card_count: outCards[lang].length, icon: pathOnly(inv.icon_svg), ...(lang === 'it' ? { italian_prints: outCards.it.filter((c) => c.print_language === 'it').length } : {}) });
    }
    const oc = outCards.en;
    const stats = { cards: oc.length, inferred: oc.filter((c) => c.evidence.has_inferred).length, with_relations: oc.filter((c) => c.related.length).length, alternates: [...alternates.values()].flat().length, italian_prints: outCards.it.filter((c) => c.print_language === 'it').length };
    report.sets.push({ code, name: set.name, status: set.status, ...stats });
    for (const p of set.planes) { if (!planeSets.has(p)) planeSets.set(p, []); planeSets.get(p).push(code); }
  }

  // KB sets without inventory
  for (const code of setKb.keys()) if (!invs.some((i) => i.set.code === code)) report.warnings.push(`knowledge base has set ${code} but no card inventory (not released yet, excluded, or not fetched)`);

  for (const lang of LANGS) {
    const byId = lang === 'it' ? planeByIdIt : kb.planeById;
    const index = {
      schema_version: config.schemaVersion, api_version: config.apiVersion, language: lang, languages: LANGS, generated_at: NOW,
      scope: { min_release_date: config.minReleaseDate, set_types: config.setTypes, excluded: config.excludedSets },
      planes: planes.filter((p) => planeSets.has(p.id)).map((p) => ({ id: p.id, name: byId[p.id].name, color: p.color, summary: byId[p.id].summary, description: byId[p.id].description, sources: p.sources, sets: planeSets.get(p.id) })),
      sets: [...out[lang].sets].reverse(),
      totals: { sets: out[lang].sets.length, cards: out[lang].search.length },
    };
    // Plane retellings, loaded by the plane pages.
    await mkdir(`dist/data/${lang}/planes`, { recursive: true });
    for (const p of index.planes) {
      const r = retelling(lang, 'planes', p.id, null);
      p.retelling = !!r;
      if (!r) continue;
      const sources = r.cited.filter((s) => sourceById.has(s)).map((s) => localizeSource({ id: s, ...sourceById.get(s) }, lang, setNameOf));
      await writeFile(`dist/data/${lang}/planes/${p.id}.json`, JSON.stringify({ id: `plane:${p.id}`, language: lang, retelling: r, sources }));
    }
    await writeFile(`dist/data/${lang}/index.json`, JSON.stringify(index));
    await writeFile(`dist/data/${lang}/search.json`, JSON.stringify({ cards: out[lang].search }));
  }
  await writeFile('dist/data/validation.json', JSON.stringify(report, null, 1));
  await writeFile('ledger.json', JSON.stringify(ledger));
  for (const f of await readdir('site')) await cp(`site/${f}`, `dist/${f}`, { recursive: true });

  const t = report.sets.reduce((a, s) => ({ cards: a.cards + s.cards, inferred: a.inferred + s.inferred, rel: a.rel + s.with_relations, it: a.it + s.italian_prints }), { cards: 0, inferred: 0, rel: 0, it: 0 });
  console.log(`Built ${report.sets.length} sets in ${LANGS.join(' + ')}, ${t.cards} cards (${t.inferred} with inferred content, ${t.rel} with related cards, ${t.it} with an Italian printing).`);
  console.log(`Warnings: ${report.warnings.length}. Errors: ${report.errors.length}.`);
  for (const e of report.errors.slice(0, 20)) console.log('  ERROR', e);
  for (const w of report.warnings.slice(0, 10)) console.log('  WARN', w);
  if (report.errors.length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
