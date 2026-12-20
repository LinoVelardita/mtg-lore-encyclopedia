// MTG lore encyclopedia — public website.
// Reads the build output in data/<lang>/: index.json (planes and sets),
// search.json (card names) and sets/<code>.json (one self-contained export per
// set), in English (en) or Italian (it). Interface words are in i18n.js.
// Every value that comes from those files is escaped before it joins markup.
{
const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const main = $('#main');
const root = document.documentElement;
const LANGS = ['en', 'it'];
let LANG = (() => {
  const u = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(u)) return u;
  try { const s = localStorage.getItem('mle-lang'); if (LANGS.includes(s)) return s; } catch {}
  return /^it\b/i.test(navigator.language || '') ? 'it' : 'en';
})();
let T = window.MLE_UI[LANG];
let INDEX = null;
let SEARCH = null;
let SETS = new Map();
let exportRows = null; // rows for the claude:export event of the current view

const fmtDate = (d) => {
  if (!d) return '—';
  const [y, m, day] = String(d).slice(0, 10).split('-');
  if (!m) return y;
  return new Intl.DateTimeFormat(T.locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(Date.UTC(+y, +m - 1, +day));
};
const num = (n) => Number(n).toLocaleString(T.locale);
const fmtBytes = (n) => (n > 1048576 ? `${(n / 1048576).toLocaleString(T.locale, { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const plural = (n, key) => `${num(n)} ${T.forms[key][n === 1 ? 0 : 1]}`;
const cap = (s) => String(s ?? '').charAt(0).toUpperCase() + String(s ?? '').slice(1);
const setInfo = (code) => INDEX.sets.find((s) => s.code === code);
const planeInfo = (id) => INDEX.planes.find((p) => p.id === id);
const planeColor = (id) => planeInfo(id)?.color ?? '#b3263a';
const shortPlane = (name) => String(name).replace(/^(The|I|Il|La|Le|Gli|L’) /, '').split(' / ')[0].replace(/ \((multiple planes|più piani)\)/, '');
const cardHash = (id) => `#card-${id}`;
const title = (s) => { document.title = s ? `${s} · ${T.site}` : T.site; };
const data = (p) => `data/${LANG}/${p}`;

// ---------------------------------------------------------------- data loading
async function getJSON(url, onProgress) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(T.loadErr(url, r.status));
  if (!onProgress || !r.body) return r.json();
  const total = +r.headers.get('content-length') || 0;
  const reader = r.body.getReader();
  const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length; onProgress(got, total);
  }
  const buf = new Uint8Array(got); let o = 0;
  for (const p of parts) { buf.set(p, o); o += p.length; }
  return JSON.parse(new TextDecoder().decode(buf));
}

const PLANES = new Map();
async function loadPlane(id) {
  if (!PLANES.has(id)) {
    const d = await getJSON(data(`planes/${encodeURIComponent(id)}.json`));
    d.src = new Map((d.sources ?? []).map((x) => [x.id, x]));
    PLANES.set(id, d);
  }
  return PLANES.get(id);
}

async function loadSet(code) {
  if (SETS.has(code)) return SETS.get(code);
  const info = setInfo(code);
  main.innerHTML = `<div class="loading"><p>${esc(T.loadingSet(info?.name ?? code.toUpperCase()))} <span id="got"></span></p><div class="bar"><i id="barfill"></i></div></div>`;
  const doc = await getJSON(data(`sets/${encodeURIComponent(code)}.json`), (got, total) => {
    const g = $('#got'), b = $('#barfill');
    if (g) g.textContent = total ? T.of(fmtBytes(got), fmtBytes(total)) : T.received(fmtBytes(got));
    if (b) b.style.width = total ? `${Math.min(100, (got / total) * 100)}%` : `${Math.min(95, got / 40000)}%`;
  });
  const by = (arr) => new Map(arr.map((x) => [x.id, x]));
  doc.ent = new Map([...doc.planes, ...doc.characters, ...doc.factions, ...doc.locations, ...doc.events].map((e) => [e.id, e]));
  doc.src = by(doc.sources);
  doc.cardById = by(doc.cards);
  SETS.set(code, doc);
  return doc;
}

// ---------------------------------------------------------------- card images
// Official Scryfall images, never cropped or altered. Where an image cannot load
// (for example inside a sandbox that blocks other hosts), the text underneath
// stays visible instead.
const imgAt = (url, size) => (url ? String(url).replace(/\/(small|normal|large|png|border_crop)\//, `/${size}/`) : null);
const FRAME = { W: '#e9dfc0', U: '#8fb8de', B: '#9c9592', R: '#de8f74', G: '#8fbf98' };
const frameColor = (c) => { const cols = c.colors ?? []; return cols.length > 1 ? '#d8c27a' : cols.length === 1 ? FRAME[cols[0]] : /\b(Land|Terra)\b/.test(c.type_line ?? '') ? '#c4b49a' : '#b8bcc2'; };
function cardImg(c, { size = 'normal', sizes = '240px', eager = false, cls = '' } = {}) {
  const url = c.image;
  const ph = `<span class="ph"><b>${esc(c.name)}</b>${c.type_line ? `<small>${esc(c.type_line)}</small>` : ''}</span>`;
  if (!url) return `<span class="ci ${cls}" style="--fc:${frameColor(c)}">${ph}</span>`;
  const srcset = size === 'small' ? `${esc(imgAt(url, 'small'))} 146w, ${esc(imgAt(url, 'normal'))} 488w` : `${esc(imgAt(url, 'normal'))} 488w, ${esc(imgAt(url, 'large'))} 672w`;
  return `<span class="ci ${cls}" style="--fc:${frameColor(c)}">${ph}<img src="${esc(imgAt(url, size))}" srcset="${srcset}" sizes="${esc(sizes)}" alt="${esc(T.imgAlt(c.name, c.artist ?? T.unknownArtist))}" ${eager ? '' : 'loading="lazy" '}decoding="async"></span>`;
}
// A strip of small card images that link to their entries.
const thumbs = (doc, ids, max = 4) => (ids?.length ? `<div class="thumbs">${ids.slice(0, max).map((id) => { const c = doc.cardById.get(id); return c ? `<a href="${cardHash(esc(id))}" title="${esc(c.name)}">${cardImg(c, { size: 'small', sizes: '84px' })}</a>` : ''; }).join('')}${ids.length > max ? `<span class="more">+${num(ids.length - max)}</span>` : ''}</div>` : '');
document.addEventListener('error', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLImageElement)) return;
  const drop = t.closest('[data-drop]');
  if (drop) drop.remove(); else t.classList.add('broken');
}, true);

// ---------------------------------------------------------------- small renderers
const MANA_BG = { W: '#f8f1d6', U: '#a9d1ef', B: '#c9c0bc', R: '#f2a68c', G: '#a2d2ac' };
function mana(text) {
  return esc(text).replace(/\{([^}]{1,7})\}/g, (m, s) => {
    const parts = s.split('/');
    const cols = parts.filter((p) => MANA_BG[p]);
    const label = parts.filter((p) => p !== 'P').join('').replace(/^(.{2}).+$/, '$1') + (parts.includes('P') ? 'ᵠ' : '');
    const file = s.replace(/\//g, '').replace('½', 'HALF').replace('∞', 'INFINITY');
    const sym = /^[A-Z0-9]+$/.test(file) ? `<img src="https://svgs.scryfall.io/card-symbols/${file}.svg" alt="" loading="lazy">` : '';
    if (cols.length === 2) return `<span class="ms ms-H" style="--a:${MANA_BG[cols[0]]};--b:${MANA_BG[cols[1]]}" title="{${s}}">${label}${sym}</span>`;
    return `<span class="ms ${cols.length === 1 ? `ms-${cols[0]}` : ''}" title="{${s}}">${label}${sym}</span>`;
  });
}
// Scryfall marks emphasis inside flavor text with *asterisks*; flavor is already italic, so emphasis is upright.
const flavorHtml = (t) => esc(t).replace(/\*([^*\n]+)\*/g, '<span style="font-style:normal">$1</span>');
// ---------------------------------------------------------------- set symbols
// Each set symbol is defined once, in a hidden sprite, and reused with <use>.
function ensureSprite() {
  if (document.getElementById('sprite')) return;
  const sp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sp.id = 'sprite';
  sp.setAttribute('aria-hidden', 'true');
  sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  sp.innerHTML = INDEX.sets.map((s) => `<symbol id="sym-${esc(s.code)}" viewBox="${esc(s.icon?.viewBox ?? '0 0 32 32')}">${s.icon ? s.icon.paths.map((d) => `<path d="${esc(d)}"/>`).join('') : '<circle cx="16" cy="16" r="12"/>'}</symbol>`).join('');
  document.body.prepend(sp);
}
const sym = (code, cls = 'sym', color = '') => `<svg class="${cls}" aria-hidden="true" focusable="false"${color ? ` style="color:${esc(color)}"` : ''}><use href="#sym-${esc(code)}"/></svg>`;
// Set symbols take the rarity colours of the printed cards.
const RARITY_COLOR = { common: 'var(--r-common)', uncommon: 'var(--r-uncommon)', rare: 'var(--r-rare)', mythic: 'var(--r-mythic)', special: 'var(--r-special)', bonus: 'var(--r-special)' };
const setColor = (s) => (s.planes[0] ? planeColor(s.planes[0]) : 'var(--gilt)');

