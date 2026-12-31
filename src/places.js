/* ---------- Locations: real places to skate, without a clock ----------
   Every place has a few goals and five things to find. What is done is kept for each place. */
const placed = {}, FINDW = { key: 'KEY-P IT UP!', pierogi: 'HOLY PIEROGI!', painting: 'MASTER-CHEESE!' };
{ let v = null; try { v = JSON.parse(localStorage.getItem('skaterat.places')); } catch {}
  for (const id of REAL) { const a = v?.[id] || {}, m = MAPS[id], got = (l, k) => Array.isArray(l) && l.includes(k); placed[id] = { goals: m.goals.map(g => g[0]).filter(g => got(a.goals, g)), finds: m.finds.map((_, i) => i).filter(i => got(a.finds, i)), top: Math.max(0, Math.round(+a.top) || 0) }; } }
const savePlaces = () => { try { localStorage.setItem('skaterat.places', JSON.stringify(placed)); } catch {} };
// what the rat is in the middle of: how far along which rail, through which door it came in, where it went onto the ice
let trail = {}, spotted = {};
const newTrail = wings => ({ t: S.t, rail: -1, dir: 0, far: 0, wings: wings || {}, mall: 0, hall: null, ice: null, wade: 0, slid: 0 });
function beginPlace(id) {
  const m = MAPS[id]; if (!m?.place) return; audio(); if (duo) quitDuo();
  setMap(id); warm = warm0 = null; talk = null; drawTalk(); renew(); hist = []; for (const o of [hit, rel, down]) for (const k in o) delete o[k];
  const [x, z, a] = m.start; Object.assign(S.p, { x, s: x, z, vs: Math.sin(a) * 7, vz: Math.cos(a) * 7 }); view.a = a; view.free = 0; trail = newTrail(); spotted = {};
  $('goals').firstElementChild.textContent = m.name; shown = [m.name, '', 'Keep skating']; resume(); emit('place'); emit('goal', { quiet: 1 }); say(m.name, m.area, 2);
}
/* how each goal is done: p is the rat, r the rail it is on */
const PTEST = {
  laps: (p, r) => { if (r?.wing && trail.far >= r.len) trail.wings[r.wing] = 1; return trail.wings.n && trail.wings.s; },
  tower: (p, r) => r?.to === 'tower' && p.rdir > 0 && p.rd > r.len - 2 && trail.far > r.len * .5,
  key: (p, r) => r?.hi === 'key' && trail.far >= r.len,
  drop: p => { if (p.st !== 'air') trail.mall = p.y > 3.4 && p.z > 255 && p.x < -62 ? 1 : 0; return trail.mall && p.z > 291.5; },
  hall: p => { const h = MAPS.ohio.hall, inside = p.x > h[0] && p.x < h[1] && p.z > h[2] && p.z < h[3] && p.y < 4.8; if (inside) { trail.hall ||= [p.x, p.z]; return false; } const a = trail.hall; trail.hall = null; return !!a && Math.hypot(p.x - a[0], p.z - a[1]) > 12; },
  clock: (p, r) => r?.hi === 'clock' && p.rdir > 0 && p.rd > r.len - 2 && trail.far > r.len * .6,
  train: (p, r) => !!r?.train && trail.far > 8,
  park: (p, r) => !!r?.park && trail.far >= r.len,
  lagoon: (p, r) => !!r?.lagoon && trail.far >= r.len,
  // on at one shore and off at another, at least part of the way on the ice itself
  ice: (p, r, dt) => { const w = WET(p.x, p.z) && p.y < 5; if (!w) { const a = trail.ice, ok = !!a && trail.slid > 8 && Math.hypot(p.x - a[0], p.z - a[1]) > 14; trail.ice = null; trail.wade = trail.slid = 0; return ok; } if (!(lasts('pause') > 0)) { trail.wade = 1; trail.ice = null; } else if (!trail.wade) { trail.ice ||= [p.x, p.z]; if (p.st === 'ground') trail.slid += Math.hypot(p.vs, p.vz) * dt; } return false; },
  roof: p => p.st === 'ground' && p.y > 8 && p.x > -42 && p.x < 56 && p.z > 186 && p.z < 246,
  steggie: (p, r) => !!r?.steg && p.rdir > 0 && p.rd > r.len - 1.2 && trail.far > r.len * .7,
};
function placeGoal(id) {
  const m = MAPS[MAP], d = placed[MAP], g = m.goals.find(q => q[0] === id); if (duo || !g || d.goals.includes(id)) return;
  d.goals.push(id); savePlaces(); emit('goal', { name: g[1] }); if (d.goals.length === m.goals.length) { comic('CHEESELAND ROCKS!', 0, `Every goal at ${m.name}`, 1.2, 'city'); emit('claim', {}); }
}
function placeSees(e) { if (e.type !== 'bank') return; const d = placed[MAP]; if (e.total > d.top) { d.top = Math.round(e.total); savePlaces(); } if (e.total >= 25000) placeGoal('combo'); }
function stepPlace(dt) {
  const p = S.p, m = MAPS[MAP]; cityEnds(p); if (WET) wading(dt, p); if (duo || p.st === 'bail') return;
  if (S.t < trail.t) trail = newTrail(trail.wings); trail.t = S.t; // after a rewind
  const r = p.st === 'grind' ? RAILS[p.rail] : null, d = placed[MAP], cy = p.y + .8;
  if (!r) { trail.rail = -1; trail.far = 0; } else { if (trail.rail !== p.rail || trail.dir !== p.rdir) { trail.rail = p.rail; trail.dir = p.rdir; trail.far = 0; } trail.far += p.rv * dt; }
  for (const g of m.goals) if (PTEST[g[0]] && !d.goals.includes(g[0]) && PTEST[g[0]](p, r, dt)) placeGoal(g[0]);
  m.finds.forEach((f, i) => { if (d.finds.includes(i) || Math.hypot(p.x - f.x, cy - f.y, p.z - f.z) > 1.8) return; d.finds.push(i); savePlaces(); emit('slice', f); const n = d.finds.length, all = m.finds.length; comic(FINDW[m.find[0]], 0, n < all ? `${n} of ${all} ${finds(m)}` : `All ${all} ${finds(m)}`, 1, 'city'); if (n === all) placeGoal('finds'); });
  // a word about where you are, once, while nothing else is going on
  if (!(msgT > .1) && !S.combo && p.st === 'ground') { const i = m.spots.findIndex((s, k) => !spotted[k] && Math.hypot(p.x - s.x, p.z - s.z) < s.r); if (i >= 0) { spotted[i] = 1; say(m.spots[i].n, m.spots[i].t, 2.8); } }
}
const finds = m => m.find[1] === 'pierogi' ? 'pierogi' : m.find[1] + 's';
// wheels hate water: it takes the speed away, until Pause turns it to ice
function wading(dt, p) {
  if (!(p.st === 'ground' && p.y < .3 && WET(p.x, p.z)) || lasts('pause') > 0) { p.wet = 0; return; }
  const v = Math.hypot(p.vs, p.vz), f = Math.exp(-dt * 3.2 * clamp((v - 3) / 3, 0, 1)); if (!p.wet) emit('splosh', { k: clamp(v / 14, .35, 1) }); p.wet = (p.wet || 0) + dt; p.vs *= f; p.vz *= f;
}
const placeLead = () => { const m = MAPS[MAP], d = placed[MAP]; return `${d.goals.length} of ${m.goals.length} goals, ${d.finds.length} of ${m.finds.length} ${finds(m)}. Progress is saved as you go.`; };
function placeHint() {
  const p = S.p; if (p.wet > .5) return S.ch.pause || S.big > 0 ? `Press ${key('pause')} to turn the water to ice` : 'Wheels hate water. Pause turns it to ice';
  if (S.t < 9 && S.score === 0 && !S.combo) return `${using === 'pad' ? 'Stick' : ['up', 'left', 'down', 'right'].map(a => kname(KEYS[a])).join(' ')} to skate, ${key('flip')} to push, ${key('jump')} to jump. The orange dot is your next goal`;
  if (p.st === 'grind' && RAILS[p.rail].cable) seen.cable = 1;
  if (!seen.cable && p.st === 'ground' && !S.combo && RAILS.some(r => r.cable && Math.hypot(r.pts[0][0] - p.x, r.pts[0][2] - p.z) < 18)) return `Ollie onto the wire: it climbs all the way to the roof`;
  return '';
}
/* the goals card: a map of the place, what is done, and how to do the next one */
let pBase = null, pBaseOf = '', placeOn = false;
const PMAP = { road: '#8c8794', walk: '#d9cdbb', pavers: '#eadfcb', grass: '#93c97f', water: '#63c3de', brk: '#d39f86', marble: '#f3ede2' };
function drawPlaceMap(next) {
  const m = MAPS[MAP], cv = $('map'), c = cv.getContext('2d'), X0 = m.W + 7, w = 208, k = w / 2 / X0, h = Math.round((m.z1 - m.z0) * k), X = x => (X0 - x) * k, Z = z => (m.z1 - z) * k; if (cv.height !== h) cv.height = h;
  if (pBaseOf !== MAP) {
    pBaseOf = MAP; pBase = document.createElement('canvas'); pBase.width = w; pBase.height = h; const g = pBase.getContext('2d'), R1 = (x0, x1, z0, z1, f) => { g.fillStyle = f; g.fillRect(X(x1), Z(z1), (x1 - x0) * k, (z1 - z0) * k); };
    const path = (pts, shut) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p.at(-1)))); if (shut) g.closePath(); }, line = (pts, f, lw, shut) => { path(pts, shut); g.strokeStyle = f; g.lineWidth = lw; g.stroke(); }, area = (pts, f) => { path(pts, true); g.fillStyle = f; g.fill(); }; g.lineJoin = g.lineCap = 'round';
    R1(-X0, X0, m.z0, m.z1, '#c9bcab'); R1(-m.W, m.W, m.z0, m.z1, PMAP.road);
    for (const f of m.flats) if (f.pts) area(f.pts, PMAP[f.key] || f.c); else if (f.band && f.w > 2) line(f.band, PMAP[f.key] || f.c, Math.max(2, f.w * k), !f.open);
    if (m.lagoon) area(m.lagoon, PMAP.water);
    const at = o => o.pts || o.rim || [[o.x0, o.z0], [o.x1, o.z0], [o.x1, o.z1], [o.x0, o.z1]], flat = [], tall = [];
    for (const o of m.SOLIDS) { if (['tree', 'car', 'tow', 'plinth', 'column', 'post', 'table'].includes(o.c)) continue; (o.h > 4 && !['lawn', 'mound'].includes(o.c) ? tall : flat).push(o); }
    for (const o of flat) area(at(o), ['mound', 'lawn', 'green'].includes(o.c) ? '#82bb6e' : ['splash', 'bowl'].includes(o.c) ? PMAP.water : '#bcae9c');
    for (const t of m.trees) { g.beginPath(); g.arc(X(t.x), Z(t.z), 2.6, 0, TAU); g.fillStyle = '#5f9d55'; g.fill(); }
    for (const o of tall) area(at(o), '#5d5767');
    for (const r of m.RAILS) if (r.pts && !r.wire && !r.thin && !r.hand) line(r.pts, r.cable ? '#bff3ff' : r.loop ? '#ffe27a' : '#fff6e4', r.loop ? 2.4 : 1.7);
  }
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pBase, 0, 0);
  if (next?.[2]) { c.beginPath(); c.arc(X(next[2][0]), Z(next[2][1]), 7.4 + Math.sin(S.t * 5) * 1.4, 0, TAU); c.fillStyle = '#ff8a1f'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#23202b'; c.stroke(); }
  const p = S.p; c.translate(clamp(X(p.x), 9, w - 9), clamp(Z(p.z), 9, h - 9)); c.rotate(-Math.atan2(p.st === 'ground' ? p.vs : p.vx, p.vz)); c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 9); c.lineTo(0, 4.8); c.lineTo(-8, 9); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = '#23202b'; c.stroke();
}
function placeHud() {
  const on = inPlace(); if (on !== placeOn) { placeOn = on; stHtml = ''; document.body.classList.toggle('place', on); } if (!on) return;
  const m = MAPS[MAP], d = placed[MAP], next = m.goals.find(g => !d.goals.includes(g[0])), far = next?.[2] ? Math.round(Math.hypot(S.p.x - next[2][0], S.p.z - next[2][1]) * 3.281 / 10) * 10 : 0; drawPlaceMap(next);
  const h = [m.goals.map(g => `<li class="${d.goals.includes(g[0]) ? 'done' : g === next ? 'now' : ''}">${g[1]}</li>`).join(''),
    `<div class="rk">${d.goals.length} of ${m.goals.length}<br>goals</div><div>${d.finds.length} of ${m.finds.length} ${finds(m)}</div><div>Best combo<br>${d.top ? fmt(d.top) : 'none yet'}</div>`,
    next ? `<strong>Next goal${far > 60 ? `, ${fmt(far)} ft away` : ''}</strong><p>${rt(next[3]).replace(/\{(\w+)\}/g, (_, k) => kb(k))}</p>` : `<strong>Every goal done</strong><p>${m.name} is yours. Beat your best combo, or try another place.</p>`].join('\n');
  if (h !== stHtml) { stHtml = h; const [a, b, c] = h.split('\n'); $('gl').innerHTML = a; $('st1').innerHTML = b; $('st2').innerHTML = c; }
}
/* the card in the menu: a picture of each place, and how far you are there */
//@include placepics.js
let wipeT = 0;
function drawPlaces(f) {
  clearTimeout(wipeT); $('pllist').innerHTML = REAL.map(id => { const m = MAPS[id], d = placed[id], n = d.goals.length, all = m.goals.length; return `<button class="pl${n === all ? ' ok' : ''}" data-p="${id}"><img src="${PLACEPIC[id] || ''}" alt=""><span><b>${m.name}</b><em>${m.area}</em><i>${n === all ? 'All goals done' : `${n} of ${all} goals, ${d.finds.length} of ${m.finds.length} ${finds(m)}`}${d.top ? `<br>Best combo ${fmt(d.top)}` : ''}</i></span></button>`; }).join('');
  $('pllist').querySelectorAll('button').forEach(b => b.onclick = () => beginPlace(b.dataset.p)); const b = $('plwipe'); delete b.dataset.sure; b.textContent = 'Start goals over'; b.hidden = !REAL.some(id => placed[id].goals.length || placed[id].finds.length || placed[id].top);
  if (f) ($('pllist').querySelector(`[data-p="${inPlace() ? MAP : duoSet.place}"]`) || $('pllist').firstElementChild).focus();
}
function openPlaces() { audio(); if (card === 'places') return void showCard(atHome() ? '' : 'controls'); showCard('places'); drawPlaces(1); }
$('locb').onclick = openPlaces;
$('plwipe').onclick = () => { audio(); const b = $('plwipe'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Yes, clear them all'; clearTimeout(wipeT); wipeT = setTimeout(() => drawPlaces(), 6000); return; } for (const id of REAL) placed[id] = { goals: [], finds: [], top: 0 }; savePlaces(); drawPlaces(1); };
