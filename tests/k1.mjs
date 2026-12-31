import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const mode=process.argv[2]||'logic';const {b,pg,errs}=await open({width:1280,height:760});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;H.one=()=>G.advance(1/120);
 // plays each lesson with the inputs its text asks for
 const P=()=>G.S.p,D=()=>G.tut&&G.tut.done.every(Boolean);const wait=(s,f)=>{for(let i=0;i<s*120;i++){if(f&&f())return true;if(P().st==='grind'||(P().st==='ground'&&P().manual))H.auto();H.one()}return false};
 const tap=(k,s=.05)=>{G.press(k);wait(s);G.release(k);H.one()},st=(x,y)=>G.stick(x,y),up=()=>{st(0,1)};
 const jump=h=>{G.press('jump');wait(h);G.release('jump');H.one()};
 const dz2=()=>120-P().z;window.PLAY={
  steer(){up();wait(3.5)},push(){up();tap('flip');wait(.6);tap('flip');wait(.6);tap('flip');wait(.6);tap('flip');wait(.5)},
  ollie(){tap('jump');wait(1);jump(.8);wait(1)},flip(){jump(.4);wait(.1);tap('flip');wait(1.5);jump(.4);G.press('right');wait(.1);tap('flip');G.release('right');wait(1)},
  grab(){jump(.6);wait(.1);tap('grab',.4);wait(1.5);jump(.6);G.press('left');wait(.1);tap('grab',.3);G.release('left');wait(1)},
  spin(){jump(.7);st(1,0);wait(.45);st(0,0);wait(1.2)},finger(){tap('grab');wait(1)},varial(){tap('grind');wait(.06);tap('grab');wait(1)},turn(){tap('grind');wait(.4);tap('manual');wait(.7);tap('grind');wait(1)},
  popshove(){up();wait(.3);G.press('jump');G.press('flip');wait(.05);G.release('jump');G.release('flip');wait(1.2);G.press('jump');wait(.3);G.release('jump');wait(.1);G.press('jump');G.press('flip');wait(.05);G.release('jump');G.release('flip');wait(1.6);tap('manual');wait(.6);G.press('jump');wait(.03);G.press('flip');wait(.05);G.release('jump');G.release('flip');wait(1.2)},
  manual(){tap('manual');wait(.6);tap('manual');wait(.6);tap('manual');wait(1)},
  combo(){jump(.4);wait(.1);tap('flip');wait(2,()=>P().st==='ground');tap('manual');wait(.4);jump(.3);wait(.1);tap('flip');wait(2)},
  rewind(){up();wait(4);tap('rewind',1.2);wait(1)},
  rail(){st(0,0);wait(2,()=>P().z>12);jump(.12);wait(1.5,()=>P().st==='grind');wait(.3);tap('flip');wait(1)},
  hop(){st(0,0);wait(3,()=>P().z>91);jump(.05);wait(1,()=>P().st==='grind');wait(.15);tap('grind');wait(1.5)},
  dark(){st(0,0);wait(2,()=>P().z>12);jump(.12);wait(1.5,()=>P().st==='grind');wait(.2);tap('grab');wait(.5);jump(.1);wait(1.5)},
  post(){st(0,0);wait(4,D)},
  air(){st(0,0);wait(3,()=>P().st==='air');wait(.1);tap('grab');wait(3,()=>P().st==='ground');tap('shift');wait(1)},
  over(){G.press('shift');wait(3,()=>P().st==='air');wait(2,()=>P().st==='ground');G.release('shift');G.view.a=-Math.PI/2;up();wait(4,()=>Math.abs(P().s)<16+3.854+1);tap('grab');wait(1)},
  invert(){st(0,0);wait(3,()=>P().s>15);G.press('grab');G.press('grind');wait(.9);tap('flip');wait(.6);G.release('grab');G.release('grind');wait(1)},
  wall(){st(0,0);wait(3,()=>P().z>116.5);tap('jump');wait(.06);tap('grind');wait(.6);G.press('jump');wait(.3);G.release('jump');wait(1)},
  lip(){st(0,0);wait(3,()=>P().s>17);G.press('grind');wait(.7);G.release('grind');wait(.03);G.press('down');G.press('grind');wait(.4);G.release('down');G.release('grind');wait(1)},
  coping(){st(0,0);wait(3,()=>P().st==='air');G.press('grind');wait(1);G.release('grind');wait(.5)},
  gems(){st(0,0);wait(2,()=>P().z>12);jump(.12);wait(1.5,()=>P().st==='grind');wait(9,()=>P().st!=='grind');wait(2,D)},
  slow(){up();wait(.9);tap('slow');wait(4,()=>D()||!G.tut.done[0])},
  pause(){st(0,1);wait(2,()=>P().z>67);tap('pause');jump(.05);wait(1.5)},
  forward(){up();tap('forward');tap('flip');wait(.5);tap('flip');wait(.5);tap('flip');wait(.5)},
  cheese(){st(0,0);wait(6,()=>G.S.big>0);tap('slow');wait(.5)},
  traps(){st(0,1);wait(3,()=>P().z>29);jump(.12);wait(1)},smash(){up();wait(6,D)},
  revsmash(){const c=()=>H.dir(Math.atan2(G.S.cat[1].x-P().x,5));for(let i=0;i<120*3&&!D();i++){c();if(dz2()<3.5&&!(P().gt>0))tap('grind',.02);H.one()}},
  cats(){wait(.35);const c=()=>H.dir(Math.atan2(G.S.cat[1].x-P().x,8));for(let i=0;i<120*3&&!D();i++){if(P().st==='ground')c();const d=120-P().z;if(P().st==='ground'&&d<5.6&&!G.S.p.charge){G.press('jump');H.one();G.release('jump')}H.one()}},
 };
 window.lesson=(id,tries=6)=>{const i=G.LESSONS.findIndex(l=>l.id===id);G.startLesson(i);for(let n=1;n<=tries;n++){PLAY[id]();for(const k of ['jump','flip','grab','shift','grind','rewind','left','right'])G.release(k);if(!G.tut||G.tut.i!==i||D())return n;
   for(let j=0;j<120*5&&P().st==='bail';j++)H.one();if(G.tut.i!==i)return n;const keep=[...G.tut.done];G.startLesson(i);G.tut.done=keep}return 'NO '+JSON.stringify(G.tut.done)+' '+P().st}});
