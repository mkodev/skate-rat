import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:640,height:400});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;
 for(const v of [12,13.5,18,22])for(const sl of [0,1]){let ok=0;for(let i=0;i<48;i++){H.go(209,1.8);G.S.p.vz=v;G.S.fan+=i*.131;G.S.ch.slow=1;if(sl)H.tap('slow');for(let k=0;k<400&&G.S.p.st!=='bail'&&G.S.p.z<222;k++){H.auto(1.8);G.S.p.vz=v;H.one()}if(G.S.p.st!=='bail')ok++}log.push(`fan v${v} slow${sl}: ${ok}/48`)}
 for(const v of [13.5,16]){let best=0,wins=0,tot=0;for(const d of [26,27,28,29,30])for(const h of [.1,.2,.3,.4]){H.go(9);G.S.p.vz=v;H.jump(.1,0);H.run(1,0,s=>s.p.st==='grind');if(G.S.p.st!=='grind')continue;tot++;G.S.p.rv=v;H.run(2,0,s=>s.p.z>d-h*v);H.jump(h,0);H.run(1.5,0,s=>s.p.st!=='air');H.run(3,0,s=>s.p.st!=='grind');const n=G.S.tray.filter(q=>q==='pause').length;if(!G.S.tray.includes('forward')&&n>=3){wins++;best=Math.max(best,n)}}log.push(`gems v${v}: best ${best}, ${wins}/${tot} timings work`)}});
console.log((await pg.evaluate(()=>log)).join('\n'));await b.close();
