import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:1100,height:660});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;const rw=(hold)=>{const t=G.S.t,sc=G.S.score,c=G.S.clock;G.press('rewind');H.one();let i=0;while(G.phase==='rewind'&&i<1200){if(i++>hold*120)G.release('rewind');H.one()}G.release('rewind');log.push(`rewind hold ${hold}: back ${(t-G.S.t).toFixed(2)}s score ${sc}->${G.S.score} clock +${(G.S.clock-c).toFixed(2)}`)};
 H.go(4,-8);H.run(5,-8);H.run(5,-8);G.S.score=500;log.push("window had bail: "+(G.S.t-G.hist[0].t).toFixed(2));H.run(.2,-8);rw(5);rw(1);H.run(2,-8);rw(0);H.run(4,-8);rw(1)
 // bail tap
 H.go(170,1.8);H.run(6,1.8,s=>s.p.st==='bail');H.note('bail');H.run(.3);rw(0);H.note('after');
 // rail hop shows full arc
 H.go(8);H.jump(.12,0);H.run(1,0,s=>s.p.st==='grind');H.run(2,0,s=>s.p.z>22);G.press('jump');H.run(1,0,s=>s.p.z>27);G.release('jump');H.one();H.run(2,0,s=>s.p.st==='grind');H.note('back on')});
const shot=async(n,f)=>{await pg.evaluate(f);await pg.evaluate(()=>{__quiet=false;const s=__game.phase;for(let i=0;i<10;i++)__game.advance(1/60);__quiet=true});await pg.screenshot({path:n+'.png'})};
await pg.evaluate(()=>{__quiet=false;for(let i=0;i<3;i++)__game.advance(1/60);__quiet=true});
await shot('s1',()=>{const G=__game;H.go(40,5.5);for(let i=0;i<40;i++){G.step(1/120)}__quiet=false;for(let i=0;i<22;i++){H.dir(0);G.advance(1/30)}});
await shot('s2',()=>{const G=__game;H.go(226,-6);for(let i=0;i<24;i++){H.dir(1.2);G.advance(1/30)}G.S.ch.forward=1;G.press('forward');G.advance(1/60);G.release('forward');G.press('jump');G.S.tray=['forward','forward','slow'];for(let i=0;i<3;i++){H.dir(1.2);G.advance(1/30)}});
await shot('s3',()=>{const G=__game;G.release('jump');H.go(112,-3);for(let i=0;i<20;i++){H.dir(-1.2);G.advance(1/30)}});
await pg.evaluate(()=>{document.body.classList.remove('playing');document.getElementById('menu').classList.remove('in')});await pg.screenshot({path:'s4.png'});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
