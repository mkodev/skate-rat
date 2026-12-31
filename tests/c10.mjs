// Pop Shove-it in the air: node c10.mjs logic|pics   WHO=1
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs'; import { execFileSync } from 'child_process';
const what=process.argv[2],W1=process.env.WHO==='1';const {b,pg,errs}=await open({width:what==='pics'?420:900,height:what==='pics'?420:560});await pg.evaluate(dlib);
await pg.evaluate(W1=>{__norender=true;window.NM=W1?'Heel Click':'Pop Shove-it';window.names=()=>(G.S.combo?.names||[]).join('+');window.rat=o=>{G.begin();A(3);Object.assign(G.S.p,{st:'ground',x:0,s:0,y:0,z:6,vs:0,vz:10},o);if(o.s!==undefined)G.S.p.x=o.s;G.S.cat.forEach(c=>c.down=999)};window.ollie=(n=20)=>{B(0,0,1);A(n);B(0,0,0);A(3)}},W1);
if(what==='logic')await show(pg,()=>{const cnt=()=>names().split(NM).length-1;
 for(const gap of [-5,-3,0,3,5]){rat({});ollie();A(4);const a=gap<0?2:0,c=gap<0?0:2;B(0,a,1);if(gap)A(Math.abs(gap));B(0,c,1);A(2);const n=names(),k=G.S.p.flipKind,f=G.S.p.flip>0;B(0,a,0);B(0,c,0);let fell=0;for(let i=0;i<90;i++){A(1);if(G.S.p.st==='bail')fell=1}ok(`${gap<0?'X':'A'} first by ${Math.abs(gap)}`,n===NM&&k===7&&f&&!fell,n)}
 rat({});ollie(48);A(3);T(0,2,2);for(let i=0;i<40&&G.S.p.flip>0;i++)A(1);B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);ok('after a flip in the same jump',G.S.p.st==='air'&&cnt()===1&&names()!==NM,names());
 rat({});ollie(48);A(3);for(let j=0;j<2;j++){B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);A(30)}ok('twice in a high jump',cnt()===2,names()+' '+G.S.p.st);
 rat({s:6});ollie(48);A(3);B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);for(let i=0;i<90&&G.S.p.st==='air';i++){if(G.S.p.vy<0&&G.S.p.y<1.2){B(0,7,1)}A(1)}A(4);ok('into a manual with a new press',G.S.p.manual>0,names());B(0,7,0);
 rat({});ollie();T(0,2,2);A(4);ok('X alone is a kickflip',cnt()===0&&names().length>3,names());rat({});ollie();T(0,0,2);A(4);ok('A alone does nothing',cnt()===0,names());
 // half pipe
 rat({s:5,vs:0,vz:3});Object.assign(G.S.p,{vs:20});let up=0;for(let i=0;i<120&&!up;i++){A(1);if(G.S.p.vert&&G.S.p.st==='air'&&G.S.p.air>.1)up=1}B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);const hp=names(),v=!!G.S.p.vert;let l=0;for(let i=0;i<300&&!l;i++){A(1);if(G.S.p.st!=='air')l=G.S.p.st}ok('above the half pipe',up&&v&&hp.includes(NM)&&l==='ground',hp+' '+l);
 // over a rail: caught after the trick; Y alone still grinds; RT held from long before gives the rail
 const i=G.RAILS.findIndex(r=>r.pts&&!r.jet&&!r.coping&&!r.wire&&!r.loop&&r.len>12),r=G.RAILS[i],p0=r.pts[0],p1=r.pts[1],l0=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]),d=[(p1[0]-p0[0])/l0,(p1[2]-p0[2])/l0];const over=(h,vy)=>{rat({});Object.assign(G.S.p,{st:'air',air:.2,x:p0[0]+d[0]*2,z:p0[2]+d[1]*2,y:p0[1]+h,vx:d[0]*9,vz:d[1]*9,vy,rail:-1,railCd:0})};
 over(1.6,3);B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);const n1=names(),s1=G.S.p.st;let g=0;for(let k=0;k<60&&!g;k++){A(1);if(G.S.p.st==='grind')g=1}ok('over a rail: trick, then the rail',n1===NM&&s1==='air'&&g,names()+' '+G.S.p.st);
 over(1.2,0);T(0,3,2);A(1);ok('Y alone still grinds',G.S.p.st==='grind',names());
 rat({});ollie(48);A(3);B(0,7,1);B(0,3,1);A(4);ok('RT + Y in the air is no trick any more',cnt()===0,names());B(0,7,0);B(0,3,0);
 // keyboard
 rat({});K('Space');A(20);K('Space','keyup');A(4);K('Space');K('KeyJ');A(2);K('Space','keyup');K('KeyJ','keyup');ok('keyboard Space + J',names()===NM,names());
 // no upside-down stall from an air shove
 // on the ground
 for(const gap of [-5,-3,0,3,5]){rat({});A(3);const v0=Math.hypot(G.S.p.vs,G.S.p.vz),a=gap<0?2:0,c=gap<0?0:2;B(0,a,1);if(gap)A(Math.abs(gap));B(0,c,1);A(2);const n=names(),v=Math.hypot(G.S.p.vx,G.S.p.vz),st=G.S.p.st;A(8);B(0,a,0);B(0,c,0);let fell=0,oll=0;for(let i=0;i<110;i++){A(1);if(G.S.p.st==='bail')fell=1}ok(`ground, ${gap<0?'X':'A'} first by ${Math.abs(gap)}`,n===NM&&st==='air'&&!fell&&Math.abs(v-v0)<1.2&&G.S.p.st==='ground',[n,v0.toFixed(1),v.toFixed(1),G.S.p.st])}
 rat({});T(0,0,3);A(2);T(0,2,3);A(3);ok('quick ollie, then X: a flip',cnt()===0&&names().length>3,names());
 rat({});B(0,0,1);A(40);B(0,2,1);A(4);ok('charging a jump, then X: no pop',G.S.p.st==='ground'&&cnt()===0,names());B(0,0,0);A(8);ok('... then the flip after the ollie',cnt()===0&&names().length>3,names());B(0,2,0);
 rat({});T(0,2,4);A(20);T(0,0,4);A(3);ok('push, later a jump: plain ollie',G.S.p.st==='air'&&cnt()===0,names());
 rat({});T(0,7,3);A(40);const mn=names(),mp=G.S.combo.pts;B(0,2,1);A(3);B(0,0,1);A(3);B(0,0,0);B(0,2,0);ok('out of a manual, combo goes on',names()===mn+'+'+NM&&G.S.p.st==='air'&&G.S.combo.pts>mp,names());
 rat({});B(0,7,1);A(40);T(0,3,3);A(4);ok('RT + Y swaps the manual again',G.S.p.manual>0&&!!G.S.p.nose&&cnt()===0,names());B(0,7,0);
 rat({s:13,vs:6});A(1);B(0,0,1);B(0,2,1);A(3);ok('not on the ramp',cnt()===0,names()+' '+G.S.p.st);B(0,0,0);B(0,2,0);
 rat({});A(5);B(0,4,1);A(2);B(0,0,1);A(3);const rc=!!G.rec;B(0,0,0);B(0,4,0);A(5);ok('LB + A still records',rc&&cnt()===0,names());
 rat({s:0,vs:10});ollie(10);B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);A(2);B(0,1,1);B(0,2,1);A(3);ok('no stall plan from a trick in the air',!G.S.p.plan,G.S.p.st);B(0,1,0);B(0,2,0);
 G.begin();A(2);let sane=1;for(let i=0;i<1500;i++){for(const [q,b,m] of [[7,0,.5],[5,2,.5],[11,1,.3],[13,3,.3],[17,7,.3]])if(i%q===0)B(0,b,Math.random()<m);A(1);const p=G.S.p;if(![p.x,p.y,p.z,p.vs,p.vz,p.vx,p.vy,G.S.score,G.S.combo?.pts??0,G.S.combo?.mult??0].every(Number.isFinite)){sane=0;break}}ok('mashing A, X, B, Y, RT',sane);for(const i of [0,1,2,3,7])B(0,i,0);
 G.goHome();rat({});ok('home resets it',!G.S.long);A(3);B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);A(2);const s8=JSON.stringify(G.S.long);A(90);ok('longest combo counts',s8!==JSON.stringify(G.S.long)&&G.S.long===1&&$('lng').textContent==='Longest combo 1 trick',$('lng').textContent);const was=G.S.long;B(0,5,1);A(90);B(0,5,0);A(3);ok('a rewound combo does not',G.S.long===0,G.S.long);
 G.goHome();G.beginBoss();A(30);ollie();B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);ok('boss',names().includes(NM),names());
 G.goHome();G.beginStory();A(5);while(G.talk)G.nextTalk();A(10);ollie();B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);ok('city',names().includes(NM),names());
 G.goHome();A(5);join();A(20);B(1,0,1);A(20);B(1,0,0);A(3);B(1,0,1);B(1,2,1);A(2);const q=[0,1].map(i=>(P(i).combo?.names||[]).join('+'));ok('player 2 only',!q[0]&&/Pop Shove-it|Heel Click/.test(q[1]),q);
 G.goHome();G.startLesson(G.LESSONS.findIndex(l=>l.id==='popshove'));A(30);const L=()=>JSON.stringify(document.querySelector('#tut')?.textContent||document.body.innerText).slice(0,400);ollie();B(0,0,1);B(0,2,1);A(2);B(0,0,0);B(0,2,0);A(60);out.push('lesson: '+L());return done()});
else{const f=[];await pg.evaluate(()=>{rat({});document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');window.__shotCam=(cam,p)=>{cam.position.set(p.x-3.6,p.y+1.2,p.z+1);cam.lookAt(p.x,p.y+.9,p.z)};ollie(40);A(6);B(0,0,1);B(0,2,1)});for(let i=0;i<12;i++){await pg.evaluate(()=>{A(2);__norender=false;A(1);__norender=true});const q=`/tmp/c10-${process.pid}-${i}.png`;await pg.screenshot({path:q});f.push(q)}execFileSync('python3',['sheet.py',`/tmp/c10${W1?1:''}.png`,'6','260',...f])}
console.log(what,errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
