// close pictures for v55: boss, cat, car, ramp, rat in every pose.  node p55.mjs <prefix> [who]
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const D='/tmp/w55/'+process.argv[2], who=process.argv[3]; const { b, pg, errs } = await open({ width: 900, height: 560 }); await pg.evaluate(dlib);
const names=[]; const shot=async(n,f,a)=>{ await pg.evaluate(f,a); await pg.evaluate(()=>{document.querySelectorAll('.hud,#flash,#power').forEach(e=>e.style.visibility='hidden');__norender=false;G.advance(1/120);__norender=true}); await pg.screenshot({path:`${D}-${n}.png`}); names.push(n) };
await pg.evaluate(()=>{window.__norender=true;G.setEasy(1);window.P=()=>G.S.p;window.look=(c,t,f=50)=>{window.__shotCam=cam=>{const p=P();cam.position.set(p.x+c[0],p.y+c[1],p.z+c[2]);cam.lookAt(p.x+t[0],p.y+t[1],p.z+t[2]);cam.fov=f;cam.updateProjectionMatrix()}};
 window.base=o=>{X(0,0,0);for(let i=0;i<10;i++)B(0,i,0);window.__shotCam=null;G.begin();A(4);Object.assign(P(),{st:'ground',y:0,vs:0,vz:0},o);if(o.s===undefined)P().s=P().x;G.view.a=0}});
if(who!=='boss'){
await shot('grind',()=>{base({x:0,z:20});const i=G.RAILS.findIndex(r=>!r.coping&&!r.wire&&!r.jet&&!r.pipe&&!r.thin),r=G.RAILS[i],a=r.pts[0],c=r.pts.at(-1);Object.assign(P(),{st:'air',x:a[0],s:a[0],y:a[1]+.3,z:Math.min(a[2],c[2])+3,vx:0,vz:12,vs:0,vy:-1,air:.3});A(30);look([2.6,1.5,2.2],[0,.5,0])});
await shot('lip',()=>{base({x:20,s:20,z:60,vs:14});A(10);B(0,3,1);A(3);B(0,3,0);A(26);look([-3.6,1.6,2.4],[0,.5,0]);});
await shot('hold',()=>{const q=G.S.p;window.info2=q.st;look([-3,1.6,-2],[0,.6,0]);});
await shot('fall',()=>{base({x:-2,z:20,vz:14});P().st='ground';const t=G.TRAPS?.[0];if(t)Object.assign(P(),{x:t.x,s:t.x,z:t.z-3,vz:14});A(28);look([3.4,1.8,1.5],[0,.5,1])});
await shot('fall2',()=>{A(20);window.info3=P().st});
await shot('cat',()=>{base({x:0,z:40});const c=G.S.cat[0];c.down=0;window.__shotCam=cam=>{const z=G.CATZ||0;let m;G.R3.scene.traverse(e=>{if(!m&&e.isGroup&&e.children.some(q=>q.geometry?.type==='TorusGeometry')&&e.children.length>6&&e.visible&&Math.abs(e.position.x-c.x)<.5)m=e});if(!m)return;cam.position.set(m.position.x+2.4,1.9,m.position.z+2.4);cam.lookAt(m.position.x,.9,m.position.z);cam.fov=45;cam.updateProjectionMatrix()}});
await shot('push',()=>{base({x:0,z:36});A(5);B(0,2,1);A(2);B(0,2,0);A(12);look([2.4,1.3,1.6],[0,.7,0])});
await shot('wall',()=>{base({x:-6,z:112,vz:13});A(20);B(0,0,1);A(10);B(0,0,0);A(4);B(0,3,1);A(3);B(0,3,0);A(24);look([3.4,1.2,2.4],[0,.5,0])});
}
if(who!=='rat'){await shot('boss0',()=>{window.__shotCam=null;X(0,0,0);G.beginBoss?G.beginBoss():0;A(200)});await shot('boss1',()=>{A(260)});
await shot('boss2',()=>{const q=P();look([3,2.2,-7],[0,1,6],60)});}
console.log(names.join(' '),await pg.evaluate(()=>[window.info2,window.info3,G.info&&JSON.stringify(G.info())].join()),errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4)); await b.close();
