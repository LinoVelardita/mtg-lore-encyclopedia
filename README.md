# MTG lore encyclopedia

A comprehensive Magic: The Gathering lore encyclopedia, featuring individual card
entries, source-backed narratives, and interconnected stories across (almost) every
official set.

An unofficial, public encyclopedia of Magic: The Gathering story lore, built from
the specification in *MTG Lore Encyclopedia* (MVP). Scope: premier sets — core sets
and expansions sold as physical cards — released from 1 January 2010 onward.
Universes Beyond sets are excluded (see `scripts/lib/config.mjs`).

Navigation follows the spec: **planes → sets → cards**, with a simple search by
plane, set or card name. Every card printed in a set has its own entry
(reprints included); alternate-art versions are grouped on the entry they share a
name with.

The site is in **English and Italian**: the EN/IT switch in the header changes the
interface, the story text and the card data (the Italian printing's name, type, rules
and flavor text, and its image). The language is taken from `?lang=en|it`, then the
last choice, then the browser language. Card images are Scryfall's own images,
loaded from Scryfall and shown unaltered (never the art crop, which drops the artist
credit); where an image cannot load, the card is drawn as a text frame instead.

## Pipeline

```
npm run setup:mcp   # clone + build the Scryfall MCP server into vendor/scryfall-mcp
                    # (its lockfile pins two packages to a mirror; the script installs them from npmjs.org)
npm run fetch       # card inventory → cache/inventory/<set>.json
npm run fetch:it    # Italian printings → cache/inventory-it/<set>.json
npm run build       # knowledge base + inventory → dist/ (site + data), ledger.json
npm run serve       # http://localhost:8080
```

1. **Card inventory** (`scripts/fetch-inventory.mjs`). Eligible sets and every card
   entry come from the [Scryfall MCP server](https://github.com/bmurdock/scryfall-mcp)
   (`search_sets`, `search_cards`), called over stdio by a small dependency-free
   client (`scripts/lib/mcp-client.mjs`). The MCP's output omits flavor text, artist,
   watermark, Story Spotlight and per-face text, so each entry is completed from
   Scryfall's `/cards/collection` endpoint; set size and icon come from `/sets`.
   `.mcp.json` registers the same server for Claude Code. If the server is not built,
   the script falls back to the Scryfall API directly and records that in each inventory.
   On Node behind an HTTPS proxy, run it with `NODE_USE_ENV_PROXY=1`.
   Italian printings (`scripts/fetch-italian.mjs`) come from Scryfall's search
   (`set:<code> lang:it`) and are matched to the English entries by collector number.
2. **Knowledge base** (`kb/`). Planes, characters, factions, locations, sources and
   one record per set (overview, setting, cast, events); the Italian text of the
   same records is in `kb/it/`. Written editorially; every
   source reference carries `verified: null` until it is checked against the
   original publication, and the site says so.
3. **Build** (`scripts/build.mjs`, `scripts/lib/generate.mjs`). Links each card to
   characters, factions, places and events (names, flavor attributions, watermarks,
   legendary figures), writes a claim-level narrative, and computes up to 10
   same-set related cards with labelled, explained edges. Mechanics and card types
   alone never create a relationship. The narrative is decided once and rendered
   in each language from templates (`scripts/lib/lang.mjs`), so the English and
   Italian entries carry the same claims, classes and sources; the build checks this.
4. **Validation** (spec §9) runs before output is written: classified claims,
   sources on documented claims, stated basis on inferred claims, ≤ 10 related
   cards from the same set, well-formed entity ids. Errors fail the build; the
   report is published as `data/validation.json`.

## Publishing on GitHub Pages

The built site lives on the `gh-pages` branch (the contents of `dist/` plus an empty
`.nojekyll`). To enable it once: Settings → Pages → Build and deployment → Source:
"Deploy from a branch", branch `gh-pages`, folder `/ (root)`. To update it, rebuild
and replace the branch contents with the new `dist/`:

```
npm run build
git worktree add ../mle-pages gh-pages
cp -a dist/. ../mle-pages/ && touch ../mle-pages/.nojekyll
git -C ../mle-pages add -A && git -C ../mle-pages commit -m "Update the site"
git -C ../mle-pages push
git worktree remove ../mle-pages
```

Card images are loaded from Scryfall at view time, so the branch holds only the
page and its JSON data.

## Evidence model

Each statement is a claim with an id, a topic, its sources and a class:

- **documented** — stated by the card itself or by a cited source;
- **inferred** — an interpretation; always carries `basis`;
- **undocumented** — an explicit statement that no source has been found.

Card pages show inferred claims inline (dashed underline and an "Inferred" tag),
a dashed ring next to the title when an entry contains inferred content, and a
legend.

## Data

One folder per language, `dist/data/en/` and `dist/data/it/`, with the same files:

- `index.json` — planes, sets (with a cover card), totals, scope.
- `search.json` — card names for search (in Italian, the English name too).
- `sets/<code>.json` — the self-contained export of one set: set, planes,
  characters, factions, locations, events, relationships, sources and cards (one card
  per line). Stable ids (`set:roe`, `card` ids `roe-20`, `character:gideon-jura`…),
  the same in both languages. Italian card records keep `name_en` and say in
  `print_language` whether an Italian printing exists; when it does not, the
  official English card text is shown.
- `validation.json` — the validation report (shared by both languages).
- `ledger.json` — revision counters, content hashes and a short history per entry;
  keep it between builds so revisions and publication dates persist.

## Not built yet

- The protected API with keys (spec, backend part): the per-set exports are already
  in the shape it is meant to serve.
- Re-verification of the story sources against the original publications.
- Italian printings: 306 of the 18,100 cards have no Italian printing on Scryfall
  (163 of them in Foundations); those cards show the English printing and say so.
- Story records for sets not yet covered by the knowledge base are published as
  stubs and labelled "Story not yet documented".

## Legal

The code is released under the MIT License (`LICENSE`). It does not cover Magic: The
Gathering material or Scryfall's card data and images, which belong to their owners.

Unofficial Fan Content permitted under the Fan Content Policy. Not approved or
endorsed by Wizards. Portions of the materials used are property of Wizards of the
Coast. © Wizards of the Coast LLC. Card data and images: Scryfall, shown unaltered.