// One line of the set ledger.
function setRow(s) {
  const planes = s.planes.map((p) => shortPlane(planeInfo(p)?.name ?? p)).join(', ');
  return `<a class="setrow" href="#set-${esc(s.code)}"><span class="cover">${s.cover ? cardImg({ ...s.cover, colors: [] }, { size: 'small', sizes: '52px' }) : ''}</span><span class="sr-body"><span class="sr-name">${sym(s.code, 'sym', setColor(s))}${esc(s.name)}</span><span class="sr-meta"><span>${esc(fmtDate(s.released_at))}</span>${planes ? `<span>${esc(planes)}</span>` : ''}</span><span class="sr-status">${esc(T.status[s.status] ?? '')}, ${esc(plural(s.card_count, 'card'))}</span></span></a>`;
}

// A row of cover cards, each leading to its set.
const coverStrip = (sets, heading) => (sets.length ? `<section class="latest vault"><div class="wrap">
  <h2>${esc(heading)}</h2>
  <ol class="latest-row">${sets.map((s) => `<li><a href="#set-${esc(s.code)}">${s.cover ? cardImg({ ...s.cover, colors: [] }, { size: 'normal', sizes: '(max-width: 600px) 44vw, 210px' }) : ''}<span class="lt-name">${sym(s.code, 'sym', setColor(s))}${esc(s.name)}</span><span class="lt-date">${esc(fmtDate(s.released_at))}</span></a></li>`).join('')}</ol>
</div></section>` : '');

// All sets in order of release, with the neighbours of the current one named.
function codexRail(code) {
  const chron = [...INDEX.sets].sort((a, b) => a.released_at.localeCompare(b.released_at));
  const i = chron.findIndex((s) => s.code === code);
  const prev = chron[i - 1], next = chron[i + 1];
  let year = '';
  const items = chron.map((s) => {
    const y = s.released_at.slice(0, 4);
    const mark = y !== year ? `<span class="cx-year" aria-hidden="true">${esc(y)}</span>` : '';
    year = y;
    return `${mark}<a href="#set-${esc(s.code)}" title="${esc(s.name)}"${s.code === code ? ' aria-current="page"' : ''}>${sym(s.code)}<span class="vh">${esc(s.name)}</span></a>`;
  }).join('');
  const side = (s, cls, label) => (s ? `<a class="${cls}" href="#set-${esc(s.code)}"><small>${esc(label)}</small><span>${esc(s.name)}</span></a>` : `<span class="${cls}"></span>`);
  return `<nav class="codex" aria-label="${esc(T.codexLabel)}"><div class="wrap codex-grid">${side(prev, 'cx-prev', T.prevSet)}<div class="cx-rail">${items}</div>${side(next, 'cx-next', T.nextSet)}</div></nav>`;
}
function centerRail() {
  const rail = $('.cx-rail'), cur = rail?.querySelector('[aria-current]');
  if (rail && cur) rail.scrollLeft = cur.offsetLeft - rail.clientWidth / 2 + cur.offsetWidth / 2;
}

function setAccent(color) { root.style.setProperty('--pc', color || '#c4a35c'); }

// Seeded random numbers, so the star field is the same on every visit.
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

// The set whose symbol stands for a plane on the map: one of the sets set
// there (first plane listed, else any), drawn at random once per page load.
const PLANE_SYM = new Map();
function planeSymbol(p) {
  if (!PLANE_SYM.has(p.id)) {
    const drawn = (list) => (list.some((s) => s.icon) ? list.filter((s) => s.icon) : list);
    let pool = drawn(INDEX.sets.filter((s) => s.planes[0] === p.id));
    if (!pool.length) pool = drawn(INDEX.sets.filter((s) => s.planes.includes(p.id)));
    PLANE_SYM.set(p.id, pool.length ? pool[Math.floor(Math.random() * pool.length)].code : null);
  }
  return setInfo(PLANE_SYM.get(p.id)) ?? null;
}

// ---------------------------------------------------------------- home
function home() {
  title('');
  setAccent('#c4a35c');
  const t = INDEX.totals;
  const years = [...new Set(INDEX.sets.map((s) => s.released_at.slice(0, 4)))];
  const documented = INDEX.sets.filter((s) => s.status !== 'stub').length;
  main.innerHTML = `
  <section class="hero vault"><div class="wrap hero-grid">
    <div class="hero-text">
      <h1>${esc(T.heroTitle)}</h1>
      <p class="standfirst">${esc(T.heroLede)}</p>
      <p class="facts-line">${esc(T.statsLine(num(t.sets), years[years.length - 1], years[0], num(t.cards), num(INDEX.planes.length)))}</p>
      <p class="hint">${esc(T.choose)}${documented < t.sets ? ` ${esc(T.written(documented, t.sets))}` : ''}</p>
      <div class="planechips">${INDEX.planes.map((p) => { const s = planeSymbol(p); return `<a href="#plane-${esc(p.id)}">${s ? `<span class="seal" style="--c:${esc(p.color)}">${sym(s.code)}</span>` : `<i class="dot" style="--c:${esc(p.color)}"></i>`}${esc(shortPlane(p.name))}</a>`; }).join('')}</div>
    </div>
    <svg id="cosmos" role="group" aria-label="${esc(T.mapLabel)}"></svg>
  </div></section>
  ${coverStrip(INDEX.sets.filter((s) => s.cover).slice(0, 5), T.latest)}
  <section class="band"><div class="wrap">
    <div class="toolbar"><h2>${esc(T.allSets)}</h2>
      <div class="seg" role="group" aria-label="${esc(T.groupSets)}"><button type="button" id="by-year" aria-pressed="true">${esc(T.byYear)}</button><button type="button" id="by-plane" aria-pressed="false">${esc(T.byPlane)}</button></div>
    </div>
    <div id="catalogue"></div>
  </div></section>`;
  const svg = $('#cosmos');
  const ro = new ResizeObserver(() => drawCosmos(svg));
  ro.observe(svg);
  let mode = 'year';
  try { mode = localStorage.getItem('mle-group') || 'year'; } catch {}
  const draw = () => {
    $('#by-year').setAttribute('aria-pressed', mode === 'year');
    $('#by-plane').setAttribute('aria-pressed', mode === 'plane');
    const groups = mode === 'year'
      ? years.map((y) => ({ title: esc(y), sets: INDEX.sets.filter((s) => s.released_at.startsWith(y)) }))
      : INDEX.planes.map((p) => ({ title: `<a href="#plane-${esc(p.id)}">${esc(shortPlane(p.name))}</a>`, sets: INDEX.sets.filter((s) => s.planes.includes(p.id)) }));
    $('#catalogue').innerHTML = groups.map((g) => `<section class="yeargroup${mode === 'plane' ? ' byplane' : ''}"><h3 class="yr">${g.title}</h3><div class="ledger">${g.sets.map(setRow).join('')}</div></section>`).join('');
  };
  $('#by-year').onclick = () => { mode = 'year'; try { localStorage.setItem('mle-group', mode); } catch {} draw(); };
  $('#by-plane').onclick = () => { mode = 'plane'; try { localStorage.setItem('mle-group', mode); } catch {} draw(); };
  draw();
  const X = T.exp;
  exportRows = ['#catalogue', INDEX.sets.map((s) => ({ [X.set]: s.name, [X.code]: s.code.toUpperCase(), [X.released]: s.released_at, [X.planes]: s.planes.map((p) => planeInfo(p)?.name ?? p).join(', '), [X.story]: T.status[s.status], [X.cards]: s.card_count, [X.link]: `#set-${s.code}` }))];
}

// The map of the Multiverse: planes in order of their first set, on gilt orbits.
// Each plane is a seal in its own colour bearing the symbol of one of its sets.
function drawCosmos(svg) {
  const W = svg.clientWidth || 600;
  const H = Math.round(Math.max(W < 600 ? 240 : 320, W * 0.74));
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('height', H);
  const r = rng(7);
  const stars = Array.from({ length: Math.round(W * H / 5200) }, () => `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(r() * 0.9 + 0.25).toFixed(2)}" opacity="${(r() * 0.5 + 0.15).toFixed(2)}"/>`).join('');
  const first = (p) => Math.min(...p.sets.map((c) => +setInfo(c).released_at.replace(/-/g, '')));
  const planes = [...INDEX.planes].sort((a, b) => first(a) - first(b));
  const n = planes.length;
  const cx = W / 2, cy = H / 2, rx = W / 2 - 50, ry = H / 2 - 38;
  const pts = planes.map((p, i) => {
    const a = i * 2.39996 - Math.PI / 2;
    const k = Math.sqrt((i + 0.6) / n);
    return { p, s: planeSymbol(p), x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k, rad: 11 + Math.sqrt(p.sets.length) * 2.5 };
  });
  const rings = [0.42, 0.72, 1].map((k) => `<ellipse cx="${cx}" cy="${cy}" rx="${(rx * k + 16).toFixed(1)}" ry="${(ry * k + 12).toFixed(1)}"/>`).join('');
  const lines = [];
  for (const a of pts) {
    const near = pts.filter((b) => b !== a).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y)).slice(0, 2);
    for (const b of near) if (a.p.id < b.p.id || !near.includes(a)) lines.push(`<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`);
  }
  // Labels: below the seal, else above, right or left, whichever is free.
  const boxes = pts.map((q) => ({ x: q.x - q.rad, y: q.y - q.rad, w: q.rad * 2, h: q.rad * 2 }));
  const hit = (b) => boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y) || b.x < 2 || b.x + b.w > W - 2 || b.y < 2 || b.y + b.h > H - 2;
  const labels = pts.map((q) => {
    const name = shortPlane(q.p.name);
    const w = name.length * 6.4 + 4, h = 16;
    const opts = [[q.x - w / 2, q.y + q.rad + 4], [q.x - w / 2, q.y - q.rad - 4 - h], [q.x + q.rad + 5, q.y - h / 2], [q.x - q.rad - 5 - w, q.y - h / 2]];
    const pick = opts.find(([x, y]) => !hit({ x, y, w, h })) ?? opts[0];
    boxes.push({ x: pick[0], y: pick[1], w, h });
    return `<text x="${(pick[0] + w / 2).toFixed(1)}" y="${(pick[1] + 12.5).toFixed(1)}" text-anchor="middle">${esc(name)}</text>`;
  });
  const at = (q, r) => `cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}"`;
  const glyph = (q) => { const g = q.rad * 1.22; return `<use class="glyph" href="#sym-${esc(q.s.code)}" x="${(q.x - g / 2).toFixed(1)}" y="${(q.y - g / 2).toFixed(1)}" width="${g.toFixed(1)}" height="${g.toFixed(1)}"/>`; };
  svg.innerHTML = `<g class="stars">${stars}</g><g class="rings">${rings}</g><g class="ley">${lines.join('')}</g>${pts.map((q, i) => `<a href="#plane-${esc(q.p.id)}" aria-label="${esc(q.p.name)}: ${esc(plural(q.p.sets.length, 'set'))}" style="--c:${esc(q.p.color)}">${q.s ? `<title>${esc(T.mapSymbol(q.s.name))}</title>` : ''}
    <g class="node"><circle class="halo" ${at(q, q.rad + 7)}/>${q.s ? `<circle class="seal" ${at(q, q.rad)}/>${glyph(q)}` : `<circle class="orb" ${at(q, q.rad)}/>`}<circle class="focus" ${at(q, q.rad + 4.5)}/></g>
    ${labels[i]}</a>`).join('')}`;
}

