import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const D='/tmp/w55/'+process.argv[2]; const { b, pg, errs } = await open({ width: 900, height: 560 }); await pg.evaluate(()=>{window.__norender=false}); await pg.waitForTimeout(1500);
await pg.screenshot({path:D+'-menu.png'}); await pg.evaluate(dlib);
const names=[]; const shot=async(n,f,a,hud)=>{ await pg.evaluate(f,a); await pg.evaluate(h=>{document.querySelectorAll('.hud,#flash,#power').forEach(e=>e.style.visibility=h?'':'hidden');__norender=false;G.advance(1/120);__norender=true},hud); await pg.screenshot({path:`${D}-${n}.png`}); names.push(n) };
await pg.evaluate(()=>{window.__norender=true;G.setEasy(1);window.P=()=>G.S.p;window.look=(c,t,f=50)=>{window.__shotCam=cam=>{const p=P();cam.position.set(p.x+c[0],p.y+c[1],p.z+c[2]);cam.lookAt(p.x+t[0],p.y+t[1],p.z+t[2]);cam.fov=f;cam.updateProjectionMatrix()}}});
const obs=(k,c,t)=>shot('boss-'+k,([k,c,t])=>{if(!window.inB){X(0,0,0);G.beginBoss();A(200);window.inB=1}const q=k==='ramp'?{x:(G.SOLIDS[0].x0+G.SOLIDS[0].x1)/2,z:G.SOLIDS[0].z0}:k==='rail'?{x:G.RAILS[0].pts[0][0],z:G.RAILS[0].pts[0][2]}:G.BOBS.find(o=>o.k===k);const p=P();Object.assign(p,{x:q.x>5?q.x-4:q.x+4,z:q.z-5,y:0,vy:0,st:'ground'});p.s=p.x;G.S.bs.z=p.z-30;window.__shotCam=cam=>{const S=(y,z)=>y;cam.position.set(q.x+c[0],c[1]-(q.z+c[2]-p.z)*.16,q.z+c[2]);cam.lookAt(q.x+t[0],t[1]-(q.z+t[2]-p.z)*.16,q.z+t[2]);cam.fov=55;cam.updateProjectionMatrix()};A(1)},[k,c,t]);
await obs('car',[3.6,2.2,-5],[0,.7,0]); await obs('ramp',[4,2.6,-5],[0,.6,2]); await obs('rail',[3,1.8,-3],[0,.5,2]);
await shot('two',()=>{window.__shotCam=null;G.beginDuo&&G.beginDuo();A(60)},0,1);
console.log(names.join(' '),errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4)); await b.close();
