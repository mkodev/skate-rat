// real moves, played with the buttons and frozen at set moments, seen from the side: node strip.mjs <prefix> [move,move]   HTML=other build  LOOK=json  VIEW=side|back|front|quarter
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import fs from 'fs';
const [,,pre,only]=process.argv, SZ=(process.env.SZ||'260x300').split('x').map(Number), { b, pg, errs } = await open({ width: SZ[0], height: SZ[1] });
await pg.evaluate(()=>{window.__manual=true;window.__norender=true}); await pg.evaluate(dlib); await pg.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});
await pg.evaluate(l=>{let r=7;Math.random=()=>(r=(r*16807)%2147483647)/2147483647;G.begin();A(20);for(const k of Object.keys(G.obst||{}))G.setObst(k,0);G.setRat({...JSON.parse(JSON.stringify(G.RATS?.[0]||G.RAT)),...l});window.rat=G.R3.rigs[0].rat},JSON.parse(process.env.LOOK||'{}'));
// at: start; on: [button, from, to] in frames of 1/60 s from the moment the strip begins; t: the frames to keep (frame 0 is the release of the jump button)
const J=f=>[0,-f,0], flat={x:-2,s:-2,z:118,vz:11}, rail={x:0,s:0,z:3.2,vz:11};
const M={ wind:{at:flat,on:[[0,0,60]],t:[0,2,4,8,14,24,40,52]},
 ollie:{at:flat,on:[J(40)],t:[-4,1,3,5,8,12,18,26,34,42,48,52,55,58,62,68]},
 small:{at:flat,on:[J(4)],t:[-2,1,3,5,8,12,16,20,24,27,29,31,34,40]},
 flip:{at:flat,on:[J(30),[2,6,9]],t:[-3,1,4,7,10,13,16,19,22,25,28,31,34,38,44,48,50,54,60]},
 grab:{at:flat,on:[J(45),[1,8,38]],t:[-3,2,6,10,13,16,22,30,37,41,45,49,52,55,58,64]},
 grind:{at:rail,on:[J(25)],t:[-3,2,8,16,22,24,26,28,31,36,50,70,90,110]},
 wob:{at:rail,on:[J(25)],t:[50,53,56,59,70,73,76,79],fix:i=>i<65?.85:-.85},
 land:{at:flat,on:[J(40)],t:[46,48,49,50,51,52,53,54,56,58,61,65,70,78]} };
const C={side:[5.2,1.25,0],other:[-5.2,1.25,0],back:[0,2,-5.4],front:[1.8,1.2,4.9],quarter:[-3.4,1.7,-3.8]}[process.env.VIEW||'side'], HOLD=(process.env.CAM||'').split(',').map(Number); C.push(HOLD.length>1?1:0,HOLD[0]||0,HOLD[1]||0,+process.env.FOV||26); // CAM=follow,height: 0 keeps the camera at one height so the jump shows
for(const n of (only?only.split(','):Object.keys(M))){ const m=M[n]; if(!m){console.log('no',n);continue} if(process.env.T)m.t=process.env.T.split(',').map(Number); m.fx=m.fix&&Object.fromEntries(m.t.map(i=>[i,m.fix(i)])); delete m.fix;
 await pg.evaluate(y=>{window.__fy=y},+process.env.FY||1.05); const fr=await pg.evaluate(async([m,c])=>{const out=[];for(let i=0;i<17;i++)B(0,i,0);X(0,0,0);G.begin();A(6);Object.assign(G.S.p,m.at,{y:0});const t0=Math.min(...m.on.map(o=>o[1]),...m.t,-2)-6;A(2);Object.assign(G.S.p,m.at);
   const end=Math.max(...m.t); let st=[];
   for(let i=t0;i<=end;i++){for(const[bt,a,z]of m.on){if(i===a)B(0,bt,1);if(i===z)B(0,bt,0)}
     if(m.t.includes(i)){const sc=G.R3.scene;window.__shotCam=cam=>{sc.background=sc.fog.color.clone().set('#b9d3d0');sc.fog.near=1e4;sc.fog.far=2e4;for(const e of sc.children)if(e!==rat&&!e.isLight&&!e.isCamera){e.__v=e.visible;e.visible=false}const r=rat.position,Y=c[3]?r.y*c[4]+c[5]:r.y;cam.position.set(r.x+c[0],Y+c[1],r.z+c[2]);cam.lookAt(r.x,Y+(+window.__fy||1.05),r.z);sc.onBeforeRender=(_,_s,cam)=>{cam.fov=c[6];cam.updateProjectionMatrix();const pj=y=>{const v=r.clone();v.y=y;v.project(cam);return +((.5-v.y/2)*innerHeight).toFixed(1)};window.px0=[pj(0),pj(1.08)]}};if(m.fx)G.S.p.b=m.fx[i];window.__norender=false;A(1);st.px=st.px||[];st.px.push(window.px0);out.push(document.querySelector('canvas').toDataURL('image/png'));window.__norender=true;window.__shotCam=null;for(const e of sc.children)if(e.__v!==undefined){e.visible=e.__v;delete e.__v}st.push([i,G.S.p.st[0],+G.S.p.y.toFixed(2),+G.S.p.flip.toFixed(2),+G.S.p.grab.toFixed(2)])}else A(1)}
   return {out,st,px:st.px}},[m,C]);
 fr.out.forEach((u,i)=>fs.writeFileSync(`${pre}-${n}-${String(i).padStart(2,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))); fs.writeFileSync(`${pre}-${n}.json`,JSON.stringify({t:m.t,px:fr.px,y:fr.st.map(q=>q[2])})); console.log(n,fr.st.map(s=>s.join(':')).join(' ')); }
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4)); await b.close();
