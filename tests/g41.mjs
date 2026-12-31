// v41 quick changes: node g41.mjs ff|pop|hud      (WHO=1 for the rollerblader)
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const what=process.argv[2];const {b,pg,errs}=await open();await pg.evaluate(dlib);await pg.evaluate(()=>{window.__norender=true;A(5);
 window.spd=()=>{const p=G.S.p;return p.st==='grind'?p.rv:p.st==='air'?Math.hypot(p.vx,p.vz):Math.hypot(p.vs,p.vz)};window.ff=()=>{G.S.ch.forward=1;G.press('forward');A(1);G.release('forward')};
 window.rat=(o)=>{Object.assign(G.S.p,{st:'ground',s:0,x:0,y:0,z:6,vs:0,vz:0,vx:0,vy:0,manual:0,link:0,skid:0,gt:0,b:0,bv:0,safe:0,vert:0,flip:0,fd:0,ff:0,push:0},o);if(o.s!==undefined&&o.x===undefined)G.S.p.x=o.s;G.S.combo=null};
 window.names=()=>(G.S.combo?.names||[]).join('+')});
if(what==='ff')await show(pg,()=>{
 const run=(t)=>{let mn=1e9,mx=0;for(let i=0;i<t*60;i++){A(1);mn=Math.min(mn,spd());mx=Math.max(mx,spd())}return [mn,mx].map(v=>+v.toFixed(1))};
 G.begin();A(5);rat({z:6,vz:0});A(30);const s0=spd();ff();A(3);ok('drain: standing still, no stick',s0<1&&spd()>20,`${s0.toFixed(2)} to ${spd().toFixed(1)}`);const r=run(6.3);ok('drain: keeps pushing without the stick',r[0]>20&&G.S.pw.forward>0,r+' st '+G.S.p.st);A(60);ok('ends by itself',!(G.S.pw.forward>0));
 G.begin();A(2);rat({z:6});A(20);X(0,0,0);G.stick;X(0,1,0);ff();A(2);const h=Math.atan2(G.S.p.vs,G.S.p.vz)*57.3;ok('standing still with the stick to the right goes right',spd()>20&&Math.abs(Math.abs(h)-90)<30,h.toFixed(0)+' deg');X(0,0,0);
 G.begin();A(2);rat({z:6,vz:13.5});ff();A(1);ok('cruising gets a real kick',spd()>20.9,spd().toFixed(1));
 G.begin();A(2);rat({z:6,vz:31});ff();A(1);ok('at top speed still half as fast again',spd()>45,spd().toFixed(1));
 G.begin();A(2);rat({z:6});A(5);T(0,0,2);A(3);const st=G.S.p.st;ff();A(2);ok('in the air after a jump on the spot',st==='air'&&spd()>19,`${st} ${spd().toFixed(1)}`);
 G.begin();A(2);rat({z:6,vz:8});G.S.p.skid=1;G.S.p.skA=1.5;A(10);const k0=spd();ff();A(2);ok('ends a skid',spd()>19&&!(G.S.p.skid>0),`${k0.toFixed(1)} to ${spd().toFixed(1)}`);
 G.begin();A(2);rat({z:6,vz:10});T(0,7,2);const m=G.S.p.manual>0;ff();A(20);ok('in a manual, and stays in it',m&&G.S.p.manual>0&&spd()>20,`${spd().toFixed(1)} ${G.S.p.st}`);
 G.begin();A(2);rat({z:6});{const i=G.RAILS.findIndex(r=>r.pts&&!r.jet&&!r.coping&&!r.wire);Object.assign(G.S.p,{st:'grind',rail:i,rd:2,rdir:1,rv:9,gk:0,sw:0,gA:1});G.S.combo={pts:10,mult:1,names:['x'],t:0,pow:{}};A(2);ff();A(2);ok('on a rail',G.S.p.st==='grind'&&G.S.p.rv>20,G.S.p.rv.toFixed(1))}
 G.begin();A(2);rat({s:13,z:28});Object.assign(G.S.p,{st:'lip',lg:1,lt:0,l0:0,lk:0,sw:0,x:1,vz:0});{const r=G.RAILS.find(r=>r.coping===1);G.S.p.x=r.sg*8.5;G.S.combo={pts:10,mult:1,names:['x'],t:0,pow:{}};B(0,1,1);A(3);const a=G.S.p.st;ff();A(4);ok('off the edge of the half pipe',a==='lip'&&G.S.p.st==='ground'&&spd()>19,`${a} ${G.S.p.st} ${spd().toFixed(1)}`);B(0,1,0)}
 // all along the flat, any heading, must not fall by itself more than at normal speed
 G.goHome();G.beginStory();A(5);while(G.talk)G.nextTalk();A(5);let wall=0,slow=0,bails=0;for(let i=0;i<60;i++){const x=(i%2?1:-1)*(27+(i*7)%5),z=40+i*14;Object.assign(G.S.p,{st:'ground',s:x,x,y:0,z,vs:0,vz:0,manual:0,skid:0,gt:0,safe:0});const a=i*1.3;G.S.p.vs=Math.sin(a)*.05;G.S.p.vz=Math.cos(a)*.05;A(1);if(G.solidH(G.S.p.x,G.S.p.z)>.3)continue;G.S.pw.forward=0;ff();const on=G.S.pw.forward>0;A(12);if(!(G.S.pw.forward>1))wall++;if(spd()<15)slow++;if(G.S.p.st==='bail'){bails++;A(120)}}ok('city: from a standstill at 60 spots on the sidewalk',wall<5&&slow<8&&!bails,`stopped by a wall ${wall}, slow ${slow}, falls ${bails}`);
 G.goHome();G.beginBoss();A(30);const v0=spd();ff();A(3);ok('boss',spd()>v0*1.4,`${v0.toFixed(1)} to ${spd().toFixed(1)}`);return done()});
