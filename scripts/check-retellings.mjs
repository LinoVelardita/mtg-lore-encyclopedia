// Checks the retellings in kb/retellings (format: kb/retellings/README.md).
// Usage: node scripts/check-retellings.mjs [file.md ...]   (no files = all)
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { staticSources } from '../kb/sources.mjs';
import { planes } from '../kb/planes.mjs';
import { characters } from '../kb/characters.mjs';

const ROOT = 'kb/retellings';
const setFiles = await readdir('kb/sets');
const setKb = new Map();
for (const f of setFiles) for (const s of (await import(`../kb/sets/${f}`)).default) setKb.set(s.code, s);
const sourceIds = new Set([...staticSources.map((s) => s.id), ...[...setKb.keys()].map((c) => `story-${c}`)]);
const planeIds = new Set(planes.map((p) => p.id));
const charIds = new Set(characters.map((c) => c.id));

const norm = (s) => String(s ?? '').normalize('NFKC').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const inv = new Map();
async function cardsOf(code, lang) {
  const key = `${lang}:${code}`;
  if (!inv.has(key)) {
    const p = lang === 'it' ? `cache/inventory-it/${code}.json` : `cache/inventory/${code}.json`;
    const en = JSON.parse(await readFile(`cache/inventory/${code}.json`, 'utf8')).cards;
    const it = lang === 'it' && existsSync(p) ? JSON.parse(await readFile(p, 'utf8')).cards : [];
    const itByCn = new Map(it.map((c) => [c.collector_number, c]));
    const byName = new Map();
    // Promo printings are not encyclopedia entries (the build leaves them out), so they cannot be referenced.
    for (const c of en) {
      if (c.promo) continue;
      const flav = [];
      const itc = itByCn.get(c.collector_number);
      if (lang === 'it') { if (itc?.flavor_text) flav.push(itc.flavor_text); for (const f of itc?.faces ?? []) if (f.flavor_text) flav.push(f.flavor_text); }
      else { if (c.flavor_text) flav.push(c.flavor_text); for (const f of c.faces ?? []) if (f.flavor_text) flav.push(f.flavor_text); }
      const names = [c.name, ...(c.faces ?? []).map((f) => f.name)];
      for (const n of names) {
        const e = byName.get(norm(n)) ?? { name: c.name, flavors: new Set() };
        for (const f of flav) e.flavors.add(norm(f.replace(/\*/g, '')));
        byName.set(norm(n), e);
      }
    }
    inv.set(key, byName);
  }
  return inv.get(key);
}

async function listAll() {
  const out = [];
  for (const lang of ['en', 'it']) for (const kind of ['sets', 'planes', 'characters']) {
    const d = join(ROOT, lang, kind);
    if (existsSync(d)) for (const f of await readdir(d)) if (f.endsWith('.md')) out.push(join(d, f));
  }
  return out;
}

