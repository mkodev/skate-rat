import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const N=+process.argv[2],size=[{width:900,height:560},{width:1366,height:700}][N];
const {b,pg,errs}=await open(size);await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;__quiet=false;H.go(8);H.jump(.12,0);H.run(1.5,0,s=>s.p.st==='grind');for(let i=0;i<5;i++){H.tap('flip');for(let j=0;j<20;j++){H.auto();G.advance(1/60)}}G.press('jump');for(let j=0;j<12;j++){H.auto();G.advance(1/60)}});await pg.screenshot({path:`h${N}.png`});
await pg.evaluate(()=>{const G=__game;G.release('jump');H.go(200,-8);G.S.score=5;for(let j=0;j<30;j++){G.advance(1/60)}G.press('jump');for(let j=0;j<8;j++)G.advance(1/60);G.release('jump');for(let j=0;j<8;j++)G.advance(1/60);H.tap('flip');for(let j=0;j<60&&G.S.p.st==='air';j++){if(j==24){G.press('manual')}G.advance(1/60)}for(let j=0;j<14;j++){H.auto();G.advance(1/60)}H.note('man')});await pg.screenshot({path:`i${N}.png`});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
