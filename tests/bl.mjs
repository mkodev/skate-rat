// node bl.mjs <set> <view> [ride]: pictures of the rollerblader's poses. view: side|front|back|q (three-quarter). Sheets go to /tmp/bl/<set>-<view>.png
import {open} from './shot_out.mjs';import {bslib} from './bslib.mjs';import {execFileSync} from 'child_process';import fs from 'fs';
const [,,set,view='q',ride='1']=process.argv;fs.mkdirSync('/tmp/bl/f',{recursive:true});const {b,pg,errs}=await open({width:420,height:420});
await pg.evaluate(r=>localStorage.setItem('skaterat.who',r),ride);await pg.reload();await pg.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled);await pg.evaluate(()=>{window.__manual=true});await pg.evaluate(bslib);
await pg.evaluate(view=>{window.G=__game;Math.random=()=>.5;G.setEasy(1);G.begin();document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');A(2);window.V=view;window.P=()=>G.S.p;
 window.clean=()=>{G.S.flk.forEach(o=>o.t=50);G.S.trap.forEach(c=>c.t=99);G.S.cat.forEach(c=>{c.down=999});G.S.gem.fill(999);G.S.chz.fill(999);G.S.combo=null};
 window.look={side:[-3.1,1.0,.1],front:[-.5,1.1,3.1],back:[-.5,1.2,-3.1],q:[-2.1,1.25,2.2],far:[3.1,1,.1],wide:[-4.6,1.0,1.4]};window.DIR=0;window.TY=.9;window.ZOOM=1.42;
 window.__shotCam=(c,p)=>{const m=look[V],a=DIR,s=Math.sin(a),k=Math.cos(a),x=(m[0]*k+m[2]*s)*ZOOM,z=(-m[0]*s+m[2]*k)*ZOOM;c.position.set(p.x+x,p.y+m[1]*ZOOM,p.z+z);c.lookAt(p.x,p.y+TY,p.z);c.fov=40;c.updateProjectionMatrix()};
 window.roll=v=>{clean();Object.assign(P(),{x:0,s:0,z:112,y:0,vs:0,vz:v??9,vx:0,vy:0,st:'ground',vert:0,manual:0,push:0,charge:0,spin:0,flip:0,grab:0,gt:0,ff:0,skid:0,slide:0,link:0,needRevert:0,b:0,bv:0,dark:0,hop:null,revT:0,safe:0});G.view.a=0};
 window.pin=(n,f)=>{for(let i=0;i<n;i++){A(1);f(P());}};
},view);
const shots=[];let k=0;const snap=async name=>{await pg.evaluate(()=>{__norender=false;__game.advance(1/600);__norender=true});const f=`/tmp/bl/f/${set}-${view}-${String(k++).padStart(3,'0')}.png`;await pg.screenshot({path:f,clip:{x:40,y:30,width:340,height:360}});shots.push([f,name])};
const run=(f,a)=>pg.evaluate(f,a);
if(set==='base'){
 for(const [n,f] of [['stand',()=>{roll(0);pin(40,p=>{p.vz=0.05;p.z=112;p.vs=0})}],['coast',()=>{roll(9);pin(30,p=>{p.z=112;p.vz=9;p.vs=0})}],['turn left',()=>{roll(12);gp.axes[0]=-1;pin(30,p=>{p.z=112;p.x=p.s=0;p.vz=12;p.vs=0});}],['crouch',()=>{gp.axes[0]=0;roll(9);B(0,1);pin(46,p=>{p.z=112;p.vz=9})}],['heel manual',()=>{B(0,0);A(60);roll(9);A(20);pin(30,p=>{p.z=112;p.vz=9;p.vs=0;p.manual=1;p.nose=0;p.b=0;G.S.combo=G.S.combo||{pts:0,mult:0,names:[],t:0,pow:{}}})}],['toe manual',()=>{pin(30,p=>{p.z=112;p.vz=9;p.vs=0;p.manual=1;p.nose=1;p.b=0;})}],['skid',()=>{roll(9);pin(24,p=>{p.z=112;p.vz=9;p.vs=0;p.skid=.5;p.skA=1.57})}],['brake',()=>{roll(9);pin(24,p=>{p.z=112;p.vz=9;p.vs=0;p.slide=.12})}],['air',()=>{roll(9);B(0,1);A(30);B(0,0);A(14)}],['fall in air',()=>{A(16)}]]){await run(f);await snap(n)}}
