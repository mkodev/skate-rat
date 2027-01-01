import { open } from './shot.mjs';
const { pg, errs, close } = await open({ width: 480, height: 400 }); let n = 0; const only = process.argv[2]?.split(',');
const shots = {
  face: () => { cam2(0, 1.9, 1.5, 1.9); adv(30); }, faceSide: () => { cam2(1.1, 2.2, 1.5, 1.8); },
  blink: () => { cam2(0, 1.9, 1.5, 1.9); window.LIDS = 1; },
  stand: () => { cam2(.9, 4, 1.6, 1.2); }, back: () => { cam2(3.6, 4, 1.8, 1.2); },
  push: () => { go(0, 10, 6); cam2(1.9, 4, 1.4, 1.1); G.press('flip'); adv(2); G.release('flip'); adv(8); }, push2: () => adv(8),
  crouch: () => { go(0, 10, 12); cam2(1.2, 4, 1.4, 1); G.press('jump'); adv(40); }, flip: () => { G.release('jump'); adv(6); G.press('flip'); adv(2); G.release('flip'); adv(7); },
  grab: () => { go(0, 30, 12); cam2(1.2, 4, 1.4, 1.1); G.press('jump'); adv(40); G.release('jump'); adv(6); G.stick(-1, 0); G.press('grab'); adv(14); }, manual: () => { G.release('grab'); G.stick(0, 0); go(0, 10, 12); G.press('manual'); adv(30); },
  turn: () => { G.release('manual'); go(0, 10, 12); G.press('grind'); adv(14); G.release('grind'); },
  fall1: () => { go(1, 142 - 3, 12); cam2(1.9, 5, 1.8, .9); for (let i = 0; i < 60 && G.S.p.st !== 'bail'; i++) adv(1); adv(10); }, fall2: () => adv(25),
  rail: () => { go(-1, 20, 12); cam2(1.2, 4.5, 1.6, 1); const r = G.RAILS.find(r => !r.wire && !r.jet && !r.coping), q = r.pts[0], w = r.pts.at(-1); go(q[0], (q[2] + w[2]) / 2 - 3, 12); Object.assign(G.S.p, { y: q[1] + 1, st: 'air', vx: 0, vy: -1, vz: 12 }); for (let i = 0; i < 60 && G.S.p.st !== 'grind'; i++) adv(1); adv(12); document.title = G.S.p.st; },
  blade: () => { window.LIDS = undefined; G.setRat({ ride: 'Rollerblades', shirtC: '#0f8a8a', pantsC: '#7b4fc9', fur: '#c47a45', skin: '#f7c09a', hat: 'Helmet', hatC: '#ff7fb0', specs: 'Shades' }); go(0, 10, 12); cam2(.8, 4, 1.5, 1.1); adv(20); }, bladeAir: () => { G.press('jump'); adv(30); G.release('jump'); adv(5); G.press('grab'); adv(12); },
  looks: () => { G.release('grab'); G.setRat({ ride: 'Skateboard', hat: 'Top hat', hatC: '#2b2833', specs: 'Aviators', back: 'Backpack', neck: 'Gold rope', tail: 'Gold rings' }); go(0, 10, 8); cam2(.6, 3, 1.8, 1.4); }, looks2: () => { G.setRat({ hat: 'Cowboy hat', specs: 'Star shades', back: 'Cape', neck: 'Bandana' }); cam2(2.4, 3.2, 1.8, 1.3); }, looks3: () => { G.setRat({ hat: 'Headphones', specs: 'Ski goggles', back: 'Wings', neck: 'Scarf', shirtC: '#fff6e4', pantsC: '#2b2833', fur: '#f1ebe2' }); cam2(.2, 2.6, 1.8, 1.5); },
  cat: () => { go(0, 190 - 12, 6); adv(4); const c = 0; window.__shotCam = (c) => { const q = G.S.cat[3]; c.position.set(q.x + 2.6, 2, 190 - 4); c.lookAt(q.x, 1.1, 190); }; adv(1); },
  trap: () => { go(1, 142 - 8, 6); window.__shotCam = c => { c.position.set(3, 1.8, 138.6); c.lookAt(1, .2, 142); }; adv(1); }, trapShut: () => { G.S.trap[3].t = 1; G.S.trap[3].how = 'shut'; adv(20); },
  ramp: () => { go(0, 45, 6); window.__shotCam = c => { c.position.set(-6, 5, 50); c.lookAt(5, 1, 75); }; adv(1); }, high: () => { window.__shotCam = c => { c.position.set(0, 16, 60); c.lookAt(6, 8, 110); }; adv(1); },
};
await pg.evaluate(() => { window.G = __game; window.adv = n => { for (let i = 0; i < n; i++) { __norender = i < n - 1; G.advance(1 / 60); } }; window.cam2 = (a, d, y, ty) => { window.__shotCam = (c, p) => { c.position.set(p.x + Math.sin(a) * d, p.y + y, p.z + Math.cos(a) * d); c.lookAt(p.x, p.y + ty, p.z); }; adv(1); };
  window.go = (x, z, v) => { G.begin(); const p = G.S.p; Object.assign(p, { x, s: x, z, y: 0, st: 'ground', vs: 0, vz: v }); G.view.a = 0; adv(2); }; const st = document.createElement('style'); st.textContent = '.hud,#menu,#top,body>div{display:none!important}'; document.head.append(st); G.begin(); adv(2); });
for (const k in shots) { if (only && !only.includes(k)) continue; await pg.evaluate(f => eval('(' + f + ')')(), shots[k].toString()).catch(e => errs.push(k + String(e).slice(0, 200))); await pg.screenshot({ path: `p_${k}.jpg`, type: 'jpeg', quality: 80 }); }
console.log(errs); await close();
