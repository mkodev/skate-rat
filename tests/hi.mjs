import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg}=await open({width:400,height:260});await pg.evaluate(lib);
console.log(await pg.evaluate(()=>{const G=__game,o=[];__norender=true;for(const [v,sl] of[[31,0],[47,0],[47,1]]){G.begin();const p=G.S.p;Object.assign(p,{x:0,s:0,z:30,vs:v,vz:1});G.S.pw.forward=v>40?5:0;G.S.pw.slow=sl?6:0;G.view.a=1.57;let t=0;for(let i=0;i<900;i++){G.stick(0,1);G.S.pw.slow=sl?6:0;G.advance(1/120);t=Math.max(t,G.S.p.y)}o.push(`v${v} slow${sl} top ${t.toFixed(0)}`)}return o.join('; ')}));await b.close();