if(what==='pop')await show(pg,()=>{
 const N=G.RAT.kind,bl=/blad/i.test(JSON.stringify(localStorage.getItem('skaterat.who')||''))||localStorage.getItem('skaterat.who')==='1',P1=bl?'Heel Click':'Pop Shove-it',MAN=bl?'Heel Manual':'Manual',NOSE=bl?'Toe Manual':'Nose Manual',REV=bl?'Cess Slide':'Ground Revert',VAR=bl?'Barani':'Varial Fingerflip';
 for(const gap of [-11,-8,-4,-2,-1,0,1,2,4,8,11]){G.begin();A(2);rat({z:6,vz:12});const a=gap<0?3:7,c=gap<0?7:3,g=Math.abs(gap);B(0,a,1);if(g)A(g);B(0,c,1);A(2);const n=names(),st=G.S.p.st;let man=0;for(let i=0;i<60;i++){A(1);if(G.S.p.manual)man=1}const after=G.S.p.st;ok(`${gap<0?'Y':'RT'} first by ${g} frames`,n===P1&&st==='air'&&!man&&after==='ground',`${n} ${st} manual after ${man}`);B(0,a,0);B(0,c,0);A(5)}
 G.begin();A(2);rat({z:6,vz:12});B(0,7,1);A(2);B(0,7,0);A(2);T(0,3,2);ok('quick tap of RT, then Y',names()===P1,names());
 G.begin();A(2);rat({z:6,vz:12});B(0,7,1);A(40);const m1=G.S.p.manual>0;B(0,3,1);A(2);ok('RT held through a long manual, then Y: pops out',m1&&names()===MAN+'+'+P1&&G.S.p.st==='air',names());B(0,3,0);B(0,7,0);let e=0;for(let i=0;i<40&&!e;i++){A(1);if(G.S.p.st==='ground')e=1}T(0,7,2);ok('lands and goes on in a manual with a new press',G.S.p.manual>0&&names().startsWith(MAN+'+'+P1+'+'+MAN),names());
 G.begin();A(2);rat({z:6,vz:12});T(0,7,3);A(30);T(0,3,2);ok('RT let go, then Y: still swaps the manual',G.S.p.manual>0&&G.S.p.nose===1&&!names().includes(P1),names());
 G.begin();A(2);rat({z:6,vz:12});T(0,3,2);A(3);ok('Y alone is still the ground revert',names()===REV,names());A(40);
 G.begin();A(2);rat({z:6,vz:12});B(0,3,1);A(2);B(0,1,1);A(12);ok('B + Y is still the Varial',names()===VAR,names());B(0,3,0);B(0,1,0);
 G.begin();A(2);rat({z:6,vz:12});T(0,3,2);A(20);T(0,7,2);ok('revert, then a manual a bit later: a manual',G.S.p.manual>0&&names()===REV+'+'+MAN,names());
 G.begin();A(2);rat({z:6,vz:12});const sc=()=>G.S.score;B(0,7,1);B(0,3,1);A(2);B(0,7,0);B(0,3,0);A(90);ok('banks 200 points',sc()>=200&&!G.S.combo,sc());
 G.begin();A(2);for(let i=0;i<400;i++){if(i%7===0)B(0,7,Math.random()<.5);if(i%5===0)B(0,3,Math.random()<.5);if(i%11===0)B(0,1,Math.random()<.3);if(i%13===0)B(0,0,Math.random()<.3);A(1);const p=G.S.p;if(![p.x,p.y,p.z,p.vs,p.vz,p.vx,p.vy].every(Number.isFinite)){ok('numbers stay sane',0,i);break}}ok('mashing RT, Y, B and A',1);for(const i of [0,1,3,7])B(0,i,0);
 G.goHome();G.beginBoss();A(60);rat({z:G.S.p.z,vz:17});B(0,7,1);B(0,3,1);A(2);ok('boss mode',names().includes(P1),names());B(0,7,0);B(0,3,0);return done()});
