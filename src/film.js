/* ---------- recordings ----------
   A recording is not a video. Thirty times a second it writes down where the rat is and what it does, so the take can be looked at again
   from any side. Rewinding cuts the end off the take the moment the rewind is over, so only the final try is left.
   Every value has a column of its own that only holds its changes: [frame, value], [frame, value] ... */
const TFPS = 30, TMAX = 300, PKEYS = 'air b ba bk br bump charge dark fd ff flip flipKind fn fs gk gm grab grabKind gt ld lg lh lk lt manual nose oj push rail rd rdir revT rv s skA skid slide spin st sw tc tw twd twg up vert vs vx vy vy0 vz wired wx wz x y z'.split(' ');
// how far a value may move from one frame to the next and still be drawn in between. More than that is a jump. 'z' runs round the loop, 'a' is an angle
const PMIX = { x: 4, y: 4, s: 4, z: 'z', skA: 'a', ba: 'a', spin: 1.2, b: .6, vs: 9, vx: 9, vy: 9, vz: 9, rv: 9 };
const r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v ?? null, downOf = v => v > 100 ? 999 : r3(clamp(v || 0, 0, 1)), mmss1 = t => `${Math.floor(t / 60)}:${(Math.floor(t * 10) / 10 % 60).toFixed(1).padStart(4, '0')}`;
const RQUIET = new Set(['rewind', 'rewound', 'nope', 'freeze', 'unfreeze', 'place', 'start', 'bossstart', 'goal', 'tick', 'ready', 'charge', 'up']); // signs from the game to the player, not something the rat does
// a flock is noted once when it takes off or comes back; the world clock tells the rest
function flockNote(o, wt, was) {
  const w = o.b > 0 ? 'b' : o.t >= 0 ? 't' : ''; if (!w) return ''; const at = w === 'b' ? wt + o.b : wt - o.t; if (typeof was === 'string' && was[0] === w && Math.abs(parseFloat(was.slice(1)) - at) < .03) return was;
  return w + [at, o.a, o.x, o.z, o.v || 0].map(r3).join(' ');
}
// the columns of a take. q is a state of that level: it says how many gems, cats and flocks there are
function takeCols(two, q) {
  const C = [], add = (k, get, set, mix = 0) => C.push({ k, get, set, mix, t: [], v: [], i: 0, now: undefined }), both = (k, get, set, mix) => add(k, get, (f, v) => { for (const s of f) set(s, v); }, mix);
  for (const n of two ? [0, 1] : [0]) {
    const of = n ? (s, o) => o.S : s => s, c = 'pq'[n] + '.';
    for (const k of PKEYS) add(c + k, (s, o) => r3(of(s, o).p[k]), (f, v) => { f[n].p[k] = v ?? undefined; }, PMIX[k] ?? .25);
    for (const i of [0, 1, 2]) add(c + 'tan' + i, (s, o) => { const t = of(s, o).p.tan; return t ? r3(t[i]) : null; }, (f, v) => { const p = f[n].p; if (v === null) p.tan = null; else (p.tan ||= [0, 0, 1])[i] = v; }, .5);
    add(c + 'fast', (s, o) => of(s, o).pw.forward > 0 ? 1 : 0, (f, v) => { f[n].pw.forward = v; });
    add(c + 'big', (s, o) => { const b = of(s, o).big; return b > 0 ? b < 2.5 ? 1 : 9 : 0; }, (f, v) => { f[n].big = v; });
    add(c + 'five', (s, o) => of(s, o).combo?.five || 0, (f, v) => { f[n].combo = v ? { five: v } : null; });
    add(c + 'va', (s, o) => r3((n ? o.view : view).a), (f, v) => { f[n].va = v; }, 'a');
    add(c + 'pts', (s, o) => { const k = of(s, o).combo; return k ? Math.round(k.pts) : null; }, (f, v) => { f[n].cp = v; });
    add(c + 'mult', (s, o) => { const k = of(s, o).combo; return k ? +k.mult.toFixed(1) : null; }, (f, v) => { f[n].cm = v; });
    add(c + 'names', (s, o) => of(s, o).combo?.names.slice(-5).join(' + ') || '', (f, v) => { f[n].cn = v; });
  }
  both('slow', () => lasts('slow') > 0 ? 1 : 0, (s, v) => { s.pw.slow = v; }); both('pause', () => lasts('pause') > 0 ? 1 : 0, (s, v) => { s.pw.pause = v; });
  both('wt', s => r3(s.wt), (s, v) => { s.wt = v; }, .25); both('fan', s => r3(s.fan), (s, v) => { s.fan = v; }, 'a'); both('fanDown', s => s.fanDown > 0 ? 1 : 0, (s, v) => { s.fanDown = v; });
  for (const [k] of OBST) add('has.' + k, () => has(k) ? 1 : 0, (f, v) => { film.has[k] = v; });
  q.gem.forEach((_, i) => add('gem' + i, s => s.gem[i] > 0 ? 1 : 0, (f, v) => { f[0].gem[i] = v; })); q.chz.forEach((_, i) => add('chz' + i, s => s.chz[i] > 0 ? 1 : 0, (f, v) => { f[0].chz[i] = v; }));
  q.trap.forEach((_, i) => add('trap' + i, s => s.trap[i].t > 0 ? s.trap[i].how || 'none' : '', (f, v) => { Object.assign(f[0].trap[i], { t: v ? 1 : 0, how: v }); }));
  both('loose', s => s.loose.map(g => [g.type, r3(g.x), r3(g.y), r3(g.z), g.t > 1.5 ? 2 : 1].join(' ')).join(';'), (s, v) => { s.loose = v ? v.split(';').map(w => { const [type, x, y, z, t] = w.split(' '); return { type, x: +x, y: +y, z: +z, t: +t }; }) : []; });
  const each = (n, list, of, L2) => list.forEach((_, i) => { for (const [k, mix] of L2) add(`${n}${i}.${k}`, (s, o, was) => { const e = of(s)[i]; if (n === 'cop' && was !== undefined && Math.abs(e.z - s.p.z) > 130) return was; return k === 'down' ? downOf(e.down) : r3(e[k]); }, (f, v) => { of(f[0])[i][k] = v ?? undefined; }, mix); });
  each('cat', q.cat, s => s.cat, [['x', .8], ['d', 0], ['down', .2], ['broke', 0]]); each('cop', q.cops, s => s.cops, [['x', 2], ['z', 2], ['y', 2], ['a', 'a'], ['st', 0], ['down', .2], ['broke', 0]]);
  q.flk.forEach((_, i) => add('flk' + i, (s, o, was) => flockNote(s.flk[i], s.wt, was), (f, v) => { const [at, a, x, z, vv] = v.slice(1).split(' ').map(Number), e = f[0].flk[i]; film.fly[i] = v ? [v[0], at] : null; if (v) Object.assign(e, { a, x, z, v: vv }); else Object.assign(e, { t: -1, b: 0 }); }));
  if (MAP === 'city' && !two) {
    add('own', () => JSON.stringify(story.own), (f, v) => { story.own = JSON.parse(v); }); add('slices', () => story.slices.join(' '), (f, v) => { story.slices = v ? v.split(' ').map(Number) : []; });
    add('wheat', () => wheatNow(), (f, v) => { f[0].wh = v; }); add('dared', s => s.bt ? 1 : 0, (f, v) => { f[0].bt = v ? { i: 0 } : null; });
  }
  if (q.bs) {
    const B = (k, get, set, mix) => add('b.' + k, s => get(s.bs), (f, v) => set(f[0].bs, v), mix);
    for (const [k, m] of [['x', 3], ['z', 5], ['ph', 1.5], ['t', .25], ['roar', .25], ['crash', .25]]) B(k, b => r3(b[k]), (b, v) => { b[k] = v; }, m);
    for (const k of ['rage', 'stun', 'caught', 'won']) B(k, b => b[k] > 0 || b[k] === true ? 1 : 0, (b, v) => { b[k] = v; }); B('foot', b => b.foot, (b, v) => { b.foot = v; });
    q.bs.ob.forEach((_, i) => B('ob' + i, b => b.ob[i] ? 1 : 0, (b, v) => { b.ob[i] = v; }));
    const hold = b => b.hold ||= { k: '', t: 0, x: 0, z: 0, hit: 0 }; B('atk', b => b.atk?.k || '', (b, v) => { hold(b).k = v; b.atk = v ? hold(b) : null; }); for (const [k, m] of [['t', .25], ['x', 3], ['z', 5]]) B('atk.' + k, b => b.atk ? r3(b.atk[k]) : null, (b, v) => { if (v !== null) hold(b)[k] = v; }, m);
    each('bcop', q.bs.cops, s => s.bs.cops, [['x', 3], ['z', 5], ['st', 0], ['sd', 0], ['t', .25], ['down', .2], ['broke', 0]]);
  }
  return C;
}
const wheatNow = () => S.bt ? S.bt.i : S.won ? S.won.i : warm && warm.i !== 'wiz' ? warm.i : wheatAt(); // which turf the boots rat is standing on
/* taking: the power button and the jump button together start it, and stop it again */
const recKeys = () => `${key('power')} + ${key('jump')}`;
function recToggle() { if (rec) recStop(); else recStart(); }
function recStart() { rec = { n: 0, ts: [], map: MAP, two: !!duo, cols: takeCols(!!duo, S), ev: [], wear: [], pic: null, picV: -1, picF: 0 }; recLook(); seen.rec = 1; SFX.recOn(); say('Recording', `${recKeys()} stops it`, 1.3); }
function recLook() { if (!rec) return; const l = rec.wear.at(-1), q = JSON.stringify([RAT, duo ? duo.ps[1 - duo.i].RAT : null]); if (!l || l[1] !== q) rec.wear.push([rec.n, q]); }
function recNote(type, data) { if (rec.n && phase === 'play' && !RQUIET.has(type)) rec.ev.push([r3((rec.n - 1) / TFPS + clamp(S.t - rec.ts.at(-1), 0, 1 / TFPS)), type, data || 0]); }
function recFrame() {
  if (MAP !== rec.map || (rec.n && Math.abs(S.t - rec.ts.at(-1) - .1) > .12)) return void recStop('over'); const o = duo ? duo.ps[1 - duo.i] : null, f = rec.n++; rec.ts.push(S.t); // another run has begun: that is a take of its own
  for (const c of rec.cols) { const e = c.v.length - 1, was = c.v[e], v = c.get(S, o, was); if (e < 0 || v !== was) { c.t.push(f); c.v.push(v); } }
  if (rec.n >= TMAX * TFPS) recStop('full');
}
// the time that was rewound never happened: go back to the frame the rewind ended on
function recCut() {
  if (!rec || !rec.n) return; let f = rec.n - 1; while (f >= 0 && rec.ts[f] > S.t + .002) f--;
  if (f < 0) { rec.n = rec.ts.length = 0; rec.ev = []; rec.wear = []; rec.pic = null; rec.picV = -1; for (const c of rec.cols) c.t.length = c.v.length = 0; return recLook(); } // back to before it began: begin here
  if (f + 1 < rec.n) { rec.n = rec.ts.length = f + 1; for (const c of rec.cols) while (c.t.length && c.t.at(-1) > f) { c.t.pop(); c.v.pop(); } }
  rec.ev = rec.ev.filter(e => e[0] <= f / TFPS + .002); rec.wear = rec.wear.filter(w => w[0] <= f); if (rec.picF > f) { rec.pic = null; rec.picV = -1; } recLook();
}
// a small picture for the list: the biggest combo so far, in the air or on a rail
function recPic() {
  if (!rec || !rec.n || phase !== 'play') return; const c = S.combo, v = c ? c.pts * c.mult : 0, up = S.p.st === 'air' || S.p.st === 'grind' || S.p.st === 'lip' || S.p.st === 'wall'; if (rec.pic && !(up && v > rec.picV * 1.15 && rec.n - rec.picF > 15)) return;
  rec.pic ||= Object.assign(document.createElement('canvas'), { width: 256, height: 144 }); shrink(rec.pic, duo ? duo.i : -1); rec.picV = v; rec.picF = rec.n - 1;
}
function shrink(to, half = -1) { const cv = R3.canvas, w = cv.width / (half < 0 ? 1 : 2), h = cv.height, k = Math.min(w / 16, h / 9), x = (half > 0 ? w : 0) + (w - k * 16) / 2, g = to.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, x, (h - k * 9) / 2, k * 16, k * 9, 0, 0, to.width, to.height); }
function recStop(how) { // how: 'full' when it ran out of time, 'over' when the run ended
  if (rec && phase === 'rewind') recCut(); const r = rec; if (!r) return false; rec = null; SFX.recOff(); if (r.n < TFPS) { if (!how) say('Too short to keep', 'A recording needs at least one second', 1.4); return false; }
  const banks = r.ev.filter(e => e[1] === 'bank').map(e => e[2].total), id = newId('t'), take = { id, v: 1, map: r.map, made: Date.now(), n: r.n, two: r.two, best: Math.max(0, ...banks), who: JSON.parse(r.wear[0][1]).filter(Boolean).map(ratName), pic: r.pic ? r.pic.toDataURL('image/jpeg', .75) : '' };
  shelf.takes.set(id, take); shelf.data.set(id, new Promise(ok => setTimeout(() => ok(pack(JSON.stringify({ cols: Object.fromEntries(r.cols.filter(c => c.t.length).map(c => [c.k, squeeze(c)])), ev: r.ev, wear: r.wear }))), 60)));
  shelf.data.get(id).then(data => keep(s => { s('takes').put(take, id); s('data').put(data, id); })); say(how === 'full' ? 'Recording full' : 'Recording saved', `${mmss(r.n / TFPS)} long. Find it under Recordings in the menu`, 2.2); return true;
}
// the run is over or left: keep what was recorded, for both players when there are two
const recEnd = () => { if (duo) return [0, 1].map(i => as(i, () => recStop('over'))).some(Boolean); return recStop('over'); };
// on the screen: a red sign while recording, and once in a while a word about how to do it
function recHud() { const e = $('recd'); if (e.hidden !== !rec) e.hidden = !rec; if (rec) { const t = mmss(rec.n / TFPS), q = $('rect'); if (q.textContent !== t) q.textContent = t; } if (frozen) { const p = $('pk_rec'), w = rec ? 'Stop recording' : 'Record'; p.classList.toggle('run', !!rec); p.querySelector('kbd').textContent = using === 'keys' ? key('jump') : btn('jump'); const t = p.querySelector('span'); if (t.textContent !== w) t.textContent = w; } }
function recTip(dt) {
  if (seen.rec || rec || duo || tut || shelf.takes.size || phase !== 'play' || S.combo || !(S.top >= 1500) || S.p.st === 'bail' || S.bs) return ''; if ((seen.recT = (seen.recT || 0) + dt) > 6) seen.rec = 1;
  return `Press ${key('power')} + ${key('jump')} to record your tricks, and the same again to stop`;
}
const newId = c => c + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
// columns are stored as the steps from one number to the next, which pack very small
const squeeze = c => { const num = c.v.every(v => typeof v === 'number'); let a = 0, b = 0; return { q: num ? 1 : 0, t: c.t.map(t => { const d = t - a; a = t; return d; }), v: num ? c.v.map(v => { const n = Math.round(v * 1000), d = n - b; b = n; return d; }) : c.v }; };
const unsqueeze = c => { let a = 0, b = 0; return { t: c.t.map(d => a += d), v: c.q ? c.v.map(d => (b += d) / 1000) : c.v }; };
const pack = async s => { if (!window.CompressionStream) return s; try { return new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); } catch { return s; } };
const unpack = async b => typeof b === 'string' ? b : new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
/* the shelf: recordings and clips are kept in this browser. Where that is not possible they last until the page is closed */
const STORES = ['takes', 'data', 'clips'], shelf = { takes: new Map(), clips: new Map(), data: new Map(), keeps: true, full: false }; let dbP = null;
const openDb = () => dbP ||= new Promise(ok => { try { const q = indexedDB.open('skaterat', 1); q.onupgradeneeded = () => STORES.forEach(n => q.result.createObjectStore(n)); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); setTimeout(() => ok(null), 5000); } catch { ok(null); } });
const dbRun = async (mode, f) => { const d = await openDb(); if (!d) throw new Error('no storage'); return new Promise((ok, no) => { const t = d.transaction(STORES, mode), r = f(n => t.objectStore(n)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('storage')); }); };
const keep = f => dbRun('readwrite', f).then(() => { shelf.full = false; }, e => { if (/quota/i.test(e.name + e.message)) shelf.full = true; else shelf.keeps = false; if (card === 'tapes') drawTapes(); });
const shelfUp = (async () => { try { for (const n of ['takes', 'clips']) for (const v of await dbRun('readonly', s => s(n).getAll()) || []) if (v?.id && !shelf[n].has(v.id)) shelf[n].set(v.id, v); } catch { shelf.keeps = false; } if (card === 'tapes') drawTapes(); })();
const bodyOf = async id => { const d = await (shelf.data.get(id) || dbRun('readonly', s => s('data').get(id))); const b = JSON.parse(await unpack(d)); for (const k in b.cols) b.cols[k] = unsqueeze(b.cols[k]); return b; };
/* the list, on the start screen and in the pause menu */
const PLACE = { drain: 'Storm drain', city: 'New Rat City', boss: 'Boss hill', ...Object.fromEntries(REAL.map(id => [id, MAPS[id].name])) };
const when = t => { const d = new Date(t), n = new Date(), y = new Date(n); y.setDate(y.getDate() - 1); return `${d.toDateString() === n.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
const clipsOf = id => [...shelf.clips.values()].filter(c => c.take === id);
function openTapes() { audio(); if (card === 'tapes') return void showCard(atHome() ? '' : 'controls'); recEnd(); showCard('tapes'); drawTapes(); ($('tlist').querySelector('button') || $('tapb')).focus(); }
let sure = ''; // the recording or clip whose Delete was pressed once
function drawTapes(at) {
  const T1 = [...shelf.takes.values()].sort((a, b) => b.made - a.made), C1 = [...shelf.clips.values()].filter(c => shelf.takes.has(c.take)).sort((a, b) => b.made - a.made);
  const row = (k, o, title, sub, n) => `<div class="tp"><button class="tpp" data-k="${k}" data-id="${o.id}" data-a="open" aria-label="Open ${esc(title)}, ${esc(sub)}">${/^data:image\/jpeg;base64,[\w+/=]+$/.test(o.pic) ? `<img src="${o.pic}" alt="">` : ''}</button><div><b>${esc(title)}</b><span>${esc(sub)}</span><div class="lg"><button data-k="${k}" data-id="${o.id}" data-a="open">${k === 'take' ? 'Watch and edit' : 'Open clip'}</button><button data-k="${k}" data-id="${o.id}" data-a="del"${sure === o.id ? ' class="no"' : ''}>${sure === o.id ? n ? `Delete it and its ${n === 1 ? 'clip' : n + ' clips'}?` : 'Really delete?' : 'Delete'}</button></div></div></div>`;
  $('tlist').innerHTML = (T1.length ? '' : `<p class="how">No recordings yet. While you skate, press ${kb('power')} + ${kb('jump')} to start one and the same again to stop. Anything you rewind is left out.</p>`)
    + (C1.length ? `<h3>Clips</h3>${C1.map(c => row('clip', c, c.name, `${PLACE[shelf.takes.get(c.take).map]} · ${mmss1(c.b - c.a)} · ${when(c.made)}`)).join('')}` : '') + (T1.length ? `${C1.length ? '<h3>Recordings</h3>' : ''}${T1.map(t => row('take', t, PLACE[t.map], `${when(t.made)} · ${mmss(t.n / TFPS)} long${t.best ? ` · best combo ${fmt(t.best)}` : ''}`, clipsOf(t.id).length)).join('')}` : '');
  $('tnote').textContent = shelf.full ? 'This browser has no room left. Delete a recording before you make a new one.' : !shelf.keeps ? 'This browser does not keep recordings, so they are gone when you close the page.' : T1.length ? 'Recordings are kept in this browser. Save a clip as a video to share it.' : '';
  $('tlist').querySelectorAll('button').forEach((b, i) => b.onclick = () => { const { k, id, a } = b.dataset; if (a === 'open') { sure = ''; return void (k === 'take' ? openFilm(id) : openFilm(shelf.clips.get(id).take, id)); } if (sure !== id) { sure = id; return drawTapes([id, i]); } sure = ''; drop(k, id); drawTapes(['', i]); });
  if (at) { const l = [...$('tlist').querySelectorAll('button')]; (l.find(b => b.dataset.id === at[0] && b.dataset.a === 'del') || l[Math.min(at[1], l.length - 1)] || $('tapb')).focus(); }
}
function drop(k, id) {
  if (k === 'clip') { shelf.clips.delete(id); return void keep(s => { s('clips').delete(id); }); }
  const cs = clipsOf(id).map(c => c.id); shelf.takes.delete(id); shelf.data.delete(id); for (const c of cs) shelf.clips.delete(c); keep(s => { s('takes').delete(id); s('data').delete(id); for (const c of cs) s('clips').delete(c); });
}
$('tapb').onclick = openTapes;

/* ---------- the clip editor ----------
   The take plays in the real level. A clip is a part of it with one or more cameras; each camera has a moment it takes over, a way of tracking,
   an angle, a distance, a lens and a speed. */
const MODES = [['follow', 'Follow', 'Rides along with the rat and turns when it turns.'], ['fixed', 'Fixed angle', 'Rides along with the rat and always looks the same way.'], ['orbit', 'Orbit', 'Circles around the rat.'], ['tripod', 'Tripod', 'Stays in one spot and turns to keep the rat in view.'], ['free', 'Free', 'Stays where you put it and does not follow the rat.']];
const ANGLES = [['Behind', 0, .24, 7.6, 60], ['Side', Math.PI / 2, .1, 7, 55], ['Front', Math.PI, .14, 7, 55], ['Low', null, .02, 3.4, 86], ['High', null, .85, 13, 55], ['Top', null, 1.5, 16, 50]], SPEEDS = [[1, 'Full'], [.5, 'Half'], [.25, 'Quarter']], GLIDE = 1.2, SPIN = .55, NEARD = 1.6, FARD = 40;
const cur = () => film.clip.shots[shotAt(film.t)], tracks = s => s.m !== 'tripod' && s.m !== 'free';
function shotAt(t) { const l = film.clip.shots; let i = l.length - 1; while (i > 0 && l[i].t > t + 1e-4) i--; return i; }
const along = (a, f) => { f = clamp(f, 0, a.length - 1); const i = Math.floor(f); return i + 1 < a.length ? lerp(a[i], a[i + 1], f - i) : a[i]; };
async function openFilm(tid, cid) {
  const take = shelf.takes.get(tid); if (!take || film || openFilm.busy) return; openFilm.busy = true; let body = null; try { body = await bodyOf(tid); } catch {} openFilm.busy = false;
  if (!body) { $('tnote').textContent = 'This recording could not be read.'; return; } if (film || phase !== 'menu' || card !== 'tapes') return;
  const back = { S, hist, a: view.a, map: MAP, duo, tut, story, RAT }, bossy = take.map === 'boss'; if (duo) { duo.ps[0] = mine(); quitDuo(); } tut = null; story = { ...story }; setMap(take.map); const F = [fresh()]; if (take.two) F.push({ ...fresh(), ...worldOf(F[0]) }); if (!Object.keys(body.cols).some(k => k.startsWith('flk'))) for (const s of F) s.flk = [];
  const clip = cid ? structuredClone(shelf.clips.get(cid)) : { take: tid, a: 0, b: (take.n - 1) / TFPS, titles: 1, star: 0, shots: [{ t: 0, m: 'follow', yaw: bossy ? Math.PI : 0, pitch: .24, dist: bossy ? 11.5 : 7.6, pan: 0, lift: 0, fov: bossy ? 58 : 62, pos: [0, 0, 0], glide: 0, sp: 1 }] };
  film = { take, clip, F, n: take.n, len: (take.n - 1) / TFPS, t: clip.a, drawn: 0, on: true, seek: true, has: {}, fly: [], off: [0, 0, 0], eye: [0, 5, 0, 0, 0, 9, 60], looks: [], wear: body.wear.map(([f, q]) => [f, JSON.parse(q)]), worn: -1, ev: body.ev, back, dirty: false, fresh: true, at: -1, held: {}, pad: null, was: null, rep: 0, drag: null, range: null, ask: null, out: null, wide: false };
  film.cols = takeCols(take.two, F[0]).filter(c => { const b = body.cols[c.k]; if (b) { c.t = b.t; c.v = b.v; } return !!b; }); film.by = Object.fromEntries(film.cols.map(c => [c.k, c])); film.paths = F.map((_, i) => pathOf('pq'[i] + '.')); setStar(clip.star);
  S = F[clip.star]; hist = []; saver(); document.body.classList.add('film'); document.body.classList.remove('tut'); $('menu').classList.add('in'); $('film').hidden = false; $('film').classList.remove('wide'); $('fmask').hidden = true; $('fmsay').classList.remove('go'); dress(0); R3.fit(); $('fmplay').focus();
}
function setStar(i) { const f = film; f.clip.star = i; f.path = f.paths[i]; f.combos = combosOf('pq'[i] + '.'); f.falls = fallsOf('pq'[i] + '.'); f.off = [0, 0, 0]; f.seek = true; f.fresh = true; }
function dress(f) { let i = film.wear.length - 1; while (i > 0 && film.wear[i][0] > f) i--; if (i === film.worn) return; film.worn = i; film.looks = film.wear[i][1].filter(Boolean); R3.cast(film.looks); }
// where the picture goes: as big as fits between the controls, always 16 by 9
function filmBox() { const r = $('fmstage').getBoundingClientRect(), w = Math.max(160, Math.min(r.width, r.height * 16 / 9)), h = w * 9 / 16, b = film.box = { x: Math.round(r.left + (r.width - w) / 2), y: Math.round(r.top + (r.height - h) / 2), w: Math.round(w), h: Math.round(h) }; Object.assign($('fmt').style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` }); }
// the way the rat went, unrolled into one long line and smoothed on both sides, so a camera can run along it without shaking
function pathOf(c) {
  const n = film.n, col = k => { const q = film.by[c + k], o = new Float64Array(n); let i = 0; for (let f = 0; f < n; f++) { while (i + 1 < q.t.length && q.t[i + 1] <= f) i++; o[f] = q.v[i]; } return o; };
  const x = col('x'), y = col('y'), z = col('z'), a = col('va'), zu = z.slice(), seg = new Int32Array(n); for (let f = 1; f < n; f++) { zu[f] = zu[f - 1] + dz(z[f], z[f - 1]); a[f] = a[f - 1] + angDiff(a[f], a[f - 1]); seg[f] = seg[f - 1] + (Math.hypot(x[f] - x[f - 1], zu[f] - zu[f - 1]) > 4 ? 1 : 0); }
  const soft = (v, s) => { const r = Math.ceil(s * 2.5), k = Array.from({ length: r + 1 }, (_, i) => Math.exp(-i * i / (2 * s * s))); return v.map((_, f) => { let t = 0, w = 0; for (let i = Math.max(0, f - r); i <= Math.min(n - 1, f + r); i++) if (seg[i] === seg[f]) { const q = k[Math.abs(i - f)]; t += v[i] * q; w += q; } return t / w; }); };
  return { x: soft(x, 3), y: soft(y, 6), z: soft(zu, 3), a: soft(a, 9), raw: zu };
}
// the combos on the timeline: from the first trick to the landing, and what it was worth
function combosOf(c) {
  const q = film.by[c + 'mult'], own = c === 'p.', out = []; let from = -1; if (!q) return out;
  for (let i = 0; i < q.t.length; i++) { if (q.v[i] !== null && from < 0) from = q.t[i]; if (q.v[i] === null && from >= 0) { out.push({ a: from / TFPS, b: q.t[i] / TFPS, v: 0 }); from = -1; } }
  if (from >= 0) out.push({ a: from / TFPS, b: film.len, v: 0 }); if (own) for (const e of film.ev) if (e[1] === 'bank') { const k = out.find(o => e[0] >= o.a - .05 && e[0] <= o.b + .08); if (k) { k.v = e[2].total; k.at = e[0]; } } return out;
}
const fallsOf = c => { const q = film.by[c + 'st'], out = []; q.v.forEach((v, i) => { if (v === 'bail') out.push([q.t[i] / TFPS, (i + 1 < q.t.length ? q.t[i + 1] : film.n - 1) / TFPS]); }); return out; };
// put the level and the rats the way they were at frame f0, which may lie between two frames
const between = (m, a, b, u) => typeof a !== 'number' || typeof b !== 'number' ? a : m === 'z' ? Math.abs(dz(b, a)) > 4 ? a : wrap(a + dz(b, a) * u) : m === 'a' ? a + angDiff(b, a) * u : Math.abs(b - a) < m ? a + (b - a) * u : a;
function filmPut(f0) {
  const a = clamp(Math.floor(f0 + 1e-6), 0, film.n - 1), u = clamp(f0 - a, 0, 1);
  for (const c of film.cols) {
    const { t, v } = c, n = t.length; let i = c.i; if (t[i] > a || (i + 30 < n && t[i + 30] <= a)) { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (t[m] <= a) lo = m; else hi = m - 1; } i = lo; } else while (i + 1 < n && t[i + 1] <= a) i++;
    c.i = i; let w = v[i]; if (c.mix && u > 0 && i + 1 < n && t[i + 1] === a + 1) w = between(c.mix, w, v[i + 1], u); if (w !== c.now) { c.now = w; c.set(film.F, w); }
  }
  const s = film.F[0]; film.fly.forEach((q, i) => { if (!q) return; const o = s.flk[i]; if (q[0] === 't') { o.t = Math.max(0, s.wt - q[1]); o.b = 0; } else { o.t = -1; o.b = Math.max(0, q[1] - s.wt); } });
}
// after a jump to another moment the body needs the half second before it to be in the middle of the right move, and a fall needs all of it
function filmWarm() {
  const t = film.t; let from = t - .7; R3.clean(); film.F.forEach((_, i) => { const c = film.by['pq'[i] + '.st'], f = Math.floor(t * TFPS + 1e-6); let j = c.t.length - 1; while (j > 0 && c.t[j] > f) j--; if (c.v[j] === 'bail') from = Math.min(from, (c.t[j] - 1) / TFPS); });
  from = Math.max(0, from); phase = 'play'; filmPut(from * TFPS); const was = film.F.map(s => s.p.st); for (const s of film.F) if (s.p.st === 'bail') s.p.st = 'ground'; R3.actors(0, true); film.F.forEach((s, i) => { s.p.st = was[i]; });
  for (let u = from + 1 / 60; u < t; u += 1 / 60) { filmPut(u * TFPS); R3.actors(1 / 60); } R3.clean(); phase = 'menu';
}
function filmFrame(dt) {
  const f = film, out = f.out; f.soft = false; if (out) { const n = performance.now(); dt = !out.on || out.n < 3 ? 0 : window.__manual ? dt : Math.min(.25, (n - out.at) / 1000); out.at = n; } else filmHands(dt); // a slow computer may drop pictures from the video, but never the pace
  if (film !== f) return; if (f.loose && !f.soft && !f.drag) { f.loose = false; f.seek = true; }
  const { a, b } = f.clip; let go = 0, t0 = f.t; if (f.on && !f.ask) { if (t0 >= b - 1e-6 || t0 < a - 1e-6) { if (out) return void filmDone(); t0 = f.t = a; f.seek = true; } if (!f.seek) { go = Math.min(dt * cur().sp, b - t0); f.t = t0 + go; } }
  dress(f.t * TFPS); if (f.seek) filmWarm(); const move = f.seek ? 0 : go || Math.min(.05, Math.abs(f.t - f.drawn)), star = f.clip.star; f.drawn = f.t; filmPut(f.t * TFPS); phase = 'play';
  if (go > 0) { S = f.F[0]; RAT = f.looks[0]; view.a = S.va || 0; R3.turn(0); for (const e of f.ev) if (e[0] > t0 && e[0] <= f.t) { const q = { ...(e[2] || {}), type: e[1] }; SFX[q.type]?.(q); R3.react(q); } }
  S = f.F[star]; RAT = f.looks[star] || RAT; view.a = S.va || 0; if (roll) { const [v, f] = rollOf(S.p); const k = go > 0 && sound ? bent() : ''; roll.gain.value = go > 0 && sound ? v : 0; roll.freq.value = f * (PITCH[k] || 1); tape?.(k); }
  filmEye(go, f.seek || !go); f.seek = false; if (!window.__quiet) R3.drawFilm(move); phase = 'menu'; if (window.__quiet) return;
  if (out) filmCopy(); { const cv = $('fmt'), k = Math.min(devicePixelRatio, 2), w = Math.round(f.box.w * k), h = Math.round(f.box.h * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); if (f.clip.titles) filmTitles(g, w, h); } filmClock();
}
// the names of the tricks and what they were worth, drawn on the picture so they are in the video too
function filmTitles(g, w, h) {
  const f = film, s = f.F[f.clip.star], u = h / 720, ink = '#23202b', put = (t, x, y, size, font, fill, line, most = w * .86) => { let z = size * u; const face = () => { g.font = font.replace('#', `${z.toFixed(1)}px`); }; face(); const l = g.measureText(t).width; if (l > most) { z *= most / l; face(); } g.lineWidth = line * u; g.strokeStyle = ink; g.fillStyle = fill; g.strokeText(t, x, y); g.fillText(t, x, y); };
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const BIG = '400 # "Bowlby One","Arial Black",sans-serif', SMALL = '700 # "Barlow Condensed","Arial Narrow",Arial,sans-serif';
  const won = f.combos.find(c => c.v && f.t >= c.at && f.t < c.at + 1.5); if (won) { const q = f.t - won.at, k = q < .12 ? .4 + q / .12 * .8 : q < .22 ? 1.2 - (q - .12) * 2 : 1; g.save(); g.globalAlpha = clamp((1.5 - q) / .3, 0, 1); g.translate(w / 2, h * .84); g.scale(k, k); put(`+${fmt(won.v)}`, 0, 0, 62, BIG, '#ffc21a', 13); g.restore(); }
  else if (s.cn) { const hot = Math.floor((s.cm || 0) / 5 + .001); put(`${fmt(s.cp || 0)} × ${s.cm || 0}`, w / 2, h * .845, hot ? 42 : 36, BIG, hot ? FIVEC[fiveK(hot * 5)] : '#fff', 9); put(s.cn, w / 2, h * .915, 27, SMALL, '#fff', 7); }
}
/* the camera */
const headOf = t => along(film.path.a, t * TFPS), turnOf = (s, t) => s.yaw + (s.m === 'follow' ? headOf(t) : s.m === 'orbit' ? (t - s.t) / s.sp * SPIN : 0), ratAt = t => { const k = film.path, f = t * TFPS, o = film.off; return [along(k.x, f) + o[0], along(k.y, f) + 1.2 + o[1], along(k.z, f) + o[2]]; };
// where a camera stands (first three), what is in the middle of its picture (next three) and its lens, t seconds into the take
function lookOf(s, t) {
  const [x, y0, z] = ratAt(t), c = Math.cos(s.pitch), e = Math.sin(s.pitch), [X1, Y1, Z1] = [s.pos[0], s.pos[1], z + dz(s.pos[2], z)]; if (s.m === 'tripod') return [X1, Y1, Z1, x, y0, z, s.fov]; // the drain is a loop: a camera that stands still is the one closest to the rat
  if (s.m === 'free') return [X1, Y1, Z1, X1 + Math.sin(s.yaw) * c * 10, Y1 - e * 10, Z1 + Math.cos(s.yaw) * c * 10, s.fov];
  const a = turnOf(s, t), px = -Math.cos(a) * s.pan, pz = Math.sin(a) * s.pan, y = y0 + s.lift; return [x - Math.sin(a) * c * s.dist + px, y + e * s.dist, z - Math.cos(a) * c * s.dist + pz, x + px, y, z + pz, s.fov];
}
// a camera that runs along must not end up behind a wall: how much of the way out from the rat is open
function roomOf(c) {
  const side = inDrain() ? XD - .9 : inTown() ? XD + 6 : XD; let v = 1; for (let i = 1; i <= 16; i++) { const u = i / 16, x = lerp(c[3], c[0], u), y = lerp(c[4], c[1], u), g = groundY(x, wrap(lerp(c[5], c[2], u))); if (Math.abs(x) > side || (g > y - .15 && g > c[4] + 1.6)) { v = Math.max(.12, (i - 1.3) / 16); break; } } return v;
}
// the way ahead is known, so the camera draws in before it comes to a wall and never has to jump: every moment nearby has a say, the closer the more
const rooms = new WeakMap(), NEARBY = .45;
function roomAt(s, t) {
  const key = [s.m, s.t, s.yaw, s.pitch, s.dist, s.pan, s.lift, s.sp, film.clip.star].join(), n = film.n; let r = rooms.get(s); if (!r || r.key !== key) rooms.set(s, r = { key, v: new Float32Array(n).fill(-1) });
  let v = 1; for (let i = Math.max(0, Math.ceil((t - NEARBY) * TFPS)), e = Math.min(n - 1, (t + NEARBY) * TFPS); i <= e; i++) { const q = r.v[i] < 0 ? r.v[i] = roomOf(lookOf(s, i / TFPS)) : r.v[i], u = Math.abs(i / TFPS - t) / NEARBY; v = Math.min(v, q + (1 - q) * u * u * (3 - 2 * u)); } return v;
}
// from one camera to the next: round the rat and not through it, as long as both look at the rat
const polar = c => { const x = c[3] - c[0], y = c[1] - c[4], z = c[5] - c[2], d = Math.max(.3, Math.hypot(x, y, z)); return [Math.atan2(x, z), Math.asin(clamp(y / d, -1, 1)), d]; };
const soft01 = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
function glideTo(s0, b, s, c, u) {
  const w = soft01(u); if (s.m === 'free' || s0.m === 'free') return c.map((v, n) => lerp(b[n], v, w)); const P = polar(b), Q = polar(c), way = angDiff(polar(lookOf(s, s.t))[0], polar(lookOf(s0, s.t))[0]);
  // far from the rat it first comes near and then goes round, or the circle would run through the walls
  const k = Math.log(Q[2] / P[2]), lag = Math.min(.4, Math.abs(k) * .22), w1 = soft01(u / (1 - lag)), w2 = soft01((u - lag) / (1 - lag)), a = P[0] + (way + angDiff(angDiff(Q[0], P[0]), way)) * (k < 0 ? w2 : w1), e = lerp(P[1], Q[1], w), d = P[2] * Math.exp(k * (k < 0 ? w1 : w2)), m = [3, 4, 5].map(n => lerp(b[n], c[n], w)); return [m[0] - Math.sin(a) * Math.cos(e) * d, m[1] + Math.sin(e) * d, m[2] - Math.cos(a) * Math.cos(e) * d, ...m, lerp(b[6], c[6], w)];
}
function filmEye(dt, still) {
  const f = film, i = shotAt(f.t), s = f.clip.shots[i], rag = R3.rag, p = S.p, at = rag ? [rag.p[0].x - p.x, clamp(rag.p[0].y - p.y, -1, 3) * .7, rag.p[0].z - p.z] : [0, 0, 0]; f.off = f.off.map((v, n) => still ? at[n] : lerp(v, at[n], 1 - Math.exp(-dt * 7)));
  const see = q => { const c = lookOf(q, f.t); if (tracks(q)) { const v = roomAt(q, f.t); for (const n of [0, 1, 2]) c[n] = lerp(c[n + 3], c[n], v); } return c; };
  let c = see(s); if (i && s.glide) { const u = clamp((f.t - s.t) / s.sp / GLIDE, 0, 1); if (u < 1) c = glideTo(f.clip.shots[i - 1], see(f.clip.shots[i - 1]), s, c, u); }
  const o = p.z - along(f.path.raw, f.t * TFPS); c[2] += o; c[5] += o; const g = groundY(clamp(c[0], -XD, XD), wrap(c[2])); if (c[1] < g + .3 && g < c[1] + 4) { const up = g + .3 - c[1]; c[1] += up; if (s.m === 'free') c[4] += up; } f.eye = c;
}
const touch = () => { film.dirty = true; film.fresh = true; };
// the camera's place seen from the rat: angle, tilt and distance
function fromRat(pos, t = film.t) { const r = ratAt(t), x = r[0] - pos[0], y = pos[1] - r[1], z = -dz(pos[2], r[2]), d = Math.max(.5, Math.hypot(x, y, z)); return [Math.atan2(x, z), Math.asin(clamp(y / d, -1, 1)), d]; }
const toPos = (a, e, d, t = film.t) => { const r = ratAt(t); return [r[0] - Math.sin(a) * Math.cos(e) * d, Math.max(.3, r[1] + Math.sin(e) * d), r[2] - Math.cos(a) * Math.cos(e) * d]; };
const inPi = a => angDiff(a, 0);
// another way of tracking starts with the same picture
function setMode(m) {
  const s = cur(), t = film.t; if (s.m === m) return; const c = lookOf(s, t), [a, e, d] = fromRat(c); if (m === 'free') { const x = c[3] - c[0], y = c[1] - c[4], z = c[5] - c[2]; Object.assign(s, { pos: c.slice(0, 3), yaw: Math.atan2(x, z), pitch: Math.asin(clamp(y / Math.hypot(x, y, z), -1, 1)) }); }
  else if (m === 'tripod') s.pos = c.slice(0, 3); else Object.assign(s, { yaw: inPi(a - turnOf({ ...s, m, yaw: 0 }, t)), pitch: clamp(e, -.12, 1.52), dist: clamp(d, NEARD, FARD), pan: 0, lift: 0 }); s.m = m; touch();
}
function setAngle([, yaw, pitch, dist, fov]) {
  const s = cur(), t = film.t, h = headOf(t), now = s.m === 'free' ? s.yaw : s.m === 'tripod' ? fromRat(s.pos)[0] : turnOf(s, t); let a = yaw === null ? now : h + yaw; if (yaw === Math.PI / 2 && Math.abs(angDiff(now, a)) < .2) a = h - yaw; // Side again: the other side
  Object.assign(s, { fov, pan: 0, lift: 0 }); if (s.m === 'tripod' || s.m === 'free') { s.pos = toPos(a, pitch, dist); if (s.m === 'free') { s.yaw = inPi(a); s.pitch = pitch; } } else Object.assign(s, { yaw: inPi(a - turnOf({ ...s, yaw: 0 }, t)), pitch, dist }); touch();
}
function turnCam(da, de) {
  const s = cur(); if (!da && !de) return; if (s.m === 'tripod') { const [a, e, d] = fromRat(s.pos); s.pos = toPos(a + da, clamp(e + de, -.12, 1.5), d); } else { s.yaw = inPi(s.yaw + da); s.pitch = clamp(s.pitch + de, s.m === 'free' ? -1.5 : -.12, 1.52); } touch();
}
// x is to the right, y is up, z is forward. A camera that follows the rat goes nearer, further and to the side of it
function moveCam(x, y, z) {
  const s = cur(); if (!x && !y && !z) return; if (tracks(s)) { s.dist = clamp(s.dist * Math.exp(-z * .11), NEARD, FARD); s.pan = clamp(s.pan + x * .5, -s.dist * .7, s.dist * .7); s.lift = clamp(s.lift + y * .5, -1, s.dist * .5); return touch(); }
  const c = lookOf(s, film.t), a = Math.atan2(c[3] - c[0], c[5] - c[2]), e = s.m === 'free' ? s.pitch : 0, h = z * Math.cos(e); const p = s.pos; p[0] = clamp(p[0] + Math.sin(a) * h - Math.cos(a) * x, -XD - 25, XD + 25); p[1] = clamp(p[1] + y - z * Math.sin(e), .3, 90); p[2] += Math.cos(a) * h + Math.sin(a) * x; touch();
}
function zoomCam(d) { const s = cur(); s.fov = clamp(s.fov + d, 18, 105); touch(); }
/* the cameras of a clip */
function addShot() {
  const l = film.clip.shots, i = shotAt(film.t), s = l[i]; if (film.t - s.t < .1 || (l[i + 1] && l[i + 1].t - film.t < .1)) return filmSay(film.t - s.t < .1 ? 'This camera already starts here. Play on a little, then add the next one.' : 'The next camera starts right here.');
  const n = { ...s, pos: [...s.pos], t: r3(film.t), glide: 0 }; if (s.m === 'orbit') n.yaw = inPi(turnOf(s, film.t)); l.splice(i + 1, 0, n); touch(); SFX.tick(); filmSay(`Camera ${i + 2} takes over here. Now pick its tracking and angle.`);
}
function dropShot() { const l = film.clip.shots, i = shotAt(film.t); if (l.length < 2) return; l.splice(i, 1); l[0].t = 0; if (i === 0) l[0].glide = 0; touch(); filmSay('Camera deleted.'); }
const filmGo = t => { film.t = clamp(t, 0, film.len); film.seek = true; };
function setEnd(k) { const c = film.clip, t = r3(film.t); if (k === 'a') { c.a = Math.min(t, film.len - .3); if (c.b < c.a + .3) c.b = film.len; } else { c.b = Math.max(t, .3); if (c.a > c.b - .3) c.a = 0; } touch(); filmSay(`The clip ${k === 'a' ? 'starts' : 'ends'} here.`); }
function toTrick(d) { const l = film.combos.map(c => Math.max(0, c.a - .4)), t = film.t, n = d > 0 ? l.find(v => v > t + .15) : l.filter(v => v < t - .6).pop(); if (n === undefined) return filmSay(d > 0 ? 'No more tricks after this.' : 'No tricks before this.'); filmGo(n); }
function trimBest() { const b = film.combos.reduce((m, c) => c.v > (m?.v || 0) ? c : m, null); if (!b) return filmSay('No landed combo in this recording.'); Object.assign(film.clip, { a: r3(Math.max(0, b.a - 1)), b: r3(Math.min(film.len, (b.at || b.b) + 1.3)) }); film.range = null; filmGo(film.clip.a); film.on = true; touch(); filmSay(`Trimmed to your best combo: ${fmt(b.v)}.`); }
function saveClip() {
  const c = film.clip; if (!c.id) { c.id = newId('c'); c.made = Date.now(); } if (!c.name) c.name = `Clip ${1 + Math.max(0, ...[...shelf.clips.values()].map(o => +(/^Clip (\d+)$/.exec(o.name)?.[1] || 0)))}`;
  const v = Object.assign(document.createElement('canvas'), { width: 256, height: 144 }); R3.drawFilm(0); shrink(v); c.pic = v.toDataURL('image/jpeg', .75); const q = structuredClone(c); shelf.clips.set(c.id, q); keep(s => { s('clips').put(q, c.id); }); film.dirty = false; film.fresh = true; SFX.goal(); filmSay(`${c.name} is saved. You find it under Recordings.`);
}
/* leaving: everything goes back to how it was */
function closeFilm(sureNow) {
  if (film.out) return filmStop(); if (film.ask && !sureNow) return filmAsk(); if (film.wide) return filmWide(false);
  if (film.dirty && !sureNow) return filmAsk('Save this clip before you go?', '', [['Save clip', () => { saveClip(); closeFilm(true); }], ['Leave without saving', () => closeFilm(true)], ['Keep editing', () => filmAsk()]]);
  if (film.ask) filmAsk(); const q = film.back; film = null; tape?.(''); if (roll) roll.gain.value = 0; document.body.classList.remove('film'); $('film').hidden = true; $('menu').classList.remove('in'); story = q.story; tut = q.tut; document.body.classList.toggle('tut', !!tut); setMap(q.map); phase = 'menu'; padWas = { ...HELD, m_ok: true, m_back: true, m_l: true, m_r: true };
  if (q.duo) { duo = q.duo; take(duo.ps[0]); view.a = q.a; R3.cast([RAT]); R3.clean(); R3.fit(); duoOn(); for (const i of [1, 0]) as(i, () => emit('place')); } else { S = q.S; hist = q.hist; view.a = q.a; RAT = q.RAT; R3.cast([RAT]); R3.clean(); R3.fit(); emit('place'); }
  showCard('tapes'); drawTapes(); ($('tlist').querySelector('button') || $('tapb')).focus();
}
/* messages and questions on the picture */
function filmSay(t) { const e = $('fmsay'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function filmAsk(title, text, list, url) { // without a title the question goes away again
  const f = film, el = $('fmask'), v = $('fmvid'); if (f.url) { v.pause(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(f.url); f.url = null; } if (!title) { f.ask = null; el.hidden = true; $('fmplay').focus(); return; }
  f.ask = true; f.held = {}; tape?.(''); if (roll) roll.gain.value = 0; $('fmat').textContent = title; $('fmap').textContent = text; $('fmap').hidden = !text; v.hidden = !url; if (url) { f.url = url; v.src = url; }
  $('fmab').innerHTML = list.map(([n], i) => `<button${i ? ' class="alt"' : ''}>${esc(n)}</button>`).join(''); [...$('fmab').children].forEach((b, i) => { b.onclick = list[i][1]; }); el.hidden = false; $('fmab').firstChild?.focus();
}
function filmWide(on) { film.wide = on; $('film').classList.toggle('wide', on); R3.fit(); if (on) { document.activeElement?.blur(); filmSay(`${using === 'pad' ? 'Start' : 'H'} brings the controls back.`); } else $('fmplay').focus(); }
function filmPlay(v = !film.on) { const f = film; audio(); f.on = v; if (v && (f.t >= f.clip.b - .02 || f.t < f.clip.a)) filmGo(f.clip.a); }
function filmScrub(t) { const f = film; f.t = clamp(t, 0, f.len); f.on = false; f.loose = true; } // the playhead is being pulled along: the exact pose comes when it stops
/* what is held down: keys, sticks and triggers */
const ARR = { ArrowLeft: -1, ArrowRight: 1 };
function filmHands(dt) {
  const f = film, h = f.held, g = f.pad, k = c => h[c] ? 1 : 0; if (f.ask) return; let go = 0;
  for (const c in ARR) if (c in h && (h[c] += dt) > 0) go += ARR[c] * dt * (h.ShiftLeft || h.ShiftRight ? 5 : 1.3); if (g?.t) go += g.t * Math.abs(g.t) * dt * 5; if (go) { f.soft = true; filmScrub(f.t + go); }
  const x = k('KeyD') - k('KeyA') + (g ? g.x : 0), y = k('KeyE') - k('KeyQ'), z = k('KeyW') - k('KeyS') + (g ? g.y : 0), v = dt * (h.ShiftLeft || h.ShiftRight ? 26 : 9); if (x || y || z) moveCam(x * v, y * v * .6, z * v);
  if (g && (g.rx || g.ry)) turnCam(-g.rx * dt * 2.2, -g.ry * dt * 1.4);
  const e = document.activeElement; f.rep = g?.h && e?.type === 'range' ? f.rep + dt : 0; if (f.rep > .32) nudge(e, g.h * dt * 45);
}
function nudge(e, n) { e.value = +e.value + n * (e.max - e.min) / 100; e.dispatchEvent(new Event('input')); }
function filmKey(e, on) {
  const f = film, t = e.target, c = e.code; if (!on) return void delete f.held[c]; device('keys');
  if (t?.id === 'fmname') { if (c === 'Enter' || c === 'Escape') { e.preventDefault(); t.blur(); } return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (c === 'Escape') { e.preventDefault(); if (!e.repeat) closeFilm(); return; } if (f.out) return;
  if (f.ask) { const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[c]; if (a) { e.preventDefault(); moveFocus(...a); } return; }
  if (c === 'ShiftLeft' || c === 'ShiftRight' || /^Key[WASDQE]$/.test(c)) { f.held[c] = 1; return; }
  if (ARR[c] && t?.type !== 'range') { e.preventDefault(); if (!e.repeat) { f.held[c] = -.3; f.on = false; filmGo(Math.round(f.t * TFPS + ARR[c]) / TFPS); } return; }
  if (e.repeat) return; if (c === 'Space' && t?.tagName !== 'BUTTON') { e.preventDefault(); return filmPlay(); }
  const n = /^Digit([1-5])$/.exec(c); if (n) return setMode(MODES[n[1] - 1][0]);
  ({ KeyC: addShot, KeyI: () => setEnd('a'), KeyO: () => setEnd('b'), KeyH: () => filmWide(!f.wide), Delete: dropShot, KeyN: () => toTrick(1), KeyP: () => toTrick(-1) })[c]?.();
}
function filmPad(g) {
  const f = film, std = g.mapping === 'standard', b = i => g.buttons[i]?.pressed ? 1 : 0, v = i => { const q = g.buttons[i]; return q ? q.value > 0 ? q.value : q.pressed ? 1 : 0 : 0; }; let hx = 0, hy = 0; if (std) { hx = b(15) - b(14); hy = b(13) - b(12); } else if (g.axes.length > 9 && Math.abs(g.axes[9]) <= 1.01) { const h = Math.round((g.axes[9] + 1) * 3.5); hx = [0, 1, 1, 1, 0, -1, -1, -1][h] || 0; hy = [-1, -1, 0, 1, 1, 1, 0, -1][h] || 0; }
  const now = { ok: b(0), back: b(1), x: b(2), y: b(3), l: b(4), r: b(5), hide: b(9), lt: hx < 0, rt: hx > 0, up: hy < 0, dn: hy > 0 }, was = f.was; f.was = now; if (!was) return; const hit2 = k => now[k] && !was[k]; // what was held when the editor opened does not count
  f.pad = f.out || f.ask ? null : { x: dead(g.axes[0] || 0), y: -dead(g.axes[1] || 0), rx: std ? dead(g.axes[2] || 0) : 0, ry: std ? -dead(g.axes[3] || 0) : 0, t: std ? v(7) - v(6) : 0, h: hx };
  if (hit2('back')) return closeFilm(); if (f.out) return; if (f.wide && hit2('hide')) return filmWide(false);
  if (!f.wide) { const e = document.activeElement, mine2 = e && $('film').contains(e); if (hit2('ok')) { if (mine2 && e.tagName === 'BUTTON') e.click(); else if (!mine2) $('fmplay').focus(); return; }
    if (hit2('up')) moveFocus(0, -1); if (hit2('dn')) moveFocus(0, 1); for (const [k, s] of [['lt', -1], ['rt', 1]]) if (hit2(k)) { if (e?.type === 'range') nudge(e, s * 3); else moveFocus(s, 0); } }
  if (f.ask) return; if (hit2('hide')) return filmWide(true); if (hit2('x')) filmPlay(); if (hit2('y')) addShot(); const m = MODES.findIndex(q => q[0] === cur().m); if (hit2('l')) setMode(MODES[(m + 4) % 5][0]); if (hit2('r')) setMode(MODES[(m + 1) % 5][0]);
}
/* the panel: it always shows the camera under the playhead */
const deg = v => `${Math.round(v * 180 / Math.PI)}°`, distOf = v => NEARD * (FARD / NEARD) ** (v / 100), toDist = d => Math.log(d / NEARD) / Math.log(FARD / NEARD) * 100;
const SLIDES = { // what each slider reads and writes: turn, tilt, distance, zoom
  T: [s => s.m === 'tripod' ? inPi(fromRat(s.pos)[0]) : s.yaw, (s, v) => { if (s.m === 'tripod') { const [, e, d] = fromRat(s.pos); s.pos = toPos(v, e, d); } else s.yaw = v; }, v => v / 180 * Math.PI, v => v * 180 / Math.PI, deg],
  P: [s => s.m === 'tripod' ? fromRat(s.pos)[1] : s.pitch, (s, v) => { if (s.m === 'tripod') { const [a, , d] = fromRat(s.pos); s.pos = toPos(a, v, d); } else s.pitch = v; }, v => v / 180 * Math.PI, v => v * 180 / Math.PI, deg],
  D: [s => s.m === 'tripod' ? fromRat(s.pos)[2] : s.dist, (s, v) => { if (s.m === 'tripod') { const [a, e] = fromRat(s.pos); s.pos = toPos(a, e, v); } else s.dist = v; }, distOf, toDist, v => `${Math.round(v * 3.281)} ft`],
  Z: [s => s.fov, (s, v) => { s.fov = v; }, v => 105 - v * .87, v => (105 - v) / .87, v => `${(Math.tan(Math.PI * 31 / 180) / Math.tan(v * Math.PI / 360)).toFixed(1)}×`],
};
const pressIn = (id, k, v) => { for (const b of $(id).children) { const on = b.dataset[k] === String(v); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', on); } }, putText = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
function filmPanel() {
  const f = film, c = f.clip, i = shotAt(f.t), s = c.shots[i], last = c.shots.length > 1; putText('fmcam', last ? `Camera ${i + 1} of ${c.shots.length}` : 'Camera'); $('fmdel').hidden = !last; pressIn('fmmodes', 'v', s.m); putText('fmhow', MODES.find(q => q[0] === s.m)[2]); pressIn('fmspeed', 'v', s.sp); $('fmin').hidden = !i; pressIn('fmcut', 'v', s.glide ? 1 : 0);
  $('fmwho').hidden = !f.take.two; if (f.take.two && $('fmstar').dataset.w !== f.take.who.join()) { $('fmstar').dataset.w = f.take.who.join(); $('fmstar').innerHTML = f.take.who.map((n, q) => `<button data-v="${q}">${esc(n)}</button>`).join(''); [...$('fmstar').children].forEach((b, q) => { b.onclick = () => { setStar(q); touch(); }; }); } if (f.take.two) pressIn('fmstar', 'v', c.star);
  $('fmsD').parentNode.hidden = s.m === 'free'; putText('fmtit', `Trick names: ${c.titles ? 'On' : 'Off'}`); if (document.activeElement !== $('fmname')) $('fmname').value = c.name || ''; $('fmsave').textContent = c.id && !f.dirty ? 'Clip saved' : 'Save clip';
}
const clipSecs = () => { const c = film.clip; return c.shots.reduce((n, s, i) => n + Math.max(0, Math.min(c.b, c.shots[i + 1]?.t ?? 1e9) - Math.max(c.a, s.t)) / s.sp, 0); }; // slow motion takes longer to watch
function filmClock() {
  const f = film; if (!f || f.wide) return; const i = shotAt(f.t), s = f.clip.shots[i]; if (i !== f.at) { f.at = i; f.fresh = true; } if (f.fresh) { f.fresh = false; filmPanel(); }
  putText('fmplay', f.on && !f.ask ? 'Pause' : 'Play'); putText('fmtime', `${mmss1(f.t)} of ${mmss1(f.len)}`); putText('fmlong', `Clip ${mmss1(clipSecs())}`);
  for (const k in SLIDES) { const [get, , , to, say2] = SLIDES[k], v = get(s), e = $('fms' + k); if (f.slide !== e) { const n = to(v); if (Math.abs(+e.value - n) > .4) e.value = n; } putText('fmv' + k, say2(v)); e.setAttribute('aria-valuetext', say2(v)); } drawLine();
}
/* the timeline */
const SHOTC = ['#0f8a8a', '#ee4b2b', '#1f8fff', '#7b4fc9', '#d9781a'], LPAD = 12, lineR = () => film.range || [0, film.len], lineX = (t, w) => { const [a, b] = lineR(); return LPAD + (t - a) / (b - a) * (w - 2 * LPAD); }, lineT = (x, w) => { const [a, b] = lineR(); return a + (x - LPAD) / (w - 2 * LPAD) * (b - a); };
function lineZoom(k, at = film.t) { const f = film, [a, b] = lineR(), n = clamp((b - a) * k, Math.min(2, f.len), f.len), u = clamp((at - a) / (b - a), 0, 1), a1 = clamp(at - u * n, 0, f.len - n); f.range = n >= f.len - .01 ? null : [a1, a1 + n]; }
function drawLine() {
  const f = film, cv = $('fmtl'), c = f.clip, k = Math.min(devicePixelRatio, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
  if (f.range && !f.drag) { const [a, b] = f.range, n = b - a, m = n * .06; if (f.t > b - m && b < f.len) { const q = Math.min(f.len, f.t + n * .8); f.range = [q - n, q]; } else if (f.t < a + m && a > 0) { const q = Math.max(0, f.t - n * .2); f.range = [q, q + n]; } }
  const g = cv.getContext('2d'), X = t => lineX(t, w), [r0, r1] = lineR(), F1 = '"Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#fff6e4'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  // seconds
  const st = [.5, 1, 2, 5, 10, 15, 30, 60].find(q => q / (r1 - r0) * w > 54) || 60; g.fillStyle = '#5d5767'; g.font = `500 14px ${F1}`; g.textAlign = 'center'; if (h > 66) for (let t = Math.ceil(r0 / st) * st; t <= r1 + .001; t += st) { g.fillRect(X(t), h - 18, 1, 5); g.fillText(mmss(t) + (st < 1 && t % 1 ? '.5' : ''), clamp(X(t), LPAD + 14, w - LPAD - 14), h - 7); }
  // cameras
  c.shots.forEach((s, i) => { const x0 = X(Math.max(s.t, 0)), x1 = X(c.shots[i + 1]?.t ?? f.len), on = i === f.at; g.fillStyle = SHOTC[i % 5]; g.globalAlpha = on ? 1 : .55; g.fillRect(x0 + .5, 4, Math.max(2, x1 - x0 - 1), 22); g.globalAlpha = 1; if (on) { g.strokeStyle = '#23202b'; g.lineWidth = 2; g.strokeRect(x0 + 1.5, 5, Math.max(1, x1 - x0 - 3), 20); }
    const a = Math.max(x0, 0), room = Math.min(x1, w) - a - 12, name = `${i + 1} ${MODES.find(q => q[0] === s.m)[1]}${s.sp < 1 ? s.sp === .5 ? ', half speed' : ', quarter speed' : ''}`; g.fillStyle = '#fff'; g.font = `700 15px ${F1}`; g.textAlign = 'left'; if (room > 8) g.fillText(g.measureText(name).width < room ? name : String(i + 1), a + 7, 15.5); });
  // combos and falls
  for (const [a, b] of f.falls) { g.fillStyle = '#ee4b2b'; g.fillRect(X(a), 32, Math.max(3, X(b) - X(a)), 22); if (X(b) - X(a) > 34) { g.fillStyle = '#fff'; g.font = `700 14px ${F1}`; g.textAlign = 'center'; g.fillText('Fall', (X(a) + X(b)) / 2, 43.5); } }
  for (const q of f.combos) { const x0 = X(q.a), x1 = X(q.b), l = Math.max(3, x1 - x0); g.fillStyle = q.v ? '#ffc21a' : '#d8cdb8'; g.fillRect(x0, 32, l, 22); g.strokeStyle = '#23202b'; g.lineWidth = 1.5; g.strokeRect(x0 + .5, 32.5, l - 1, 21); const t = fmt(q.v); g.font = `700 15px ${F1}`; if (q.v && g.measureText(t).width < l - 6) { g.fillStyle = '#23202b'; g.textAlign = 'left'; g.fillText(t, Math.max(x0, 0) + 6, 43.5); } }
  // what is not in the clip, and its two ends
  g.fillStyle = '#23202ba6'; const xa = X(c.a), xb = X(c.b); if (xa > 0) g.fillRect(0, 0, xa, h); if (xb < w) g.fillRect(xb, 0, w - xb, h); for (const [x, s] of [[xa, -1], [xb, 1]]) { g.fillStyle = '#ffc21a'; g.strokeStyle = '#23202b'; g.lineWidth = 2; g.beginPath(); g.roundRect(s < 0 ? x - 9 : x, 1, 9, h - 2, s < 0 ? [5, 0, 0, 5] : [0, 5, 5, 0]); g.fill(); g.stroke(); g.fillStyle = '#23202b'; g.fillRect(x + s * 4.5 - .75, h / 2 - 8, 1.5, 16); }
  const x = X(f.t); g.fillStyle = '#23202b'; g.fillRect(x - 2.5, 0, 5, h); g.fillStyle = '#fff'; g.fillRect(x - 1, 0, 2, h); g.beginPath(); g.moveTo(x - 7, 0); g.lineTo(x + 7, 0); g.lineTo(x, 10); g.closePath(); g.fillStyle = '#23202b'; g.fill(); g.restore();
}
// what the pointer is on: an end of the clip, the start of a camera, or just a moment
function lineAt(x, y, w) { const c = film.clip, d = t => Math.abs(lineX(t, w) - x); if (d(c.a) < 13 && x < lineX(c.a, w) + 4) return 'a'; if (d(c.b) < 13 && x > lineX(c.b, w) - 4) return 'b'; if (y < 28) { const i = c.shots.findIndex((s, n) => n && d(s.t) < 7); if (i > 0) return i; } return 't'; }
{
  const tl = $('fmtl'), pic = $('fmt'), ask = f => e => { if (film && !film.out && !film.ask) f(e); }, xy = e => { const r = tl.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width]; };
  const pull = e => { const f = film, c = f.clip, [x, , w] = xy(e), t = clamp(lineT(x, w), 0, f.len), k = f.drag; if (k === 'a') c.a = r3(Math.min(t, c.b - .3)); else if (k === 'b') c.b = r3(Math.max(t, c.a + .3)); else if (k !== 't') { const l = c.shots; l[k].t = r3(clamp(t, l[k - 1].t + .1, (l[k + 1]?.t ?? f.len) - .1)); } if (k !== 't') touch(); filmScrub(k === 't' ? t : k === 'a' ? c.a : k === 'b' ? c.b : c.shots[k].t); };
  tl.addEventListener('pointerdown', ask(e => { if (e.button) return; e.preventDefault(); tl.setPointerCapture(e.pointerId); film.drag = lineAt(...xy(e)); pull(e); }));
  tl.addEventListener('pointermove', ask(e => { if (film.drag !== null) return pull(e); tl.style.cursor = lineAt(...xy(e)) === 't' ? 'pointer' : 'ew-resize'; })); for (const n of ['pointerup', 'pointercancel']) tl.addEventListener(n, () => { if (film) film.drag = null; });
  tl.addEventListener('wheel', ask(e => { e.preventDefault(); const [x, , w] = xy(e); lineZoom(Math.exp(e.deltaY * .0016), lineT(x, w)); }), { passive: false });
  // the picture: drag to turn, right-drag to move, wheel to go nearer
  let px = 0, py = 0, how = 0; pic.addEventListener('pointerdown', ask(e => { e.preventDefault(); pic.setPointerCapture(e.pointerId); px = e.clientX; py = e.clientY; how = e.button === 2 || e.button === 1 || e.shiftKey ? 2 : 1; }));
  pic.addEventListener('pointermove', ask(e => { if (!how) return; const dx = e.clientX - px, dy = e.clientY - py, s = cur(); px = e.clientX; py = e.clientY; if (how === 1) { const q = s.m === 'free' ? s.fov / 62 : -1; turnCam(dx * .0055 * q, dy * .0045 * -q); } else { const k = (tracks(s) ? 2 * s.dist : 18) / film.box.h; moveCam(-dx * k, dy * k, 0); } }));
  for (const n of ['pointerup', 'pointercancel']) pic.addEventListener(n, () => { how = 0; }); pic.addEventListener('contextmenu', e => e.preventDefault()); pic.addEventListener('wheel', ask(e => { e.preventDefault(); const s = cur(), n = e.deltaY * .0016; if (s.m === 'free') zoomCam(n * 26); else if (s.m === 'tripod') { const [a, t, d] = fromRat(s.pos); s.pos = toPos(a, t, clamp(d * Math.exp(n), NEARD, FARD)); touch(); } else { s.dist = clamp(s.dist * Math.exp(n), NEARD, FARD); touch(); } }), { passive: false });
  const row = (id, list, f) => { $(id).innerHTML = list.map(([v, n]) => `<button data-v="${v}">${n}</button>`).join(''); [...$(id).children].forEach((b, i) => { b.onclick = () => f(list[i][0], i); }); };
  row('fmmodes', MODES, setMode); row('fmangles', ANGLES.map(a => [a[0], a[0]]), (_, i) => setAngle(ANGLES[i])); row('fmspeed', SPEEDS, v => { cur().sp = v; touch(); }); row('fmcut', [[0, 'Cut'], [1, 'Glide']], v => { cur().glide = v; touch(); });
  for (const k in SLIDES) { const e = $('fms' + k); e.oninput = () => { film.slide = e; SLIDES[k][1](cur(), SLIDES[k][2](+e.value)); touch(); }; e.onchange = e.onpointerup = () => { if (film) film.slide = null; }; }
  const on = (id, f) => { $(id).onclick = f; }; on('fmplay', () => filmPlay()); on('fmprev', () => toTrick(-1)); on('fmnext', () => toTrick(1)); on('fma', () => setEnd('a')); on('fmb', () => setEnd('b')); on('fmbest', trimBest); on('fmall', () => { const c = film.clip; c.a = 0; c.b = film.len; film.range = null; touch(); filmSay('The clip is the whole recording again.'); });
  on('fmadd', addShot); on('fmdel', dropShot); on('fmtit', () => { film.clip.titles = film.clip.titles ? 0 : 1; touch(); }); on('fmhide', () => filmWide(true)); on('fmsave', saveClip); on('fmvideo', () => filmOut()); on('fmback', () => closeFilm()); $('fmname').oninput = e => { film.clip.name = cleanName(e.target.value).slice(0, 24); touch(); }; $('fmname').onblur = e => { if (film) e.target.value = film.clip.name || ''; };
  $('film').addEventListener('click', e => { if (e.detail > 0 && using !== 'pad' && e.target.closest('button') && !film?.ask) document.activeElement?.blur(); }); addEventListener('blur', () => { if (film) film.held = {}; }); // after a mouse click the space bar means play and pause again
}
/* a video file: the clip plays once at its own pace while the browser films the picture and the sound */
const VTYPES = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'], VW = 1280, VH = 720;
let saverP = null; const saver = () => saverP ||= window.claude?.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve('link'); // how a file gets to the player's computer: the page's own way inside Claude, a plain link anywhere else
function filmOut() {
  const f = film, type = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && VTYPES.find(t => MediaRecorder.isTypeSupported(t)); if (!type) return filmSay('This browser cannot make video files. Try a recent Chrome or Edge.'); audio();
  const cv = Object.assign(document.createElement('canvas'), { width: VW, height: VH }), o = f.out = { cv, g: cv.getContext('2d', { alpha: false }), on: true, n: 0, at: performance.now(), parts: [], type, secs: clipSecs() }; f.held = {}; f.pad = null; f.on = true; filmGo(f.clip.a); R3.fit(); $('film').classList.add('out'); $('fmout').hidden = false; $('fmpc').style.width = 0; $('fmstop').focus();
}
// the tape is put in when the first picture is on the canvas and starts two pictures later, so the video never begins in the dark
function filmTape(o) {
  let st; try { st = o.cv.captureStream(60); if (bus) { o.dest = ac.createMediaStreamDestination(); bus.connect(o.dest); for (const t of o.dest.stream.getAudioTracks()) st.addTrack(t); } o.rec = new MediaRecorder(st, { mimeType: o.type, videoBitsPerSecond: 12e6, audioBitsPerSecond: 160e3 }); o.rec.ondataavailable = e => { if (e.data.size) o.parts.push(e.data); }; o.rec.onerror = () => { if (film?.out === o) { filmStop(); filmSay('The video could not be made. Please try again.'); } }; o.rec.onstop = () => filmMade(o); o.st = st; }
  catch { o.st = st; o.off = true; outOver(o); filmSay('The video could not be made in this browser.'); }
}
function filmCopy() { const f = film, o = f.out, c = f.clip; o.g.drawImage(R3.canvas, 0, 0, VW, VH); if (c.titles) filmTitles(o.g, VW, VH); if (++o.n === 1) return filmTape(o); if (o.n === 3) { o.rec.start(1000); o.at = performance.now(); } $('fmpc').style.width = `${clamp((f.t - c.a) / (c.b - c.a), 0, 1) * 100}%`; }
const outOver = o => { const f = film; if (f) { f.out = null; f.on = false; } if (o.dest) { try { bus.disconnect(o.dest); } catch {} } o.st?.getTracks().forEach(t => t.stop()); $('film').classList.remove('out'); $('fmout').hidden = true; if (f) R3.fit(); };
function filmDone() { const o = film.out; if (o.end || o.n < 3) return; o.end = true; setTimeout(() => { if (o.rec.state !== 'inactive') o.rec.stop(); }, 250); } // the last picture stays a moment, so it is in the file
function filmStop() { const o = film.out; if (!o) return; o.off = true; if (o.rec && o.rec.state !== 'inactive') o.rec.stop(); outOver(o); filmGo(film.clip.a); filmSay('Video cancelled.'); $('fmplay').focus(); }
function filmMade(o) {
  if (o.off) return; if (!film || film.out !== o) return outOver(o); outOver(o); filmGo(film.clip.a); const blob = new Blob(o.parts, { type: o.type.split(';')[0] }); if (!blob.size) return filmSay('The video came out empty. Please try again.');
  const ext = o.type.includes('mp4') ? 'mp4' : 'webm', name = `skate-rat-${(film.clip.name || 'clip').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'clip'}.${ext}`;
  filmAsk('Your video is ready', `${o.secs.toFixed(1)} seconds, ${(blob.size / 1048576).toFixed(1)} MB, ${ext.toUpperCase()}.`, [['Save video file', () => filmFile(blob, name)], ['Back to the clip', () => filmAsk()]], URL.createObjectURL(blob));
}
async function filmFile(blob, name) {
  const note = t => { if (film?.ask) { $('fmap').hidden = false; $('fmap').textContent = t; } }, how = await Promise.race([saver(), new Promise(ok => setTimeout(() => ok(null), 6000))]);
  if (how === 'link') { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return note(`Saved as ${name}.`); }
  const never = 'Saving files is not possible in this window. Open the game in your browser, or use the zip version.'; if (!how) return note(never); try { await how.save({ filename: name, data: blob }); note(`Saved as ${name}.`); } catch (e) { const c = e?.code; note(c === 'declined' ? 'Not saved. Press the button again if you want the file.' : c === 'too_large' ? 'This video is too big to save here. Make the clip shorter and try again.' : c === 'rate_limited' ? 'Answer the save question that is already open, or try again in a moment.' : /unavail|grant|capab|enabled/.test(c) ? never : 'The file could not be saved. Please try again.'); }
}
$('fmstop').onclick = () => filmStop(); document.addEventListener('visibilitychange', () => { const o = film?.out; if (!o || o.end) return; o.on = !document.hidden; o.at = performance.now(); if (!o.rec) return; if (o.rec.state === 'recording' && document.hidden) o.rec.pause(); else if (o.rec.state === 'paused' && !document.hidden) o.rec.resume(); }); // another tab in front: wait until this one is back
