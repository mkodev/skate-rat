// New Rat City in its special states, and the other places for comparison. [HTML=…] node cystate.mjs <prefix> own,wheat,wiz,pause,slow,fast,rewind,cheese,low,duo,map,square,ohio,wade,boss
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const [pre, list] = process.argv.slice(2), { b, pg, errs } = await open({ width: 1120, height: 630 }); await pg.evaluate(dlib);
await pg.evaluate(() => { __norender = true; window.at = (x, z, a, v = 7) => { const p = G.S.p; G.S.trap.forEach(c => c.t = 0); Object.assign(p, { st: 'ground', x: x - Math.sin(a) * v * .3, s: x - Math.sin(a) * v * .3, y: 0, z: z - Math.cos(a) * v * .3, vz: Math.cos(a) * v, vs: Math.sin(a) * v, vx: 0, vy: 0, air: 0, bt: 0, bump: 0, safe: 0, vert: 0, yaw: a }); G.view.a = a; G.R3.react({ type: 'place' }); G.R3.rigs[0].rag = null; A(36); G.view.a = a; }; window.show = () => { __norender = false; A(1); __norender = true; }; X(0, 0, 0); });
for (const n of list.split(',')) { const r = await pg.evaluate(n => { if (n !== 'duo' && !['square', 'ohio', 'wade', 'boss'].includes(n)) { if (G.duo) G.goHome(); G.beginStory(); A(8); for (let i = 0; i < 9 && G.talk; i++) G.nextTalk(true); A(4); }
  if (n === 'own') { for (const t of G.TURFS) G.story.own[t.id] = 1; at(8, 30, .5); } else if (n === 'wheat') { at(33, 52, .4, 1); G.meet(0); A(20); } else if (n === 'wiz') { at(25, 21, 0, 1); G.meetWiz(); A(20); }
  else if (n === 'pause') { at(30, 42, 0); G.S.pw.pause = 6; A(60); } else if (n === 'slow') { at(30, 42, 0); G.S.pw.slow = 6; A(60); } else if (n === 'fast') { at(30, 42, 0); G.S.pw.forward = 6; A(50); } else if (n === 'cheese') { at(30, 42, 0); G.S.p.cheese = 6; A(30); }
  else if (n === 'low') { G.setGfx('low', 1); at(4, 23, 0); show(); G.setGfx('low', 0); return 'low'; }
  else if (n === 'duo') { G.goHome(); A(2); join('city'); A(40); for (const i of [0, 1]) { const p = P(i).p; Object.assign(p, { st: 'ground', x: i ? 30 : 0, s: i ? 30 : 0, z: i ? 42 : 259, y: 0, vz: 6, vs: 0, safe: 9 }); } A(40); }
  else if (['square', 'ohio', 'wade'].includes(n)) { G.beginPlace(n, true); A(60); } else if (n === 'boss') { G.beginBoss(); A(60); } show(); return [G.phase, G.S.p.st].join(); }, n);
  await pg.screenshot({ path: `${pre}-${n}.jpg`, type: 'jpeg', quality: 90 }); console.log(n, r); }
console.log(pre, errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 4)); await b.close();
