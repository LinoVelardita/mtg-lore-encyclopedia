// Italian printings for the bilingual site: for every set in cache/inventory,
// list the Italian prints through the Scryfall MCP server (search_cards with
// lang:it) and take their printed name, type line, text, flavor text and image
// from Scryfall's /cards/search (the MCP's JSON omits the printed_* fields).
// Matched to the English entries by collector number in the build.
//
// Usage: NODE_USE_ENV_PROXY=1 node scripts/fetch-italian.mjs [setCode ...]   (REFRESH=1 to re-download)
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { McpStdioClient } from './lib/mcp-client.mjs';

const API = 'https://api.scryfall.com';
const UA = 'MTGLoreEncyclopedia/0.1 (static build script)';
const MCP_ENTRY = 'vendor/scryfall-mcp/dist/index.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function http(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    await sleep(500 * 2 ** i);
  }
  throw new Error(`GET failed: ${url}`);
}

const face = (f) => ({
  name: f.name, printed_name: f.printed_name ?? null, printed_type_line: f.printed_type_line ?? null,
  printed_text: f.printed_text ?? null, flavor_text: f.flavor_text ?? null, image: f.image_uris?.normal ?? null,
});
const keep = (c) => ({
  collector_number: c.collector_number, name: c.name, printed_name: c.printed_name ?? null,
  printed_type_line: c.printed_type_line ?? null, printed_text: c.printed_text ?? null, flavor_text: c.flavor_text ?? null,
  image: c.image_uris?.normal ?? null, faces: c.card_faces ? c.card_faces.map(face) : null, scryfall_uri: c.scryfall_uri?.split('?')[0] ?? null,
});

async function main() {
  if (!existsSync(MCP_ENTRY)) throw new Error(`Scryfall MCP server not built (${MCP_ENTRY}); run npm run setup:mcp`);
  await mkdir('cache/inventory-it', { recursive: true });
  const only = process.argv.slice(2);
  const codes = (await readdir('cache/inventory')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((c) => !only.length || only.includes(c));
  const mcp = new McpStdioClient('node', [MCP_ENTRY], { env: { SCRYFALL_USER_AGENT: UA, LOG_LEVEL: 'error' } });
  await mcp.initialize();
  try {
    for (const code of codes) {
      const out = `cache/inventory-it/${code}.json`;
      if (!only.length && existsSync(out) && !process.env.REFRESH) { console.log(`  ${code} cached`); continue; }
      const listed = [];
      for (let page = 1; page < 40; page++) {
        const res = JSON.parse(await mcp.callTool('search_cards', { query: `set:${code} lang:it`, unique: 'prints', include_variations: true, include_extras: false, order: 'set', limit: 175, page, format: 'json' }));
        listed.push(...res.cards.map((c) => c.collector_number));
        if (!res.has_more) break;
      }
      const cards = [];
      if (listed.length) {
        let url = `${API}/cards/search?${new URLSearchParams({ q: `set:${code} lang:it`, unique: 'prints', include_variations: 'true', order: 'set' })}`;
        while (url) {
          const res = await http(url);
          if (!res) break;
          cards.push(...res.data.filter((c) => c.lang === 'it').map(keep));
          url = res.has_more ? res.next_page : null;
          await sleep(120);
        }
      }
      const inv = JSON.parse(await readFile(`cache/inventory/${code}.json`, 'utf8'));
      await writeFile(out, JSON.stringify({ fetched_at: new Date().toISOString(), source: 'Scryfall MCP server (search_cards lang:it) + Scryfall API /cards/search (printed fields)', set: code, cards }));
      console.log(`  ${code}: ${listed.length} Italian prints listed by MCP, ${cards.length} stored (${inv.cards.length} English prints)`);
    }
  } finally {
    mcp.close();
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
