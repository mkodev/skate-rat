// any trick of moves.mjs with the real camera, every frame: [WHO=1] [HTML=other build] node clip2.mjs <prefix> move:from:to[,move:from:to]   Z=where on the flat. Writes JPEGs, 60 a second
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { M } from './moves.mjs'; import fs from 'fs';
const [,,pre,list]=process.argv, E=process.env, { b, pg, errs } = await open({ width: +(E.W||540), height: +(E.H||600) });
await pg.evaluate(()=>{window.__manual=true;window.__norender=true}); await pg.evaluate(dlib); await pg.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});
await pg.evaluate(w=>{let r=7;Math.random=()=>(r=(r*16807)%2147483647)/2147483647;G.begin();A(20);for(const k of Object.keys(G.obst||{}))G.setObst(k,0);if(w)G.pickRat(1,1)},+E.WHO||0);
for(const it of list.split(',')){ const [n,a,e]=it.split(':'), m=M[n], t=Date.now(); let k=0;
 const t0=await pg.evaluate(([m,z])=>{window.__shotCam=null;for(let i=0;i<17;i++)B(0,i,0);X(0,0,0);window.l0=undefined;window.li=-1;G.begin();A(6);const at={...m.at};if(at.z===118&&z)Object.assign(at,{x:0,s:0,z});
   for(let i=0;i<50;i++){Object.assign(G.S.p,at,{y:0,vz:.5,vs:0,...(m.air||m.lip?{s:at.s,x:at.x}:{})});A(1)} const t0=Math.min(0,...m.on.map(o=>o[1]))-6;Object.assign(G.S.p,at,{y:0});
   window.__shotCam=cam=>{const r=G.R3.rigs[0].rat.position,v=r.clone();v.y+=1.15;cam.position.lerp(v,+(window.__zoom||.42))};
   const fix=m.fix?new Function('i','p',m.fix):null; window.stepNo=t0; window.goTo=()=>{const i=window.stepNo++;for(const[bt,a,z]of m.on){if(i===a)B(0,bt,1);if(i===z)B(0,bt,0)}for(const[a,z,x,y]of m.stick||[]){if(i===a)X(0,x,y);if(i===z)X(0,0,0)}if(fix)fix(i,G.S.p);if(m.air){if(G.S.p.vert&&window.l0===undefined)window.l0=i;window.li=window.l0===undefined?-1:i-window.l0}return m.lip||m.air?window.li:i}; return t0},[m,+E.Z||204]);
 for(let done=false,g=0;!done&&g<200;g++){ const out=await pg.evaluate(([a,e])=>{const o=[];for(let j=0;j<6;j++){const q=goTo();if(q>=e){o.push(0);break}if(q<a){A(1);continue}window.__norender=false;A(1);window.__norender=true;o.push(document.querySelector('canvas').toDataURL('image/jpeg',.9))}return o},[+a,+e]); for(const u of out){if(!u){done=true;break}fs.writeFileSync(`${pre}-${n}-${String(k++).padStart(3,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))} }
 console.log(n,k,Date.now()-t); }
const er=errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,3); if(er.length)console.log(er); await b.close();
