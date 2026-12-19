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
const setIcon = (info, color) => (info?.icon ? `<svg viewBox="${esc(info.icon.viewBox)}" aria-hidden="true" style="--sc:${esc(color ?? 'var(--ink)')}">${info.icon.paths.map((d) => `<path d="${esc(d)}"/>`).join('')}</svg>` : `<svg viewBox="0 0 32 32" aria-hidden="true" style="--sc:${esc(color ?? 'var(--ink)')}"><circle cx="16" cy="16" r="12"/></svg>`);

function setTile(s) {
  const planes = s.planes.map((p) => shortPlane(planeInfo(p)?.name ?? p)).join(', ');
  const cover = s.cover ? `<span class="cover">${cardImg({ ...s.cover, colors: [] }, { size: 'small', sizes: '64px' })}</span>` : '';
  return `<a class="set${cover ? ' has-cover' : ''}" href="#set-${esc(s.code)}">${cover}<span><b>${setIcon(s, planeColor(s.planes[0]))}${esc(s.name)}</b><small>${esc(fmtDate(s.released_at))}${planes ? ` · ${esc(planes)}` : ''}</small><span class="status">${esc(T.status[s.status] ?? '')} · ${esc(plural(s.card_count, 'card'))}</span></span></a>`;
}

function setAccent(color) { root.style.setProperty('--pc', color || '#b3263a'); }

// Seeded random numbers, so the star field is the same on every visit.
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

// ---------------------------------------------------------------- home
function home() {
  title('');
  setAccent('#b3263a');
  const t = INDEX.totals;
  const years = [...new Set(INDEX.sets.map((s) => s.released_at.slice(0, 4)))];
  const documented = INDEX.sets.filter((s) => s.status !== 'stub').length;
  const latest = INDEX.sets.filter((s) => s.cover).slice(0, 5);
  main.innerHTML = `
  <section class="hero band"><div class="wrap">
    <div>
      <h1>${esc(T.heroTitle)}</h1>
      <p class="lede">${esc(T.heroLede)}</p>
      <div class="stats">
        <div><b>${esc(t.sets)}</b><span>${esc(T.statSets(years[years.length - 1], years[0]))}</span></div>
        <div><b>${esc(num(t.cards))}</b><span>${esc(T.statCards)}</span></div>
        <div><b>${esc(INDEX.planes.length)}</b><span>${esc(T.statPlanes)}</span></div>
      </div>
      <p>${esc(T.choose)} ${documented < t.sets ? esc(T.written(documented, t.sets)) : ''}</p>
      <div class="planechips">${INDEX.planes.map((p) => `<a class="chip" href="#plane-${esc(p.id)}"><i class="dot" style="--c:${esc(p.color)}"></i>${esc(shortPlane(p.name))}</a>`).join('')}</div>
    </div>
    <svg id="cosmos" role="img" aria-label="${esc(T.mapLabel)}"></svg>
  </div></section>
  ${latest.length ? `<section class="band fanband"><div class="wrap"><div class="fanrow">${latest.map((s) => `<a href="${cardHash(esc(s.cover.id))}" data-drop title="${esc(`${s.cover.name} · ${s.name}`)}">${cardImg({ ...s.cover, colors: [] }, { size: 'normal', sizes: '200px' })}<span>${esc(s.name)}</span></a>`).join('')}</div></div></section>` : ''}
  <section class="band"><div class="wrap">
    <div class="toolbar"><h2 style="margin:0 auto 0 0">${esc(T.sets)}</h2>
      <div class="seg" role="group" aria-label="${esc(T.groupSets)}"><button id="by-year" aria-pressed="true">${esc(T.byYear)}</button><button id="by-plane" aria-pressed="false">${esc(T.byPlane)}</button></div>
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
      : INDEX.planes.map((p) => ({ title: `<a href="#plane-${esc(p.id)}" style="text-decoration:none">${esc(shortPlane(p.name))}</a>`, sets: INDEX.sets.filter((s) => s.planes.includes(p.id)) }));
    $('#catalogue').innerHTML = groups.map((g) => `<div class="year"><h3>${g.title}</h3><div class="sets">${g.sets.map(setTile).join('')}</div></div>`).join('');
  };
  $('#by-year').onclick = () => { mode = 'year'; try { localStorage.setItem('mle-group', mode); } catch {} draw(); };
  $('#by-plane').onclick = () => { mode = 'plane'; try { localStorage.setItem('mle-group', mode); } catch {} draw(); };
  draw();
  const X = T.exp;
  exportRows = ['#catalogue', INDEX.sets.map((s) => ({ [X.set]: s.name, [X.code]: s.code.toUpperCase(), [X.released]: s.released_at, [X.planes]: s.planes.map((p) => planeInfo(p)?.name ?? p).join(', '), [X.story]: T.status[s.status], [X.cards]: s.card_count, [X.link]: `#set-${s.code}` }))];
}

