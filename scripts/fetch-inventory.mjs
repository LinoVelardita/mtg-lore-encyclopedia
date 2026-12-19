// Steps 1–2 of the production process (Data Platform spec §7): identify eligible
// sets and retrieve their official card inventory.
//
// Card data source: the Scryfall MCP server (vendor/scryfall-mcp, from
// github.com/bmurdock/scryfall-mcp), called over stdio:
//   - search_sets   → which sets exist (type, release date)
//   - search_cards  → every card entry of a set (unique=prints, with variations)
// The MCP's JSON output omits the fields that carry narrative information
// (flavor text, artist, watermark, Story Spotlight, per-face text), so each
// entry is then completed from Scryfall's /cards/collection endpoint, matched
// by set code + collector number. Set metadata (printed size, icon) comes from
// Scryfall's /sets endpoint.
//
// Usage: node scripts/fetch-inventory.mjs [setCode ...]   (no args = all eligible sets)
//        REFRESH=1 to re-download cached sets.

import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { config } from './lib/config.mjs';
import { McpStdioClient } from './lib/mcp-client.mjs';

const API = 'https://api.scryfall.com';
const UA = 'MTGLoreEncyclopedia/0.1 (static build script)';
const HEADERS = { 'User-Agent': UA, Accept: 'application/json' };
const MCP_ENTRY = 'vendor/scryfall-mcp/dist/index.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);

async function http(url, { method = 'GET', body, json = true, tries = 4 } = {}) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { method, headers: { ...HEADERS, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (res.ok) return json ? res.json() : res.text();
    if (res.status === 404) return null;
    await sleep(500 * 2 ** i);
  }
  throw new Error(`${method} failed: ${url}`);
}

const eligible = (s) => config.setTypes.includes(s.set_type) && !s.digital && s.released_at >= config.minReleaseDate && s.released_at <= today && !config.excludedSets[s.code];

const keepFace = (f) => ({
  name: f.name, mana_cost: f.mana_cost ?? '', type_line: f.type_line ?? '', oracle_text: f.oracle_text ?? '',
  flavor_text: f.flavor_text ?? null, power: f.power ?? null, toughness: f.toughness ?? null, loyalty: f.loyalty ?? null,
  defense: f.defense ?? null, colors: f.colors ?? null, watermark: f.watermark ?? null, artist: f.artist ?? null,
  image: f.image_uris?.normal ?? null,
});

// Full Scryfall card object → inventory record.
const keepCard = (c) => ({
  scryfall_id: c.id, name: c.name, layout: c.layout, collector_number: c.collector_number, released_at: c.released_at,
  mana_cost: c.mana_cost ?? c.card_faces?.[0]?.mana_cost ?? '', cmc: c.cmc,
  type_line: c.type_line ?? c.card_faces?.map((f) => f.type_line).join(' // '),
  oracle_text: c.oracle_text ?? null, flavor_text: c.flavor_text ?? null,
  power: c.power ?? null, toughness: c.toughness ?? null, loyalty: c.loyalty ?? null, defense: c.defense ?? null,
  colors: c.colors ?? c.card_faces?.[0]?.colors ?? [], color_identity: c.color_identity ?? [], rarity: c.rarity,
  artist: c.artist ?? null, watermark: c.watermark ?? null, story_spotlight: !!c.story_spotlight,
  frame_effects: c.frame_effects ?? [], border_color: c.border_color, full_art: !!c.full_art, promo: !!c.promo,
  variation: !!c.variation, booster: c.booster !== false, image: c.image_uris?.normal ?? null,
  faces: c.card_faces ? c.card_faces.map(keepFace) : null, scryfall_uri: c.scryfall_uri?.split('?')[0] ?? null,
  multiverse_ids: c.multiverse_ids ?? [],
});

// Parse the MCP search_sets text output: "1. **Name** (CODE)\n   Type: x | Released: d | Cards: n | Digital"
function parseSets(text) {
  const out = [];
  const re = /\*\*(.+?)\*\* \(([A-Z0-9]+)\)\s*\n\s*Type: ([a-z_]+)(?: \| Released: (\d{4}-\d{2}-\d{2}))? \| Cards: (\d+)( \| Digital)?/g;
  for (const m of text.matchAll(re)) out.push({ name: m[1], code: m[2].toLowerCase(), set_type: m[3], released_at: m[4] ?? null, card_count: +m[5], digital: !!m[6] });
  return out;
}

async function inventoryViaMcp(mcp, code) {
  const entries = [];
  for (let page = 1; page < 40; page++) {
    const text = await mcp.callTool('search_cards', { query: `set:${code}`, unique: 'prints', include_variations: true, include_extras: false, order: 'set', limit: 175, page, format: 'json' });
    const res = JSON.parse(text);
    entries.push(...res.cards.map((c) => ({ set: c.set, collector_number: c.collector_number, name: c.name })));
    if (!res.has_more) break;
  }
  return entries;
}

