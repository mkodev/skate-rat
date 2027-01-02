// the same run through New Rat City with buttons pressed blindly, from several places: where does it end? Two builds must give the same numbers. [HTML=other build] node citysim.mjs
// the random numbers follow the clock of the game, so blinks, puffs and steam in the picture cannot shift the ones the rules get
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const t0 = Date.now(), { b, pg, errs } = await open({ width: 320, height: 180 }); await pg.evaluate(dlib);
const r = await pg.evaluate(() => { window.__norender = true; X(0, 0, 0); let lt = -1, n = 0; Math.random = () => { const t = Math.round((G.S?.t || 0) * 120); if (t !== lt) { lt = t; n = 0; } const v = Math.sin(t * 12.9898 + ++n * 78.233) * 43758.5453; return v - Math.floor(v); };
  G.beginStory(); G.setEasy(0); A(4); const out = [], kinds = {};
  for (const [x, z, a] of [[30, 42, 0], [0, 160, 0], [28, 276, .1], [72, 200, .3], [-30, 350, 0], [-60, 90, .6]]) { const p = G.S.p; Object.assign(p, { st: 'ground', x, s: x, y: 0, z, vz: 8, vs: 0, vx: 0, vy: 0, air: 0 }); let h = 0;
    for (let i = 0; i < 1000; i++) { B(0, 0, i % 47 < 20); B(0, 2, i % 31 < 3); B(0, 3, i % 53 < 4); B(0, 1, i % 89 < 12); B(0, 7, i % 211 < 40); T(0, Math.sin(i * .013 + a), -Math.cos(i * .007)); A(1); kinds[p.st] = (kinds[p.st] || 0) + 1; h = (h * 31 + Math.round(p.x * 1e4) + Math.round(p.y * 1e4) * 7 + Math.round(p.z * 1e4) * 13) % 1e9; }
    out.push([h, G.S.score, +p.x.toFixed(2), +p.z.toFixed(2)]); } return { out, kinds }; });
console.log(process.env.HTML || 'new', JSON.stringify(r), errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 3), Math.round((Date.now() - t0) / 1e3) + ' s'); await b.close();
