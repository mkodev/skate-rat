// Pop Shove-it in the air: node c8.mjs logic|pics   WHO=1
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs'; import { execFileSync } from 'child_process';
const what=process.argv[2],W1=process.env.WHO==='1';const {b,pg,errs}=await open({width:what==='pics'?420:900,height:what==='pics'?420:560});await pg.evaluate(dlib);
await pg.evaluate(W1=>{__norender=true;window.NM=W1?'Heel Click':'Pop Shove-it';window.names=()=>(G.S.combo?.names||[]).join('+');window.rat=o=>{G.begin();A(3);Object.assign(G.S.p,{st:'ground',x:0,s:0,y:0,z:6,vs:0,vz:10},o);if(o.s!==undefined)G.S.p.x=o.s;G.S.cat.forEach(c=>c.down=999)};window.ollie=(n=20)=>{B(0,0,1);A(n);B(0,0,0);A(3)}},W1);
if(what==='logic')await show(pg,()=>{const cnt=()=>names().split(NM).length-1;
 for(const gap of [-8,-3,0,3,8]){rat({});ollie();A(4);const a=gap<0?3:7,c=gap<0?7:3;B(0,a,1);if(gap)A(Math.abs(gap));B(0,c,1);A(2);const n=names(),k=G.S.p.flipKind,f=G.S.p.flip>0;B(0,a,0);B(0,c,0);let fell=0;for(let i=0;i<90;i++){A(1);if(G.S.p.st==='bail')fell=1}ok(`${gap<0?'Y':'RT'} first by ${Math.abs(gap)}`,n===NM&&k===7&&f&&!fell,n)}
 rat({});ollie(48);A(3);T(0,2,2);for(let i=0;i<40&&G.S.p.flip>0;i++)A(1);B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);ok('after a flip in the same jump',G.S.p.st==='air'&&cnt()===1&&names()!==NM,names());
 rat({});ollie(48);A(3);for(let j=0;j<2;j++){B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);A(30)}ok('twice in a high jump',cnt()===2,names()+' '+G.S.p.st);
 rat({s:6});ollie(48);A(3);B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);for(let i=0;i<90&&G.S.p.st==='air';i++){if(G.S.p.vy<0&&G.S.p.y<1.2){B(0,7,1)}A(1)}A(4);ok('into a manual with a new press',G.S.p.manual>0,names());B(0,7,0);
 rat({});ollie();T(0,3,2);A(4);ok('Y alone does nothing new',cnt()===0,names());rat({});ollie();T(0,7,2);A(4);ok('RT alone does nothing new',cnt()===0,names());
 // half pipe
 rat({s:5,vs:0,vz:3});Object.assign(G.S.p,{vs:20});let up=0;for(let i=0;i<120&&!up;i++){A(1);if(G.S.p.vert&&G.S.p.st==='air'&&G.S.p.air>.1)up=1}B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);const hp=names(),v=!!G.S.p.vert;let l=0;for(let i=0;i<300&&!l;i++){A(1);if(G.S.p.st!=='air')l=G.S.p.st}ok('above the half pipe',up&&v&&hp.includes(NM)&&l==='ground',hp+' '+l);
 // over a rail: caught after the trick; Y alone still grinds; RT held from long before gives the rail
 const i=G.RAILS.findIndex(r=>r.pts&&!r.jet&&!r.coping&&!r.wire&&!r.loop&&r.len>12),r=G.RAILS[i],p0=r.pts[0],p1=r.pts[1],l0=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]),d=[(p1[0]-p0[0])/l0,(p1[2]-p0[2])/l0];const over=(h,vy)=>{rat({});Object.assign(G.S.p,{st:'air',air:.2,x:p0[0]+d[0]*2,z:p0[2]+d[1]*2,y:p0[1]+h,vx:d[0]*9,vz:d[1]*9,vy,rail:-1,railCd:0})};
 over(1.6,3);B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);const n1=names(),s1=G.S.p.st;let g=0;for(let k=0;k<60&&!g;k++){A(1);if(G.S.p.st==='grind')g=1}ok('over a rail: trick, then the rail',n1===NM&&s1==='air'&&g,names()+' '+G.S.p.st);
 over(1.2,0);T(0,3,2);A(1);ok('Y alone still grinds',G.S.p.st==='grind',names());
 rat({});B(0,7,1);A(40);const o={st:'air',air:.2,x:p0[0]+d[0]*2,z:p0[2]+d[1]*2,y:p0[1]+1.2,vx:d[0]*9,vz:d[1]*9,vy:0,railCd:0,manual:0};Object.assign(G.S.p,o);A(1);T(0,3,2);ok('RT held from before, rail in reach: grinds',G.S.p.st==='grind'&&!names().includes(NM),names());B(0,7,0);
 // keyboard
 rat({});K('Space');A(20);K('Space','keyup');A(4);K('KeyK');K('KeyI');A(2);K('KeyK','keyup');K('KeyI','keyup');ok('keyboard K + I',names()===NM,names());
 // no upside-down stall from an air shove
 rat({s:0,vs:10});ollie(10);B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);A(2);B(0,1,1);B(0,3,1);A(3);ok('no stall plan from a trick in the air',!G.S.p.plan,G.S.p.st);B(0,1,0);B(0,3,0);
 G.goHome();G.beginBoss();A(30);ollie();B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);ok('boss',names().includes(NM),names());
 G.goHome();G.beginStory();A(5);while(G.talk)G.nextTalk();A(10);ollie();B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);ok('city',names().includes(NM),names());
 G.goHome();A(5);join();A(20);B(1,0,1);A(20);B(1,0,0);A(3);B(1,7,1);B(1,3,1);A(2);const q=[0,1].map(i=>(P(i).combo?.names||[]).join('+'));ok('player 2 only',!q[0]&&/Pop Shove-it|Heel Click/.test(q[1]),q);
 G.goHome();G.startLesson(G.LESSONS.findIndex(l=>l.id==='popshove'));A(30);const L=()=>JSON.stringify(document.querySelector('#tut')?.textContent||document.body.innerText).slice(0,400);ollie();B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);A(60);out.push('lesson: '+L());return done()});
else{const f=[];await pg.evaluate(()=>{rat({});document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');window.__shotCam=(cam,p)=>{cam.position.set(p.x-3.6,p.y+1.2,p.z+1);cam.lookAt(p.x,p.y+.9,p.z)};ollie(40);A(6);B(0,7,1);B(0,3,1)});for(let i=0;i<12;i++){await pg.evaluate(()=>{A(2);__norender=false;A(1);__norender=true});const q=`/tmp/c8-${process.pid}-${i}.png`;await pg.screenshot({path:q});f.push(q)}execFileSync('python3',['sheet.py',`/tmp/c8${W1?1:''}.png`,'6','260',...f])}
console.log(what,errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