if(set==='stride'){await run(()=>{roll(9);pin(30,p=>{p.z=112;p.vz=9;p.vs=0});B(2,1);A(1);P().z=112;B(2,0)});for(let i=0;i<18;i++){await run(()=>{pin(2,p=>{p.z=112;p.vs=0;p.vz=11});});if(i===10)await run(()=>{B(2,1);A(1);B(2,0);P().z=112});await snap('f'+(i*2+3))}}
if(set==='cess'||set==='finger'||set==='varial'||set==='spinman'||set==='revert'){
 await run(s=>{roll(9);A(20);P().z=112;P().vz=9;if(s==='spinman'){B(7,1);A(3);B(7,0);A(20);P().z=112;}if(s==='revert'){Object.assign(P(),{link:.4,needRevert:1});B(6,1);A(2);B(6,0);return}if(s==='cess'||s==='spinman'){B(3,1);A(2);B(3,0)}else{B(1,1);if(s==='varial')B(3,1);A(2);B(1,0);B(3,0)}},set);
 for(let i=0;i<18;i++){await run(()=>{A(2);P().z=112});await snap('f'+(i*2+4)+' ')}}
if(set==='grinds'||set==='stalls'){await run(()=>{roll(9)});const N=set==='grinds'?18:13;const names=await run(s=>s==='grinds'?1:1,set);
 for(let i=0;i<N;i++){await run(([i,g])=>{const p=P();clean();if(g){const r=G.RAILS.findIndex(q=>q.pts&&!q.jet&&!q.wire&&!q.coping&&!q.thin);for(let n=0;n<34;n++){Object.assign(P(),{st:'grind',rail:r,rd:G.RAILS[r].len/2,rdir:1,rv:9,gk:i%9,dark:i>8?1:0,b:0,bv:0,sw:0,flip:0,vert:0,spin:0,charge:0});A(1)}P().rd=G.RAILS[r].len/2}
  else{DIR=0;TY=i>7?1.1:.9;for(let n=0;n<50;n++){Object.assign(P(),{st:'lip',lg:1,lk:i,lt:.4,x:16,s:11+5*Math.PI/2,y:5.12,z:112,vz:0,vs:0,vx:0,vy:0,b:0,bv:0,sw:0,flip:0,vert:0,spin:0,charge:0,plan:0});B(1,1);A(1)}}},[i,set==='grinds']);await snap(String(i))}}
if(set==='grabs'){for(let i=0;i<5;i++){await run(i=>{roll(9);A(5);for(let n=0;n<26;n++){Object.assign(P(),{st:'air',y:3,x:3,z:112,vy:0,vx:0,vz:9,grab:.1,grabKind:i,flip:0,spin:0,air:.2,vert:0,grabLock:0});B(1,1);A(1)}Object.assign(P(),{y:3,z:112})},i);await snap('grab '+i)}await run(()=>{for(let n=0;n<26;n++){Object.assign(P(),{st:'air',y:3,x:3,z:112,vy:0,vx:0,vz:9,tw:.4,twd:.8,twg:1,grab:.1,flip:0,spin:0,air:.2,vert:0});A(1)}});await snap('360 air')}
if(/^flip\d$/.test(set)){const d=+set[4];await run(d=>{B(1,0);roll(9);A(5);B(0,1);A(40);B(0,0);A(6);const p=P();p.flipKind=d;p.fn=p.flip=.55;},d);for(let i=0;i<18;i++){await run(()=>{A(2);P().z=112});await snap('f'+i*2)}}
if(set==='bail'){await run(()=>{roll(14);A(5);const p=P();p.safe=0;p.st='bail';p.bt=0;p.vy=2;p.why='test'});for(let i=0;i<18;i++){await run(()=>{A(3)});await snap('f'+i*3)}}
fs.writeFileSync('/tmp/bl/list.json',JSON.stringify(shots));
execFileSync('python3',['-c',`
import json
from PIL import Image,ImageDraw
L=${JSON.stringify(shots)};W=6;w,h=300,318
im=Image.new('RGB',(W*w,((len(L)+W-1)//W)*h))
for i,(f,n) in enumerate(L):
    x=Image.open(f).convert('RGB').resize((w,h)); ImageDraw.Draw(x).text((6,6),n,fill='black'); im.paste(x,((i%W)*w,(i//W)*h))
im.save('/tmp/bl/${set}-${view}.png')`]);
console.log(set,view,shots.length,errs.filter(e=>!/GPU stall|GL|ERR_FAILED/.test(e)));await b.close();
