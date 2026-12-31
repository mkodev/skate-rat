import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const mode=process.argv[2];const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
await pg.evaluate(()=>{window.at=(n,v,o={})=>{const G=__game,L=G.LINES[n],d=o.d||1;H.go(2,0);Object.assign(G.S.p,{x:L.x,s:L.y?18.854+4:L.x,z:(d>0?L.z0-10:L.z1+10),vz:v*d,vs:0,y:L.y});if(L.y)G.S.p.s=11+5*Math.PI/2+L.x-16;G.S.p.s+=o.off||0;G.S.p.x+=o.off||0;G.view.a=d>0?0:Math.PI;G.stick(0,0)}});
if(mode==='logic')await pg.evaluate(()=>{const G=__game;
 for(let n=0;n<3;n++)for(const d of [1,-1])for(const v of [8,13.5,22]){at(n,v,{d});if(n===1&&d<0)G.S.p.z=G.LINES[1].z1+3;const seq=[];let my=0,bad=0;let lz=G.S.p.z,ly=G.S.p.y;for(let i=0;i<120*12;i++){H.auto();H.one();const p=G.S.p;const j=Math.hypot(p.z-lz,p.y-ly);if(p.st==='grind'&&j>.45)bad=Math.max(bad,j);lz=p.z;ly=p.y;if(seq.at(-1)!==p.st)seq.push(p.st);my=Math.max(my,p.y);if(seq.length>2&&p.st==='ground')break}
  H.note(`line${n} d${d} v${v} ${seq.join('>')} maxy ${my.toFixed(1)} jump ${bad.toFixed(2)} big ${G.S.big.toFixed(1)}`)}
 // offsets and angles for catching
 let r=[];for(const off of [-1.4,-1,-.5,.5,1,1.4]){at(0,13.5,{off});H.run(1.2);r.push(off+':'+G.S.p.st)}log.push('offsets '+r.join(' '));
 r=[];for(const hold of [.05,.3,.6]){at(0,13.5);H.run(.25);H.jump(hold);H.run(.6);r.push(hold+':'+G.S.p.st+' y'+G.S.p.y.toFixed(1))}log.push('ollie into post '+r.join(' '));
 r=[];for(const w of [.5,.75,.9]){at(0,13.5);H.run(w);const y0=G.S.p.y,s0=G.S.p.st;H.jump(.1);let m=0;for(let i=0;i<360&&G.S.p.st==='air';i++){m=Math.max(m,G.S.p.y);H.one()}r.push(`${w}: ${s0} y${y0.toFixed(1)} up ${m.toFixed(1)} -> ${G.S.p.st} y${G.S.p.y.toFixed(1)}`)}log.push('jump off post '+r.join(' | '));
 // no-balance player on wire without cheese pickup
 let f=0;for(let k=0;k<20;k++){at(0,13.5);G.S.chz[0]=99;let bl=0;for(let i=0;i<120*9;i++){H.auto();H.one();if(G.S.p.st==='bail'){bl=1;break}}f+=bl}log.push('falls with steady balance, no cheese '+f+'/20');
 f=0;for(let k=0;k<20;k++){at(0,13.5);G.S.chz[0]=99;let bl=0;for(let i=0;i<120*9;i++){G.stick(0,0);H.one();if(G.S.p.st==='bail'){bl=1;break}}f+=bl}log.push('falls hands off, no cheese '+f+'/20');
 // powers free
 at(0,13.5);G.S.big=10;for(const k of ['slow','pause','forward'])H.tap(k);H.note('all powers');H.run(3);G.S.big=10;H.run(5.5);H.tap('slow');H.note('again');H.run(5);H.note('after');
 // crash test in the cheese: random play aimed at everything
 let bails=0,why={};const keys=['left','right','up','down','jump','flip','grab','grind','manual','shift','slow','pause','forward'];
 for(let k=0;k<12;k++){H.go(Math.random()*280,Math.random()*20-10);for(let n=0;n<120*25;n++){G.S.big=9;G.S.clock=99;if(n%8===0){const q=keys[Math.floor(Math.random()*keys.length)];Math.random()<.5?G.press(q):G.release(q)}if(n%50===0)G.stick(Math.random()*2-1,Math.random()*1.6-.6);G.step(1/120);if(G.S.p.st==='bail'){bails++;why[G.S.p.why]=1;break}if(!Number.isFinite(G.S.p.y)||G.S.p.y>40||G.S.p.y<-.5){why['bad '+G.S.p.y]=1;break}}for(const q of keys)G.release(q)}log.push('cheese falls '+bails+' '+JSON.stringify(why));
 H.go(210,0);G.S.big=9;G.S.p.vz=14;H.run(1.2,0);H.note('fan with cheese');H.go(78,-5);G.S.big=9;H.run(1.2,-5);H.note('cat');H.run(1);H.note('cat bank');
 // cheese runs out mid wire
 at(0,9);H.run(1.6);G.S.chz[0]=99;G.S.big=.1;H.run(2);H.note('ran out on wire');
});
else{await pg.evaluate(()=>{__quiet=false;window.A=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);__game.advance(1/60)}}});
 const n=+(process.argv[3]||0),va=process.argv[4];await pg.evaluate(([n,va])=>{at(n,13.5);window.F=()=>{H.auto();if(va)__game.view.a=+va};A(20,F)},[n,va]);
 for(let i=0;i<9;i++){await pg.evaluate(i=>A(i<4?12:26,F),i);await pg.screenshot({path:`L${n}${va?'v':''}${i}.png`})}}
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
