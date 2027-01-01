import { open } from './shot.mjs';
const { pg, errs, close } = await open({ width: 480, height: 400 }); let n = 0; const only = process.argv[2]?.split(',');
const shots = {
  face: () => { cam2(0, 1.9, 1.5, 1.9); adv(30); }, faceSide: () => { cam2(1.1, 2.2, 1.5, 1.8); },
  blink: () => { cam2(0, 1.9, 1.5, 1.9); window.LIDS = 1; },
  stand: () => { cam2(.9, 4, 1.6, 1.2); }, back: () => { cam2(3.6, 4, 1.8, 1.2); },
  push: () => { go(0, 10, 6); cam2(1.9, 4, 1.4, 1.1); G.press('push'); adv(3); G.release('push'); adv(7); }, push2: () => adv(8),
  crouch: () => { go(0, 10, 12); cam2(1.2, 4, 1.4, 1); G.press('jump'); adv(40); }, flip: () => { G.release('jump'); adv(6); G.press('flip'); adv(2); G.release('flip'); adv(7); },
  grab: () => { go(0, 30, 12); cam2(1.2, 4, 1.4, 1.1); G.press('jump'); adv(40); G.release('jump'); adv(6); G.stick(-1, 0); G.press('grab'); adv(14); }, manual: () => { G.release('grab'); G.stick(0, 0); go(0, 10, 12); G.press('manual'); adv(30); },
  turn: () => { G.release('manual'); go(0, 10, 12); G.press('grind'); adv(14); G.release('grind'); },
  fall1: () => { go(0, 20, 14); G.S.p.x = G.S.p.s = 0; adv(10); G.bail ? G.bail() : (G.S.p.st = 'bail', G.S.p.t = 0, G.S.p.bt = 1.5); adv(12); }, fall2: () => adv(25),
  cat: () => { go(0, 190 - 12, 6); adv(4); const c = 0; window.__shotCam = (c) => { const q = G.S.cat[3]; c.position.set(q.x + 2.6, 2, 190 - 4); c.lookAt(q.x, 1.1, 190); }; adv(1); },
  trap: () => { go(1, 142 - 8, 6); window.__shotCam = c => { c.position.set(3, 1.8, 138.6); c.lookAt(1, .2, 142); }; adv(1); }, trapShut: () => { G.S.trap[3].t = 1; G.S.trap[3].how = 'shut'; adv(20); },
  ramp: () => { go(0, 45, 6); window.__shotCam = c => { c.position.set(-6, 5, 50); c.lookAt(5, 1, 75); }; adv(1); }, high: () => { window.__shotCam = c => { c.position.set(0, 16, 60); c.lookAt(6, 8, 110); }; adv(1); },
};
await pg.evaluate(() => { window.G = __game; window.adv = n => { for (let i = 0; i < n; i++) { __norender = i < n - 1; G.advance(1 / 60); } }; window.cam2 = (a, d, y, ty) => { window.__shotCam = (c, p) => { c.position.set(p.x + Math.sin(a) * d, p.y + y, p.z + Math.cos(a) * d); c.lookAt(p.x, p.y + ty, p.z); }; adv(1); };
  window.go = (x, z, v) => { G.begin(); const p = G.S.p; Object.assign(p, { x, s: x, z, y: 0, st: 'ground', vs: 0, vz: v }); G.view.a = 0; adv(2); }; const st = document.createElement('style'); st.textContent = '.hud,#menu,#top,body>div{display:none!important}'; document.head.append(st); G.begin(); adv(2); });
for (const k in shots) { if (only && !only.includes(k)) continue; await pg.evaluate(f => eval('(' + f + ')')(), shots[k].toString()).catch(e => errs.push(k + String(e).slice(0, 200))); await pg.screenshot({ path: `p_${k}.jpg`, type: 'jpeg', quality: 80 }); }
console.log(errs); await close();
