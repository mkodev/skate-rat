// the same blind run in two builds, pictures with the real camera: node ba.mjs <prefix> <html> [look json]
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const [,,pre,html,look]=process.argv; process.env.HTML=html; const { b, pg, errs } = await open({ width: 960, height: 540 }); await pg.evaluate(()=>{window.__manual=true;window.__norender=true}); await pg.evaluate(dlib);
if(look)await pg.evaluate(l=>{const r=G.RATS?.[0]||G.RAT;G.setRat({...JSON.parse(JSON.stringify(r)),...l})},JSON.parse(look));
await pg.evaluate(()=>{G.setEasy(0);G.begin();A(4)}); let i=0; for(const at of (process.env.AT||'64,130,200,330').split(',').map(Number)){ await pg.evaluate(([i,at])=>{for(;i<at;i++){B(0,0,i%47<20);B(0,2,i%31<3);B(0,3,i%53<4);B(0,1,i%89<12);T(0,Math.sin(i*.013),-Math.cos(i*.007));__norender=i<at-2&&i%8;A(1)}__norender=true},[i,at]); i=at; await pg.waitForTimeout(300); await pg.screenshot({path:`${pre}-${at}.png`,timeout:60000}); }
console.log(await pg.evaluate(()=>G.S.score+' '+G.S.p.st),errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,3)); await b.close();
