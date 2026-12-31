import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const mode=process.argv[2];const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
if(mode==='logic')await pg.evaluate(()=>{const G=__game;
 H.go(4,8.5);G.stick(0,1);const v=[];for(let i=0;i<5;i++){H.tap("flip");for(let q=0;q<50;q++){G.stick(0,1);H.one()}G.stick(0,1);v.push((Math.hypot(G.S.p.vs,G.S.p.vz)*2.237).toFixed(0))}log.push('kicks mph '+v.join(' '));
 G.S.ch.forward=1;H.tap('forward');H.tap('flip');H.run(.4,6);H.tap('flip');H.run(.2,6);log.push('with Fast Forward '+(Math.hypot(G.S.p.vs,G.S.p.vz)*2.237).toFixed(0));
 const tr=(i,o={})=>{const k=G.TRAPS[i];H.go(k.z-8,k.x+(o.dx||0));G.S.p.vz=o.v||13.5;G.S.cat.forEach(c=>c.down=99);if(o.big)G.S.big=9;if(o.ff)G.S.pw.forward=5;let mx=0;const sts={};for(let j=0;j<120*1.2;j++){if(o.jump!==undefined&&Math.abs(G.S.p.z-(k.z-o.jump))<.12&&G.S.p.st==='ground'){G.press('jump');H.one();G.release('jump')}G.stick(0,0);H.one();sts[G.S.p.st]=1}return Object.keys(sts)+' '+G.S.trap[i].how+' sc'+G.S.score+' v'+Math.hypot(G.S.p.vs,G.S.p.vz).toFixed(0)};
 for(let i=0;i<G.TRAPS.length;i++)log.push(`trap${i} roll: ${tr(i)} | side 1.3: ${tr(i,{dx:1.3})} | hop: ${tr(i,{jump:2.5})} | cheese: ${tr(i,{big:1})} | FF: ${tr(i,{ff:1})} | cheese 60mph: ${tr(i,{big:1,v:26.8})}`);
 const fan=(o)=>{H.go(206,o.x||0);G.S.p.vz=o.v;G.S.fan=o.f||0;if(o.big)G.S.big=9;if(o.slow)G.S.pw.slow=5;H.run(1.6);const a=G.S.p.st+(G.S.p.why?' '+G.S.p.why:'')+' down '+G.S.fanDown.toFixed(0)+' sc'+G.S.score;return a};
 log.push('fan cheese '+[13.5,26.8,40].map(v=>fan({v,big:1})).join(' | '));log.push('fan housing cheese '+fan({v:20,big:1,x:3.7})+' | none '+fan({v:20,x:3.7}));log.push('fan none '+fan({v:13.5}));let ok=0;for(let i=0;i<48;i++)if(/^ground down 0 sc[1-9]/.test(fan({v:13.5+i%3*4,slow:1,f:i*.13})))ok++;log.push('fan slowed '+ok+'/48');
 // fan comes back; rewind mends it
 fan({v:13.5,big:1});const d=G.S.fanDown;G.press('rewind');for(let i=0;i<70;i++)G.advance(1/120);G.release('rewind');for(let i=0;i<30;i++)G.advance(1/120);log.push(`rewind mends fan ${d.toFixed(1)} -> ${G.S.fanDown.toFixed(1)}`);
 // jump distances and the frozen water at 60
 H.go(4,6);G.S.p.vz=26.8;H.jump(.8);let z=G.S.p.z;H.run(3,undefined,s=>s.p.st==='ground');log.push('jump at 60 mph '+(G.S.p.z-z).toFixed(0)+' m');
 let up=0;for(const g of [1,-1]){H.go(28,0);Object.assign(G.S.p,{vs:g*26.8,vz:2});G.stick(0,0);let m=0,st={};for(let i=0;i<500;i++){H.one();m=Math.max(m,G.S.p.y);st[G.S.p.st]=1}log.push('ramp at 60 mph top '+m.toFixed(1)+' '+Object.keys(st))}
});
else{await pg.evaluate(()=>{__quiet=false;window.A=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);__game.advance(1/60)}}});let n=0;const s=async(fn)=>{await pg.evaluate(fn);await pg.screenshot({path:`X${n++}.png`})};
 await s(()=>{H.go(116,6);__game.S.p.vz=13.5;A(30)});await s(()=>{H.go(112,-3);__game.S.p.vz=20;A(35,()=>{__game.S.p.vz=20;H.dir(0)})});await s(()=>{H.go(108,-3);__game.S.p.vz=26.8;A(45,()=>{__game.S.p.vz=26.8;H.dir(0)})});
 await s(()=>{H.go(20,6.5);__game.S.p.vz=10;A(40)});await s(()=>{H.go(24,6.5);__game.S.p.vz=13.5;__game.S.big=9;A(43)});await s(()=>{H.go(24,6.5);__game.S.p.vz=13.5;A(60)});
 await s(()=>{H.go(205,0);__game.S.p.vz=20;__game.S.big=9;A(28)});await s(()=>A(10));await s(()=>{H.go(108,-3);__game.S.pw.forward=5;__game.S.p.vz=38;A(35,()=>{__game.S.p.vz=38;H.dir(0)});log.push(JSON.stringify(__game.fx))});}
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