// ---------------------------------------------------------------- plane page
async function plane(id) {
  const p = planeInfo(id);
  if (!p) return notFound();
  const P = p.retelling ? await loadPlane(id).catch(() => null) : null;
  const C = P?.retelling ? citer(P) : null;
  title(shortPlane(p.name));
  setAccent(p.color);
  const sets = p.sets.map(setInfo).filter(Boolean).sort((a, b) => a.released_at.localeCompare(b.released_at));
  const paras = String(p.description ?? '').split(/\n+/).filter(Boolean);
  main.innerHTML = `
  <section class="phero vault" data-plane="${esc(p.id)}"><div class="wrap">
    <div class="crumbs"><a href="#home">${esc(T.sets)}</a><span aria-hidden="true">›</span><span>${esc(T.planes)}</span></div>
    <h1>${esc(p.name)}</h1>
    <p class="standfirst">${esc(p.summary)}</p>
    <ul class="facts"><li>${esc(T.since2010(plural(sets.length, 'set')))}</li><li>${esc(T.firstVisit(sets[0]?.name ?? '—', sets[0]?.released_at.slice(0, 4) ?? ''))}</li></ul>
  </div></section>
  ${coverStrip(sets, T.setsOn(shortPlane(p.name)))}
  <section class="band"><div class="wrap cols">
    <div class="article">
      <h2>${esc(T.thePlane)}</h2>
      ${C ? `${P.retelling.title ? `<p class="rt-title">${esc(P.retelling.title)}</p>` : ''}${rtNote()}${retellingHtml(P.retelling, C, P)}<div class="rt-end"></div><h3 class="srch">${esc(T.sources)}</h3>${C.list()}`
        : paras.map((t, k) => `<p${k === 0 ? ' class="drop"' : ''}>${esc(t)}</p>`).join('')}
    </div>
    <aside class="side">${C ? `<div class="inbrief"><h3>${esc(T.inBrief)}</h3>${paras.map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}<h3>${esc(T.sources)}</h3><p class="note">${esc(T.planeSources)}${sets.map((s) => `<a href="#set-${esc(s.code)}">${esc(s.name)}</a>`).join(', ')}.</p>
    <p class="note">${esc(T.notRechecked)}</p></aside>
  </div></section>`;
  const X = T.exp;
  exportRows = ['.latest-row', sets.map((s) => ({ [X.set]: s.name, [X.released]: s.released_at, [X.story]: T.status[s.status], [X.cards]: s.card_count, [X.link]: `#set-${s.code}` }))];
  planePortrait(p.id);
}

// A character of the plane, cut out of a card illustration (img/planes, made by
// scripts/make-cutouts.py). The cut-out itself is decorative; its caption
// credits the artist and links to the card it comes from. A plane without an
// entry in the manifest, or an image that fails to load, shows no figure.
let PORTRAITS = null;
function planePortrait(id) {
  PORTRAITS ??= fetch('img/planes/manifest.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  PORTRAITS.then((all) => {
    const e = all?.[id];
    const hero = main.querySelector('.phero[data-plane]');
    if (!e?.card || !e.set || !hero || hero.dataset.plane !== id || hero.querySelector('.pfig')) return;
    const card = (LANG === 'it' && e.card_it) || e.card;
    const link = `<a href="${cardHash(`${esc(e.set)}-${esc(e.collector_number)}`)}">${esc(card)}</a>`;
    hero.insertAdjacentHTML('beforeend', `<figure class="pfig" data-drop><img src="img/planes/${esc(e.image ?? `${id}.webp`)}" alt=""${e.width ? ` width="${+e.width}" height="${+e.height}" style="--nh:${+e.height}"` : ''} decoding="async"><figcaption>${T.cutoutCredit(esc(e.artist ?? T.unknownArtist), link)}</figcaption></figure>`);
    const fig = hero.querySelector('.pfig'), img = fig.querySelector('img');
    if (img.complete) fig.classList.add('in'); else img.addEventListener('load', () => fig.classList.add('in'));
  });
}