function drawCosmos(svg) {
  const W = svg.clientWidth || 600;
  const H = Math.round(Math.max(W < 600 ? 220 : 300, W * 0.72));
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('height', H);
  const r = rng(7);
  const stars = Array.from({ length: Math.round(W * H / 3000) }, () => `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(r() * 1.2 + 0.2).toFixed(2)}" fill="#e9e4ff" opacity="${(r() * 0.6 + 0.15).toFixed(2)}"/>`).join('');
  // Planes in order of their first set: a sunflower spiral from the centre outwards.
  const first = (p) => Math.min(...p.sets.map((c) => +setInfo(c).released_at.replace(/-/g, '')));
  const planes = [...INDEX.planes].sort((a, b) => first(a) - first(b));
  const n = planes.length;
  const cx = W / 2, cy = H / 2, rx = W / 2 - 46, ry = H / 2 - 36;
  const pts = planes.map((p, i) => {
    const a = i * 2.39996 - Math.PI / 2;
    const k = Math.sqrt((i + 0.6) / n);
    return { p, x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k, rad: 6 + Math.sqrt(p.sets.length) * 4.2 };
  });
  const lines = [];
  for (const a of pts) {
    const near = pts.filter((b) => b !== a).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y)).slice(0, 2);
    for (const b of near) if (a.p.id < b.p.id || !near.includes(a)) lines.push(`<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="#8f84c9" stroke-opacity=".22"/>`);
  }
  // Labels: below the orb, else above, right or left — whichever is free.
  const boxes = pts.map((q) => ({ x: q.x - q.rad, y: q.y - q.rad, w: q.rad * 2, h: q.rad * 2 }));
  const hit = (b) => boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y) || b.x < 2 || b.x + b.w > W - 2 || b.y < 2 || b.y + b.h > H - 2;
  const labels = pts.map((q) => {
    const name = shortPlane(q.p.name);
    const w = name.length * 6.6 + 4, h = 16;
    const opts = [[q.x - w / 2, q.y + q.rad + 3], [q.x - w / 2, q.y - q.rad - 3 - h], [q.x + q.rad + 4, q.y - h / 2], [q.x - q.rad - 4 - w, q.y - h / 2]];
    const pick = opts.find(([x, y]) => !hit({ x, y, w, h })) ?? opts[0];
    boxes.push({ x: pick[0], y: pick[1], w, h });
    return `<text x="${(pick[0] + w / 2).toFixed(1)}" y="${(pick[1] + 12.5).toFixed(1)}" text-anchor="middle">${esc(name)}</text>`;
  });
  svg.innerHTML = `${stars}${lines.join('')}${pts.map((q, i) => `<a href="#plane-${esc(q.p.id)}" aria-label="${esc(q.p.name)}: ${esc(plural(q.p.sets.length, 'set'))}">
    <circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(q.rad + 7).toFixed(1)}" fill="${esc(q.p.color)}" opacity=".18"/>
    <circle class="orb" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.rad.toFixed(1)}" fill="${esc(q.p.color)}"/>
    <circle cx="${(q.x - q.rad * 0.35).toFixed(1)}" cy="${(q.y - q.rad * 0.35).toFixed(1)}" r="${(q.rad * 0.35).toFixed(1)}" fill="#fff" opacity=".35"/>
    ${labels[i]}</a>`).join('')}`;
}

