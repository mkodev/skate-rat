// the lessons for lip tricks, stalls, coping and walls, a take with a wall ride in it, and two players: node wr3.mjs   WHO=1
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const { b, pg, errs } = await open({ width: 640, height: 360 }); await pg.evaluate(dlib);
await show(pg, () => { window.__norender = true; const P = () => G.S.p, clr = () => { X(0, 0, 0); for (let i = 0; i < 10; i++) B(0, i, 0); }, until = (f, n = 300) => { while (!f(P()) && n-- > 0) A(1); return n > 0; }, les = id => { clr(); G.startLesson(G.LESSONS.findIndex(l => l.id === id)); A(2); }, fin = () => G.tut.done.every(Boolean); G.setEasy(1);
  les('wall'); ok('wall lesson text', /ride along/.test(txt($('tut'))), txt($('tut')).slice(0, 230)); until(p => p.z > 116); T(0, 0, 6); A(3); T(0, 3); until(p => p.st === 'wall', 10); const s = P().st; A(12); B(0, 0, 1); A(20); B(0, 0, 0); A(4); ok('wall lesson done', fin(), s + ' ' + G.tut.done);
  les('lip'); until(p => p.y > 3.4); B(0, 3, 1); until(p => p.st === 'lip', 80); A(25); B(0, 3, 0); A(3); X(0, 1, 0); A(1); B(0, 3, 1); A(10); ok('lip lesson done', fin(), P().st + G.tut.done);
  les('invert'); until(p => p.y > 2.5); B(0, 3, 1); B(0, 1, 1); until(p => p.st === 'lip', 80); A(25); T(0, 2); A(10); ok('stall lesson done', fin(), P().st + G.tut.done);
  les('coping'); until(p => p.y > 3); B(0, 3, 1); until(p => p.st === 'grind' || p.st === 'lip', 100); A(5); ok('coping lesson done', fin(), P().st);
  clr(); G.goHome(); G.begin(); A(4); G.S.cat.forEach(c => c.down = 999); G.recToggle(); Object.assign(P(), { x: -6, s: -6, z: 117, vz: 13, vs: 0 }); T(0, 0, 6); A(3); T(0, 3); const st = P().st; A(30); const rc = G.rec, stC = rc.cols?.find(c => c.k === 'p.st'); ok('take holds the wall ride', st === 'wall' && JSON.stringify(rc).includes('"wall"'), st + ' ' + Object.keys(rc)); T(0, 0, 10); A(60); G.recToggle(); A(10); 
  clr(); G.goHome(); A(5); join(); A(20); const q = G.duo.ps ? [0, 1].map(i => window.P(i)) : 0; return done(); });
console.log(errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 5)); await b.close();
