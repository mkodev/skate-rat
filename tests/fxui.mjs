// the Graphics card in both menus, two players, and a recording with effects
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const P = process.argv[2], { b, pg, errs } = await open({ width: 1280, height: 720 }); await pg.evaluate(dlib); const shot = n => pg.screenshot({ path: `${P}-${n}.jpg`, type: 'jpeg', quality: 90 });
await pg.evaluate(() => { __norender = true; A(3); $('gfxb').click(); A(20); __norender = false; A(1); }); await shot('card');
await show(pg, () => { const bs = () => [...$('glist').querySelectorAll('button')], st = () => bs().map(txt).join(' ');
  ok('three options, all at their best', st() === 'On On High', st()); bs()[0].click(); bs()[1].click(); bs()[2].click(); ok('they switch', st() === 'Off Off Low', st()); ok('kept in the browser', localStorage.getItem('skaterat.gfx') === '{"shake":0,"flash":0,"low":1}', localStorage.getItem('skaterat.gfx')); ok('no flash on the page', document.body.classList.contains('calm'));
  const d0 = G.R3.scene.children.length; G.begin(); __norender = true; A(10); Object.assign(G.S.p, { vz: 31 }); G.R3.react({ type: 'bail' }); A(3); const c = G.R3.views[0].cam.position, w = G.R3.camPos; ok('no shake', Math.hypot(c.x - w.x, c.y - w.y) < 1e-6, Math.hypot(c.x - w.x, c.y - w.y).toFixed(4));
  T(0, 9); ok('paused', G.phase === 'menu'); ok('in the pause menu too', vis($('gfxb')) && txt($('gfxb')) === 'Graphics'); $('gfxb').click(); ok('card open', vis($('gfx')) && txt($('gfxb')) === 'Controls'); bs().forEach(q => q.click()); return done(); });
await pg.evaluate(() => { __norender = false; A(2); }); await shot('pause');
await pg.evaluate(() => { __norender = true; G.goHome?.(); document.getElementById('homeb').click(); A(3); join('drain', 'free'); A(20); sessionStorage.x = 1; for (const i of [0, 1]) Object.assign(P(i).p, { st: 'ground', x: i ? 3 : -3, s: i ? 3 : -3, y: 0, z: i ? 204 : 200, vz: 14, vs: 0 }); P(0).pw.pause = 5; A(50); __norender = false; A(1); }); await shot('duo-pause');
await pg.evaluate(() => { __norender = true; P(0).pw.pause = 0; P(0).pw.slow = 5; P(1).pw.forward = 5; A(40); __norender = false; A(1); }); await shot('duo-slow');
console.log(errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 5)); await b.close();
