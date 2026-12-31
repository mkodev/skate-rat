import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const mode=process.argv[2];const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
if(mode==='logic')await pg.evaluate(()=>{const G=__game;
 const one=(n,v,f)=>{H.go(8,-8);G.S.p.vz=v;G.S.p.vs=0;f&&f();G.stick(0,0);let mx=0,z=0,t=0;G.press('grab');H.one();if(n!=='hold')G.release('grab');for(let i=0;i<30&&G.S.p.st!=='air';i++)H.one();z=G.S.p.z;while(G.S.p.st==='air'&&t<400){mx=Math.max(mx,G.S.p.y);t++;H.one()}const left=G.S.p.flip;const nm=G.S.combo&&G.S.combo.names.join('+');G.release('grab');log.push(`${n} v${v} air ${(t/120).toFixed(2)}s high ${mx.toFixed(2)} len ${(G.S.p.z-z).toFixed(1)} ${G.S.p.st} ${nm} left ${left}`)};
 one('tap',2);one('tap',13);one('tap',22);one('hold',13);one('slow',13,()=>{G.S.pw.slow=5});
 one('manual',13,()=>{H.tap('manual');H.run(.2)});
 // mashing
 H.go(8,-8);for(let i=0;i<8;i++){H.tap('grab');H.run(.62)}H.note('mash');H.run(1);H.note('mash banked');
 // jump held: press becomes a grab
 H.go(8,-8);G.press('jump');H.run(.2);G.press('grab');H.run(.1);G.release('jump');H.run(.3);H.note('jump+grab');G.release('grab');H.run(1);H.note('landed');
 // fingerflip then manual then fingerflip
 H.go(8,-8);H.tap('grab');H.run(.55);G.press('manual');H.run(.15);G.release('manual');H.run(.3);H.tap('grab');H.run(.3);H.note('f+m+f');
 // held from flat up to the half pipe edge
 for(const x0 of [8,9.5,10.5]){H.go(24,0);Object.assign(G.S.p,{s:x0,vs:13,vz:2});G.stick(0,0);G.press('grab');const seen=[];for(let i=0;i<260;i++){const s=G.S.p.st;if(seen.at(-1)!==s)seen.push(s);H.one()}G.release('grab');log.push('to edge '+x0+' '+seen.join('>')+' '+(G.S.combo?G.S.combo.names:''))}
 // rewind in the middle
 H.go(8,-8);H.run(1,-8);H.tap('grab');H.run(.3);G.press('rewind');H.run(.4);G.release('rewind');H.run(.8);H.note('rewound');
 });
else{await pg.evaluate(()=>{const G=__game;__quiet=false;window.A=(n)=>{for(let i=0;i<n;i++)G.advance(1/60)};H.go(8,-8);G.S.p.vz=10;__norender=true;for(let i=0;i<20;i++){G.view.a=.9;G.advance(1/60)}__norender=false;G.press('grab')});
 for(let i=0;i<12;i++){await pg.evaluate(()=>{for(let j=0;j<4;j++){__game.view.a=.9;__game.advance(1/60)}});await pg.screenshot({path:`f${String(i).padStart(2,'0')}.png`,clip:{x:270,y:130,width:360,height:300}})}}
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