if(what==='hud')await show(pg,()=>{
 G.begin();A(2);rat({z:6,vz:12});ok('starts at 0',txt($('topw'))==='Best combo 0',txt($('topw')));G.S.combo={pts:500,mult:3,names:['a','b'],t:0,pow:{}};G.S.p.link=.02;A(20);ok('a landed combo shows',txt($('topw'))==='Best combo 1,500'&&$('topw').classList.contains('new'),txt($('topw')));
 A(60);G.S.combo={pts:100,mult:2,names:['a','b'],t:0,pow:{}};G.S.p.link=.02;A(20);ok('a smaller one does not',txt($('topw'))==='Best combo 1,500');
 G.S.combo={pts:1000,mult:4,names:['a','b'],t:0,pow:{}};G.S.p.link=.02;A(20);ok('a bigger one does',txt($('topw'))==='Best combo 4,000');B(0,5,1);A(20);B(0,5,0);A(30);ok('rewinding takes it back',txt($('topw'))==='Best combo 1,500',txt($('topw')));
 G.begin();A(5);ok('a new run keeps it',txt($('topw'))==='Best combo 1,500'&&G.S.score===0);G.goHome();G.beginStory();A(5);ok('leaving for the home page starts a new session',txt($('topw'))==='Best combo 0',txt($('topw')));
 G.goHome();G.begin();A(3);G.S.ch={slow:3,pause:0,forward:10};G.S.pw.slow=4;A(1);const k=document.querySelector('#kit .pwc').getBoundingClientRect(),t=$('kit').children[0].getBoundingClientRect();ok('power display is small',k.height<46&&k.width<190,`${k.width.toFixed(0)} x ${k.height.toFixed(0)}, gem tray ${t.width.toFixed(0)} x ${t.height.toFixed(0)}`);return done()});
console.log(errs.filter(e=>!/ERR_FAILED|GL Driver/.test(e)));await b.close();