// Direct Scryfall API route, used only when the MCP server has not been built.
async function listSetsViaApi() {
  const res = await http(`${API}/sets`);
  return res.data.filter((s) => config.setTypes.includes(s.set_type) && s.released_at >= config.minReleaseDate)
    .map((s) => ({ name: s.name, code: s.code, set_type: s.set_type, released_at: s.released_at, card_count: s.card_count, digital: !!s.digital }));
}

async function inventoryViaApi(code) {
  const cards = [];
  let url = `${API}/cards/search?${new URLSearchParams({ q: `set:${code}`, unique: 'prints', include_variations: 'true', include_extras: 'false', order: 'set' })}`;
  while (url) {
    const res = await http(url);
    if (!res) break;
    cards.push(...res.data.map(keepCard));
    url = res.has_more ? res.next_page : null;
    await sleep(120);
  }
  return cards;
}

async function completeFromCollection(entries) {
  const full = [];
  for (let i = 0; i < entries.length; i += 75) {
    const batch = entries.slice(i, i + 75).map((e) => ({ set: e.set, collector_number: e.collector_number }));
    const res = await http(`${API}/cards/collection`, { method: 'POST', body: { identifiers: batch } });
    full.push(...(res?.data ?? []).map(keepCard));
    if (res?.not_found?.length) console.warn(`    not found in collection: ${res.not_found.length}`);
    await sleep(120);
  }
  return full;
}

async function main() {
  await mkdir('cache/inventory', { recursive: true });
  const viaMcp = existsSync(MCP_ENTRY) && !process.env.DIRECT_API;
  let mcp = null;
  if (viaMcp) {
    mcp = new McpStdioClient('node', [MCP_ENTRY], { env: { SCRYFALL_USER_AGENT: UA, LOG_LEVEL: 'error', NODE_ENV: 'production' } });
    const init = await mcp.initialize();
    console.log(`MCP server: ${init.serverInfo?.name} ${init.serverInfo?.version ?? ''}`);
  } else {
    console.warn(`Scryfall MCP server not built (${MCP_ENTRY} missing): using the Scryfall API directly. Run "npm run setup:mcp" to fetch through the MCP server.`);
  }
  const source = viaMcp
    ? 'Scryfall MCP server (inventory) + Scryfall API /cards/collection (lore fields); Scryfall mirrors official Wizards of the Coast card data'
    : 'Scryfall API (/sets, /cards/search); Scryfall mirrors official Wizards of the Coast card data';
  try {
    const sets = [];
    if (viaMcp) for (const type of config.setTypes) sets.push(...parseSets(await mcp.callTool('search_sets', { type, released_after: config.minReleaseDate })));
    else sets.push(...(await listSetsViaApi()));
    const targetsAll = sets.filter(eligible).sort((a, b) => a.released_at.localeCompare(b.released_at));
    await writeFile('cache/sets.json', JSON.stringify({ fetched_at: new Date().toISOString(), via: viaMcp ? 'scryfall-mcp search_sets' : 'Scryfall API /sets', all: sets, eligible: targetsAll.map((s) => s.code) }, null, 1));
    const only = process.argv.slice(2);
    const targets = only.length ? targetsAll.filter((s) => only.includes(s.code)) : targetsAll;
    console.log(`Eligible sets: ${targetsAll.length}. Fetching ${targets.length}.`);
    for (const s of targets) {
      const out = `cache/inventory/${s.code}.json`;
      if (!only.length && existsSync(out) && !process.env.REFRESH) { console.log(`  ${s.code} cached`); continue; }
      let listed, cards;
      if (viaMcp) { listed = await inventoryViaMcp(mcp, s.code); cards = await completeFromCollection(listed); }
      else { cards = await inventoryViaApi(s.code); listed = cards; }
      const meta = await http(`${API}/sets/${s.code}`);
      let icon = null;
      if (meta?.icon_svg_uri) { try { icon = await http(meta.icon_svg_uri.split('?')[0], { json: false }); } catch { icon = null; } }
      await writeFile(out, JSON.stringify({
        fetched_at: new Date().toISOString(), source,
        set: { code: s.code, name: s.name, set_type: s.set_type, released_at: s.released_at, card_count: s.card_count, printed_size: meta?.printed_size ?? null, block: meta?.block ?? null, parent_set_code: meta?.parent_set_code ?? null, scryfall_uri: meta?.scryfall_uri ?? null },
        icon_svg: icon,
        cards,
      }));
      console.log(`  ${s.code} ${s.name}: ${listed.length} listed, ${cards.length} stored`);
      await sleep(150);
    }
  } finally {
    mcp?.close();
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