// ---------------------------------------------------------------- sources
function sourceLine(s) {
  if (!s) return '';
  const who = [s.author, s.publisher].filter(Boolean).join(', ');
  const verified = s.verified ? T.verifiedOn(fmtDate(s.verified)) : T.notVerified;
  return `<b>${esc(s.title)}</b> <span class="muted">(${esc(s.type ?? T.sourceWord)}${who ? `; ${esc(who)}` : ''}${s.date ? `; ${esc(s.date)}` : ''})</span>${s.url ? ` <a href="${esc(s.url)}" rel="noopener">${esc(s.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : ''}. <span class="muted">${esc(verified)}.</span>${s.note ? ` <span class="muted">${esc(s.note)}</span>` : ''}`;
}

// Numbered citations: the same source keeps one number within a page.
function citer(doc, card) {
  const order = [];
  const num = (id) => { let i = order.indexOf(id); if (i < 0) { order.push(id); i = order.length - 1; } return i + 1; };
  const sup = (ids) => (ids?.length ? `<sup>${[...new Set(ids)].map((id) => { const n = num(id); return `<a href="#src-${n}" data-src="${n}" aria-label="${esc(T.sourceN(n))}">${n}</a>`; }).join(',')}</sup>` : '');
  const list = () => `<ol class="srcs">${order.map((id, i) => {
    if (card && id === `card-${card.id}`) return `<li id="src-${i + 1}"><b>${esc(T.cardItself)}</b> <span class="muted">${esc(T.cardItselfNote)}</span> — <a href="${esc(card.source?.url ?? '#')}" rel="noopener">${esc(T.onScryfall(card.name))}</a>. <span class="muted">${esc(T.cardRetrieved(fmtDate(card.source?.verified)))}</span>${card.source?.note && LANG === 'it' ? ` <span class="muted">${esc(card.source.note)}</span>` : ''}</li>`;
    return `<li id="src-${i + 1}">${sourceLine(doc.src.get(id)) || esc(id)}</li>`;
  }).join('')}</ol>`;
  return { sup, list };
}
function bindSups(scope) {
  scope.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-src]');
    if (!a) return;
    e.preventDefault();
    const li = document.getElementById(`src-${a.dataset.src}`);
    li?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    li?.animate?.([{ background: 'color-mix(in srgb, var(--pc) 25%, transparent)' }, { background: 'transparent' }], { duration: 1600 });
  });
}

const sectionLinks = (items) => `<nav class="seclinks scroll" aria-label="${esc(T.sections)}"><div class="wrap" style="display:flex;gap:6px">${items.map(([id, label]) => `<button type="button" data-go="${esc(id)}">${esc(label)}</button>`).join('')}</div></nav>`;
function bindSectionLinks() {
  for (const b of main.querySelectorAll('[data-go]')) b.onclick = () => document.getElementById(b.dataset.go)?.scrollIntoView({ behavior: 'smooth' });
}

// ---------------------------------------------------------------- retellings
// A retelling is the documented story told for reading, written for the
// encyclopedia from the cited sources. Blocks: headings, paragraphs (plain text,
// card references, citations) and flavor-text quotes. Cards named at the end of a
// paragraph are shown beside it as small plates; cards named inside a sentence are links.
function retellingHtml(rt, C, doc, { drop = true, headings = 'h3', omit = null } = {}) {
  if (!rt?.blocks?.length) return '';
  let first = drop;
  const plate = (id, text, image) => {
    const c = doc?.cardById?.get(id) ?? (image ? { name: text, image, colors: [] } : null);
    return `<a class="rt-plate" href="${cardHash(esc(id))}">${c ? cardImg(c, { size: 'small', sizes: '96px' }) : ''}<span class="rt-cap">${esc(text)}</span></a>`;
  };
  const para = (b) => {
    const parts = b.parts;
    // Trailing card references (only spaces and citations after them) become plates.
    let cut = parts.length;
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k];
      if (typeof p === 'string') { if (p.trim()) break; continue; }
      if (p.card) cut = k;
    }
    // Trailing references are shown only as plates; cards named inside the text keep their link
    // and also get a plate (up to three per paragraph besides the trailing ones).
    const seen = new Set();
    const uniq = (arr) => arr.filter((p) => p.card && p.card !== omit && !seen.has(p.card) && seen.add(p.card));
    const trailing = uniq(parts.slice(cut));
    const tail = [...trailing, ...uniq(parts.slice(0, cut)).slice(0, Math.max(0, 3 - trailing.length))];
    const cites = parts.slice(cut).filter((p) => p.cite).flatMap((p) => p.cite);
    const body = parts.slice(0, cut).map((p) => (typeof p === 'string' ? esc(p) : p.cite ? C.sup(p.cite) : p.card === omit ? `<mark class="cref-self">${esc(p.text)}</mark>` : `<a class="cref" href="${cardHash(esc(p.card))}">${esc(p.text)}</a>`)).join('').trimEnd();
    const plates = tail.length ? `<div class="rt-plates">${tail.map((p) => plate(p.card, p.text, p.image)).join('')}</div>` : '';
    const html = `${plates}<p class="rt${first ? ' drop' : ''}">${body}${C.sup(cites)}</p>`;
    first = false;
    return html;
  };
  return rt.blocks.map((b) => {
    if (b.type === 'heading') return `<${headings} class="rt-h">${esc(b.text)}</${headings}>`;
    if (b.type === 'quote') return `<figure class="rt-quote"><blockquote>${flavorHtml(b.text)}</blockquote>${b.card ? `<figcaption><a href="${cardHash(esc(b.card))}">${esc(b.card_name ?? '')}</a></figcaption>` : ''}</figure>`;
    return para(b);
  }).join('');
}
const rtNote = () => `<p class="rt-note"><span class="tag rtag">${esc(T.rtTag)}</span>${esc(T.rtNote)} <a href="#about">${esc(T.howWritten)}</a></p>`;

// The paragraphs of a retelling that name a card, each with the chapter it belongs to.
function retellingExcerpts(rt, cardId) {
  const out = [];
  let chapter = null;
  let prev = null;
  for (const b of rt?.blocks ?? []) {
    if (b.type === 'heading') { chapter = b.text; prev = null; continue; }
    if (b.type === 'quote' && b.card === cardId) { if (prev && !out.some((x) => x.block === prev)) out.push({ chapter, block: prev }); }
    else if (b.type === 'paragraph' && b.parts.some((p) => p.card === cardId)) out.push({ chapter, block: b });
    if (b.type === 'paragraph') prev = b;
  }
  return out;
}

// ---------------------------------------------------------------- set page
async function setPage(code, section) {
  const info = setInfo(code);
  if (!info) return notFound();
  const doc = await loadSet(code);
  const S = doc.set;
  title(S.name);
  setAccent(setColor(info));
  const C = citer(doc);
  const name = (id) => doc.ent.get(id)?.name ?? id;
  const planeLinks = S.planes.map((p) => `<a href="#plane-${esc(p.slice(6))}">${esc(shortPlane(name(p)))}</a>`).join(', ');
  const chars = S.characters.map((c) => ({ ...doc.ent.get(c.id), role: c.role })).filter((c) => c.name);
  const facs = S.factions.map((f) => ({ ...doc.ent.get(f.id), role: f.role })).filter((f) => f.name);
  const locs = S.locations.map((id) => doc.ent.get(id)).filter(Boolean);
  const events = doc.events.filter((e) => e.order).sort((a, b) => a.order - b.order);
  const spotlight = doc.events.find((e) => !e.order);
  const secs = [['story', T.secStory], chars.length || facs.length ? ['cast', T.secCast] : null, locs.length ? ['places', T.secPlaces] : null, events.length ? ['events', T.secEvents] : null, ['cards', T.secCards], ['sources', T.secSources], ['record', T.secRecord]].filter(Boolean);
  const rarities = [...new Set(doc.cards.map((c) => c.rarity))];
  const fan = (spotlight?.cards?.length ? spotlight.cards : [info.cover?.id, ...doc.cards.filter((c) => c.rarity === 'mythic').map((c) => c.id)]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).map((id) => doc.cardById.get(id)).filter((c) => c?.image);
  const itPrints = LANG === 'it' && S.italian_prints != null ? T.italianPrints(S.italian_prints, S.card_count) : '';

  // A character's portrait is the first card of the set that shows them; else an initial.
  const portraitOf = (id) => doc.cards.find((c) => c.entities.some((e) => e.id === id && e.role === 'depicts'));
  const person = (c) => {
    const pic = portraitOf(c.id);
    const others = (c.appearances_in_set ?? []).filter((x) => x !== pic?.id);
    return `<article class="person">${pic ? `<a class="portrait" href="${cardHash(esc(pic.id))}" title="${esc(pic.name)}">${cardImg(pic, { size: 'normal', sizes: '104px' })}</a>` : `<span class="portrait mono" aria-hidden="true">${esc(String(c.name).charAt(0))}</span>`}<div>
      <h3>${esc(c.name)}</h3>
      <p class="role">${esc(cap(c.role ?? ''))}.${C.sup(S.sources)}</p>
      ${c.summary ? `<p>${esc(cap(c.summary))}.${C.sup(c.sources)}</p>` : ''}
      ${c.appearances_in_set?.length ? `<p class="apps">${esc(T.appearsOn(plural(c.appearances_in_set.length, 'card')))}</p>${thumbs(doc, others, 5)}` : ''}
      ${c.retelling ? `<details class="rt-more"><summary>${esc(T.readStoryOf(c.name))}</summary>${retellingHtml(c.retelling, C, doc, { drop: false, headings: 'h4' })}<div class="rt-end"></div></details>` : ''}
    </div></article>`;
  };
  const entry = (e, kind, body) => `<article class="entry"><h3><i class="dot" style="--c:var(--e-${kind})"></i>${esc(cap(e.name))}</h3>${body}${e.appearances_in_set?.length ? `<p class="note" style="margin:0">${esc(T.appearsOn(plural(e.appearances_in_set.length, 'card')))}</p>${thumbs(doc, e.appearances_in_set, 6)}` : ''}</article>`;

  main.innerHTML = `
  <section class="shero vault${fan.length ? ' withfan' : ''}">
    ${fan.length ? `<div class="herofan">${fan.map((c, k) => `<a href="${cardHash(esc(c.id))}" style="--k:${k - (fan.length - 1) / 2}" title="${esc(c.name)}">${cardImg(c, { size: 'normal', sizes: '200px', eager: true })}</a>`).join('')}</div>` : ''}
    <div class="wrap shero-text">
      <div class="crumbs"><a href="#home">${esc(T.sets)}</a><span aria-hidden="true">›</span>${planeLinks || `<span>${esc(T.unassigned)}</span>`}</div>
      <div class="titlerow">${sym(code, 'setmark')}<h1>${esc(S.name)}</h1></div>
      <p class="standfirst">${esc(S.headline)}</p>
      <ul class="facts"><li>${esc(T.released(fmtDate(S.released_at)))}</li><li>${esc(T.kind[S.kind] ?? S.set_type)}</li><li>${esc(plural(S.card_count, 'entry'))}</li><li>${esc(T.status[S.status])}</li></ul>
    </div>
    ${codexRail(code)}
  </section>
  ${sectionLinks(secs)}
  <section class="band" id="story"><div class="wrap cols">
    <div class="article">
      <h2>${esc(T.secStory)}</h2>
      ${S.retelling ? `${S.retelling.title ? `<p class="rt-title">${esc(S.retelling.title)}</p>` : ''}${rtNote()}${retellingHtml(S.retelling, C, doc)}<div class="rt-end"></div>` : `
      ${S.status === 'stub' ? `<p class="claim undocumented">${esc(T.stubStory(S.name))}</p>` : S.overview.map((o, k) => `<p class="claim ${esc(o.classification)}${k === 0 && o.classification === 'documented' ? ' drop' : ''}">${esc(o.text)}${C.sup(o.sources)}</p>`).join('')}
      ${S.setting ? `<h3>${esc(T.setting)}</h3><p>${esc(S.setting)}${C.sup(S.sources)}</p>` : ''}
      ${S.status === 'summary' ? `<p class="note">${esc(T.summaryNote)}</p>` : ''}`}
    </div>
    <aside class="side">
      <h3>${esc(T.glance)}</h3>
      <dl class="kv">
        <dt>${esc(T.kPlanes)}</dt><dd>${planeLinks || '—'}</dd>
        <dt>${esc(T.kReleased)}</dt><dd>${esc(fmtDate(S.released_at))}</dd>
        <dt>${esc(T.kCode)}</dt><dd>${esc(S.code.toUpperCase())}</dd>
        <dt>${esc(T.kEntries)}</dt><dd>${esc(num(S.card_count))}${S.printed_size ? ` <span class="muted">${esc(T.inNumbered(S.printed_size))}</span>` : ''}</dd>
        <dt>${esc(T.kChars)}</dt><dd>${esc(chars.length)}</dd>
        <dt>${esc(T.kEvents)}</dt><dd>${esc(events.length)}</dd>
        ${itPrints ? `<dt>${esc(T.kItalian)}</dt><dd>${esc(num(S.italian_prints))}</dd>` : ''}
      </dl>
      ${planeLinks ? `<p class="note" style="margin:14px 0 0">${T.continuePlane(planeLinks)}</p>` : ''}
      ${S.retelling && S.status !== 'stub' ? `<div class="inbrief"><h3>${esc(T.inBrief)}</h3>${S.overview.map((o) => `<p>${esc(o.text)}${C.sup(o.sources)}</p>`).join('')}</div>` : ''}
    </aside>
  </div></section>
  ${chars.length || facs.length ? `<section class="band tint" id="cast"><div class="wrap">
    <h2>${esc(T.secCast)}</h2>
    ${chars.length ? `<h3 class="subhead">${esc(T.characters)}</h3><div class="roster">${chars.map(person).join('')}</div>` : ''}
    ${facs.length ? `<h3 class="subhead">${esc(T.factions)}</h3><div class="entries">${facs.map((f) => entry(f, 'faction', `<p class="role">${esc(cap(f.role ?? ''))}.${C.sup(S.sources)}</p><p>${esc(f.description)}${C.sup(f.sources)}</p>`)).join('')}</div>` : ''}
  </div></section>` : ''}
  ${locs.length ? `<section class="band" id="places"><div class="wrap">
    <h2>${esc(T.places)}</h2>
    <div class="entries">${locs.map((l) => entry(l, 'location', `<p>${esc(cap(l.description))}.${C.sup(l.sources)}</p>`)).join('')}</div>
  </div></section>` : ''}
  ${events.length ? `<section class="band tint" id="events"><div class="wrap">
    <h2>${esc(T.eventsTitle)}</h2>
    <ol class="chapters">${events.map((e) => `<li><div><h3>${esc(e.name)}</h3><p>${esc(e.description)}${C.sup(e.sources)}</p>
      ${e.characters.length ? `<p class="note">${esc(T.evChars)}: ${e.characters.map((c) => esc(name(c))).join(', ')}</p>` : ''}
      ${e.locations.length ? `<p class="note">${esc(T.evPlaces)}: ${e.locations.map((l) => esc(cap(name(l)))).join(', ')}</p>` : ''}
      ${e.cards.length ? thumbs(doc, e.cards, 7) : ''}</div></li>`).join('')}</ol>
    ${spotlight ? `<div class="spotlight"><h3>${esc(T.spotlightTitle)}</h3>${thumbs(doc, spotlight.cards, 14)}</div>` : ''}
  </div></section>` : ''}
  <section class="band vault drawer" id="cards"><div class="wrap">
    <h2>${esc(T.catalogue)}</h2>
    <p class="note">${esc(T.catalogueNote(S.name))}${itPrints ? ` ${esc(itPrints)}` : ''}</p>
    <div class="cardfilter">
      <input id="cf-q" type="search" placeholder="${esc(T.filterPh)}" aria-label="${esc(T.filterPh)}">
      <select id="cf-r" aria-label="${esc(T.rarityLabel)}"><option value="">${esc(T.allRarities)}</option>${rarities.map((r) => `<option value="${esc(r)}">${esc(T.rarity[r] ?? cap(r))}</option>`).join('')}</select>
      <select id="cf-l" aria-label="${esc(T.linksLabel)}"><option value="">${esc(T.fAll)}</option><option value="char">${esc(T.fChar)}</option><option value="rel">${esc(T.fRel)}</option><option value="spot">${esc(T.fSpot)}</option><option value="inf">${esc(T.fInf)}</option></select>
      <div class="seg" role="group" aria-label="${esc(T.viewLabel)}"><button type="button" id="v-img" aria-pressed="true">${esc(T.vImages)}</button><button type="button" id="v-list" aria-pressed="false">${esc(T.vList)}</button></div>
    </div>
    <p class="note" id="cf-n" aria-live="polite"></p>
    <ul class="imggrid" id="cardlist"></ul>
  </div></section>
  <section class="band" id="sources"><div class="wrap">
    <h2>${esc(T.secSources)}</h2>
    <p class="note">${esc(T.setSourcesNote)}</p>
    <div id="srclist"></div>
  </div></section>
  <section class="band tint" id="record"><div class="wrap cols">
    <div>
      <h2>${esc(T.recordTitle)}</h2>
      <dl class="kv">
        <dt>${esc(T.kId)}</dt><dd>${esc(S.id)}</dd>
        <dt>${esc(T.kRevision)}</dt><dd>${esc(S.meta.revision)}</dd>
        <dt>${esc(T.kFirst)}</dt><dd>${esc(fmtDate(S.meta.published))}</dd>
        <dt>${esc(T.kUpdated)}</dt><dd>${esc(fmtDate(S.meta.updated))}</dd>
        <dt>${esc(T.kRetrieved)}</dt><dd>${esc(fmtDate(S.meta.card_data_verified))} <span class="muted">(${esc(S.card_inventory_source ?? 'Scryfall')})</span></dd>
        ${LANG === 'it' && S.italian_prints_retrieved ? `<dt>${esc(T.kItalian)}</dt><dd>${esc(fmtDate(S.italian_prints_retrieved))} <span class="muted">(${esc(S.italian_prints_source ?? 'Scryfall')})</span></dd>` : ''}
        <dt>${esc(T.kStoryVerified)}</dt><dd>${S.meta.story_sources_verified ? esc(fmtDate(S.meta.story_sources_verified)) : esc(T.notVerifiedPl)}</dd>
        <dt>${esc(T.kSchema)}</dt><dd>${esc(doc.schema_version)} <span class="muted">(API ${esc(doc.api_version)})</span></dd>
      </dl>
    </div>
    <aside class="side">
      <h3>${esc(T.exportTitle)}</h3>
      <p class="note">${esc(T.exportNote(S.card_count))}</p>
      <p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="copyjson" type="button">${esc(T.copyJson)}</button><a class="btn" href="${esc(data(`sets/${S.code}.json`))}" target="_blank" rel="noopener">${esc(T.openJson)}</a></p>
      <p class="note" id="copied" aria-live="polite"></p>
    </aside>
  </div></section>`;

  $('#srclist').innerHTML = C.list();
  bindSups(main); bindSectionLinks(); centerRail();
  $('#copyjson').onclick = async () => {
    const out = { ...doc }; delete out.ent; delete out.src; delete out.cardById;
    try { await navigator.clipboard.writeText(JSON.stringify(out, null, 1)); $('#copied').textContent = T.copied; } catch { $('#copied').textContent = T.copyRefused; }
  };

  // Card catalogue: card images (as on Scryfall) or a compact list, with filters
  const charIds = new Set(doc.characters.map((c) => c.id));
  const rar = (c) => `<span title="${esc(T.rarity[c.rarity] ?? c.rarity)}">${sym(code, 'sym', RARITY_COLOR[c.rarity])}</span>`;
  const evi = (c) => (c.evidence.has_inferred ? `<i class="evi" title="${esc(T.infTitle)}"></i>` : '');
  let view = 'img';
  try { view = localStorage.getItem('mle-view') || 'img'; } catch {}
  const listCards = () => {
    const q = norm($('#cf-q').value.trim()), r = $('#cf-r').value, l = $('#cf-l').value;
    const rows = doc.cards.filter((c) => (!q || norm(`${c.name} ${c.name_en ?? ''} ${c.type_line}`).includes(q)) && (!r || c.rarity === r) &&
      (!l || (l === 'char' && c.entities.some((e) => charIds.has(e.id) && e.role === 'depicts')) || (l === 'rel' && c.related.length) || (l === 'spot' && c.story_spotlight) || (l === 'inf' && c.evidence.has_inferred)));
    $('#cf-n').textContent = T.count(rows.length, doc.cards.length) ? `${T.count(num(rows.length), plural(doc.cards.length, 'card'))}` : plural(rows.length, 'card');
    $('#v-img').setAttribute('aria-pressed', view === 'img');
    $('#v-list').setAttribute('aria-pressed', view === 'list');
    const ul = $('#cardlist');
    ul.className = view === 'img' ? 'imggrid' : 'cardgrid';
    ul.innerHTML = view === 'img'
      ? rows.map((c) => `<li><a href="${cardHash(esc(c.id))}">${cardImg(c, { size: 'normal', sizes: '(max-width: 520px) 45vw, 200px' })}<span class="cap"><span class="cap-no">${rar(c)}<span>${esc(c.collector_number)}</span>${evi(c)}</span><span class="nm">${esc(c.name)}</span></span></a></li>`).join('')
      : rows.map((c) => `<li><a href="${cardHash(esc(c.id))}"><span class="n"><span>${rar(c)}${esc(c.name)}${evi(c)}</span><span class="muted">${esc(c.collector_number)}</span></span><span class="t">${esc(c.type_line)}</span></a></li>`).join('');
  };
  for (const id of ['cf-q', 'cf-r', 'cf-l']) $(`#${id}`).addEventListener('input', listCards);
  $('#v-img').onclick = () => { view = 'img'; try { localStorage.setItem('mle-view', view); } catch {} listCards(); };
  $('#v-list').onclick = () => { view = 'list'; try { localStorage.setItem('mle-view', view); } catch {} listCards(); };
  listCards();
  if (section) requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView());
  const X = T.exp;
  exportRows = ['#cardlist', doc.cards.map((c) => ({ [X.number]: c.collector_number, [X.name]: c.name, [X.mana]: c.mana_cost ?? '', [X.type]: c.type_line, [X.rarity]: T.rarity[c.rarity] ?? c.rarity, [X.inferred]: c.evidence.has_inferred ? X.yes : X.no, [X.related]: c.related.length, [X.link]: cardHash(c.id) }))];
}

