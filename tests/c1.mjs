// idle rats: node c1.mjs front|side|menu|npc   WHO=1 rollerblader -> /tmp/c1-*.png
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { execFileSync } from 'child_process';
const what=process.argv[2];const {b,pg,errs}=await open({width:420,height:420});await pg.evaluate(dlib);const files=[];
const snap=async n=>{const f=`/tmp/c1-${process.pid}-${n}.png`;await pg.evaluate(()=>{__norender=false;A(1);__norender=true});await pg.screenshot({path:f});files.push(f)};
await pg.evaluate(w=>{window.__norender=true;if(w==='npc'){G.beginStory();A(5);while(G.talk)G.nextTalk()}else G.begin();A(5);document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');G.S.cat?.forEach(c=>c.down=999);
 const p=G.S.p;Object.assign(p,{x:w==='npc'?p.x:0,s:w==='npc'?p.s:0,vz:0,vs:0});window.__shotCam=(cam,p)=>{const D=w==='side'?[-3.2,1.6,.5]:w==='face'?[.35,1.95,1.9]:[.6,1.9,3.6];cam.position.set(p.x+D[0],p.y+D[1],p.z+D[2]);cam.lookAt(p.x,p.y+(w==='face'?1.8:1.35),p.z)}},what);
console.log('still?',await pg.evaluate(()=>{const z=G.S.p.z;A(120);const p=G.S.p;return [p.st,(p.z-z).toFixed(2),p.vz,p.vs,G.R3.rigs[0].idle.w,G.phase]}));
if(what==='npc'){await pg.evaluate(()=>{window.__shotCam=(cam)=>{const q=G.R3.wheat.g;const a=q.rotation.y;cam.position.set(q.position.x+Math.sin(a)*3.6,2.6,q.position.z+Math.cos(a)*3.6);cam.lookAt(q.position.x,2.4,q.position.z)}});for(const k of [0,.5,1]){await pg.evaluate(k=>{const l=G.R3.wheat.lids;l.live=()=>l.set(k);},k);await snap('w'+k)}}
else if(what==='face'){for(const k of [0,.35,.7,1]){await pg.evaluate(k=>{const l=G.R3.rigs[0].idle.lids;l.live=()=>l.set(k)},k);await snap('k'+k)}}
else for(const d of ['look','wave','scratch','stretch','bounce']){await pg.evaluate(d=>G.R3.rigs[0].idle.do(d),d);for(const t of [24,24,30,30]){await pg.evaluate(t=>A(t-1),t);await snap(d+files.length)}await pg.evaluate(()=>A(60))}
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();execFileSync('python3',['sheet.py',`/tmp/c1-${what}${process.env.WHO||''}.png`,'4','330',...files]);