// ---------------------------------------------------------------- plane page
function plane(id) {
  const p = planeInfo(id);
  if (!p) return notFound();
  title(shortPlane(p.name));
  setAccent(p.color);
  const sets = p.sets.map(setInfo).filter(Boolean).sort((a, b) => a.released_at.localeCompare(b.released_at));
  const covers = sets.filter((s) => s.cover).slice(-6);
  main.innerHTML = `
  <section class="phero band"><div class="orbbg"></div><div class="wrap">
    <div class="crumbs"><a href="#home">${esc(T.sets)}</a><span aria-hidden="true">›</span><span>${esc(T.planes)}</span></div>
    <h1>${esc(p.name)}</h1>
    <p class="lede">${esc(p.summary)}</p>
    <div class="meta-row"><span>${esc(T.since2010(plural(sets.length, 'set')))}</span><span>${esc(T.firstVisit(sets[0]?.name ?? '—', sets[0]?.released_at.slice(0, 4) ?? ''))}</span></div>
  </div></section>
  ${covers.length ? `<section class="band fanband"><div class="wrap"><div class="fanrow">${covers.map((s) => `<a href="${cardHash(esc(s.cover.id))}" data-drop title="${esc(`${s.cover.name} · ${s.name}`)}">${cardImg({ ...s.cover, colors: [] }, { size: 'normal', sizes: '200px' })}<span>${esc(s.name)}</span></a>`).join('')}</div></div></section>` : ''}
  <section class="band"><div class="wrap cols">
    <div>
      <h2>${esc(T.thePlane)}</h2>
      ${String(p.description ?? '').split(/\n+/).map((t) => `<p>${esc(t)}</p>`).join('')}
      <h2 style="margin-top:1em">${esc(T.setsOn(shortPlane(p.name)))}</h2>
      <div class="sets">${sets.map(setTile).join('')}</div>
    </div>
    <aside class="side"><h3>${esc(T.sources)}</h3><p class="note">${esc(T.planeSources)}${sets.map((s) => `<a href="#set-${esc(s.code)}">${esc(s.name)}</a>`).join(', ')}.</p>
    <p class="note">${esc(T.notRechecked)}</p></aside>
  </div></section>`;
  const X = T.exp;
  exportRows = ['.sets', sets.map((s) => ({ [X.set]: s.name, [X.released]: s.released_at, [X.story]: T.status[s.status], [X.cards]: s.card_count, [X.link]: `#set-${s.code}` }))];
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

// ---------------------------------------------------------------- set page
async function setPage(code) {
  const info = setInfo(code);
  if (!info) return notFound();
  const doc = await loadSet(code);
  const S = doc.set;
  const color = planeColor(info.planes[0]);
  title(S.name);
  setAccent(color);
  const C = citer(doc);
  const name = (id) => doc.ent.get(id)?.name ?? id;
  const cardLinks = (ids, max = 4) => ids.slice(0, max).map((id) => `<a href="${cardHash(esc(id))}">${esc(doc.cardById.get(id)?.name ?? id)}</a>`).join(', ') + (ids.length > max ? esc(T.andMore(ids.length - max)) : '');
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

  main.innerHTML = `
  <section class="phero band${fan.length ? ' withfan' : ''}"><div class="orbbg"></div>${fan.length ? '' : setIcon(info, '#fff').replace('<svg ', '<svg class="seticon" ')}
    ${fan.length ? `<div class="herofan" data-drop>${fan.map((c, k) => `<a href="${cardHash(esc(c.id))}" style="--k:${k - (fan.length - 1) / 2}" title="${esc(c.name)}">${cardImg(c, { size: 'normal', sizes: '220px', eager: true })}</a>`).join('')}</div>` : ''}
    <div class="wrap">
    <div class="crumbs"><a href="#home">${esc(T.sets)}</a><span aria-hidden="true">›</span>${planeLinks || `<span>${esc(T.unassigned)}</span>`}</div>
    <h1>${fan.length ? `<span class="h1icon">${setIcon(info, '#fff')}</span>` : ''}${esc(S.name)}</h1>
    <p class="lede" style="max-width:60ch">${esc(S.headline)}</p>
    <div class="meta-row"><span>${esc(T.released(fmtDate(S.released_at)))}</span><span>${esc(T.kind[S.kind] ?? S.set_type)}</span><span>${esc(plural(S.card_count, 'entry'))}</span><span>${esc(T.status[S.status])}</span></div>
  </div></section>
  ${sectionLinks(secs)}
  <section class="band" id="story"><div class="wrap cols">
    <div>
      <h2>${esc(T.secStory)}</h2>
      ${S.status === 'stub' ? `<p class="claim undocumented">${esc(T.stubStory(S.name))}</p>` : S.overview.map((o) => `<p class="claim ${esc(o.classification)}">${esc(o.text)}${C.sup(o.sources)}</p>`).join('')}
      ${S.setting ? `<h3>${esc(T.setting)}</h3><p>${esc(S.setting)}${C.sup(S.sources)}</p>` : ''}
      ${S.status === 'summary' ? `<p class="note">${esc(T.summaryNote)}</p>` : ''}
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
      ${planeLinks ? `<p class="note" style="margin-top:14px">${T.continuePlane(planeLinks)}</p>` : ''}
    </aside>
  </div></section>
  ${chars.length || facs.length ? `<section class="band" id="cast" style="background:var(--panel)"><div class="wrap">
    <h2>${esc(T.secCast)}</h2>
    ${chars.length ? `<h3 style="margin-top:.6em">${esc(T.characters)}</h3><div class="ents">${chars.map((c) => `<div class="ent"><h3><i class="dot" style="--c:var(--e-character)"></i>${esc(c.name)}</h3><p class="role">${esc(cap(c.role ?? ''))}.${C.sup(S.sources)}</p>${c.summary ? `<p>${esc(cap(c.summary))}.${C.sup(c.sources)}</p>` : ''}${thumbs(doc, c.appearances_in_set, 4)}</div>`).join('')}</div>` : ''}
    ${facs.length ? `<h3 style="margin-top:1.2em">${esc(T.factions)}</h3><div class="ents">${facs.map((f) => `<div class="ent"><h3><i class="dot" style="--c:var(--e-faction)"></i>${esc(cap(f.name))}</h3><p class="role">${esc(cap(f.role ?? ''))}.${C.sup(S.sources)}</p><p>${esc(f.description)}${C.sup(f.sources)}</p>${f.appearances_in_set?.length ? `<p>${esc(plural(f.appearances_in_set.length, 'card'))}</p>${thumbs(doc, f.appearances_in_set, 4)}` : ''}</div>`).join('')}</div>` : ''}
  </div></section>` : ''}
  ${locs.length ? `<section class="band" id="places"><div class="wrap">
    <h2>${esc(T.places)}</h2>
    <div class="ents">${locs.map((l) => `<div class="ent"><h3><i class="dot" style="--c:var(--e-location)"></i>${esc(cap(l.name))}</h3><p>${esc(cap(l.description))}.${C.sup(l.sources)}</p>${thumbs(doc, l.appearances_in_set, 4)}</div>`).join('')}</div>
  </div></section>` : ''}
  ${events.length ? `<section class="band" id="events" style="background:var(--panel)"><div class="wrap">
    <h2>${esc(T.eventsTitle)}</h2>
    <ol class="timeline">${events.map((e) => `<li><h3>${esc(e.name)}</h3><p>${esc(e.description)}${C.sup(e.sources)}</p>
      ${e.characters.length ? `<p class="note">${esc(T.evChars)}: ${e.characters.map((c) => esc(name(c))).join(', ')}${e.locations.length ? ` · ${esc(T.evPlaces)}: ${e.locations.map((l) => esc(cap(name(l)))).join(', ')}` : ''}</p>` : ''}
      ${e.cards.length ? `<p class="note">${esc(T.shownOn)} ${cardLinks(e.cards, 6)}</p>${thumbs(doc, e.cards, 6)}` : ''}</li>`).join('')}</ol>
    ${spotlight ? `<p class="note">${esc(T.spotlightCards)} ${cardLinks(spotlight.cards, 12)}.</p>${thumbs(doc, spotlight.cards, 8)}` : ''}
  </div></section>` : ''}
  <section class="band" id="cards"><div class="wrap">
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
  <section class="band" id="sources" style="background:var(--panel)"><div class="wrap">
    <h2>${esc(T.secSources)}</h2>
    <p class="note">${esc(T.setSourcesNote)}</p>
    <div id="srclist"></div>
  </div></section>
  <section class="band" id="record"><div class="wrap cols">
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
  bindSups(main); bindSectionLinks();
  $('#copyjson').onclick = async () => {
    const out = { ...doc }; delete out.ent; delete out.src; delete out.cardById;
    try { await navigator.clipboard.writeText(JSON.stringify(out, null, 1)); $('#copied').textContent = T.copied; } catch { $('#copied').textContent = T.copyRefused; }
  };

  // Card catalogue: card images (as on Scryfall) or a compact list, with filters
  const charIds = new Set(doc.characters.map((c) => c.id));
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
      ? rows.map((c) => `<li><a href="${cardHash(esc(c.id))}">${cardImg(c, { size: 'normal', sizes: '(max-width: 520px) 45vw, 230px' })}<span class="cap"><span><i class="rar rar-${esc(c.rarity)}" title="${esc(T.rarity[c.rarity] ?? c.rarity)}"></i>#${esc(c.collector_number)}${c.evidence.has_inferred ? `<i class="evi" title="${esc(T.infTitle)}"></i>` : ''}</span><span class="nm">${esc(c.name)}</span></span></a></li>`).join('')
      : rows.map((c) => `<li><a href="${cardHash(esc(c.id))}"><span class="n"><span><i class="rar rar-${esc(c.rarity)}" title="${esc(T.rarity[c.rarity] ?? c.rarity)}"></i>${esc(c.name)}${c.evidence.has_inferred ? `<i class="evi" title="${esc(T.infTitle)}"></i>` : ''}</span><span class="muted">#${esc(c.collector_number)}</span></span><span class="t">${esc(c.type_line)}</span></a></li>`).join('');
  };
  for (const id of ['cf-q', 'cf-r', 'cf-l']) $(`#${id}`).addEventListener('input', listCards);
  $('#v-img').onclick = () => { view = 'img'; try { localStorage.setItem('mle-view', view); } catch {} listCards(); };
  $('#v-list').onclick = () => { view = 'list'; try { localStorage.setItem('mle-view', view); } catch {} listCards(); };
  listCards();
  const X = T.exp;
  exportRows = ['#cardlist', doc.cards.map((c) => ({ [X.number]: c.collector_number, [X.name]: c.name, [X.mana]: c.mana_cost ?? '', [X.type]: c.type_line, [X.rarity]: T.rarity[c.rarity] ?? c.rarity, [X.inferred]: c.evidence.has_inferred ? X.yes : X.no, [X.related]: c.related.length, [X.link]: cardHash(c.id) }))];
}