async function check(file) {
  const errors = [], warnings = [];
  const kind = basename(dirname(file));
  const lang = basename(dirname(dirname(file)));
  const id = basename(file, '.md');
  if (!['en', 'it'].includes(lang)) errors.push(`language folder must be en or it, not ${lang}`);
  if (kind === 'sets' && !setKb.has(id)) errors.push(`unknown set code ${id}`);
  if (kind === 'planes' && !planeIds.has(id)) errors.push(`unknown plane id ${id}`);
  if (kind === 'characters' && !charIds.has(id)) errors.push(`unknown character id ${id}`);
  const text = await readFile(file, 'utf8');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) errors.push('missing front matter');
  const body = fm ? text.slice(fm[0].length) : text;
  const fmSources = fm?.[1].match(/^sources:\s*\[(.*)\]\s*$/m)?.[1].split(',').map((s) => s.trim().replace(/^@/, '')).filter(Boolean) ?? [];
  if (!fmSources.length) errors.push('front matter has no sources');
  for (const s of fmSources) if (!sourceIds.has(s)) errors.push(`unknown source id in front matter: ${s}`);

  const blocks = body.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  let words = 0;
  const refs = new Set(), cites = new Set();
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (/^## /.test(b)) { if (b.includes('\n')) errors.push(`heading must be alone in its block: ${b.slice(0, 60)}`); continue; }
    if (/^#(?!#)|^###/.test(b)) errors.push(`only ## headings are allowed: ${b.slice(0, 60)}`);
    if (/\*\*|__|^\s*[-*] |\]\(/m.test(b)) errors.push(`no Markdown formatting, lists or links: ${b.slice(0, 60)}`);
    for (const m of b.matchAll(/\[@([^\]]+)\]/g)) for (const s of m[1].split(',').map((x) => x.trim().replace(/^@/, ''))) { cites.add(s); if (!sourceIds.has(s)) errors.push(`unknown source id: ${s}`); }
    for (const m of b.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
      let ref = m[1].trim(), code = kind === 'sets' ? id : null;
      const pm = ref.match(/^([a-z0-9]{3,4}):(.+)$/);
      if (pm) { code = pm[1]; ref = pm[2].trim(); }
      if (!code) { errors.push(`card reference needs a set code here: [[${m[1]}]]`); continue; }
      if (!setKb.has(code)) { errors.push(`unknown set code in [[${m[1]}]]`); continue; }
      const card = (await cardsOf(code, lang)).get(norm(ref));
      if (!card) errors.push(`card not found in ${code}: ${ref}`);
      refs.add(`${code}:${card?.name ?? ref}`);
    }
    if (/^>/.test(b)) {
      const lines = b.split('\n');
      const attr = lines.findIndex((l) => /^[—–-]\s*\[\[/.test(l));
      if (attr < 1) { errors.push(`quote without a "— [[Card]]" line: ${b.slice(0, 60)}`); continue; }
      const quote = lines.slice(0, attr).map((l) => l.replace(/^>\s?/, '')).join('\n');
      const am = lines[attr].match(/\[\[([^\]|]+)/);
      let ref = am[1].trim(), code = kind === 'sets' ? id : null;
      const pm = ref.match(/^([a-z0-9]{3,4}):(.+)$/);
      if (pm) { code = pm[1]; ref = pm[2].trim(); }
      const card = code && setKb.has(code) ? (await cardsOf(code, lang)).get(norm(ref)) : null;
      const q = norm(quote.replace(/\*/g, ''));
      if (card && ![...card.flavors].some((f) => f === q || f.includes(q))) errors.push(`quote does not match the ${lang} flavor text of ${ref}: ${quote.slice(0, 70)}`);
      continue;
    }
    if (/^## /.test(b)) continue;
    words += b.replace(/\[@[^\]]+\]/g, '').replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').split(/\s+/).filter(Boolean).length;
    if (!/\[@[^\]]+\]\s*$/.test(b)) warnings.push(`paragraph does not end with a citation: ${b.slice(0, 70)}`);
    if (/[“"«][^”"»]{12,}[”"»]/.test(b.replace(/\[\[[^\]]+\]\]/g, ''))) warnings.push(`quoted speech outside a flavor-text quote (no invented dialogue): ${b.match(/[“"«][^”"»]{12,}[”"»]/)[0].slice(0, 70)}`);
  }
  return { file, lang, kind, id, words, refs, cites, errors, warnings };
}

const files = process.argv.slice(2).length ? process.argv.slice(2) : await listAll();
const results = [];
for (const f of files) results.push(await check(f));
// The two languages of a text should use the same cards and sources.
const byKey = new Map(results.map((r) => [`${r.lang}/${r.kind}/${r.id}`, r]));
for (const r of results) {
  const other = byKey.get(`${r.lang === 'en' ? 'it' : 'en'}/${r.kind}/${r.id}`) ?? (existsSync(join(ROOT, r.lang === 'en' ? 'it' : 'en', r.kind, `${r.id}.md`)) ? await check(join(ROOT, r.lang === 'en' ? 'it' : 'en', r.kind, `${r.id}.md`)) : null);
  if (!other) { r.warnings.push(`no ${r.lang === 'en' ? 'Italian' : 'English'} version yet`); continue; }
  const miss = [...r.refs].filter((x) => !other.refs.has(x));
  if (miss.length) r.warnings.push(`cards not referenced in the other language: ${miss.join('; ')}`);
}
let bad = 0;
for (const r of results) {
  console.log(`${r.errors.length ? 'FAIL' : 'ok  '} ${r.file}  ${r.words} words, ${r.refs.size} cards, ${r.cites.size} sources`);
  for (const e of r.errors) console.log(`    error: ${e}`);
  for (const w of r.warnings) console.log(`    warning: ${w}`);
  if (r.errors.length) bad++;
}
console.log(`${results.length} files, ${bad} with errors.`);
process.exit(bad ? 1 : 0);
