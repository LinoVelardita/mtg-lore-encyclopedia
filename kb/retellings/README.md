# Retellings

Literary retellings of the documented story, in English (`en/`) and Italian (`it/`):

```
kb/retellings/<lang>/sets/<set-code>.md          the story of one set
kb/retellings/<lang>/planes/<plane-id>.md        the plane, its peoples and its history
kb/retellings/<lang>/characters/<character-id>.md  one character's story
```

Set codes, plane ids and character ids are the ones in `kb/sets/*.mjs`, `kb/planes.mjs`
and `kb/characters.mjs`. Check a file with `node scripts/check-retellings.mjs <file>...`
(no arguments checks them all).

A retelling tells the facts of the official story with atmosphere, rhythm and context, so
that it reads well. It does not add to the story: every event, relationship, name and
outcome in it must be part of official Magic story (cards, Magic Story articles,
novels, Planeswalker's Guides, art books). The site labels these texts as retellings
written for the encyclopedia, with their sources.

## File format

```markdown
---
title: The Spark Thieves
sources: [story-war, novel-war-ravnica]
---

## The Bridge Opens

Paragraph text, with cards named like [[Liliana, Dreadhorde General]]. [@story-war, @novel-war-ravnica]

> Flavor text quoted exactly as printed.
— [[Card Name]]
```

- **Front matter:** `title` (optional, a title for the retelling) and `sources`, the
  source ids the text as a whole draws on.
- **Headings:** `## Heading` starts a chapter. Use chapters in set retellings (one per
  phase of the story); planes and characters may use them.
- **Paragraphs:** plain text separated by a blank line. No other Markdown (no bold,
  italics, lists or links).
- **Citations:** `[@id]` or `[@id, @id]` at the end of a sentence or paragraph, naming
  the sources of the facts in it. Ids: the `staticSources` in `kb/sources.mjs`, and
  `story-<set-code>` for the official story articles of any set in the encyclopedia.
  Every paragraph that states a fact ends with at least one citation.
- **Cards:** `[[English card name]]` links to that card. In a set retelling the card must
  be in that set; in plane and character retellings write `[[set-code:English card name]]`.
  `[[name|text]]` shows `text` instead of the card's name. Without `|text` the site shows the
  card's printed name in the reader's language, so Italian files also use the English name
  inside the brackets.
- **Quotes:** a quote is a blockquote of a card's flavor text, exactly as printed in that
  language (English text in `en/`, Italian printed text in `it/`), followed by a line
  `— [[Card Name]]`. The checker compares it with the card. Do not write any other quoted
  speech for canonical characters: no invented dialogue.

## Language

`it/` files are written in Italian from the same facts, not translated sentence by sentence.
They carry the same citations and card references as the English file. Use the names in
`kb/it/*.mjs` for planes, characters, factions and places.