// ---------------------------------------------------------------- card page
const TOPIC_ORDER = ['subject', 'character', 'relations', 'faction', 'location', 'event', 'flavor', 'interpretation', 'setting', 'gap'];
const EDGE = { shared_character: 'var(--e-character)', character_relationship: 'var(--e-rel)', shared_faction: 'var(--e-faction)', shared_location: 'var(--e-location)', shared_event: 'var(--e-event)', story_sequence: 'var(--e-story)' };

function claimHtml(x, C) {
  const tag = T.clsTag[x.cls] ? `<span class="tag" title="${esc(T.clsTitle[x.cls])}">${esc(T.clsTag[x.cls])}</span>` : '';
  return `<p class="claim ${esc(x.cls)}">${tag}${esc(x.text)}${C.sup(x.sources)}</p>${x.basis ? `<span class="basis">${esc(T.basedOn)}${esc(x.basis)}</span>` : ''}`;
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

async function cardPage(code, id) {
  const info = setInfo(code);
  if (!info) return notFound();
  const doc = await loadSet(code);
  const card = doc.cardById.get(id);
  if (!card) return notFound();
  const S = doc.set;
  setAccent(planeColor(info.planes[0]));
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
  const lore = TOPIC_ORDER.map((t) => {
    const xs = claims.filter((x) => x.topic === t);
    return xs.length ? `<h3>${esc(T.topics[t])}</h3>${xs.map((x) => claimHtml(x, C)).join('')}` : '';
  }).join('');
  const rel = card.related;
  const relHtml = rel.length ? `<div class="graphbox"><svg id="graph" role="img" aria-label="${esc(T.graphLabel(card.name, plural(rel.length, 'related')))}"></svg></div>
    <ul class="rels">${rel.map((r) => { const o = doc.cardById.get(r.card); return `<li><a class="rthumb" href="${cardHash(esc(r.card))}" tabindex="-1" aria-hidden="true">${o ? cardImg(o, { size: 'small', sizes: '96px' }) : ''}</a><div><i class="dot" style="--c:${EDGE[r.type] ?? 'var(--pc)'}"></i> <a href="${cardHash(esc(r.card))}"><b>${esc(o?.name ?? r.card)}</b></a> — ${esc(r.label)}${r.classification === 'inferred' ? ` <span class="tag claim inferred">${esc(T.clsTag.inferred)}</span>` : ''}<br><span class="${r.classification === 'inferred' ? 'claim inferred' : ''}">${esc(r.explanation)}</span>${C.sup(r.sources)}</div></li>`; }).join('')}</ul>`
    : `<p class="claim undocumented">${esc(T.noRel)}</p>`;

  main.innerHTML = `
  <section class="band" style="padding-bottom:0"><div class="wrap">
    <div class="crumbs" style="color:var(--soft)"><a href="#home">${esc(T.sets)}</a><span aria-hidden="true">›</span>${planeLinks}${planeLinks ? '<span aria-hidden="true">›</span>' : ''}<a href="#set-${esc(code)}">${esc(S.name)}</a><span aria-hidden="true">›</span><span>#${esc(card.collector_number)}</span></div>
    <h1>${esc(card.name)}${card.evidence.has_inferred ? `<span class="evi" title="${esc(T.entryInfTitle)}" aria-label="${esc(T.entryInfTitle)}" role="img"></span>` : ''}</h1>
    ${LANG === 'it' && card.name_en && card.name_en !== card.name ? `<p class="muted" style="margin-top:-.2em">${esc(card.name_en)}</p>` : ''}
  </div></section>
  <section class="band"><div class="wrap cardtop">
    <div>
      <div id="cimg">${frameHtml(card, faces?.[0])}</div>
      ${images.length > 1 ? `<div class="faces" role="group" aria-label="${esc(T.face)}">${faces.map((f, k) => `<button class="btn" type="button" data-face="${k}" aria-pressed="${k === 0}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    </div>
    <div>
      ${LANG === 'it' && card.print_language === 'en' ? `<p class="note printnote">${esc(T.printNote)}</p>` : ''}
      <table class="info"><tbody>
        ${row(T.rName, esc(card.name))}
        ${T.rNameEn && card.name_en && card.name_en !== card.name ? row(T.rNameEn, esc(card.name_en)) : ''}
        ${faces ? faces.map((f) => `<tr><th colspan="2" scope="rowgroup" style="padding-top:18px;color:var(--ink);font-family:var(--title);font-size:19px">${esc(f.name)}</th></tr>${faceRows(f)}`).join('') : faceRows(card)}
        ${row(T.rRarity, `<i class="rar rar-${esc(card.rarity)}"></i>${esc(T.rarity[card.rarity] ?? cap(card.rarity))}`)}
        ${row(T.rSet, `<a href="#set-${esc(code)}">${esc(S.name)}</a> (${esc(code.toUpperCase())}) #${esc(card.collector_number)}`)}
        ${row(T.rId, `<code>${esc(card.id)}</code>`)}
        ${row(T.rWatermark, card.watermark ? esc(cap(card.watermark)) : '')}
        ${row(T.rSpot, card.story_spotlight ? esc(T.rSpotYes) : '')}
        ${row(T.rArtist, esc(card.artist))}
        ${row(T.rAlt, card.alternate_entries.length ? esc(T.rAltText(card.alternate_entries.join(', '))) : '')}
      </tbody></table>
      <p style="margin-top:14px"><a class="btn" href="${esc(card.source.url)}" rel="noopener">${esc(T.viewScryfall)}</a></p>
    </div>
  </div></section>
  <section class="band" style="background:var(--panel)"><div class="wrap cols">
    <div class="lore">
      <h2>${esc(T.story)}</h2>
      <div class="legend" role="note"><span><b>${esc(T.legendDoc)}</b>${esc(T.legendDocText)}</span><span class="claim inferred"><span class="tag">${esc(T.clsTag.inferred)}</span>${esc(T.legendInf)}</span><span class="claim undocumented">${esc(T.legendUndoc)}</span><a href="#about">${esc(T.howWritten)}</a></div>
      ${lore}
    </div>
    <aside>
      <div class="side" style="background:var(--bg)">
        <h3>${esc(T.record)}</h3>
        <dl class="kv">
          <dt>${esc(T.kId)}</dt><dd>${esc(card.id)}</dd>
          <dt>${esc(T.kRevision)}</dt><dd>${esc(card.meta.revision)}</dd>
          <dt>${esc(T.kPublished)}</dt><dd>${esc(fmtDate(card.meta.published))}</dd>
          <dt>${esc(T.kUpdatedShort)}</dt><dd>${esc(fmtDate(card.meta.updated))}</dd>
          <dt>${esc(T.kCardData)}</dt><dd>${esc(T.retrieved(fmtDate(card.meta.card_data_verified)))}</dd>
          <dt>${esc(T.kStorySources)}</dt><dd>${card.meta.story_sources_verified ? esc(T.verified(fmtDate(card.meta.story_sources_verified))) : esc(T.notReverified)}</dd>
        </dl>
        ${card.meta.history?.length ? `<h3 style="margin-top:16px">${esc(T.history)}</h3><ul class="note" style="padding-left:1.2em;margin:0">${card.meta.history.slice().reverse().map((h) => `<li>${esc(T.revisionOn(h.revision, fmtDate(h.date)))}</li>`).join('')}</ul>` : ''}
      </div>
    </aside>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>${esc(T.relatedTitle)}</h2>
    <p class="note">${esc(T.relatedNote(S.name))}</p>
    ${relHtml}
  </div></section>
  <section class="band" style="background:var(--panel)"><div class="wrap">
    <h2>${esc(T.secSources)}</h2>
    <div id="srclist"></div>
    <div class="pager">${prev ? `<a href="${cardHash(esc(prev.id))}">‹ ${esc(prev.name)}</a>` : '<span></span>'}<a href="#set-${esc(code)}">${esc(T.allCardsOf(S.name))}</a>${next ? `<a href="${cardHash(esc(next.id))}">${esc(next.name)} ›</a>` : '<span></span>'}</div>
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
    im.sizes = '(max-width: 760px) 92vw, 360px';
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
    const svg = $('#graph');
    const graphRO = new ResizeObserver(() => drawGraph(svg, card, rel, doc));
    graphRO.observe(svg);
  }
  const X = T.exp;
  exportRows = ['.rels', rel.map((r) => ({ [X.card]: doc.cardById.get(r.card)?.name ?? r.card, [X.relationship]: r.label, [X.explanation]: r.explanation, [X.classification]: T.clsTag[r.classification] ?? r.classification, [X.link]: cardHash(r.card) }))];
}

// Related-cards graph: the current card in the centre, story links around it.
// Each node carries a small image of its card; the text stays readable without it.
function drawGraph(svg, card, rel, doc) {
  const W = svg.clientWidth || 600;
  const trunc = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  let clip = 0;
  const node = (x, y, w, h, c, center) => {
    const iw = c.image ? Math.round((h - 8) * 488 / 680) : 0;
    const tx = x + (iw ? iw + 10 : 0);
    const tw = w - (iw ? iw + 10 : 0);
    const chars = Math.floor((tw - 16) / 7.4);
    const id = `gclip${clip++}`;
    const pic = iw ? `<clipPath id="${id}"><rect x="${x + 4}" y="${y + 4}" width="${iw}" height="${h - 8}" rx="4"/></clipPath><image href="${esc(imgAt(c.image, 'small'))}" x="${x + 4}" y="${y + 4}" width="${iw}" height="${h - 8}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` : '';
    const inner = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>${pic}
      <text x="${tx + tw / 2}" y="${y + h / 2 - 3}" text-anchor="middle" font-size="15" font-weight="600">${esc(trunc(c.name, chars))}</text>
      <text x="${tx + tw / 2}" y="${y + h / 2 + 14}" text-anchor="middle" font-size="13" opacity=".75">${esc(trunc(`#${c.collector_number} · ${c.type_line}`, chars + 2))}</text>`;
    return center ? `<g class="node center" aria-current="page">${inner}</g>` : `<a href="${cardHash(esc(c.id))}" class="node" aria-label="${esc(c.name)}"><title>${esc(c.name)}</title>${inner}</a>`;
  };
  const n = rel.length;
  let out = '';
  let H;
  if (W >= 640) {
    H = n <= 2 ? 240 : n > 6 ? 580 : 470;
    const cw = Math.min(260, W * 0.3), ch = 76, nw = Math.min(220, W * 0.23), nh = 64;
    const cx = W / 2, cy = H / 2;
    const rx = W / 2 - nw / 2 - 10, ry = H / 2 - nh / 2 - 10;
    const angles = n === 1 ? [0] : n === 2 ? [0, Math.PI] : rel.map((_, k) => -Math.PI / 2 + (k * 2 * Math.PI) / n);
    const pos = angles.map((a) => ({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }));
    rel.forEach((r, k) => {
      const p = pos[k];
      const dash = r.classification === 'inferred' ? ' stroke-dasharray="6 5"' : '';
      out += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="${EDGE[r.type] ?? 'var(--pc)'}" stroke-width="2.5"${dash}/>`;
    });
    rel.forEach((r, k) => {
      const p = pos[k];
      const lx = cx + (p.x - cx) * 0.56, ly = cy + (p.y - cy) * 0.56;
      const label = trunc(r.label, 28), lw = label.length * 6.6 + 12;
      out += `<rect x="${lx - lw / 2}" y="${ly - 10}" width="${lw}" height="20" rx="5" fill="var(--panel)"/><text class="lbl" x="${lx}" y="${ly + 4}" text-anchor="middle">${esc(label)}</text>`;
    });
    out += node(cx - cw / 2, cy - ch / 2, cw, ch, card, true);
    rel.forEach((r, k) => { const o = doc.cardById.get(r.card); if (o) out += node(pos[k].x - nw / 2, pos[k].y - nh / 2, nw, nh, o, false); });
  } else {
    const nh = 64, gap = 30, top = 12 + 72 + gap;
    H = top + n * (nh + gap) - gap + 12;
    const tx = 24;
    out += `<line x1="${tx}" y1="${12 + 72}" x2="${tx}" y2="${top + (n - 1) * (nh + gap) + nh / 2}" stroke="var(--line)" stroke-width="2.5"/>`;
    rel.forEach((r, k) => {
      const y = top + k * (nh + gap);
      const dash = r.classification === 'inferred' ? ' stroke-dasharray="6 5"' : '';
      out += `<path d="M${tx} ${y - gap + 6} V${y + nh / 2} H44" fill="none" stroke="${EDGE[r.type] ?? 'var(--pc)'}" stroke-width="2.5"${dash}/>`;
      out += `<text class="lbl" x="${tx + 10}" y="${y - 8}">${esc(trunc(r.label, Math.floor((W - 50) / 7)))}</text>`;
      const o = doc.cardById.get(r.card);
      if (o) out += node(44, y, W - 56, nh, o, false);
    });
    out += node(12, 12, W - 24, 72, card, true);
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('height', H);
  svg.innerHTML = out;
}

// ---------------------------------------------------------------- about
async function about() {
  title(T.aboutTitle);
  setAccent('#b3263a');
  const sc = INDEX.scope;
  main.innerHTML = `
  <section class="hero band"><div class="wrap" style="display:block">
    <h1>${esc(T.aboutH1)}</h1>
    <p class="lede">${esc(T.aboutLede)}</p>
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
      <h2>${esc(T.aRelated)}</h2>
      <p>${esc(T.aRelatedText)}</p>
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
  const cards = SEARCH ? match(SEARCH, cardKey, 12).map((c) => ({ href: cardHash(c.id), label: c.name, meta: `${!c.n.includes(term) && c.en ? `${c.en} · ` : ''}${setInfo(c.code)?.name ?? c.code.toUpperCase()}` })) : [];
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
    for (const a of document.querySelectorAll('[data-nav]')) a.toggleAttribute('aria-current', (a.dataset.nav === 'about') === (h === 'about'));
    let m;
    if (!h || h === 'home') home();
    else if (h === 'about') await about();
    else if ((m = h.match(/^plane-([a-z0-9-]+)$/))) plane(m[1]);
    else if ((m = h.match(/^set-([a-z0-9]+)$/))) await setPage(m[1]);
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
