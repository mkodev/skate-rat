// the effects, seen with the real camera. [HTML=other build] node fx.mjs <prefix> name[:frame][,name…]   CLIP=a:b writes every second frame instead, without the displays. SET='{"low":1}' switches options
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import fs from 'fs';
const SC = {
  grind: { at: 44, set: `rail(20,0)`, on: `hold()` },
  grindslow: { at: 44, set: `rail(8,0)`, on: `hold()` },
  push: { at: 17, set: `ride({x:0,z:204,vz:9});T(0,2,2)`, on: `` },
  roll: { at: 40, set: `ride({x:0,z:204,vz:14})`, on: `` },
  landlow: { at: 19, set: `air(1.2,-4.5,12)`, on: `wait()` },
  landhigh: { at: 20, set: `air(4.2,-15,14)`, on: `wait()` },
  skid: { at: 9, set: `ride({x:0,z:208,vz:20,skid:1.1,skA:1.57})`, on: `` },
  cat: { at: 27, set: `G.setObst('cats',1);const c=S().cat[1];c.down=0;c.x=-5;c.d=0;ride({x:-5,z:112,vz:22});S().big=8`, on: `S().cat[1].x=S().p.x` },
  fan: { at: 24, set: `G.setObst('fan',1);ride({x:0,z:214,vz:26});S().big=8`, on: `` },
  s35: { at: 60, set: `ride({x:0,z:130,vz:15.7})`, on: `S().p.vz=15.7` }, s50: { at: 60, set: `ride({x:0,z:130,vz:22.4})`, on: `S().p.vz=22.4` }, s70: { at: 60, set: `ride({x:0,z:130,vz:31.3})`, on: `S().p.vz=31.3` },
  rewind: { at: 22, set: `ride({x:-4,z:20,vz:17});A(70);T(0,0,14);A(6);T(0,2,3);A(44);T(0,0,12);A(8);B(0,5,1)`, on: `` },
  slow: { at: 44, set: `ride({x:-3,z:190,vz:17});S().ch.slow=1;G.as?0:0;S().pw.slow=7`, on: `if(i===6){B(0,0,1)}if(i===22)B(0,0,0);if(i===27)B(0,2,1);if(i===30)B(0,2,0)` },
  pause: { at: 50, set: `ride({x:0,z:60,vz:12});S().pw.pause=6`, on: `` },
  pausein: { at: 9, set: `ride({x:0,z:60,vz:12});S().pw.pause=6`, on: `` },
  forward: { at: 45, set: `ride({x:0,z:150,vz:26});S().pw.forward=7;G.R3.react({type:'power',power:'forward'})`, on: `` },
  five: { at: 11, set: `ride({x:0,z:206,vz:14});mult(5)`, on: `keep()` }, ten: { at: 11, set: `ride({x:0,z:206,vz:14});mult(10)`, on: `keep()` }, twenty: { at: 11, set: `ride({x:0,z:206,vz:14});mult(20)`, on: `keep()` },
  five2: { at: 100, set: `ride({x:0,z:206,vz:14});mult(5)`, on: `keep()` }, ten2: { at: 100, set: `ride({x:0,z:206,vz:14});mult(10)`, on: `keep()` }, twenty2: { at: 100, set: `ride({x:0,z:206,vz:14});mult(20)`, on: `keep()` },
};
const [,, pre, list] = process.argv, E = process.env, W = +(E.W || 960), H = +(E.H || 540), { b, pg, errs } = await open({ width: W, height: H });
await pg.evaluate(dlib); await pg.evaluate(w => {
  let r = 7; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; window.__manual = true; window.__norender = true; window.S = () => G.S;
  window.ride = o => { Object.assign(S().p, { st: 'ground', y: 0, s: o.x || 0, vs: 0, push: 0, air: 0, rail: -1, safe: 0 }, o); G.view.a = 0; };
  window.air = (y, vy, vz) => { Object.assign(S().p, { st: 'air', x: 0, s: 0, y, vy, vz, vx: 0, z: 208, air: .5, vert: 0, spin: 0, rail: -1 }); G.view.a = 0; window.lnd = 0; };
  window.rail = (v, i) => { if (i !== undefined) { const q = G.RAILS[i]; window.rv0 = v; window.rl = 36; Object.assign(S().p, { st: 'grind', rail: i, rd: 2, rdir: 1, rv: v, b: 0, bv: 0, gk: 0, vert: 0, spin: 0 }); return; } const l = G.RAILS; let k = -1, best = 0; l.forEach((q, i) => { if (q.pts && !q.jet && !q.wire && !q.coping && Math.abs(q.pts[0][0] - q.pts.at(-1)[0]) < .1 && Math.abs(q.pts[0][1] - q.pts.at(-1)[1]) < .1) { const n = Math.abs(q.pts.at(-1)[2] - q.pts[0][2]); if (n > best) { best = n; k = i; } } }); window.rk = k; window.rv0 = v; Object.assign(S().p, { st: 'grind', rail: k, rd: 2, rdir: 1, rv: v, b: 0, bv: 0, gk: 0, vert: 0, spin: 0 }); window.rl = best; };
  window.hold = () => { const p = S().p; p.b = p.bv = 0; p.rv = rv0; if (p.rd > rl - 3) p.rd = 3; };
  window.zc = i => window.CATZ?.[i] ?? 110; window.mult = n => { S().combo = { pts: 2400, mult: n, names: ['Kickflip', '50-50 Grind', 'Melon', 'Manual', 'Heelflip'], t: 0, pow: {}, five: n / 5 - 1 }; S().p.manual = 1; };
  window.keep = () => { S().p.manual = 1; S().p.b = S().p.bv = 0; S().p.vz = Math.max(13, S().p.vz); }; window.wait = () => {};
  if (w) G.pickRat(1, 1); G.setEasy(1);
}, +E.WHO || 0);
if (E.SET) await pg.evaluate(o => { o = JSON.parse(o); G.setFx?.(o); }, E.SET);
if (E.CLIP) await pg.addStyleTag({ content: 'body>*:not(canvas){visibility:hidden!important}' });
for (const it of list.split(',')) { const [n, f] = it.split(':'), q = SC[n], at = f ? +f : q.at, [c0, c1] = (E.CLIP || '').split(':').map(Number);
  await pg.evaluate(([s, on]) => { for (let i = 0; i < 17; i++) B(0, i, 0); X(0, 0, 0); G.begin(); for (const k of ['cats', 'traps', 'fan']) G.setObst(k, 0); A(8); G.R3.clean(); S().big = 0; new Function('S', s)(S); if (S().p.st !== 'grind' && G.phase === 'play') G.R3.react({ type: 'place' }); window.fi = 0; window.onF = new Function('i', 'S', on); window.go1 = () => { onF(fi, S); A(1); fi++; }; }, [q.set, q.on]);
  if (E.CLIP) { let k = 0; await pg.evaluate(a => { while (fi < a) go1(); }, c0); for (let i = c0; i < c1;) { const o = await pg.evaluate(([n, e]) => { const o = []; for (let j = 0; j < n && fi < e; j++) { go1(); __norender = false; G.R3.draw(0); __norender = true; o.push(document.querySelector('canvas').toDataURL('image/jpeg', .9)); go1(); } return o; }, [6, c1]); for (const u of o) fs.writeFileSync(`${pre}-${n}-${String(k++).padStart(3, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); i += 12; } console.log(n, k); continue; }
  const info = await pg.evaluate(a => { while (fi < a) go1(); __norender = false; go1(); __norender = true; const p = S().p; return [p.st, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), +p.vz.toFixed(1), G.phase, G.R3.info().calls, G.R3.info().tris, G.R3.pieces?.()]; }, at);
  await pg.screenshot({ path: `${pre}-${n}.jpg`, type: 'jpeg', quality: 92 }); console.log(n, JSON.stringify(info)); }
const er = errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 4); if (er.length) console.log(er); await b.close();
