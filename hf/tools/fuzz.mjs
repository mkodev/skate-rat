// plays with random buttons for a while and reports anything that breaks
import { open } from './shot.mjs';
const { pg, errs, close } = await open({ width: 320, height: 200 });
console.log(JSON.stringify(await pg.evaluate(() => { const G = __game, st = {}, K = ['jump', 'flip', 'grab', 'manual', 'shift', 'grind', 'rewind']; let s = 7, n = 0, bad = 0; const R = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; G.begin(); const t0 = performance.now();
  while (performance.now() - t0 < 25000) { __norender = true; if (G.phase === 'menu') { G.setRat({ ride: R() < .5 ? 'Rollerblades' : 'Skateboard' }); G.begin(); } if (n % 40 === 0) G.stick(R() * 1.4 - .7, R()); if (n % 9 === 0) { const k = K[Math.floor(R() * 7)]; R() < .5 ? G.press(k) : G.release(k); } G.advance(1 / 60); n++; const k = G.phase + '/' + G.S.p.st; st[k] = (st[k] || 0) + 1; if (n % 20 === 0) { for (const b of G.R3.rigs[0].bonesN) if (!b.matrixWorld.elements.every(Number.isFinite)) bad++; } }
  return { n, ms: 25000 / n, bad, st }; })), errs); await close();
