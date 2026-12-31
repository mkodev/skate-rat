import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;window.mount=(z=10)=>{H.go(z);H.jump(.12,0);H.run(1.5,0,s=>s.p.st==='grind')};
 for(const key of ['pad','keys']){mount();const o=[];
  if(key==='keys'){for(let i=0;i<9&&G.S.p.st==='grind';i++){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ',bubbles:true}));H.one();dispatchEvent(new KeyboardEvent('keyup',{code:'KeyJ',bubbles:true}));H.run(.3)}}
  else for(let i=0;i<9&&G.S.p.st==='grind';i++){H.tap('flip');H.run(.3)}
  H.note(key)}
 // survival when switching the whole rail with a steady player, 60 rides; and mash without balancing
 let ok=0,mash=0,mul=[];for(let n=0;n<60;n++){mount();while(G.S.p.st==='grind'){H.tap('flip');H.run(.35,0,s=>s.p.st!=='grind')}if(G.S.p.st!=='bail')ok++;mul.push(G.S.combo?.mult||0);
  mount();while(G.S.p.st==='grind'){G.press('flip');G.stick(0,0);H.one();G.release('flip')}if(G.S.p.st!=='bail')mash++}
 log.push(`rides kept: balancing ${ok}/60, mashing hands-off ${mash}/60, mult max ${Math.max(...mul)}`);
 // hop after switching, push still works, rewind restores
 mount();H.tap('flip');H.run(.5);const gk=G.S.p.gk;H.tap('flip');H.run(.2);const g2=G.S.p.gk;G.press('rewind');H.run(.25);G.release('rewind');H.run(1,undefined,()=>G.phase==='play');log.push(`rewind grind ${gk}->${g2}->${G.S.p.gk}`);
 H.jump(.3);H.note('hop off');H.tap('flip');H.run(.05);log.push('air X: '+G.S.combo.names.at(-1))});
await pg.evaluate(()=>{__quiet=false});
for(let k=0;k<9;k++){await pg.evaluate(k=>{const G=__game;mount(12);G.S.p.gk=k;G.S.p.sw=0;for(let i=0;i<26;i++){H.auto();G.S.p.b=0;G.S.p.bv=0;G.view.a=.9;G.advance(1/60)}},k);await pg.screenshot({path:`k${k}.png`,clip:{x:270,y:130,width:360,height:300}})}
await pg.evaluate(()=>{const G=__game;mount(8);for(let i=0;i<9;i++){H.tap('flip');for(let j=0;j<18;j++){H.auto();G.S.p.b*=.8;G.advance(1/60)}}});await pg.screenshot({path:'k9.png'});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
