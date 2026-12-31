import {open} from './shot_out.mjs';
const {b,pg,errs}=await open();
const lib=()=>{const G=__game;window.log=[];
 window.H={hold(k,v){v?G.press(k):G.release(k)},
 // steer toward x at speed, and keep balance
 auto(tx){const p=G.S.p;let l=0,r=0,u=0,d=0;
  if(p.st==='grind'||(p.st==='ground'&&p.manual)){const c=p.b+p.bv*.45;if(p.st==='grind'){if(c>.08)r=1;if(c<-.08)l=1}else{if(c>.08)d=1;if(c<-.08)u=1}}
  else if(p.st==='ground'&&tx!==undefined){const a=Math.atan2(p.vs,p.vz),want=Math.max(-.7,Math.min(.7,(tx-p.x)*.25)),e=want-a;if(e>.04)l=1;if(e<-.04)r=1}
  H.hold('left',l);H.hold('right',r);H.hold('up',u);H.hold('down',d)},
 run(sec,tx,cb){for(let i=0;i<sec*120;i++){H.auto(tx);if(cb&&cb(G.S))return true;if(G.phase==='play')G.step(1/120);else G.advance(1/120)}return false},
 tap(k){G.press(k);G.step(1/120);G.release(k)}, note(m){const p=G.S.p;log.push(`${m}: st=${p.st} x=${p.x.toFixed(1)} y=${p.y.toFixed(1)} z=${p.z.toFixed(1)} clk=${G.S.clock.toFixed(1)} sc=${G.S.score} combo=${G.S.combo?Math.round(G.S.combo.pts)+'x'+G.S.combo.mult+' '+G.S.combo.names.join('+'):'-'} tray=${G.S.tray} ch=${JSON.stringify(G.S.ch)} why=${p.why||''}`)}}};
await pg.evaluate(lib);
const shot=async n=>{await pg.evaluate(()=>{for(let i=0;i<14;i++){const s=__game.S;__game.advance(.0084)}});await pg.screenshot({path:n+'.png'})};
// A tutorial route
await pg.evaluate(()=>{const G=__game;document.getElementById('play').click();
 H.run(3,0,s=>s.p.z>10);G.press('jump');H.run(.35,0);G.release('jump');H.run(.3,0);G.press('grind');H.run(.4,0,s=>s.p.st==='grind');G.release('grind');H.note('rail');
 H.run(4,0,s=>s.p.st!=='grind');H.note('railend');H.run(2,-5,s=>!s.combo&&s.p.st==='ground');H.note('banked');
 H.run(3,-5,s=>s.p.z>55);H.note('pre jet');H.tap('pause');G.press('jump');H.run(.12,-5);G.release('jump');H.run(.2,-5);G.press('grind');H.run(.5,-5,s=>s.p.st==='grind');G.release('grind');H.run(.9);H.note('jet')});
await shot('jet');
await pg.evaluate(()=>{H.run(3,0,s=>s.p.z>140);H.note('pipe');H.run(4,0,s=>s.p.st==='ground'&&!s.combo||s.p.st==='bail');H.note('after');H.run(1,0)});
// B vert
await pg.evaluate(()=>{const G=__game;G.begin();G.press('left');H.run(0);for(let i=0;i<70;i++){G.press('left');G.step(1/120)}G.release('left');
 for(let i=0;i<400&&G.S.p.st!=='air';i++){if(G.S.p.x>12)G.press('jump');G.step(1/120)}G.release('jump');H.note('vert');G.press('grab');for(let i=0;i<60;i++)G.step(1/120);H.note('apex')});
await shot('vert');
await pg.evaluate(()=>{const G=__game;G.release('grab');for(let i=0;i<300&&G.S.p.st==='air';i++)G.step(1/120);H.note('landed');H.tap('shift');H.note('revert');for(let i=0;i<30;i++)G.step(1/120);H.tap('manual');H.note('manual');H.run(1);H.note('manual1s')});
await shot('manual');
// C fan at full speed, bail, rewind, slow
await pg.evaluate(()=>{const G=__game;G.begin();G.S.p.z=170;G.S.ch.slow=1;H.run(8,3,s=>s.p.z>202);H.run(3,1.8,s=>s.p.st==='bail'||s.p.z>225);H.note('fan bail');for(let i=0;i<30;i++)G.step(1/120)});
await shot('bail');
await pg.evaluate(()=>{const G=__game;H.tap('rewind');log.push('phase '+G.phase);H.run(1.2,3,s=>G.phase==='play');H.note('rewound');H.run(4,3,s=>s.p.z>206);H.tap('slow')});await shot('fan');
await pg.evaluate(()=>{const G=__game;H.run(3,1.6,s=>s.p.st==='bail'||s.p.z>222);H.note('fan slow')});
// D cat
await pg.evaluate(()=>{const G=__game;G.begin();G.S.p.z=128;const f=s=>s.p.z>137.5;H.run(3,4,f);G.press('jump');H.run(.05);G.release('jump');G.step(1/120);H.run(1.2,0,s=>s.cats>0||s.p.st==='bail');H.note('cat')});
await shot('cat');
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e))); await b.close();