if(mode==='logic'){const r=await pg.evaluate(()=>{const G=__game;const o=[];for(const l of G.LESSONS)o.push(l.id+': '+lesson(l.id));
 // auto advance, and the last lesson ends in the menu
 G.startLesson(3);G.tut.done=G.tut.done.map(()=>1);for(let i=0;i<120*2.2;i++)H.one();o.push('advance to '+G.LESSONS[G.tut.i].id);
 G.startLesson(G.LESSONS.length-1);G.tut.done=[1];for(let i=0;i<120*2.2;i++)H.one();o.push('end: '+[!!G.tut,G.phase,mt.textContent,ml.textContent,play.textContent].join(' | '));return o});console.log(r.join('\n'));
 // a paused run comes back untouched
 console.log(await pg.evaluate(()=>{const G=__game,K=c=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));dispatchEvent(new KeyboardEvent('keyup',{code:c}))};play.click();for(let i=0;i<300;i++)H.one();G.S.score=777;const a=JSON.stringify([G.S.clock,G.S.p.z,G.S.score,G.hist.length]);K('KeyP');const m1=[mt.textContent,again.hidden,skip.hidden,leave.hidden,tutb.textContent];tutb.click();const n=llist.querySelectorAll('button').length;llist.querySelectorAll('button')[4].click();const id=G.LESSONS[G.tut.i].id;for(let i=0;i<200;i++)H.one();K('KeyN');const id2=G.LESSONS[G.tut.i].id;K('KeyP');const m2=[mt.textContent,ml.textContent,again.hidden,skip.hidden,leave.hidden,tutb.textContent,play.textContent];play.click();const ph=G.phase;K('KeyP');leave.click();const b=JSON.stringify([G.S.clock,G.S.p.z,G.S.score,G.hist.length]);const m3=[mt.textContent,play.textContent,G.phase,again.hidden];play.click();for(let i=0;i<60;i++)H.one();return JSON.stringify({m1,n,id,id2,m2,ph,same:a===b,a,m3,after:G.phase,clk:G.S.clock,goals:Object.keys(G.done)},null,1)}));
}else{
 await pg.evaluate(()=>{__quiet=false});const adv=n=>pg.evaluate(n=>{for(let i=0;i<n;i++)__game.advance(1/60)},n);
 await pg.click('#play');await adv(90);await pg.keyboard.press('KeyP');await adv(2);await pg.screenshot({path:'k_a.png'});await pg.click('#tutb');await adv(2);await pg.screenshot({path:'k_b.png'});
 await pg.evaluate(()=>{const G=__game;G.startLesson(14);for(let i=0;i<50;i++)G.advance(1/60)});await pg.screenshot({path:'k_c.png'});
 await pg.keyboard.press('KeyP');await adv(2);await pg.screenshot({path:'k_d.png'});
}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
