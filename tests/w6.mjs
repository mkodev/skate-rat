import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg}=await open({width:600,height:400});await pg.evaluate(lib);
console.log(await pg.evaluate(()=>{const G=__game,o=[];__norender=true;
 for(const pre of ['none','shift','manual','flip','grind','rewindtap','jumptap'])for(const gap of [.03,.2,.5]){H.go(8,-6);G.S.p.vz=13.5;const names=[];
  if(pre==='rewindtap'){H.run(1);G.press('rewind');H.run(.2);G.release('rewind');H.run(.4)}
  else if(pre==='jumptap'){H.jump(.1);H.run(1.2,undefined,s=>s.p.st==='ground')}
  else if(pre!=='none')G.press(pre);
  H.run(gap);const st=G.S.p.st+(G.S.p.manual?'/man':'');G.press('grab');let hit=0;const tr=[];for(let i=0;i<60;i++){H.one();const p=G.S.p;if(p.flipKind===5&&p.flip>0)hit=1;const q=p.st+(p.manual?'/m':'')+(p.ff>0?'/ff':'')+(p.grab>0?'/grab':'');if(tr.at(-1)!==q)tr.push(q)}G.release('grab');if(pre!=='none')G.release(pre);o.push(`${pre} ${gap}: ${hit?'FLIP':'----'} from ${st} ${tr.join('>')}`)}
 return o.join('\n')}));await b.close();
