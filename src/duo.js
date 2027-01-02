/* ---------- two players, split screen ----------
   Both rats skate in the same level, each with an own half of the screen, controls, score, combo and time powers.
   Rewind takes back only the rat that asked for it; Pause and Slow work on the level, so both notice them. */
const DUOTIME = 120, OVERTIME = 15, HELD = Object.fromEntries([...OTHERS, 'power', 'start'].map(k => [k, true])); // HELD: buttons still down from a menu don't count until they are let go
const mine = () => ({ S, hist, phase, rw, view, events, down, hit, rel, frozen, picked, holdT, solo, stickX, stickY, lookX, lookY, look3, PAD, padObj, padWas, padSkip, padOwn, using, RAT, tick, msgT, dial, popv, wordN, fiveT, rec });
const take = q => { ({ S, hist, phase, rw, view, events, down, hit, rel, frozen, picked, holdT, solo, stickX, stickY, lookX, lookY, look3, PAD, padObj, padWas, padSkip, padOwn, using, RAT, tick, msgT, dial, popv, wordN, fiveT, rec } = q); };
function sw(i) { if (duo.i !== i) { duo.ps[duo.i] = mine(); duo.i = i; take(duo.ps[i]); } pane = panes[i]; }
// do something for one player. Outside the frame everything belongs to player 1 and the ordinary page
function as(i, f) { sw(i); const v = f(); if (duo) sw(0); pane = null; return v; }
const duoName = i => { const n = duo.rats.map(ratName); return n[0] === n[1] ? `Player ${i + 1}` : n[i]; };
/* each half has its own copy of the display */
let panes = null;
function makePanes() {
  if (!panes) panes = [0, 1].map(i => {
    const el = document.createElement('div'), m = {}; el.className = 'pane p' + i;
    for (const id of ['power', 'pick', 'score', 'hint', 'msg', 'flash', 'five', 'pop', 'speed', 'cheese', 'bal', 'jump', 'combo', 'kit']) el.append(document.getElementById(id).cloneNode(true));
    const mate = document.createElement('div'); mate.className = 'hud mate'; mate.innerHTML = '<i></i><span></span>'; el.append(mate);
    el.querySelectorAll('[id]').forEach(e => { m[e.id] = e; }); document.body.append(el); return { el, m, mate, mi: mate.firstChild, mt: mate.lastChild, was: '' };
  });
  for (const q of panes) { for (const id of ['pop', 'five', 'flash', 'combo']) q.m[id].classList.remove('go', 'lit'); q.m.combo.dataset.f = '0'; }
}
function duoOn() { makePanes(); document.body.classList.add('duo'); document.body.classList.toggle('free', duo.game === 'free'); R3.split(true); }
function quitDuo() { if (duo.i) sw(0); pane = null; duo = null; Object.assign(view, savedZoom()); camDirty = false; look3 = 0; own = true; RAT = RATS[who]; document.body.classList.remove('duo', 'free'); R3.split(false); }
function beginDuo() {
  audio(); recEnd(); const old = duo, dev = old ? old.dev : [...seats], game = old ? old.game : duoSet.game, rats = old ? old.rats : duoRats(), wins = old ? old.wins : [0, 0], ps = [];
  if (old) { if (old.i) sw(0); duo = null; } else setMap(duoSet.place); warm = warm0 = null; talk = null; pane = null; const base = fresh(), city = inTown(), at = MAPS[MAP].start || [30, 45, .1];
  for (const i of [0, 1]) {
    const g = i ? -1 : 1, x = city ? at[0] + g * 1.7 * Math.cos(at[2]) : g * 2.2; S = i ? { ...fresh(), ...worldOf(base) } : base; Object.assign(S.p, { x, s: x }, city ? { z: at[1] - g * 1.7 * Math.sin(at[2]), vs: Math.sin(at[2]) * 7, vz: Math.cos(at[2]) * 7 } : {}); // player 1 starts on the left, like on the screen
    hist = []; phase = 'play'; rw = null; view = { a: city ? at[2] : 0, free: 0, ...savedZoom() }; events = []; down = {}; hit = {}; rel = {}; frozen = false; picked = {}; holdT = -1; solo = true; stickX = stickY = lookX = lookY = look3 = 0; padObj = null; padWas = {}; padSkip = true; padOwn = {}; using = dev[i] === 'keys' ? 'keys' : 'pad'; RAT = rats[i]; tick = i * 2; rec = null; msgT = 0; dial = 0; popv = null; wordN = i * 2; fiveT = 0;
    emit('place'); ps.push(mine());
  }
  duo = { i: 0, ps, dev, game, rats, wins, took: [], clock: DUOTIME, over: 0, done: [0, 0], final: [0, 0] }; take(ps[0]); duoOn(); shown = ['Two players', '', 'Keep skating']; resume();
  for (const i of [0, 1]) as(i, () => say(game === 'battle' ? 'Go!' : "Let's skate!", game === 'battle' ? 'Highest score in two minutes wins' : '', 1.8)); SFX.goal();
}
/* controls: a controller or the keyboard belongs to one player */
function keyDuo(e) {
  if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) return openMenu('Paused', 'Take a breath, both of you.', 'Keep skating');
  const i = duo.dev.indexOf('keys'), k = actOf(e.code); if (i < 0) return; if (k || e.code === 'KeyN') e.preventDefault(); if (e.repeat || duo.done[i]) return;
  if (k) as(i, () => press(k)); else if (e.code === 'KeyN') as(i, reunite);
}
function pollDuo() {
  const all = pads();
  for (const i of [0, 1]) {
    if (duo.dev[i] === 'keys') continue; const g = all.find(q => q.index === duo.dev[i]);
    if (!g) return void openMenu('Paused', `${duoName(i)} lost their controller. Connect it again, or press a button on another one.`, 'Keep skating');
    sw(i); padObj = g; PAD = g.mapping === 'standard' ? PADSET.std : PADSET.other; using = 'pad';
    if (duo.done[i]) { const st = readIn(g, PAD.start), was = padWas.start; padWas = { ...HELD, start: st }; if (st && !was) return openMenu('Paused', 'Take a breath, both of you.', 'Keep skating'); continue; }
    readPad(g); if (phase === 'menu') return;
  }
  sw(0); pane = null;
}
// drop in beside the other rat, wherever it is. Costs the combo, nothing else
function reunite() {
  if (phase !== 'play' || duo.done[duo.i] || S.p.st === 'bail') return; const q = duo.ps[1 - duo.i], o = q.S.p, p = S.p, t = o.st === 'grind' && o.tan, vx = t ? t[0] * o.rv : o.st === 'ground' ? o.vs : o.vx, vz = t ? t[2] * o.rv : o.vz, v = Math.hypot(vx, vz), a = v > 1 ? Math.atan2(vx, vz) : q.view.a, sp = clamp(v, 7, 16);
  p.s = clamp(o.x + Math.cos(a) * 2 - Math.sin(a) * 3, -W + 1.5, W - 1.5); p.z = o.z - Math.sin(a) * 2 - Math.cos(a) * 3; p.z = inTown() ? clamp(p.z, EZ0 + 2, EZ1 - 2) : wrap(p.z); clearSpot(p); S.combo = null; hist = [];
  Object.assign(p, { st: 'ground', x: p.s, y: 0, vs: Math.sin(a) * sp, vz: Math.cos(a) * sp, vx: 0, vy: 0, vert: 0, spin: 0, flip: 0, grab: 0, manual: 0, nose: 0, dark: 0, rail: -1, link: 0, needRevert: 0, charge: 0, pop: 0, push: 0, skid: 0, up: 0, ff: 0, fd: 0, vf: 0, tw: 0, gt: 0, plan: 0, hop: null, safe: 1.2 });
  view.a = a; view.free = 0; emit('place'); emit('unfreeze');
}
/* one tick: the first player who is moving also moves the level on, then the other gets what changed */
function duoTick(dt, still) {
  let lead = true;
  for (const i of [0, 1]) {
    sw(i); if (still[i]) continue;
    if (phase === 'rewind') stepRewind(dt);
    else if (phase === 'play') { own = lead; lead = false; step(dt); own = true; const o = duo.ps[1 - i].S; for (const k of ['loose', 'fanDown', 'fan', 'wt']) o[k] = S[k]; }
  }
}
// the battle clock never stops. When it runs out, whoever is in a combo may still land it
function duoClock(dt) {
  if (duo.game !== 'battle' || phase === 'menu') return;
  if (duo.clock > 0) { duo.clock = Math.max(0, duo.clock - dt); if (duo.clock > 0) return; SFX.buzz(); for (const i of [0, 1]) { sw(i); say("Time's up!", S.combo ? 'Land this last combo' : '', 2.4); } }
  duo.over += dt; const cut = duo.over > OVERTIME; let busy = duo.over < 1.6;
  for (const i of [0, 1]) {
    sw(i); if (duo.done[i]) continue;
    if (cut) { if (S.combo && S.p.st !== 'bail') bank(); } else if (S.combo || phase === 'rewind') { busy = true; continue; } // both are cut off in the same frame, so nobody skates on without a combo
    duo.done[i] = 1; duo.final[i] = S.score; for (const o of [down, hit, rel]) for (const k in o) delete o[k]; stickX = stickY = lookX = lookY = look3 = 0;
  }
  if (!busy) endDuo();
}
function endDuo() {
  const f = duo.final, w = f[0] === f[1] ? -1 : f[0] > f[1] ? 0 : 1; if (w >= 0) duo.wins[w]++; SFX.claim();
  openMenu(w < 0 ? "It's a tie!" : `${duoName(w)} wins!`, w < 0 ? 'Same score. Go again and settle it.' : `By ${fmt(Math.abs(f[0] - f[1]))} points.`, 'Rematch');
  $('rseats').innerHTML = [0, 1].map(i => `<div class="seat ok"><b>${esc(duoName(i))}</b><p>${fmt(f[i])}</p><em>Best combo ${fmt((i === duo.i ? S : duo.ps[i].S).top || 0)}</em><em>Longest combo ${(i === duo.i ? S : duo.ps[i].S).long || 0} tricks</em><em>Rounds won ${duo.wins[i]}</em></div>`).join(''); showCard('res');
}
function duoFrame(dt, acc) {
  const still = [0, 1].map(i => { sw(i); return freeze(dt); }); let vol = 0, fr = 420, tp = '';
  acc += dt; while (acc >= 1 / 120) { acc -= 1 / 120; if (phase !== 'menu') duoTick(1 / 120, still); }
  duoClock(dt);
  for (const i of [0, 1]) {
    sw(i); R3.eye(i); for (let n = 0; n < events.length; n++) { const e = events[n]; SFX[e.type]?.(e); react(e); R3.react(e); } events.length = 0;
    const tk = still[i] ? '' : bent(); if (tk && tp !== 'rewind') tp = tk; const p = S.p, [w, f] = rollOf(p), v = phase !== 'play' || still[i] ? 0 : w; if (v > vol) { vol = v; fr = f; }
  }
  if (roll) { roll.gain.value = sound ? vol : 0; roll.freq.value = fr * (PITCH[tp] || 1); tape?.(sound ? tp : ''); }
  if (!window.__quiet) { for (const i of [0, 1]) { sw(i); hud(dt); } R3.draw2(dt, still); for (const i of [0, 1]) { sw(i); recPic(); } R3.relief(dt); }
  sw(0); pane = null; return acc;
}
/* the display: a name over the other rat, or an arrow at the edge while it is out of sight */
function duoHud() {
  const [x, y, seen2, d] = R3.mate(), q = pane, n = duoName(1 - duo.i), ft = Math.round(d * 3.281 / 10) * 10, on = phase !== 'menu' && !frozen, up = seen2 && x > .06 && x < .94 && y > .04 && y < .9, side = x > .5 ? 1 : -1;
  q.mate.style.visibility = on ? '' : 'hidden'; if (!on) return; const t = up ? (d > 45 ? `${n}, ${ft} ft` : n) : `${n}, ${ft} ft`, k = up ? 'up' : side > 0 ? 'rt' : 'lt'; if (q.was !== k + t) { q.was = k + t; q.mt.textContent = t; q.mate.className = 'hud mate ' + k; q.half = up ? q.mt.offsetWidth / (q.el.offsetWidth || 1) / 2 + .012 : 0; }
  q.mate.style.left = up ? `${(clamp(x, q.half, 1 - q.half) * 100).toFixed(2)}%` : side > 0 ? '100%' : '0'; q.mate.style.top = up ? `${(y * 100).toFixed(2)}%` : '46%';
}
function duoHint() {
  if (duo.done[duo.i]) return phase === 'play' && duo.over > 1.6 ? `Waiting for ${duoName(1 - duo.i)} to land` : ''; const o = duo.ps[1 - duo.i].S.p, far = Math.hypot(o.x - S.p.x, dz(o.z, S.p.z)) > 70, k = using === 'keys' ? 'N' : padObj?.mapping === 'standard' ? 'Back' : '';
  if (S.t < 9 && S.score === 0 && !S.combo) return `${using === 'pad' ? 'Stick' : ['up', 'left', 'down', 'right'].map(a => kname(KEYS[a])).join(' ')} to skate, ${key('flip')} to push, ${key('jump')} to jump`;
  return far && k && !S.combo && duo.game === 'free' ? `Press ${k} to jump to ${duoName(1 - duo.i)}` : '';
}
/* the card on the start screen: who plays with what, where, and which game */
let seats = [null, null]; const duoSet = { place: 'drain', game: 'free', rats: [] }, PLACES = [['drain', 'Storm drain'], ['city', CITY], ...REAL.map(id => [id, MAPS[id].name])], GAMES = [['free', 'Skate together'], ['battle', '2-minute battle']];
try { const v = JSON.parse(localStorage.getItem('skaterat.duo') || 'null'); if (PLACES.some(q => q[0] === v?.place)) duoSet.place = v.place; if (GAMES.some(q => q[0] === v?.game)) duoSet.game = v.game; } catch {}
// who skates: any two different characters. Player 1 starts as the one picked on the start screen
function duoRats() { const l = duoSet.rats; if (!RATS.includes(l[0])) l[0] = RAT; if (!RATS.includes(l[1]) || l[1] === l[0]) l[1] = RATS.find(r => r !== l[0]); return [...l]; }
function stepSeat(i, d) { const l = duoRats(); let n = RATS.indexOf(l[i]); do n = (n + d + RATS.length) % RATS.length; while (RATS[n] === l[1 - i]); l[i] = RATS[n]; duoSet.rats = l; drawDuo(); }
const saveDuo = () => { try { localStorage.setItem('skaterat.duo', JSON.stringify({ place: duoSet.place, game: duoSet.game })); } catch {} };
// true when the press was used to join. A second controller takes over from the keyboard
function takeSeat(dev) {
  if (seats.includes(dev)) return false; const i = seats.includes(null) ? seats.indexOf(null) : dev === 'keys' ? -1 : seats.indexOf('keys'); if (i < 0) return false;
  audio(); seats[i] = dev; drawDuo(); if (!seats.includes(null)) $('dgo').focus(); SFX.tick(); return true;
}
function checkSeats(all) { let gone = false; seats.forEach((d, i) => { if (d !== null && d !== 'keys' && !all.some(g => g.index === d)) { seats[i] = null; gone = true; } }); if (gone) drawDuo(); }
function openDuo() {
  audio(); if (card === 'two') return void showCard(''); duoSet.rats[0] = RAT; if (using === 'pad' && padObj && !seats.includes(padObj.index)) takeSeat(padObj.index);
  showCard('two'); drawDuo(); (seats.includes(null) ? $('dplace').querySelector('[aria-pressed=true]') : $('dgo')).focus();
}
function drawDuo() {
  const f = document.activeElement?.dataset, nums = seats.filter(d => typeof d === 'number').sort((a, b) => a - b), wait = seats.includes(null), rats = duoRats(), pickable = RATS.length > 2;
  $('seats').innerHTML = seats.map((d, i) => `<div class="seat${d === null ? '' : ' ok'}"><b>Player ${i + 1}</b>${pickable ? `<div class="sp"><button data-k="seat" data-v="${i}-1" aria-label="Player ${i + 1}: previous character">&#8249;</button><span>${esc(ratName(rats[i]))}</span><button data-k="seat" data-v="${i}1" aria-label="Player ${i + 1}: next character">&#8250;</button></div>` : `<span>${esc(ratName(rats[i]))}</span>`}<em>${d === null ? (seats.includes('keys') ? 'Press A on a controller' : 'Press A on a controller, or Space on the keyboard') : d === 'keys' ? 'Keyboard' : `Controller ${nums.indexOf(d) + 1}`}</em></div>`).join(''); $('seats').querySelectorAll('button').forEach(b => b.onclick = () => { audio(); stepSeat(+b.dataset.v[0], +b.dataset.v.slice(1)); });
  for (const [id, list, k] of [['dplace', PLACES, 'place'], ['dgame', GAMES, 'game']]) { $(id).innerHTML = list.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${duoSet[k] === v}">${t}</button>`).join(''); [...$(id).children].forEach(b => b.onclick = () => { audio(); duoSet[k] = b.dataset.v; saveDuo(); drawDuo(); }); }
  $('dgo').disabled = wait; $('dgo').textContent = wait ? `Waiting for player ${seats[0] === null ? 1 : 2}` : 'Start'; $('dseat').hidden = seats.every(d => d === null);
  $('dhow').textContent = duoSet.game === 'battle' ? 'Two minutes on the clock. The highest score wins.' : 'No clock. Skate, trade tricks and chase each other around.';
  if (f?.k && f.v) $('two').querySelector(`[data-k="${f.k}"][data-v="${f.v}"]`)?.focus();
}