// ---------------------------------------------------------------- card page
const TOPIC_ORDER = ['subject', 'character', 'relations', 'faction', 'location', 'event', 'flavor', 'interpretation', 'setting', 'gap'];
const EDGE = { shared_character: 'var(--e-character)', character_relationship: 'var(--e-rel)', shared_faction: 'var(--e-faction)', shared_location: 'var(--e-location)', shared_event: 'var(--e-event)', story_sequence: 'var(--e-story)', story_context: 'var(--e-ctx)' };

function claimHtml(x, C, drop = false) {
  const tag = T.clsTag[x.cls] ? `<span class="tag" title="${esc(T.clsTitle[x.cls])}">${esc(T.clsTag[x.cls])}</span>` : '';
  return `<p class="claim ${esc(x.cls)}${drop ? ' drop' : ''}">${tag}${esc(x.text)}${C.sup(x.sources)}</p>${x.basis ? `<span class="basis">${esc(T.basedOn)}${esc(x.basis)}</span>` : ''}`;
}

function frameHtml(card, face) {
  const f = face ?? card;
  const pt = f.power != null ? `${f.power}/${f.toughness}` : f.loyalty != null ? `${T.loyalty} ${f.loyalty}` : f.defense != null ? `${T.defense} ${f.defense}` : '';
  return `<div class="frame" style="--fc:${frameColor({ colors: card.colors, type_line: f.type_line })}" role="img" aria-label="${esc(f.name)}: ${esc(T.textVersion)}">
    <div class="fbar"><span>${esc(f.name)}</span><span>${mana(f.mana_cost ?? '')}</span></div>
    <div class="fart"><span>${esc(T.noImage)}<br><a href="${esc(card.source?.url ?? '#')}" rel="noopener">${esc(T.seeOnScryfall)}</a></span></div>
    <div class="fbar" style="font-size:14px"><span>${esc(f.type_line ?? '')}</span><span>${esc(card.set.toUpperCase())}</span></div>
    <div class="ftext"><span class="rules">${mana(f.oracle_text ?? '')}</span>${f.flavor_text ? `<i>${flavorHtml(f.flavor_text)}</i>` : ''}</div>
    <div class="ffoot"><span>${esc(T.illus)} ${esc(card.artist ?? T.unknown)} · ™ &amp; © Wizards of the Coast</span>${pt ? `<span class="pt">${esc(pt)}</span>` : ''}</div>
  </div>`;
}

