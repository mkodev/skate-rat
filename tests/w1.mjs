import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;const sp=()=>Math.hypot(G.S.p.vs,G.S.p.vz)*2.237;
 H.go(16,-8);H.run(1.5,-8);const o=[sp().toFixed(0)];for(let i=0;i<4;i++){H.tap('flip');o.push(sp().toFixed(0));H.run(.4,-8)}log.push('mph cruise then pushes: '+o.join(' '));
 for(const [k,d] of [['slow'],['pause'],['forward']]){H.go(4,-9);G.S.ch[k]=1;H.tap(k);let t=0;while(G.S.pw[k]>0&&t<2000){H.one();t++}log.push(k+' lasts '+(t/120).toFixed(1))}
 H.go(16,-8);G.S.ch.forward=1;H.tap('forward');for(let i=0;i<3;i++){H.tap('flip');H.run(.4,-8)}log.push('ff + push mph '+sp().toFixed(0));
 // choose gems on the first rail: tap-on, hop the middle gem, across entry speeds
 for(const v of [13.5,18,22]){let best=0;for(const d of [26,27,28,29,30])for(const h of [.05,.12,.2,.3,.4]){H.go(5);G.S.p.vz=v;H.jump(.1,0);H.run(1,0,s=>s.p.st==='grind');if(G.S.p.st!=='grind')continue;G.S.p.rv=v;H.run(2,0,s=>s.p.z>d-h*v);H.jump(h,0);H.run(1.5,0,s=>s.p.st!=='air');H.run(3,0,s=>s.p.st!=='grind');const n=G.S.tray.filter(q=>q==='pause').length;if(!G.S.tray.includes('forward'))best=Math.max(best,n)}log.push('speed '+v+': pauses while skipping the orange gem '+best)}
 // water jet to high pipe
 H.go(60,-5);H.run(3,-5,s=>s.p.z>66);G.S.ch.pause=1;H.tap('pause');let ok='';for(const z of [68,69,70,71,72]){H.go(55,-5);H.run(3,-5,s=>s.p.z>z-3);G.S.ch.pause=1;H.tap('pause');H.jump(.15,-5);H.run(1.2,-5,s=>s.p.st==='grind');H.run(4,0,s=>s.p.z>140||s.p.st!=='grind');ok+=G.S.combo?.names.join('+')+' z'+G.S.p.z.toFixed(0)+' | '}log.push(ok);
 // skate up to edge from the middle with each tool
 for(const pu of [0,1,2]){H.go(20,0);for(let i=0;i<20;i++){H.dir(Math.PI/2);H.one()}for(let i=0;i<pu;i++){H.tap('flip');for(let j=0;j<46&&G.S.p.st==='ground';j++){H.dir(Math.PI/2);H.one()}}let my=0;for(let i=0;i<500&&!(my&&G.S.p.st==='ground');i++){if(G.S.p.st==='ground')H.dir(Math.PI/2);H.one();if(G.S.p.st==='air')my=Math.max(my,G.S.p.y)}log.push('ramp air pushes '+pu+' peak above edge '+(my-5).toFixed(1))}});
await pg.evaluate(()=>{const G=__game;__quiet=false;H.go(150,-8);for(let i=0;i<3;i++){H.tap('flip');for(let j=0;j<22;j++){H.dir(0);G.advance(1/60)}}});await pg.screenshot({path:'w.png'});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
