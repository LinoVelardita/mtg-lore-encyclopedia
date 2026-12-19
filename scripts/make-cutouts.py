#!/usr/bin/env python3
"""Cut-out characters for the plane pages (site/img/planes/<plane>.webp).

For every plane, one character of that plane is cut out of the illustration of
a card: the art crop is downloaded from Scryfall, its background is removed by
a segmentation model (rembg), the result is trimmed to the figure and saved as
a WebP with alpha. site/img/planes/manifest.json records, for each plane, the
character, the card, its artist and its Scryfall page: the site prints
"Illustration by <artist>, from <card>" under every cut-out, so the artist
credit is never lost.

Install (once, preferably in a virtual environment):
    python3 -m venv .venv-cutouts
    .venv-cutouts/bin/pip install "rembg[cpu]" pillow numpy scipy

Run from the project folder (card data is read from cache/inventory and
cache/inventory-it, so scripts/fetch-inventory.mjs must have run):
    .venv-cutouts/bin/python scripts/make-cutouts.py              # every plane
    .venv-cutouts/bin/python scripts/make-cutouts.py zendikar vryn  # only these

Downloads are kept in a work folder outside the repository (default: the
system temp folder, or --work DIR). The segmentation models are downloaded by
rembg on first use (from GitHub releases) into ~/.u2net or ~/.rembg.
Requests to Scryfall go one at a time, with a pause between them.
"""
import argparse
import gc
import json
import os
import re
import sys
import tempfile
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'site', 'img', 'planes')
UA = 'mtg-lore-encyclopedia/1.0'

# plane id -> (set, collector number, segmentation model, character id in kb/characters.mjs or None, character)
# Chosen by looking at every result: each art shows the character clearly as the main figure.
CHOSEN = {
    'zendikar':           ('znr', '230', 'isnet-general-use',     'nahiri', 'Nahiri'),
    'mirrodin':           ('som', '94',  'isnet-general-use',     'koth', 'Koth'),
    'innistrad':          ('avr', '6',   'birefnet-general-lite', 'avacyn', 'Avacyn'),
    'ravnica':            ('grn', '195', 'isnet-general-use',     'ral-zarek', 'Ral Zarek'),
    'theros':             ('thb', '18',  'birefnet-general-lite', 'heliod', 'Heliod'),
    'tarkir':             ('dtk', '225', 'isnet-general-use',     'narset', 'Narset'),
    'kaladesh':           ('kld', '110', 'isnet-general-use',     'chandra-nalaar', 'Chandra Nalaar'),
    'amonkhet':           ('hou', '144', 'isnet-general-use',     'samut', 'Samut'),
    'ixalan':             ('xln', '224', 'birefnet-general-lite', 'huatli', 'Huatli'),
    'dominaria':          ('dom', '207', 'isnet-general-use',     'teferi', 'Teferi'),
    'eldraine':           ('eld', '304', 'isnet-general-use',     'rowan-kenrith', 'Rowan Kenrith'),
    'ikoria':             ('iko', '125', 'isnet-general-use',     'lukka', 'Lukka'),
    'kaldheim':           ('khm', '198', 'birefnet-general-lite', 'tyvar-kell', 'Tyvar Kell'),
    'arcavios':           ('stx', '220', 'birefnet-general-lite', 'quintorius', 'Quintorius'),
    'forgotten-realms':   ('afr', '219', 'isnet-general-use',     None, 'Bruenor Battlehammer'),
    'kamigawa':           ('neo', '42',  'birefnet-general-lite', 'the-wandering-emperor', 'The Wandering Emperor'),
    'new-capenna':        ('snc', '197', 'isnet-general-use',     None, 'Lord Xander'),
    'multiverse':         ('mom', '6',   'birefnet-general-lite', 'elspeth-tirel', 'Elspeth Tirel'),
    'thunder-junction':   ('otj', '190', 'birefnet-general-lite', None, 'Annie Flash'),
    'bloomburrow':        ('blb', '224', 'birefnet-general-lite', None, 'Mabel'),
    'duskmourn':          ('dsk', '240', 'birefnet-general-lite', None, 'Winter'),
    'muraganda':          ('dft', '182', 'birefnet-general-lite', None, 'Terrian, the World Tyrant'),
    'edge-of-eternities': ('eoe', '19',  'birefnet-general-lite', None, 'Haliya'),
    'lorwyn':             ('ecl', '7',   'isnet-general-use',     None, 'Brigid Baeli'),
    'regatha':            ('ori', '127', 'birefnet-general-lite', None, 'The Abbot of Keral Keep'),
    'vryn':               ('ori', '60',  'birefnet-general-lite', 'jace-beleren', 'Jace Beleren'),
}

# plane id -> boxes (x0, y0, x1, y1, in art-crop pixels) where the model kept some landscape:
# inside them, pixels that are not warm (red not clearly above green) are erased
ERASE = {
    'theros': [(510, 325, 552, 415), (560, 330, 626, 457)],  # a cypress and a hillside beside Heliod's golden robe
}