// Where an entity of a card is described on its set page.
const ENTITY_SECTION = { character: 'cast', faction: 'cast', location: 'places', event: 'events' };

async function cardPage(code, id) {
  const info = setInfo(code);
  if (!info) return notFound();
  const doc = await loadSet(code);
  const card = doc.cardById.get(id);
  if (!card) return notFound();
  const S = doc.set;
  setAccent(setColor(info));
  title(`${card.name} (${S.name})`);
  const C = citer(doc, card);
  const claims = card.narrative.claims;
  const i = doc.cards.indexOf(card);
  const prev = doc.cards[i - 1], next = doc.cards[i + 1];
  const faces = card.faces?.length ? card.faces : null;
  const images = (faces?.some((f) => f.image) ? faces.map((f) => f.image) : [card.image]).filter(Boolean);
  const planeLinks = S.planes.map((p) => `<a href="#plane-${esc(p.slice(6))}">${esc(shortPlane(doc.ent.get(p)?.name ?? p))}</a>`).join(', ');
  const row = (k, v) => (v ? `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>` : '');
  const faceRows = (f) => `${row(T.rMana, f.mana_cost ? mana(f.mana_cost) : '')}${row(T.rType, esc(f.type_line))}${row(T.rRules, f.oracle_text ? `<span class="rules">${mana(f.oracle_text)}</span>` : '')}${row(T.rFlavor, f.flavor_text ? `<span class="flavor">${flavorHtml(f.flavor_text)}</span>` : '')}${row(f.power != null ? T.rPT : f.loyalty != null ? T.rLoyalty : T.rDefense, f.power != null ? `${esc(f.power)}/${esc(f.toughness)}` : esc(f.loyalty ?? f.defense ?? ''))}`;
  // The first statement opens with an initial when it is documented.
  let first = true;
  const lore = TOPIC_ORDER.map((t) => {
    const xs = claims.filter((x) => x.topic === t);
    return xs.length ? `<h3>${esc(T.topics[t])}</h3>${xs.map((x) => { const h = claimHtml(x, C, first && x.cls === 'documented'); first = false; return h; }).join('')}` : '';
  }).join('');
  const ex = retellingExcerpts(S.retelling, card.id).slice(0, 3);
  const storyChar = ex.length ? null : card.entities.filter((e) => e.id.startsWith('character:') && ['depicts', 'context'].includes(e.role)).map((e) => doc.ent.get(e.id)).find((e) => e?.retelling);
  const excerptHtml = ex.length
    ? `<div class="excerpts"><h3>${esc(T.inRetelling)} <span class="tag rtag">${esc(T.rtTag)}</span></h3>${ex.map(({ chapter, block }) => `<div class="excerpt">${chapter ? `<span class="chapter">${esc(chapter)}</span>` : ''}${retellingHtml({ blocks: [block] }, C, doc, { drop: false, omit: card.id })}</div>`).join('')}<div class="rt-end"></div><p><a class="more-link" href="#set-${esc(code)}/story">${esc(T.continueReading(S.name))}</a></p></div>`
    : storyChar ? `<div class="excerpts"><h3>${esc(T.charStory(storyChar.name))} <span class="tag rtag">${esc(T.rtTag)}</span></h3>${retellingHtml({ blocks: storyChar.retelling.blocks.filter((b) => b.type === 'paragraph').slice(0, 2) }, C, doc, { drop: false, omit: card.id })}<div class="rt-end"></div><p><a class="more-link" href="#set-${esc(code)}/cast">${esc(T.readStoryOf(storyChar.name))}</a></p></div>` : '';
  const rel = card.related;
  const relHtml = rel.length ? `
    <div class="constellation" id="graph" aria-hidden="true"></div>
    <ul class="edge-legend">${[...new Set(rel.map((r) => r.type))].map((t) => `<li style="--ec:${EDGE[t] ?? 'var(--pc)'}">${esc(T.edgeTypes[t] ?? t)}</li>`).join('')}${rel.some((r) => r.classification === 'inferred') ? `<li class="dashed">${esc(T.edgeInferred)}</li>` : ''}</ul>
    <ol class="rels" aria-label="${esc(T.graphLabel(card.name, plural(rel.length, 'related')))}">${rel.map((r) => { const o = doc.cardById.get(r.card); return `<li style="--ec:${EDGE[r.type] ?? 'var(--pc)'}"><a class="rthumb" href="${cardHash(esc(r.card))}" tabindex="-1" aria-hidden="true">${o ? cardImg(o, { size: 'small', sizes: '62px' }) : ''}</a><div><a class="rname" href="${cardHash(esc(r.card))}">${esc(o?.name ?? r.card)}</a><span class="rlabel">${esc(r.label)}${r.classification === 'inferred' ? ` <span class="tag">${esc(T.clsTag.inferred)}</span>` : ''}</span><p class="${r.classification === 'inferred' ? 'claim inferred' : ''}">${esc(r.explanation)}${C.sup(r.sources)}</p></div></li>`; }).join('')}</ol>`
    : `<p class="claim undocumented">${esc(T.noRel)}</p>`;

  // Characters, factions, places and events this card is linked to.
  const seen = new Set();
  const chips = card.entities.filter((e) => doc.ent.get(e.id) && !seen.has(e.id) && seen.add(e.id)).map((e) => {
    const kind = e.id.split(':')[0];
    const href = kind === 'plane' ? `#plane-${e.id.slice(6)}` : `#set-${code}/${ENTITY_SECTION[kind] ?? 'story'}`;
    return `<li><a class="chip" href="${esc(href)}" style="--c:var(--e-${kind === 'plane' ? 'story' : esc(kind)})"><small>${esc(T.roles[e.role] ?? '')}</small><span>${esc(cap(doc.ent.get(e.id).name))}</span></a></li>`;
  });
  const flavor = faces ? faces.map((f) => f.flavor_text).filter(Boolean).join('\n\n') : card.flavor_text;
  const cost = card.mana_cost || faces?.[0]?.mana_cost;
  const typeLine = faces ? faces.map((f) => f.type_line).join(' // ') : card.type_line;
  const pagerLink = (c, dir) => (c ? `<a class="pg-${dir}" href="${cardHash(esc(c.id))}"><span class="pg-thumb">${cardImg(c, { size: 'small', sizes: '52px' })}</span><span class="pg-text"><small>${esc(dir === 'prev' ? T.prevCard : T.nextCard)}</small><b>${esc(c.name)}</b></span></a>` : '<span></span>');

  main.innerHTML = `
  <section class="plate vault"><div class="wrap plate-grid">
    <figure class="specimen">
      <div class="mount"><div id="cimg">${frameHtml(card, faces?.[0])}</div></div>
      ${images.length > 1 ? `<div class="faces" role="group" aria-label="${esc(T.face)}">${faces.map((f, k) => `<button class="btn" type="button" data-face="${k}" aria-pressed="${k === 0}">${esc(f.name)}</button>`).join('')}</div>` : ''}
      <figcaption>${esc(T.illusBy(card.artist ?? T.unknownArtist))}</figcaption>
    </figure>
    <div class="plate-text">
      <div class="crumbs"><a href="#home">${esc(T.sets)}</a><span aria-hidden="true">›</span>${planeLinks}${planeLinks ? '<span aria-hidden="true">›</span>' : ''}<a href="#set-${esc(code)}">${esc(S.name)}</a></div>
      <p class="shelfmark"><span title="${esc(T.rarity[card.rarity] ?? card.rarity)}">${sym(code, 'sym', RARITY_COLOR[card.rarity])}</span><span>${esc(code.toUpperCase())} ${esc(card.collector_number)}</span><span class="rarity">${esc(T.rarity[card.rarity] ?? cap(card.rarity))}</span></p>
      <h1>${esc(card.name)}${card.evidence.has_inferred ? `<span class="evi" title="${esc(T.entryInfTitle)}" aria-label="${esc(T.entryInfTitle)}" role="img"></span>` : ''}</h1>
      ${LANG === 'it' && card.name_en && card.name_en !== card.name ? `<p class="alias" lang="en">${esc(card.name_en)}</p>` : ''}
      <p class="typeline"><span>${esc(typeLine)}</span>${cost ? `<span class="cost">${mana(cost)}</span>` : ''}</p>
      ${flavor ? `<blockquote class="flavor-quote">${flavorHtml(flavor)}</blockquote>` : ''}
      ${chips.length ? `<div class="incard"><h2>${esc(T.inCard)}</h2><ul>${chips.join('')}</ul></div>` : ''}
      <p class="plate-actions"><a class="btn" href="${esc(card.source.url)}" rel="noopener">${esc(T.viewScryfall)}</a><a class="btn" href="#set-${esc(code)}/cards">${esc(T.allCardsOf(S.name))}</a></p>
    </div>
  </div></section>
  <section class="band"><div class="wrap cols">
    <div class="article lore">
      <h2>${esc(T.story)}</h2>
      ${excerptHtml}
      <div class="legend" role="note"><span><b>${esc(T.legendDoc)}</b>${esc(T.legendDocText)}</span><span class="claim inferred"><span class="tag">${esc(T.clsTag.inferred)}</span>${esc(T.legendInf)}</span><span class="claim undocumented">${esc(T.legendUndoc)}</span><a href="#about">${esc(T.howWritten)}</a></div>
      ${lore}
    </div>
    <aside class="stack">
      <div class="side cardtext">
        <h3>${esc(T.cardText)}</h3>
        ${LANG === 'it' && card.print_language === 'en' ? `<p class="printnote">${esc(T.printNote)}</p>` : ''}
        <table class="info"><tbody>
          ${T.rNameEn && card.name_en && card.name_en !== card.name ? row(T.rNameEn, esc(card.name_en)) : ''}
          ${faces ? faces.map((f) => `<tr><th colspan="2" scope="rowgroup" class="facehead">${esc(f.name)}</th></tr>${faceRows(f)}`).join('') : faceRows(card)}
          ${row(T.rRarity, esc(T.rarity[card.rarity] ?? cap(card.rarity)))}
          ${row(T.rSet, `<a href="#set-${esc(code)}">${esc(S.name)}</a> (${esc(code.toUpperCase())}) ${esc(card.collector_number)}`)}
          ${row(T.rId, `<code>${esc(card.id)}</code>`)}
          ${row(T.rWatermark, card.watermark ? esc(cap(card.watermark)) : '')}
          ${row(T.rSpot, card.story_spotlight ? esc(T.rSpotYes) : '')}
          ${row(T.rArtist, esc(card.artist))}
          ${row(T.rAlt, card.alternate_entries.length ? esc(T.rAltText(card.alternate_entries.join(', '))) : '')}
        </tbody></table>
      </div>
      <div class="side">
        <h3>${esc(T.record)}</h3>
        <dl class="kv">
          <dt>${esc(T.kId)}</dt><dd>${esc(card.id)}</dd>
          <dt>${esc(T.kRevision)}</dt><dd>${esc(card.meta.revision)}</dd>
          <dt>${esc(T.kPublished)}</dt><dd>${esc(fmtDate(card.meta.published))}</dd>
          <dt>${esc(T.kUpdatedShort)}</dt><dd>${esc(fmtDate(card.meta.updated))}</dd>
          <dt>${esc(T.kCardData)}</dt><dd>${esc(T.retrieved(fmtDate(card.meta.card_data_verified)))}</dd>
          <dt>${esc(T.kStorySources)}</dt><dd>${card.meta.story_sources_verified ? esc(T.verified(fmtDate(card.meta.story_sources_verified))) : esc(T.notReverified)}</dd>
        </dl>
        ${card.meta.history?.length ? `<h3 style="margin-top:18px;font-size:19px">${esc(T.history)}</h3><ul class="note" style="padding-left:1.2em;margin:0">${card.meta.history.slice().reverse().map((h) => `<li>${esc(T.revisionOn(h.revision, fmtDate(h.date)))}</li>`).join('')}</ul>` : ''}
      </div>
    </aside>
  </div></section>
  <section class="band vault links" id="links"><div class="wrap">
    <h2>${esc(T.relatedTitle)}</h2>
    <p class="note">${esc(T.relatedNote(S.name))}</p>
    ${relHtml}
  </div></section>
  <section class="band"><div class="wrap">
    <h2>${esc(T.secSources)}</h2>
    <div id="srclist"></div>
    <nav class="pager" aria-label="${esc(T.cardNav)}">${pagerLink(prev, 'prev')}${pagerLink(next, 'next')}</nav>
  </div></section>`;

  // The relationship list is rendered after the lore so its citations number on from it.
  $('#srclist').innerHTML = C.list();
  bindSups(main);

  // Official card image, unaltered; the text frame stays if the image cannot load.
  const showImage = (k) => {
    const url = images[k];
    if (!url) return;
    const im = new Image();
    im.alt = T.imgAlt(faces?.[k]?.name ?? card.name, card.artist ?? T.unknownArtist);
    im.className = 'cimg';
    im.sizes = '(max-width: 820px) 88vw, 400px';
    im.srcset = `${imgAt(url, 'normal')} 488w, ${imgAt(url, 'large')} 672w`;
    im.onload = () => { const box = $('#cimg'); if (box) box.replaceChildren(im); };
    im.onerror = () => { const box = $('#cimg'); if (box) box.innerHTML = frameHtml(card, faces?.[k]); };
    im.src = imgAt(url, 'large');
  };
  showImage(0);
  for (const b of main.querySelectorAll('[data-face]')) b.onclick = () => {
    for (const o of main.querySelectorAll('[data-face]')) o.setAttribute('aria-pressed', o === b);
    $('#cimg').innerHTML = frameHtml(card, faces[+b.dataset.face]);
    showImage(+b.dataset.face);
  };

  if (rel.length) {
    const box = $('#graph');
    let lastW = -1;
    const ro = new ResizeObserver(() => { if (box.clientWidth !== lastW) { lastW = box.clientWidth; drawConstellation(box, card, rel, doc); } });
    ro.observe(box);
  }
  const X = T.exp;
  exportRows = ['.rels', rel.map((r) => ({ [X.card]: doc.cardById.get(r.card)?.name ?? r.card, [X.relationship]: r.label, [X.explanation]: r.explanation, [X.classification]: T.clsTag[r.classification] ?? r.classification, [X.link]: cardHash(r.card) }))];
}

