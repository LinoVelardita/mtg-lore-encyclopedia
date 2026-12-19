// Retellings: literary versions of the documented story, written for the
// encyclopedia (format: kb/retellings/README.md). They are parsed into blocks
// whose inline parts are plain strings, card references and citations, so the
// site renders them without interpreting any markup.
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const KINDS = ['sets', 'planes', 'characters'];
export const normName = (s) => String(s ?? '').normalize('NFKC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

function inline(text) {
  const parts = [];
  let last = 0;
  for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[@([^\]]+)\]/g)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[3]) parts.push({ cite: m[3].split(',').map((x) => x.trim().replace(/^@/, '')).filter(Boolean) });
    else parts.push({ ref: m[1].trim(), ...(m[2] ? { text: m[2].trim() } : {}) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function parseRetelling(text) {
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  const title = fm?.[1].match(/^title:\s*(.+)$/m)?.[1].trim().replace(/^["']|["']$/g, '') || null;
  const sources = fm?.[1].match(/^sources:\s*\[(.*)\]\s*$/m)?.[1].split(',').map((s) => s.trim().replace(/^@/, '')).filter(Boolean) ?? [];
  const body = fm ? text.slice(fm[0].length) : text;
  const blocks = [];
  for (const b of body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)) {
    if (b.startsWith('## ')) { blocks.push({ type: 'heading', text: b.slice(3).trim() }); continue; }
    if (b.startsWith('>')) {
      const lines = b.split('\n');
      const at = lines.findIndex((l) => /^[—–-]\s*\[\[/.test(l));
      const quote = lines.slice(0, at < 0 ? lines.length : at).map((l) => l.replace(/^>\s?/, '')).join('\n').trim();
      const ref = at < 0 ? null : lines[at].match(/\[\[([^\]|]+)/)?.[1].trim() ?? null;
      blocks.push({ type: 'quote', text: quote, ref });
      continue;
    }
    blocks.push({ type: 'paragraph', parts: inline(b.replace(/\s*\n\s*/g, ' ')) });
  }
  return { title, sources, blocks };
}

export async function loadRetellings(root = 'kb/retellings') {
  const out = {};
  for (const lang of ['en', 'it']) {
    out[lang] = {};
    for (const kind of KINDS) {
      const m = new Map();
      const dir = `${root}/${lang}/${kind}`;
      if (existsSync(dir)) for (const f of (await readdir(dir)).filter((x) => x.endsWith('.md')).sort()) m.set(f.slice(0, -3), parseRetelling(await readFile(`${dir}/${f}`, 'utf8')));
      out[lang][kind] = m;
    }
  }
  return out;
}

// Resolves card references to card ids and names in the reader's language.
// `cardOf(code, name)` returns { id, name } or null; `code` is the default set.
// Typographic apostrophes and quotation marks for display (the source files may use straight ones).
const typo = (t) => (t == null ? t : t.replace(/(\p{L})'/gu, '$1\u2019').replace(/(^|[\s(\u2014])'(?=\p{L})/gu, '$1\u2018').replace(/'/g, '\u2019').replace(/"([^"\n]+)"/g, '\u201c$1\u201d'));

export function resolveRetelling(doc, code, cardOf, warn) {
  const card = (ref) => {
    const m = ref.match(/^([a-z0-9]{3,4}):(.+)$/);
    const c = m ? cardOf(m[1], m[2].trim()) : code ? cardOf(code, ref) : null;
    if (!c) warn(`card reference not found: [[${ref}]]`);
    return c;
  };
  const cites = new Set(doc.sources);
  const blocks = doc.blocks.map((b) => {
    if (b.type === 'quote') { const c = b.ref ? card(b.ref) : null; return { type: 'quote', text: b.text, card: c?.id ?? null, card_name: c?.name ?? null, image: c?.image ?? null }; }
    if (b.type === 'heading') return { type: 'heading', text: typo(b.text) };
    if (b.type !== 'paragraph') return b;
    return {
      type: 'paragraph',
      parts: b.parts.map((p) => {
        if (typeof p === 'string') return typo(p);
        if (p.cite) { for (const s of p.cite) cites.add(s); return p; }
        const c = card(p.ref);
        return c ? { card: c.id, text: p.text != null ? typo(p.text) : c.name, ...(code && c.id.startsWith(`${code}-`) ? {} : { image: c.image }) } : typo(p.text ?? p.ref.replace(/^[a-z0-9]{3,4}:/, ''));
      }),
    };
  });
  return { title: typo(doc.title), sources: doc.sources, blocks, cited: [...cites] };
}
