import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:640,height:400});await pg.evaluate(lib);
const T=async f=>{try{await pg.evaluate(f)}catch(e){console.log('ERR',String(e).slice(0,300))}};
await T(()=>{const G=__game;// jump heights
 for(const h of [.05,.2,.4,.6,.8,1.2]){H.go(16,-9.5);H.run(.3,-9.5);H.jump(h,-9.5);let m=0;while(G.S.p.st==='air'){m=Math.max(m,G.S.p.y);H.one()}log.push(`hold ${h}s -> height ${m.toFixed(2)}`)}});
await T(()=>{const G=__game;// all directions
 for(let k=0;k<8;k++){H.go(20,-7);const w=k*Math.PI/4;for(let i=0;i<150;i++){H.dir(w);H.one()}const p=G.S.p,h=Math.atan2(p.vs,p.vz);log.push(`aim ${k*45} -> heading ${(h*180/Math.PI).toFixed(0)} x=${p.x.toFixed(1)} v=${Math.hypot(p.vs,p.vz).toFixed(1)} ${p.st}`)}
 // hold the stick straight back for 3 s: should keep going that way
 H.go(200,-9);for(let i=0;i<360;i++){G.stick(0,-1);H.one()}H.note('stick back 3s');
 H.go(20,-7);G.stick(0,0);for(let i=0;i<960;i++)H.one();H.note('neutral 8s');
 H.go(20,-7);H.run(1,-7);H.tap('flip');H.note('push1');H.run(.45,-7);H.tap('flip');H.note('push2')});
await T(()=>{const G=__game;// first rail, hop the forward gem
 H.go(4);H.run(2,0,s=>s.p.z>8);H.jump(.12,0);H.run(1,0,s=>s.p.st==='grind');H.note('rail');H.run(2,0,s=>s.p.z>22.5);G.press('jump');H.run(1,0,s=>s.p.z>27);G.release('jump');H.run(.4,0);H.note('hop');H.run(1.5,0,s=>s.p.st==='grind');H.note('back on');H.run(3,0,s=>s.p.st!=='grind');H.run(2,-5,s=>!s.combo);H.note('banked');
 H.run(3,-5,s=>s.p.z>66.5);H.tap('pause');H.jump(.1,-5);H.run(1,-5,s=>s.p.st==='grind');H.run(1);H.note('jet');H.run(3,0,s=>s.p.z>140);H.note('pipe');
 G.press('rewind');H.run(.8);G.release('rewind');H.run(.3,undefined,()=>G.phase==='play');H.note('rewound mid-pipe')});
await T(()=>{const G=__game;// rewind limits
 H.go(4,-8);H.run(10,-8);const t=G.S.t;G.S.score=500;G.press('rewind');H.run(6,undefined,()=>G.phase==='play');G.release('rewind');log.push(`max rewind ${(t-G.S.t).toFixed(2)}s score ${G.S.score}`);const t2=G.S.t;H.tap('rewind');H.run(2,undefined,()=>G.phase==='play');log.push(`again ${(t2-G.S.t).toFixed(2)}s`);
 H.run(3,-8);const t3=G.S.t;H.tap('rewind');H.run(2,undefined,()=>G.phase==='play');log.push(`tap ${(t3-G.S.t).toFixed(2)}s`);
 // fast forward jump distance
 for(const ff of [0,1]){H.go(16,-9.5);G.S.ch.forward=1;H.run(.4,-9.5);if(ff)H.tap('forward');H.run(.1,-9.5);H.jump(.8,-9.5);const z=G.S.p.z;while(G.S.p.st==='air')H.one();log.push(`ff${ff} jump length ${(G.S.p.z-z).toFixed(1)}m clk ${G.S.clock.toFixed(1)}`)}});
await T(()=>{const G=__game;// ramps from 4 sides, vert, cross rail, fan
 for(const [x,z,w] of [[5.5,55,0],[5.5,86,Math.PI],[-4,72.5,Math.PI/2]]){H.go(z,x);G.S.p.vz=0;for(let i=0;i<300&&G.S.p.st!=='air'&&G.S.p.st!=='bail';i++){H.dir(w);H.one()}H.note('ramp dir '+w.toFixed(1));}
 H.go(20,0);for(let i=0;i<600&&G.S.p.st!=='air';i++){H.dir(Math.PI/2);H.one()}H.note('vert');G.stick(0,1);while(G.S.p.st==='air')H.one();H.note('vert land');for(let i=0;i<240;i++){G.stick(0,1);H.one()}H.note('stick held after vert 2s');
 H.go(130,-10);G.S.p.vz=0;for(let i=0;i<20;i++){H.dir(Math.PI/2);H.one()}G.press('jump');for(let i=0;i<8;i++){H.dir(Math.PI/2);H.one()}G.release('jump');G.stick(0,0);for(let i=0;i<120&&G.S.p.st!=='grind';i++)H.one();H.note('cross rail');
 H.go(206,3.5);G.S.p.z=208;G.S.p.s=2;G.S.ch.slow=1;H.tap('slow');H.run(1.5,1.8,s=>s.p.st==='bail'||s.p.z>219);H.note('fan slow')});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