// Story connections as a constellation: the card in the centre, the cards linked
// to it on an orbit, each line coloured by the kind of link (dashed if inferred).
// The list under it carries the same links with their explanations; on narrow
// screens the list alone is shown.
function drawConstellation(box, card, rel, doc) {
  const W = box.clientWidth;
  if (W < 640) { box.innerHTML = ''; box.style.height = '0px'; return; }
  const n = rel.length;
  const cw = Math.round(Math.min(176, Math.max(128, W * 0.15)));
  const ch = Math.round(cw * 680 / 488);
  const nw = W >= 1000 ? 112 : 92;
  const capH = 70;
  const nh = Math.round(nw * 680 / 488) + capH;
  const H = Math.round(n <= 2 ? Math.max(ch, nh) + 40 : Math.max(2 * (ch / 2 + nh + 34), n > 6 ? 720 : 640));
  const cx = W / 2, cy = H / 2;
  const rx = W / 2 - nw / 2 - 6, ry = H / 2 - nh / 2 - 2;
  const angles = n === 1 ? [0] : n === 2 ? [0, Math.PI] : rel.map((_, k) => -Math.PI / 2 + (k * 2 * Math.PI) / n);
  const pos = angles.map((a) => ({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }));
  const imgMid = (y) => y - nh / 2 + (nh - capH) / 2;
  const lines = rel.map((r, k) => `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${pos[k].x.toFixed(1)}" y2="${imgMid(pos[k].y).toFixed(1)}" stroke="${EDGE[r.type] ?? 'var(--pc)'}"${r.classification === 'inferred' ? ' stroke-dasharray="6 6"' : ''}/>`).join('');
  const node = (o, r, k) => `<a class="gnode" href="${cardHash(esc(o.id))}" tabindex="-1" style="left:${(pos[k].x - nw / 2).toFixed(1)}px;top:${(pos[k].y - nh / 2).toFixed(1)}px;width:${nw}px;--ec:${EDGE[r.type] ?? 'var(--pc)'}">${cardImg(o, { size: 'small', sizes: `${nw}px` })}<b>${esc(o.name)}</b><small>${esc(r.label)}</small></a>`;
  box.style.height = `${H}px`;
  box.innerHTML = `<svg class="edges" viewBox="0 0 ${W} ${H}"><ellipse class="orbit" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>${lines}</svg>
    <div class="gnode center" style="left:${(cx - cw / 2).toFixed(1)}px;top:${(cy - ch / 2).toFixed(1)}px;width:${cw}px">${cardImg(card, { size: 'normal', sizes: `${cw}px` })}</div>
    ${rel.map((r, k) => { const o = doc.cardById.get(r.card); return o ? node(o, r, k) : ''; }).join('')}`;
}
// ---------------------------------------------------------------- about
async function about() {
  title(T.aboutTitle);
  setAccent('#c4a35c');
  const sc = INDEX.scope;
  main.innerHTML = `
  <section class="phero vault"><div class="wrap">
    <h1>${esc(T.aboutH1)}</h1>
    <p class="standfirst">${esc(T.aboutLede)}</p>
  </div></section>
  <section class="band"><div class="wrap cols">
    <div>
      <h2>${esc(T.covers)}</h2>
      <p>${esc(T.coversText(fmtDate(sc.min_release_date), plural(INDEX.totals.sets, 'set'), num(INDEX.totals.cards)))}</p>
      <p>${esc(T.ubText([...new Set(Object.values(sc.excluded).map((v) => String(v).replace(/^Universes Beyond \((.+?)( eternal cards)?\)$/, '$1')))].join(', ')))}</p>
      <h2>${esc(T.langTitle)}</h2>
      <p>${esc(T.langText)}</p>
      <h2>${esc(T.howRead)}</h2>
      <p>${esc(T.everyClassified)}</p>
      <div class="legend" role="note" style="display:grid;gap:10px">
        <span><span><b>${esc(T.aDoc)}</b>${esc(T.aDocText)}</span></span>
        <span class="claim inferred"><span class="tag">${esc(T.clsTag.inferred)}</span>${esc(T.aInf)}</span>
        <span class="claim undocumented">${esc(T.aUndoc)}</span>
      </div>
      <p>${esc(T.ringText[0])}<span class="evi" role="img" aria-label="${esc(T.ring)}"></span>${esc(T.ringText[1])}</p>
      <h2>${esc(T.aRetellings)}</h2>
      <p>${esc(T.aRetellingsText)}</p>
      <h2>${esc(T.aRelated)}</h2>
      <p>${esc(T.aRelatedText)}</p>
      <p>${esc(T.aContextText)}</p>
      <h2>${esc(T.aFrom)}</h2>
      <p>${T.aFrom1}</p>
      <p>${esc(T.aFrom2)}</p>
      <h2>${esc(T.aUpdates)}</h2>
      <p>${esc(T.aUpdatesText)}</p>
      <div id="validation"></div>
    </div>
    <aside class="side">
      <h3>${esc(T.legal)}</h3>
      <p class="note" lang="en">${esc(T.fcp)}</p>
      ${T.fcpTr ? `<p class="note">${esc(T.fcpTr)}</p>` : ''}
      <p class="note">${esc(T.legalMore)}</p>
      <p class="note">${esc(T.scryfallLegal)}</p>
      <h3>${esc(T.lastUpdate)}</h3>
      <p class="note">${esc(fmtDate(INDEX.generated_at))}</p>
    </aside>
  </div></section>`;
  exportRows = null;
  try {
    const v = await getJSON('data/validation.json');
    const box = $('#validation');
    if (box) box.innerHTML = `<p class="note">${esc(T.lastBuild(plural(v.sets.length, 'set'), plural(v.errors.length, 'error'), plural(v.warnings.length, 'warning')))}</p>`;
  } catch {}
}

