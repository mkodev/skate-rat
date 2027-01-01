import { open } from './shot.mjs';
const { pg, errs, close } = await open({ width: 1200, height: 630 });
await pg.evaluate(() => { const G = __game, adv = n => { for (let i = 0; i < n; i++) { __norender = i < n - 1; G.advance(1 / 60); } }; const st = document.createElement('style'); st.textContent = '.hud,#menu,#top,body>div{display:none!important}'; document.head.append(st); G.begin(); const p = G.S.p;
  Object.assign(p, { x: 0, s: 0, z: 24, y: 0, st: 'ground', vs: 0, vz: 13 }); G.view.a = 0; adv(2); G.press('jump'); adv(40); G.release('jump'); adv(7); G.stick(-1, 0); G.press('grab'); adv(13); window.__shotCam = (c, p) => { c.position.set(p.x + 1.9, p.y + .5, p.z + 3); c.lookAt(p.x + .9, p.y + 1.1, p.z); }; adv(1); });
await pg.screenshot({ path: 'hf/out/cover.jpg', type: 'jpeg', quality: 86 }); console.log(errs); await close();
