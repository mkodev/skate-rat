// pictures of a rat grinding in a place, for the menu: node hero.mjs <out prefix> '<json list>'   each: {m,rail:'expr on r',d,dir,cam:[dx,dy,dz],at:[dx,dy,dz],fov,t}
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import fs from 'fs';
const list = JSON.parse(process.argv[3]), pre = process.argv[2], { b, pg, errs } = await open({ width: 1280, height: 720 }); await pg.evaluate(dlib);
for (const [n, s] of list.entries()) {
  const info = await pg.evaluate(s => {
    window.__norender = true; window.__shotCam = null; G.R3.hopRing.layers.set(5); if (G.MAP !== s.m) G.beginPlace(s.m); G.setEasy(true); if (s.nb) G.S.flk.forEach(o => { o.t = 9; }); A(2);
    const f = new Function('r', 'return ' + s.rail), i = G.RAILS.findIndex(r => r.pts && f(r)), r = G.RAILS[i], dir = s.dir || 1, d0 = Math.max(.6, Math.min(r.len - .6, s.d - dir * 9)); let k = 1; while (k < r.cum.length - 1 && r.cum[k] < d0) k++; const a = r.pts[k - 1], c = r.pts[k], l = r.cum[k] - r.cum[k - 1] || 1, t = (d0 - r.cum[k - 1]) / l, q = a.map((v, j) => v + (c[j] - v) * t), u = a.map((v, j) => (c[j] - v) / l), h = Math.hypot(u[0], u[2]) || 1, p = G.S.p;
    Object.assign(p, { st: 'air', x: q[0], s: q[0], y: q[1] + .25, z: q[2], vx: u[0] / h * 13 * dir, vz: u[2] / h * 13 * dir, vs: 0, vy: -1, air: .3, railCd: 0, vert: 0, manual: 0, grab: 0, flip: 0, spin: 0, safe: 0, bump: 0, rail: -1 }); G.view.a = Math.atan2(p.vx, p.vz); A(4);
    let m = 0; while (m++ < 400 && G.S.p.st === 'grind' && (dir > 0 ? G.S.p.rd < s.d : G.S.p.rd > s.d)) A(1); if (s.sw) { B(0, 2, 1); A(2); B(0, 2, 0); A(s.sw); }
    document.querySelectorAll('.hud,#flash,#power').forEach(e => { e.style.visibility = 'hidden'; }); const e = G.S.p;
    window.__shotCam = cam => { const y = e.y; cam.position.set(e.x + s.cam[0], y + s.cam[1], e.z + s.cam[2]); cam.lookAt(e.x + s.at[0], y + s.at[1], e.z + s.at[2]); cam.fov = s.fov || 50; cam.updateProjectionMatrix(); }; window.__norender = false; A(2); window.__norender = true; return [i, r.name, e.st, e.x.toFixed(1), e.y.toFixed(1), e.z.toFixed(1)].join(' ');
  }, s);
  await pg.screenshot({ path: `/tmp/w51/${pre}${n}.png` }); console.log(n, info);
}
console.log(errs.filter(e => !/GL|ERR_FAILED/.test(e)).slice(0, 4)); await b.close();
