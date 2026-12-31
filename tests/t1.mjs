import {open} from './shot.mjs';
const {b,pg,errs}=await open();
await pg.evaluate(()=>{for(let i=0;i<20;i++)__game.advance(.05)}); await pg.screenshot({path:'m.png'});
await pg.evaluate(()=>{document.getElementById('play').click()});
const log=await pg.evaluate(()=>{const G=__game,o=[];const run=s=>{for(let i=0;i<s*120;i++)G.step(1/120)};
 run(.3);G.press('jump');run(.4);G.release('jump');run(.25);G.press('grind');run(.3);G.release('grind');o.push(JSON.stringify(G.S.p));o.push(G.S.combo&&G.S.combo.names.join());G.advance(.05);for(let i=0;i<8;i++)G.advance(.03);return o});
console.log(log,errs); await pg.screenshot({path:'g.png'}); await b.close();
