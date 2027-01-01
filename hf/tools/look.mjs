import { open } from './shot.mjs';
const { pg, errs, close } = await open({ width: 800, height: 450 }); const snap = async n => pg.screenshot({ path: `v_${n}.jpg`, type: 'jpeg', quality: 80 });
const run = (f, a) => pg.evaluate(f, a).catch(e => errs.push(String(e).slice(0, 300)));
await run(() => { const G = __game; for (let i = 0; i < 90; i++) { __norender = i < 89; G.advance(1 / 60); } }); await snap('menu');
await run(() => { const G = __game; G.begin(); window.adv = n => { for (let i = 0; i < n; i++) { __norender = i < n - 1; G.advance(1 / 60); } }; adv(70); }); await snap('ride');
// a close look from the front side, then a jump
await run(() => { window.__shotCam = (c, p) => { const a = window.ca ?? .7, d = window.cd ?? 3.6; c.position.set(p.x + Math.sin(a) * d, p.y + 1.9, p.z + Math.cos(a) * d); c.lookAt(p.x, p.y + 1.2, p.z); }; adv(1); }); await snap('near');
await run(() => { const G = __game; window.ca = -2.2; window.cd = 4.2; G.press('jump'); adv(24); }); await snap('crouch');
await run(() => { const G = __game; G.release('jump'); adv(8); G.press('grab'); adv(8); window.ca = 1.2; adv(1); }); await snap('air');
console.log(errs); await close();
