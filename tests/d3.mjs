// two players: the battle, reunite, coming back to the one player modes
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__norender=true;A(5)});
await show(pg,()=>{ // battle
 join('drain','battle');A(60);const c0=G.duo.clock;ok('clock runs',Math.abs(c0-119)<.1,c0.toFixed(2));ok('both see the clock',[...document.querySelectorAll('.pane')].map(e=>txt(e.querySelector('#score'))).join(' | '));
 T(0,9);A(60);ok('pause stops it',Math.abs(G.duo.clock-c0)<.2,G.duo.clock.toFixed(2));T(0,9);
 P(0).ch.pause=1;B(0,4,1);T(0,3);B(0,4,0);const c1=G.duo.clock;A(60);ok('Pause power does not stop it',Math.abs(c1-G.duo.clock-1)<.05);P(0).pw.pause=.001;
 const c2=G.duo.clock;B(0,5,1);A(30);B(0,5,0);A(3);ok('rewind does not turn it back',G.duo.clock<c2-.5);
 // time runs out: player 1 in a combo in the air, player 2 just rolling
 P(0).score=1000;P(1).score=5000;G.duo.clock=.02;Object.assign(P(0).p,{st:'air',y:9,vy:7,vx:0,vz:6,x:6,s:6,z:4,air:.1});T(0,2,1);const cm=!!P(0).combo;A(6);
 ok('time up',G.duo.clock===0&&cm&&G.duo.done[1]===0||G.duo.done[1]===1,JSON.stringify(G.duo.done)+' over '+G.duo.over.toFixed(2));A(12);ok('player 2 done, player 1 may land',G.duo.done[1]===1&&G.duo.done[0]===0&&G.phase==='play');
 const s2=P(1).score;T(1,2);T(1,7);ok('player 2 cannot score any more',!P(1).combo&&P(1).score===s2);A(110);const h=[...document.querySelectorAll('.pane')].map(e=>txt(e.querySelector('#hint')));
 let n=0;while(G.phase==='play'&&n++<60)A(10);ok('ends',G.phase==='menu',`${n} ${txt($('mt'))} / ${txt($('ml'))} / ${txt($('play'))}`);ok('last combo counted',G.duo.final[0]>1000&&G.duo.wins[1]===1,JSON.stringify([G.duo.final,G.duo.wins,h]));
 T(1,9);ok('Start on results is no way back into the finished round',G.phase==='menu'||G.duo.clock>100,G.phase+' '+G.duo.clock);
 if(G.phase==='menu')$('play').click();A(3);ok('rematch: fresh round, rounds kept',G.phase==='play'&&G.duo.clock>119&&P(0).score===0&&P(1).score===0&&G.duo.wins.join()==='0,1'&&G.duo.done.join()==='0,0',JSON.stringify([G.duo.clock,G.duo.wins,G.duo.dev]));
 // tie, and a combo that never ends
 G.duo.clock=.01;P(0).score=P(1).score=700;A(2);A(150);ok('tie',/tie/.test(txt($('mt')))&&G.duo.wins.join()==='0,1',txt($('mt'))+' '+txt($('ml')));$('play').click();A(3);
 A(60);G.duo.clock=.5;T(1,7);let k=0;const mn=!!P(1).p.manual;for(let i=0;i<1300&&G.phase==='play';i++){P(1).p.bal=0;P(1).p.balv=0;if(P(1).p.vz<8)P(1).p.vz=8;A(1);k++}ok('manual held',mn);ok('endless combo is cut off',G.phase==='menu'&&k<1200,(k/60).toFixed(1)+' s '+txt($('ml')));
 $('homeb').click();A(5);ok('main menu',!G.duo&&!document.body.classList.contains('duo')&&vis($('storyb'))&&G.phase==='menu',document.body.className);
 return done()});
await show(pg,()=>{ // jump to the other rat
 join();X(0,0,-1);for(let i=0;i<6;i++){T(0,2);A(20)}const d=()=>Math.hypot(P(0).p.x-P(1).p.x,((P(0).p.z-P(1).p.z)%280+420)%280-140);const far=d();A(20);const h=[...document.querySelectorAll('.pane')].map(e=>txt(e.querySelector('#hint')));T(1,8);A(2);ok('Back brings player 2 over',far>20&&d()<7,`${far.toFixed(0)} -> ${d().toFixed(1)}`);ok('at speed, no lesson skipped',Math.hypot(P(1).p.vs,P(1).p.vz)>6&&P(1).p.st==='ground');X(0,0,0);A(60);ok('no fall',P(1).p.st!=='bail',P(1).p.st);
 return done()});
await show(pg,()=>{ // every ordinary mode afterwards
 G.goHome();A(5);const nothing=()=>!G.duo&&!document.body.classList.contains('duo')&&getComputedStyle(document.querySelector('.pane')).display==='none'&&getComputedStyle($('score')).display!=='none';
 $('storyb').click();A(5);ok('story',G.phase!=='menu'&&nothing()&&G.inCity?.()!==false,document.body.className);T(0,9);$('homeb').click();A(5);
 $('bossb').click();A(5);ok('boss',nothing()&&G.phase!=='menu',document.body.className);T(0,9);A(2);if(vis($('homeb')))$('homeb').click();A(5);
 $('tutb').click();A(3);$('lessons').querySelector('button').click();A(5);ok('tutorial',nothing()&&G.phase!=='menu',document.body.className);T(0,9);A(2);$('leave').click();A(3);$('homeb').click();A(5);
 $('play').click();A(5);ok('free skate',nothing()&&G.phase==='play',document.body.className);const z=G.S.p.z;T(1,2);A(20);ok('controller 2 works in one player too',Math.hypot(G.S.p.vs,G.S.p.vz)>10,Math.hypot(G.S.p.vs,G.S.p.vz).toFixed(1));T(0,9);
 $('homeb').click();A(5);T(0,0);A(3);ok('menu still takes a controller',G.phase!=='menu'||document.activeElement!==document.body,G.phase+' '+document.activeElement.id);
 return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
