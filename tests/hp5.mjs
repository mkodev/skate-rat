// the ollie and half pipe lessons, the controls card and the move list with the new words: node hp5.mjs [w h]
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const w = +(process.argv[2] || 1280), h = +(process.argv[3] || 720), { b, pg, errs } = await open({ width: w, height: h }); await pg.evaluate(dlib);
const pic = async n => { await pg.evaluate(() => { window.__norender = false; A(2); }); await pg.screenshot({ path: `/tmp/w52/les-${n}-${w}.png` }); await pg.evaluate(() => { window.__norender = true; }); };
const r = await pg.evaluate(() => { window.__norender = true; const o = []; G.begin(); A(4); G.startLesson(2); A(10); const li = () => [...document.querySelectorAll('#tut li')].map(e => e.className || '-').join(',');
  T(0, 0, 2); A(40); o.push('after a tap: ' + li()); X(0, 0, -1); B(0, 0, 1); A(50); B(0, 0, 0); A(70); o.push('after a long hold: ' + li()); return o; });
console.log(r.join('\n')); await pic('ollie');
console.log(await pg.evaluate(() => { const li = () => [...document.querySelectorAll('#tut li')].map(e => e.className || '-').join(','); X(0, 0, -1); B(0, 0, 1); let t = 0; while (t < 200 && !li().endsWith('done')) { A(1); t++; } const s = Math.hypot(G.S.p.vs, G.S.p.vz) * 2.237; B(0, 0, 0); X(0, 0, 0); return `crouched ${(t / 60).toFixed(1)} s to ${s.toFixed(0)} mph: ${li()}`; }));
await pg.evaluate(() => { A(130); G.startLesson(17); A(20); }); await pic('air');
await pg.evaluate(() => { T(0, 9, 2); A(3); $('leave').click(); A(2); document.querySelector('#play').click(); A(3); T(0, 9, 2); A(3); }); await pic('controls');
await pg.evaluate(() => { $('movb').click(); A(3); }); await pic('moves0'); await pg.evaluate(() => { $('mvtabs').children[3].click(); A(3); }); await pic('moves3');
console.log(errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 4)); await b.close();