function notFound() {
  title(T.notFoundTitle);
  main.innerHTML = `<section class="band"><div class="wrap"><h1>${esc(T.notFoundTitle)}</h1><p>${esc(T.notFoundText)}</p><p><a class="btn" href="#home">${esc(T.browseAll)}</a></p></div></section>`;
}

// ---------------------------------------------------------------- search
const q = $('#q'), results = $('#results');
let hits = [], active = -1;
async function loadSearch() {
  if (SEARCH) return;
  try { SEARCH = (await getJSON(data('search.json'))).cards.map(([name, code, cn, en]) => ({ name, en, code, id: `${code}-${cn}`, n: norm(name), ne: en ? norm(en) : null })); } catch { SEARCH = []; }
  if (q.value) renderResults();
}
function renderResults() {
  const term = norm(q.value.trim());
  if (!term || !INDEX) { closeSearch(); return; }
  const rank = (s) => (s.startsWith(term) ? 0 : s.includes(` ${term}`) ? 1 : 2);
  const match = (arr, key, max) => arr.filter((x) => key(x).includes(term)).sort((a, b) => rank(key(a)) - rank(key(b)) || key(a).localeCompare(key(b))).slice(0, max);
  const planes = match(INDEX.planes, (p) => norm(p.name), 4).map((p) => ({ href: `#plane-${p.id}`, label: p.name, meta: plural(p.sets.length, 'set') }));
  const sets = match(INDEX.sets, (s) => norm(`${s.name} ${s.code}`), 5).map((s) => ({ href: `#set-${s.code}`, label: s.name, meta: s.released_at.slice(0, 4) }));
  // Italian pages also find cards by their English name.
  const cardKey = (c) => (c.n.includes(term) || !c.ne ? c.n : c.ne);
  const cards = SEARCH ? match(SEARCH, cardKey, 12).map((c) => ({ href: cardHash(c.id), label: c.name, meta: `${setInfo(c.code)?.name ?? c.code.toUpperCase()}${!c.n.includes(term) && c.en ? ` (${c.en})` : ''}` })) : [];
  hits = [...planes, ...sets, ...cards];
  active = hits.length ? 0 : -1;
  const group = (head, xs, off) => (xs.length ? `<h4>${esc(head)}</h4>${xs.map((h, k) => `<a href="${esc(h.href)}" role="option" id="hit-${off + k}" class="${off + k === active ? 'on' : ''}"><span>${esc(h.label)}</span><small>${esc(h.meta)}</small></a>`).join('')}` : '');
  results.innerHTML = hits.length ? group(T.sPlanes, planes, 0) + group(T.sSets, sets, planes.length) + group(T.sCards, cards, planes.length + sets.length) : `<h4>${esc(SEARCH ? T.nothing : T.loadingNames)}</h4>`;
  results.classList.add('open');
  q.setAttribute('aria-expanded', 'true');
}
function closeSearch() { results.classList.remove('open'); q.setAttribute('aria-expanded', 'false'); }
q.addEventListener('focus', () => { loadSearch(); if (q.value) renderResults(); });
q.addEventListener('input', renderResults);
q.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSearch(); return; }
  if (!hits.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  active = (active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
  for (const a of results.querySelectorAll('a')) a.classList.toggle('on', a.id === `hit-${active}`);
  $(`#hit-${active}`)?.scrollIntoView({ block: 'nearest' });
});
$('#searchform').addEventListener('submit', (e) => {
  e.preventDefault();
  if (hits[active]) { location.hash = hits[active].href; q.value = ''; q.blur(); closeSearch(); }
});
results.addEventListener('click', (e) => { if (e.target.closest('a')) { q.value = ''; closeSearch(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.search')) closeSearch(); });

// ---------------------------------------------------------------- language
// The fixed parts of the page (header and footer) follow the chosen language.
function applyStatic() {
  root.lang = LANG;
  $('.brand-name').textContent = T.site;
  $('.brand').setAttribute('aria-label', T.site);
  $('[data-nav=home]').textContent = T.navSets;
  $('[data-nav=about]').textContent = T.navAbout;
  $('label[for=q]').textContent = T.searchLabel;
  q.placeholder = T.searchPh;
  $('#langs').setAttribute('aria-label', T.language);
  for (const b of document.querySelectorAll('[data-lang]')) { b.setAttribute('aria-pressed', b.dataset.lang === LANG); b.title = T.langName[b.dataset.lang]; }
  $('#fcp').textContent = T.fcp;
  $('#fcp-tr').textContent = T.fcpTr ?? '';
  $('#fcp-tr').hidden = !T.fcpTr;
  $('#footer-data').innerHTML = T.footerData;
  if (INDEX) $('#builtline').textContent = T.built(fmtDate(INDEX.generated_at));
}
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => {
  if (b.dataset.lang === LANG) return;
  LANG = b.dataset.lang; T = window.MLE_UI[LANG];
  try { localStorage.setItem('mle-lang', LANG); } catch {}
  INDEX = null; SEARCH = null; SETS = new Map();
  const y = scrollY;
  applyStatic();
  route(false).then(() => scrollTo(0, y));
});

// ---------------------------------------------------------------- export + router
addEventListener('claude:export', (e) => { if (exportRows) e.detail.setRows(exportRows[0], exportRows[1]); });

async function route(top = true) {
  const h = location.hash.slice(1);
  closeSearch();
  exportRows = null;
  try {
    if (!INDEX) {
      INDEX = await getJSON(data('index.json'));
      $('#builtline').textContent = T.built(fmtDate(INDEX.generated_at));
    }
    ensureSprite();
    for (const a of document.querySelectorAll('[data-nav]')) a.toggleAttribute('aria-current', (a.dataset.nav === 'about') === (h === 'about'));
    let m;
    if (!h || h === 'home') home();
    else if (h === 'about') await about();
    else if ((m = h.match(/^plane-([a-z0-9-]+)$/))) await plane(m[1]);
    else if ((m = h.match(/^set-([a-z0-9]+)(?:\/([a-z]+))?$/))) await setPage(m[1], m[2]);
    else if ((m = h.match(/^card-([a-z0-9]+)-([a-z0-9-]+)$/))) await cardPage(m[1], `${m[1]}-${m[2]}`);
    else notFound();
    for (const a of document.querySelectorAll('[data-nav][aria-current]')) a.setAttribute('aria-current', 'page');
  } catch (err) {
    main.innerHTML = `<section class="band"><div class="wrap"><h1>${esc(T.errorTitle)}</h1><p>${esc(err.message)}</p><p><a class="btn" href="#home">${esc(T.backAll)}</a></p></div></section>`;
  }
  if (top) scrollTo(0, 0);
}
addEventListener('hashchange', () => route());
applyStatic();
route();
}