MAX_SIDE = 900       # longest side of the saved image, in pixels (art crops are smaller: never upscaled)
QUALITY = 80         # WebP quality
ALPHA_FLOOR = 14     # alpha below this is haze left by the model: made fully transparent
MIN_ISLAND = 0.015   # opaque islands smaller than this share of the figure are dropped


def card_of(set_code, number):
    inv = json.load(open(os.path.join(ROOT, 'cache', 'inventory', f'{set_code}.json'), encoding='utf-8'))
    card = next(c for c in inv['cards'] if c['collector_number'] == number)
    it_name = None
    it_path = os.path.join(ROOT, 'cache', 'inventory-it', f'{set_code}.json')
    if os.path.exists(it_path):
        it = json.load(open(it_path, encoding='utf-8'))
        rows = it['cards'] if isinstance(it.get('cards'), list) else []
        hit = next((c for c in rows if c.get('collector_number') == number), None)
        it_name = hit and hit.get('printed_name') and hit['printed_name'].split(' // ')[0]
    return card, it_name


def download(url, dest):
    if os.path.exists(dest):
        return
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'image/*'})
    with urllib.request.urlopen(req, timeout=60) as r, open(dest + '.part', 'wb') as f:
        f.write(r.read())
    os.replace(dest + '.part', dest)
    time.sleep(0.12)  # be polite: one request at a time, ~100 ms apart


def clean(rgba):
    """Drop haze and stray islands, then trim to the figure."""
    import numpy as np
    from scipy import ndimage
    from PIL import Image
    a = np.asarray(rgba).copy()
    alpha = a[:, :, 3]
    alpha[alpha < ALPHA_FLOOR] = 0
    solid = alpha > 96
    labels, n = ndimage.label(solid)
    if n > 1:
        sizes = ndimage.sum(solid, labels, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= sizes.sum() * MIN_ISLAND
        # soft edges belong to the island they touch
        near = ndimage.grey_dilation(np.where(keep[labels], labels, 0), size=(9, 9))
        alpha[(near == 0) & (alpha > 0)] = 0
    a[:, :, 3] = alpha
    out = Image.fromarray(a, 'RGBA')
    box = out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if box:
        x0, y0, x1, y1 = box
        out = out.crop((max(0, x0 - 2), max(0, y0 - 2), min(out.width, x1 + 2), min(out.height, y1 + 2)))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('planes', nargs='*', help='plane ids (default: all)')
    ap.add_argument('--work', default=os.path.join(tempfile.gettempdir(), 'mtg-lore-cutouts'), help='folder for downloads')
    args = ap.parse_args()
    from PIL import Image
    from rembg import new_session, remove

    todo = args.planes or list(CHOSEN)
    unknown = [p for p in todo if p not in CHOSEN]
    if unknown:
        sys.exit(f'unknown plane ids: {", ".join(unknown)}')
    os.makedirs(args.work, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    manifest_path = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(manifest_path, encoding='utf-8')) if os.path.exists(manifest_path) else {}
    session, session_model = None, None

    # one model in memory at a time: the larger ones need several GB
    for plane in sorted(todo, key=lambda p: CHOSEN[p][2]):
        set_code, number, model, char_id, character = CHOSEN[plane]
        card, it_name = card_of(set_code, number)
        face = card['faces'][0] if card.get('faces') and not card.get('image') else card
        image = card.get('image') or face.get('image')
        art = re.sub(r'/(small|normal|large|png|border_crop)/', '/art_crop/', image)
        src = os.path.join(args.work, f'{set_code}-{number}.jpg')
        download(art, src)
        if model != session_model:
            session = None
            gc.collect()
            session, session_model = new_session(model), model
        cut = remove(Image.open(src).convert('RGB'), session=session)
        cut = cut.convert('RGBA')
        for x0, y0, x1, y1 in ERASE.get(plane, []):
            px = cut.load()
            for y in range(y0, min(y1, cut.height)):
                for x in range(x0, min(x1, cut.width)):
                    r, g, b, a = px[x, y]
                    if r < g + 40:
                        px[x, y] = (r, g, b, 0)
        cut = clean(cut)
        if max(cut.size) > MAX_SIDE:
            cut.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        dest = os.path.join(OUT, f'{plane}.webp')
        cut.save(dest, 'WEBP', quality=QUALITY, alpha_quality=90, method=6)
        name = card['name'].split(' // ')[0]  # the art is the front face's
        entry = {
            'character': character,
            'card': name,
            'set': set_code,
            'collector_number': number,
            'artist': card.get('artist') or face.get('artist'),
            'scryfall_uri': card.get('scryfall_uri'),
            'image': f'{plane}.webp',
            'width': cut.width,
            'height': cut.height,
            'model': model,
        }
        if char_id:
            entry['character_id'] = char_id
        if it_name:
            entry['card_it'] = it_name
        manifest[plane] = entry
        print(f'{plane:20} {name} ({set_code.upper()} {number}), {entry["artist"]}: {cut.width}x{cut.height}, {os.path.getsize(dest) // 1024} KB')

    ordered = {k: manifest[k] for k in CHOSEN if k in manifest}
    with open(manifest_path, 'w', encoding='utf-8') as f:
        json.dump(ordered, f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    main()
