// pictures of the lip tricks and wall rides: node wr2.mjs <out dir>   WHO=1
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import fs from 'fs';
const C = { x: 150, y: 0, width: 600, height: 520 }, D = process.argv[2] || '/tmp/w54'; fs.mkdirSync(D, { recursive: true }); const w = process.env.WHO === '1' ? 'b' : 's';
const { b, pg } = await open({ width: 900, height: 520 }); await pg.evaluate(dlib);
const shot = async n => { await pg.evaluate(() => { __norender = false; G.advance(1 / 120); __norender = true; }); await pg.screenshot({ path: `${D}/${w}-${n}.png` }); };
await pg.evaluate(() => { window.__norender = true; G.setEasy(1); window.P = () => G.S.p; window.V = n => { __norender = false; for (let i = 0; i < n; i++) G.advance(1 / 60); __norender = true; }; window.base = o => { X(0, 0, 0); for (let i = 0; i < 10; i++) B(0, i, 0); G.begin(); A(4); G.S.cat.forEach(c => c.down = 999); Object.assign(P(), { st: 'ground', y: 0, vs: 0, vz: 0 }, o); if (o.s === undefined) P().s = P().x; G.view.a = 0; }; });
const ride = o => pg.evaluate(o => { base(o); A(20); B(0, 0, 1); A(10); B(0, 0, 0); A(4); B(0, 3, 1); A(3); B(0, 3, 0); V(24); }, o);
await pg.evaluate(() => { base({ x: -6, z: 108, vz: 11 }); A(12); }); await shot('0ahead');
await ride({ x: -6, z: 112, vz: 13 }); await shot('1ride'); await pg.evaluate(() => { B(0, 0, 1); V(24); }); await shot('2crouch'); await pg.evaluate(() => { B(0, 0, 0); V(16); }); await shot('3jump');
await ride({ x: 22.5, s: 25.7, y: 5, z: 60, vz: 13 }); await shot('4deck');
await pg.evaluate(() => { G.beginPlace('square'); A(5); for (let i = 0; i < 10; i++) B(0, i, 0); const o = G.MAPS.square.SOLIDS.find(o => o.c === 'bld' && o.h > 8 && !o.f && o.z1 - o.z0 > 18 && !G.inSolid(o.x1 + 1.2, .5, (o.z0 + o.z1) / 2, .6)); Object.assign(P(), { st: 'air', air: .1, x: o.x1 + 1.1, y: .8, z: o.z0 + 3, vx: 0, vz: 13, vy: 4, wid: '', railCd: 9 }); G.view.a = 0; A(1); V(3); T(0, 3); V(35); }); await shot('5town');
await b.close();
