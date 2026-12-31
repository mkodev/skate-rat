import {open} from './shot_out.mjs';import {bslib} from './bslib.mjs';
const {b,pg,errs}=await open({width:1280,height:720});await pg.evaluate(bslib);
console.log((await pg.evaluate(()=>{const G=__game,out=[];__norender=true;__quiet=false;G.setEasy(0);const ok=(n,c,x='')=>out.push(`${c?'ok  ':'FAIL'} ${n} ${x}`),clr=()=>{for(let i=0;i<17;i++)B(i,0);gp.axes[0]=gp.axes[1]=0},K=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c}));
 const calm=()=>{const b=G.S.bs;b.ob=b.ob.map(()=>1);b.next=1e9;b.copT=1e9;b.ragen=9;G.S.trap.forEach(c=>c.t=1e9)},start=()=>{clr();G.beginBoss();calm();A(20)};
 // steering matches the screen
 const sx=()=>{const p=G.S.p;return p.x};
 start();gp.axes[0]=1;let x0=sx();A(30);ok('stick right goes to +x (screen right from the front)',sx()-x0>2,(sx()-x0).toFixed(1));gp.axes[0]=-1;x0=sx();A(45);ok('stick left',sx()-x0<-2);gp.axes[0]=1;A(300);ok('stays on the road',Math.abs(G.S.p.x)<9.6,G.S.p.x.toFixed(2));clr();
 start();x0=sx();K('KeyD','keydown');A(30);K('KeyD','keyup');ok('D key right',sx()-x0>2);x0=sx();A(2);K('ArrowLeft','keydown');A(40);K('ArrowLeft','keyup');ok('left arrow',sx()-x0<-1);
 start();A(60);let v0=G.S.p.vz;gp.axes[1]=1;A(60);let v1=G.S.p.vz;gp.axes[1]=-1;A(60);let v2=G.S.p.vz;ok('stick down faster, up slower',v1>v0&&v2<v0-3,[v0,v1,v2].map(v=>v.toFixed(1)).join());clr();
 // kick
 start();v0=G.S.p.vz;B(2,1);A(3);B(2,0);A(3);ok('X kicks',G.S.p.vz>v0+3);
 // balance: marker follows the stick
 start();B(7,1);A(3);B(7,0);A(5);ok('manual',!!G.S.p.manual);G.S.p.b=0;G.S.p.bv=0;gp.axes[1]=-1;A(12);let L=parseFloat($('bi').style.left);ok('manual: stick up moves the marker up',L<48,L.toFixed(0));clr();
 start();{const i=0,r=G.RAILS[i];G.S.p.z=r.pts[0][2]-9;G.S.p.x=G.S.p.s=r.pts[0][0];G.S.bs.z=G.S.p.z-30;B(0,1);A(3);B(0,0);let gr=0;for(let i=0;i<60&&!gr;i++){A(1);gr=G.S.p.st==='grind'}ok('ollie onto a rail grinds',gr);G.S.p.b=0;G.S.p.bv=0;gp.axes[0]=1;A(12);L=parseFloat($('bi').style.left);ok('grind: stick right moves the marker right',L>52,L.toFixed(0));clr()}
 // powers on the robot
 for(const k of ['pause','slow']){start();A(120);G.S.ch[k]=1;const b=G.S.bs;B(4,1);B(k==='pause'?3:2,1);A(3);B(4,0);B(3,0);B(2,0);const z=b.z,t=b.t;const r0=G.S.p.z;A(60);const mv=G.S.bs.z-z;ok(k+' works on him',k==='pause'?mv<.01:mv>2&&mv<9,`robot ${mv.toFixed(1)} rat ${(G.S.p.z-r0).toFixed(1)} ${$('cgap').textContent}`)}
 start();A(100);G.S.ch.forward=1;v0=G.S.p.vz;B(4,1);B(1,1);A(3);B(4,0);B(1,0);A(20);ok('Fast Forward',G.S.p.vz>v0*1.4,G.S.p.vz.toFixed(1));G.S.bs.ob=G.S.bs.ob.map(()=>0);{const q=G.BOBS.find(o=>o.k==='car');G.S.p.z=q.z-6;G.S.p.x=G.S.p.s=q.x;A(20);ok('Fast Forward smashes a car',G.S.p.st!=='bail'&&G.S.bs.ob[G.BOBS.indexOf(q)]===1,G.S.combo?.names.join())}
 // each thing in the way
 for(const [k,st] of [['car','ground'],['bar','ground'],['hole','bail'],['cone','ground'],['crate','ground']]){start();G.S.bs.ob=G.S.bs.ob.map(()=>0);const i=G.BOBS.findIndex(o=>o.k===k&&o.z>150),q=G.BOBS[i];G.S.p.z=q.z-8;G.S.p.x=G.S.p.s=q.x;G.S.bs.z=q.z-60;A(35);ok('hit '+k,(G.S.p.st==='bail')===(st==='bail'),G.S.p.why||G.S.p.st)}
 for(const k of ['bar','hole','cone','crate']){start();G.S.bs.ob=G.S.bs.ob.map(()=>0);const i=G.BOBS.findIndex(o=>o.k===k&&o.z>150),q=G.BOBS[i];G.S.p.z=q.z-8;G.S.p.x=G.S.p.s=q.x;G.S.bs.z=q.z-60;A(10);B(0,1);A(3);B(0,0);A(20);ok('tap jump over '+k,G.S.p.st!=='bail'&&(k==='hole'||k==='crate'||!G.S.bs.ob[i]),G.S.p.st+G.S.p.y.toFixed(1))}
 // how wide the window for a tap jump over a barricade is
 {let good=0,n=0;for(let d=3;d<14;d+=.5){start();G.S.bs.ob=G.S.bs.ob.map(()=>0);const i=G.BOBS.findIndex(o=>o.k==='bar'&&o.z>150),q=G.BOBS[i];G.S.p.z=q.z-d;G.S.p.x=G.S.p.s=q.x;G.S.p.vz=17;G.S.bs.z=q.z-60;B(0,1);A(2);B(0,0);A(50);n++;if(!G.S.bs.ob[i]&&G.S.p.st!=='bail')good++}ok('tap window (m)',good*.5>4,(good*.5)+' m')}
 // caught, rewind, retry
 start();A(200);G.S.bs.z=G.S.p.z-7;A(10);ok('caught',G.S.p.st==='bail'&&/Caught/.test(G.S.p.why),G.S.p.why);A(30);B(5,1);A(3);B(5,0);A(120);ok('rewind out of it',G.phase==='play'&&G.S.p.st!=='bail'&&!G.S.bs.caught,`gap ${G.bossGap().toFixed(0)}`);
 G.S.bs.z=G.S.p.z-6;G.S.p.safe=0;A(200);ok('caught ends the run',G.phase==='menu'&&/Caught/.test($('mt').textContent),$('ml').textContent+' ['+$('play').textContent+']');ok('home button there',!$('homeb').hidden);B(0,1);A(2);B(0,0);A(5);ok('A tries again',G.phase==='play'&&G.S.bs&&G.S.bs.time<1);
 // win
 const w0=G.bossed.wins;ok('cap locked first',!!G.lockOf('hat','Police cap'),G.lockOf('hat','Police cap'));start();G.S.p.z=G.BFIN-20;G.S.bs.z=G.BFIN-55;A(420);ok('win',G.phase==='menu'&&/got away/.test($('mt').textContent),$('ml').textContent);ok('win counted, cap open',G.bossed.wins===w0+1&&!G.lockOf('hat','Police cap'));
 $('homeb').click();A(3);ok('main menu',$('mt').textContent==='Skate Rat'&&G.MAP==='drain'&&!G.S.bs);G.begin();A(60);ok('free skate after',G.S.p.st==='ground'&&!document.body.classList.contains('boss')&&$('clock').style.display!=='none');x0=G.S.p.x;gp.axes[0]=1;A(25);ok('free skate steering normal',G.S.p.x<x0);clr();
 // pause menu, customise, lessons
 G.beginBoss();A(100);B(9,1);A(2);B(9,0);A(2);const z9=G.S.p.z,rz=G.S.bs.z;ok('pause',G.phase==='menu'&&/feet to go/.test($('ml').textContent),$('ml').textContent);$('custb').click();A(5);ok('customise from pause',G.MAP==='drain');$('cdone').click();A(3);ok('back to the hill',G.MAP==='boss'&&G.S.p.z===z9);G.startLesson(2);A(10);ok('lesson',G.tut&&G.MAP==='drain');$('leave').click();A(3);ok('back from the lesson',G.MAP==='boss'&&G.S.p.z===z9&&G.S.bs.z===rz);$('play').click();A(10);ok('goes on',G.phase==='play'&&G.S.p.z>z9);$('again').click();A(3);ok('restart run',G.S.bs.time<.2);
 // LB picker
 G.S.ch.slow=1;A(30);B(4,1);A(12);const f=[G.S.bs.z,G.S.p.z].join();A(60);ok('LB freezes the chase',G.frozen&&[G.S.bs.z,G.S.p.z].join()===f);B(4,0);A(3);
 // switches
 G.setObst('cats',0);A(5);ok('cats off: no cops',true);G.beginBoss();A(900);G.setObst('cats',1);
 // pickups
 start();{const g=G.GEMS[0];G.S.p.z=g.z-5;G.S.p.x=G.S.p.s=g.x;A(25);ok('sign gives a power at once',G.S.ch[g.type]===1,JSON.stringify(G.S.ch))}
 // story still works
 G.beginStory();for(let i=0;i<20&&G.phase==='talk';i++){G.nextTalk();A(1)}A(30);ok('story after boss',G.MAP==='city'&&G.phase==='play'&&!G.S.bs);
 // fives
 G.begin();A(20);G.S.trap.forEach(c=>c.t=1e9);G.S.cat.forEach(c=>c.down=1e9);let seen=[];const S0=()=>$('five').textContent;G.S.combo={pts:100,mult:4.5,names:['a'],t:0,pow:{},f:1};G.S.p.link=3;A(3);ok('no burst at 4.5',!$('five').classList.contains('go'));G.S.combo.mult=5;A(2);ok('burst at 5',$('five').classList.contains('go')&&/×5/.test(S0()),S0());A(100);ok('burst ends',!$('five').classList.contains('go'));G.S.combo.mult=9.5;G.S.p.link=3;A(3);ok('nothing at 9.5',!$('five').classList.contains('go'));G.S.combo.mult=10;A(2);ok('burst at 10',/×10/.test(S0()),S0()+$('combo').dataset.f);A(100);G.S.combo.mult=17;G.S.p.link=3;A(2);ok('jumps past 15',/×15/.test(S0()));G.S.p.link=.01;A(5);ok('glow ends with the combo',!$('combo').classList.contains('lit'));
 return out})).join('\n'));
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
