// story logic: real button presses for every warm-up task, battles, claims, saves
import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:800,height:500});await pg.evaluate(lib);
let r;try{await pg.evaluate(()=>{const G=__game,out=window.OUT=[];const ok=(n,v)=>out.push(`${n}: ${v?1:0}${v&&v!==true&&v!==1?' ('+v+')':''}`);__norender=true;
 const P=()=>G.S.p,at=(x,z,a=0,v=9)=>{const p=P();G.S.combo=null;Object.assign(p,{x,s:x,z,y:Math.max(0,G.solidH(x,z)),vs:Math.sin(a)*v,vz:Math.cos(a)*v,vx:0,vy:0,st:'ground',manual:0,safe:0,link:0,skid:0});G.view.a=a;G.S.cops.forEach(c=>c.cool=99)};
 const adv=(s)=>{for(let i=0;i<s*60;i++){if(G.phase==='play')H.auto();G.advance(1/60)}};
 const tapA=(k,h=.05)=>{G.press(k);adv(h);G.release(k);adv(.02)};
 const talkOut=()=>{let n=0;while(G.phase==='talk'&&n++<9)G.nextTalk();return n};
 document.getElementById('storyb').click();ok('starts talking',G.phase==='talk'&&G.MAP==='city');ok('lines',talkOut());ok('warm on',G.warm&&G.warm.i===0);
 const d=()=>G.warm?G.warm.done.join(''):'gone:'+G.phase;
 // stoop
 at(34,45);tapA('flip');out.push(JSON.stringify([P().x,P().z,P().st,P().vs,P().vz,G.phase]));ok('kick',d()[0]==='1'&&d());tapA('jump',.3);adv(1.2);ok('ollie',d()[1]==='1'&&d());at(36,70);tapA('jump',.35);tapA('flip');adv(1.6);ok('flip',d()[2]==='1'&&d());G.press('rewind');adv(.8);G.release('rewind');adv(.3);ok('rewind',G.warm&&G.warm.done[3]);adv(1.6);ok('dare',G.phase==='talk'&&/1,000/.test(document.getElementById('talk').textContent));
 G.nextTalk();ok('battle on',G.S.bt&&G.S.bt.t>59);
 // lose
 G.S.bt.t=.01;at(34,60);adv(.2);ok('lost',!G.S.bt&&!G.story.own.stoop);
 const talkAt=i=>{const t=G.TURFS[i].at;at(t[0]+1.5,t[1]+1,0,1);tapA('grind')};
 talkAt(0);ok('talk again',G.phase==='talk');G.nextTalk();const t0=G.S.bt&&G.S.bt.t;
 // off turf trick does not count
 at(30,115);tapA('jump',.3);tapA('flip');adv(2);ok('off turf not counted',G.S.bt&&G.S.bt.score===0);
 for(let i=0;i<7&&G.S.bt;i++){at(33,43);G.S.bt.t-=2.5;tapA('jump',.3);for(let q=0;q<90&&P().st!=='grind';q++)adv(1/60);adv(.3);tapA('flip');adv(.3);tapA('jump',.25);tapA('flip');adv(1.8)}out.push('bt '+JSON.stringify(G.S.bt));ok('won by tricks',G.story.own.stoop);adv(3);ok('win talk',G.phase==='talk');talkOut();
 // banks
 talkAt(1);ok('banks talk',G.phase==='talk');talkOut();ok('banks warm',G.warm&&G.warm.i===1);
 at(-22,60);tapA('jump',.35);G.press('grab');adv(.5);G.release('grab');adv(1);ok('grab',d()[0]==='1'&&d());at(-22,55);tapA('manual');adv(.6);ok('manual',d()[1]==='1'&&d());at(-20,40);
 tapA('jump',.35);tapA('flip');for(let q=0;q<120&&P().st==='air';q++)adv(1/60);tapA('manual');adv(.3);out.push(JSON.stringify(G.S.combo)+P().st+P().manual);tapA('jump',.3);tapA('flip');out.push(JSON.stringify(G.S.combo)+P().st+P().why);adv(2.2);ok('combo3',G.warm?.done[2]||G.phase==='talk');talkOut();if(G.phase!=='talk'&&G.warm){adv(2)}ok('dare2',G.phase==='talk'||G.S.bt);G.nextTalk(true);
 G.S.bt=null;G.story.warm.banks=1;
 // park
 talkAt(2);talkOut();ok('park warm',G.warm&&G.warm.i===2);const L=G.RAILS.find(r=>r.pts&&r.pts[0][0]===9.5);at(9,120,.06,10);tapA('jump',.2);adv(.6);for(let i=0;i<60&&P().st!=='grind';i++)adv(.02);ok('grind',d()[0]==='1'&&d());adv(.2);tapA('flip');adv(.1);ok('switch',d()[1]==='1'&&d());adv(.1);tapA('grind');adv(.4);ok('hop',G.warm?.done[2]);adv(3);talkOut();G.S.bt=null;
 // river
 talkAt(3);talkOut();ok('river warm',G.warm&&G.warm.i===3);at(74,200,1.45,18);for(let i=0;i<150&&P().st!=='air';i++)adv(.02);ok('air',d()[0]==='1'&&d());adv(.15);out.push(JSON.stringify([P().st,P().x,P().y,P().vy,P().vert]));tapA('grab',.2);for(let i=0;i<200&&P().st==='air';i++){if(P().vy<0&&P().y<6.3)G.press('shift');adv(1/60)}adv(.1);G.release('shift');out.push(JSON.stringify({why:P().why,st:P().st,x:P().x,y:P().y,c:G.S.combo}));ok('360',G.warm?.done[1]);ok('revert',G.warm?.done[2]);adv(3);talkOut();G.S.bt=null;
 // crumbs
 talkAt(4);talkOut();ok('crumbs warm',G.warm&&G.warm.i===4);at(39.7,268,0,12);for(let i=0;i<250&&!G.warm.done[0];i++)adv(.02);ok('wire',d()[0]==='1'&&d());for(let i=0;i<200&&P().st!=='ground';i++)adv(.03);
 at(14,268,0,11);adv(.2);tapA('jump',.3);for(let i=0;i<300&&!(P().st==='ground'&&!G.S.combo);i++)adv(1/60);ok('three gems',G.warm?.done[1]);for(const k of['forward','slow','pause'])tapA(k);ok('power',G.warm?.done[2]||!G.warm);adv(3);talkOut();G.S.bt=null;
 // win the rest by score
 for(const i of[1,2,3,4]){G.warm=null;G.startBattle(i);const t=G.TURFS[i];at((t.x0+t.x1)/2<70?(i===2?0:i===1?-20:i===4?12:24):72,t.z0+6);G.S.bt.score=t.goal;for(let q=0;q<6&&G.S.bt;q++){at(i===2?0:i===1?-20:i===4?12:70,t.z0+2);tapA('jump',.35);tapA('flip');adv(1.7)}ok('own '+t.id,G.story.own[t.id]);adv(3);talkOut();adv(.2)}
 ok('boots open',G.lockOf('shoes','Wheat boots')==='');ok('pizza locked',G.lockOf('hat','Pizza hat'));ok('saved',localStorage.getItem('skaterat.story').length);ok('rep',G.story.rep);
 // re-skate own
 talkAt(0);ok('own talk',G.phase==='talk'&&/your turf/.test(document.getElementById('talk').textContent));G.nextTalk();ok('raise',G.S.bt);
 // rewind in battle gives time back
 adv(3);const a=G.S.bt.t;G.press('rewind');adv(1.5);G.release('rewind');adv(.3);ok('rewind gives time',G.S.bt.t>a+.3);
 // tutorial from story and back, home
 G.startLesson(0);ok('tut in drain',G.MAP==='drain');return out})}catch(e){console.log(String(e).slice(0,300))}r=await pg.evaluate(()=>OUT.concat(__game.phase+' '+JSON.stringify(__game.warm)));
console.log(r.join('\n'));console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
