// getting off the half pipe with a new push forward, and the camera above it: node hq1.mjs   WHO=1
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const { b, pg, errs } = await open({ width: 640, height: 360 }); await pg.evaluate(dlib);
await show(pg, () => { window.__norender = true; const names = () => (G.S.combo?.names || []).join('+');
  // up the right or left wall; hold: stick kept forward on the way up
  const up = (g, v, hold = 1, va = 0) => { X(0, 0, 0); G.begin(); A(4); G.S.clock = 110; G.S.cat.forEach(c => c.down = 999); G.S.trap?.forEach(c => c.t = 1e9); Object.assign(G.S.p, { st: 'ground', x: 6 * g, s: 6 * g, y: 0, z: 56, vs: v * g, vz: va, safe: 0 }); G.view.a = g * Math.PI / 2; G.view.free = 0; if (hold) X(0, 0, -1); let n = 0; while (!(G.S.p.vert && G.S.p.st === 'air') && n++ < 200) A(1); return n < 200; };
  const land = (f = () => {}) => { let n = 0; while (G.S.p.st === 'air' && n++ < 400) { f(n); A(1); } A(1); const p = G.S.p; return `${p.st} x${p.x.toFixed(1)} y${p.y.toFixed(1)} ${names()}`; }, deck = s => /Deck Transfer/.test(s) && !/bail/.test(s) && Math.abs(G.S.p.x) > 17 && G.S.p.y > 4;
  for (const g of [1, -1]) for (const v of [13.5, 20]) {
    let r; ok(`up ${g} ${v}`, up(g, v)); r = land(); ok('stick held all the way: back into the pipe', !/Deck/.test(r), r);
    up(g, v, 0); r = land(); ok('no stick: back into the pipe', !/Deck/.test(r), r);
    for (const [d, l] of [[2, 12], [6, 12], [2, 4]]) { up(g, v); X(0, 0, 0); A(d); X(0, 0, -1); A(l); X(0, 0, 0); r = land(); ok(`let go ${d}, push ${l} frames: deck`, deck(r), r); }
    up(g, v, 0); A(3); X(0, 0, -1); r = land(); ok('first push in the air: deck', deck(r), r);
    up(g, v); X(0, 0, 0); let on = 0; r = land(() => { if (G.S.p.vy < -.35 * G.S.p.vy0) { X(0, 0, -1); on = 1; } }); ok('push on the way down: stays in', on && !/Deck/.test(r), r);
    up(g, v); X(0, 0, 0); A(3); X(0, 0, 1); r = land(); ok('pull back: stays in', !/Deck/.test(r), r);
    up(g, v); X(0, 0, 0); A(3); X(0, 0, -1); A(2); T(0, 2, 2); r = land(); ok('forward + flip: a flip', !/Deck/.test(r) && names().length > 2, r);
    up(g, v); X(0, 0, 0); A(8); T(0, 1, 2); X(0, 0, -1); r = land(); ok('forward in a 360: stays in', /360/.test(r) && !/Deck/.test(r), r);
    up(g, v); B(0, 6, 1); r = land(); B(0, 6, 0); ok('LT still works', deck(r), r);
  }
  X(0, 0, 0); G.begin(); A(4); Object.assign(G.S.p, { st: 'ground', x: 6, s: 6, y: 0, z: 56, vs: 18, vz: 0 }); G.view.a = Math.PI / 2; K('KeyW'); let n = 0; while (!G.S.p.vert && n++ < 200) A(1); K('KeyW', 'keyup'); A(4); K('KeyW'); A(4); K('KeyW', 'keyup'); let r = land(); ok('keyboard W', deck(r), r);
  // camera
  const side = a => Math.abs(((G.view.a - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * 57.3;
  for (const [n, f] of [['untouched', 0], ['turned by hand', 1]]) for (const v of [13.5, 22]) { up(1, v, 0, 4); G.view.free = 0; if (f) { G.view.a = Math.PI / 2 + 2; G.view.free = 25; } let best = 0; land(() => { if (G.S.p.vy < 0 && G.S.p.y < 6) best = G.view.dw; }); const d = side(-Math.PI / 2 + .1); ok(`camera ${n} ${v}`, d < 45, `${d.toFixed(0)} degrees off at landing, held ${G.view.free.toFixed(1)}`); }
  up(1, 22, 0); A(10); gps[0].axes[2] = 1; A(25); gps[0].axes[2] = 0; const a0 = G.view.a; land(); ok('turned during the air: stays where the player puts it', side(a0) < 1, G.view.free.toFixed(1));
  up(1, 13.5, 0); land(); A(150); up(1, 22, 0); land(); ok('next air follows again', G.view.free === 0);
  G.begin(); A(4); Object.assign(G.S.p, { s: 0, x: 0, z: 20 }); gps[0].axes[2] = 1; A(20); gps[0].axes[2] = 0; let t = 0; while (G.view.free > 0 && t++ < 4000) A(1); ok('angle by hand is kept 30 s', Math.abs(t / 60 - 30) < 1.5, (t / 60).toFixed(1)); return done(); });
console.log(errs.filter(e => !/GL|ERR_FAILED/.test(e))); await b.close();
