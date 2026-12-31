import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:640,height:400});await pg.evaluate(lib);
const T=async f=>{try{await pg.evaluate(f)}catch(e){console.log('ERR',String(e).slice(0,300))}};
await T(()=>{const G=__game;window.toRamp=(dir=1,z=20)=>{H.go(z,0);for(let i=0;i<900;i++){H.dir(dir*Math.PI/2);H.one();if(Math.abs(G.S.p.s)>16.5||G.S.p.st!=='ground')return}};
 window.lipbal=()=>{const p=G.S.p;const c=(p.b+p.bv*.45)*3;G.stick(Math.max(-1,Math.min(1,c)),0)};
 const names=[];for(let k=0;k<9;k++){toRamp(k%2?1:-1);G.press('grab');for(let i=0;i<60&&G.S.p.st!=='lip';i++)H.one();if(G.S.p.st!=='lip'){H.note('NOLIP');G.release('grab');continue}names.push(G.S.combo.names.join('+'));const st=G.S.lipN;for(let i=0;i<150;i++){lipbal();H.one()}const held=G.S.p.st;G.release('grab');G.stick(0,0);H.run(.1);const af=G.S.p.st;H.run(1.2);if(k==0)log.push('hold 1.25s: '+held+' release: '+af+' later '+G.S.p.st+' score '+G.S.score);G.S.lipN=st}
 log.push('each trick: '+names.join(', '));
 // stick kept pressed into ramp the whole time
 let ok=0;for(let n=0;n<10;n++){toRamp(1);G.press('grab');for(let i=0;i<60&&G.S.p.st!=='lip';i++)H.one();for(let i=0;i<120;i++)H.one();if(G.S.p.st==='lip')ok++;G.release('grab')}log.push('stick held into ramp, still up after 1s '+ok+'/10');
 // X cycles, jump off
 toRamp(1);G.press('grab');for(let i=0;i<60&&G.S.p.st!=='lip';i++)H.one();for(let j=0;j<9;j++){H.tap('flip');for(let i=0;i<36;i++){lipbal();H.one()}}log.push('cycle: '+G.S.combo.names.join('+')+' x'+G.S.combo.mult);G.press('jump');for(let i=0;i<30;i++){lipbal();H.one()}G.release('jump');H.one();H.note('ollie off lip');G.release('grab');
 // lets grab in air still grab
 toRamp(1);for(let i=0;i<200&&G.S.p.st!=='air';i++)H.one();H.run(.2);G.press('grab');H.run(.2);H.note('air grab');G.release('grab');
 // drop in from deck
 H.go(20,0);G.S.p.s=18.9+1;G.S.p.x=17;G.S.p.y=5;H.one();H.tap('grab');H.run(.4);H.note('drop in')});
await T(()=>{const G=__game;// sideways landing on flat, 45 speeds
 for(const sp of [8,12,19]){H.go(20,-8);G.S.p.vz=sp;H.jump(.5,-8);const z=G.S.p.z;for(let i=0;i<400&&G.S.p.st==='air';i++){G.S.p.spin=Math.PI/2;H.one()}const st=G.S.p.st,z1=G.S.p.z;let t=0;while(Math.hypot(G.S.p.vs,G.S.p.vz)>.6&&t<400){G.stick(0,0);H.one();t++}log.push(`sideways at ${sp}: ${st}, stops in ${(t/120).toFixed(2)}s ${(G.S.p.z-z1).toFixed(1)}m`);H.run(1);H.tap('flip');H.run(.1);log.push('push after: '+Math.hypot(G.S.p.vs,G.S.p.vz).toFixed(1))}
 // manual
 H.go(20,-8);H.run(.3,-8);H.tap('manual');H.run(.5,-8);const a=G.S.p.nose;H.tap('manual');H.run(.5,-8);log.push(`manual nose ${a}->${G.S.p.nose} ${G.S.combo.names.join('+')} x${G.S.combo.mult}`);H.tap('manual');H.run(.3,-8);H.note('third');
 // dark grind
 H.go(8);H.jump(.12,0);H.run(1.5,0,s=>s.p.st==='grind');H.tap('grab');H.run(.35);H.note('dark1');H.tap('flip');H.run(.35);H.tap('grab');H.run(.35);H.note('dark off');H.tap('grab');H.run(.1);G.press('grab');H.jump(.1);H.run(.05);log.push('leave rail dark='+G.S.p.dark+' grab='+G.S.p.grab);G.release('grab');
 let ok=0;for(let n=0;n<30;n++){H.go(8);H.jump(.12,0);H.run(1.5,0,s=>s.p.st==='grind');H.tap('grab');H.run(4,0,s=>s.p.st!=='grind');if(G.S.p.st!=='bail')ok++}log.push('dark rides kept '+ok+'/30')});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
