import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:700,height:434});await pg.evaluate(lib);
if(process.argv[2]!=='s')console.log(await pg.evaluate(()=>{const G=__game,o=[],go=(v=13.5,x=6)=>{H.go(4,x);G.S.p.vz=v;G.stick(0,0)},c=()=>G.S.combo?G.S.combo.names.join('+')+' x'+G.S.combo.mult+' '+Math.round(G.S.combo.pts):'-',sp=()=>Math.hypot(G.S.p.vs,G.S.p.vz).toFixed(1);
 go();H.tap('grind');o.push(`tap: ${c()} tc${G.S.p.tc} v${sp()}`);H.run(1.2);o.push(`after 1.2s banked ${G.S.score} ${G.S.p.st}`);
 go();for(let i=0;i<10;i++){H.tap('grind');H.run(.38)}o.push(`mash 10: ${c()} score ${G.S.score} tc${G.S.p.tc} v${sp()}`);
 go();H.tap('grind');H.run(.25);H.tap('manual');H.run(.4);o.push(`into manual: ${c()} man${!!G.S.p.manual}`);H.tap('grind');H.run(.1);o.push(`revert in manual: ${c()} man${!!G.S.p.manual}`);
 go();H.tap('grab');H.run(.7);H.tap('grind');H.run(.4);H.tap('grab');H.run(.2);o.push(`finger+turn+finger: ${c()}`);
 go(26.8);H.tap('grind');H.run(.2);o.push(`60mph: ${c()} ${G.S.p.st}`);go(0);H.tap('grind');H.run(.2);o.push(`standing: ${c()} ${G.S.p.st}`);
 go();G.press('jump');H.run(.2);H.tap('grind');G.release('jump');H.run(.3);o.push(`A held + Y: ${c()} ${G.S.p.st}`);
 go();G.S.ch.pause=1;H.tap('pause');o.push(`pause power: ${c()} tc${G.S.p.tc}`);
 H.go(28,2);Object.assign(G.S.p,{vs:14,vz:1});G.stick(0,0);H.run(3,undefined,s=>s.p.st==='air');H.run(4,undefined,s=>s.p.st!=='air');H.tap('grind');H.run(.1);o.push(`ramp landing + Y: ${c()} ${G.S.p.st} tc${G.S.p.tc}`);
 H.go(28,2);Object.assign(G.S.p,{vs:13,vz:7});G.stick(0,0);H.run(3,undefined,s=>s.p.st==='air');G.press('grind');H.run(1);G.release('grind');o.push(`edge grind: ${c()} ${G.S.p.st}`);
 go();H.run(.5);H.tap('grind');H.run(.3);G.press('rewind');H.run(.5);G.release('rewind');H.run(.3);o.push(`rewound: tc${G.S.p.tc} ${c()} ${G.S.p.st}`);
 go(13.5,0);H.tap('grind');H.run(.1);H.jump(.1);H.run(.6);o.push(`turn then rail: ${c()} ${G.S.p.st} tc${G.S.p.tc}`);go();const v=[];for(let i=0;i<7;i++){G.stick(0,1);H.tap('flip');for(let q=0;q<48;q++){G.stick(0,1);H.one()}v.push((G.S.p.vz*2.237).toFixed(0))}o.push('kicks '+v);go();G.S.ch.forward=1;H.tap('forward');G.S.p.vz=40;let mx=0;for(let i=0;i<6;i++){H.tap('flip');for(let q=0;q<48;q++){G.stick(0,1);H.one();mx=Math.max(mx,Math.hypot(G.S.p.vs,G.S.p.vz))}}o.push('fast forward top '+(mx*2.237).toFixed(0));go();H.tap('grind');H.run(.1);H.tap('flip');const a=G.S.p.vz;H.run(.2);const b2=G.S.p.vz;H.run(.35);o.push(`turn then kick: ${a.toFixed(1)} ${b2.toFixed(1)} ${G.S.p.vz.toFixed(1)}`);return o.join('\n')}));
else{await pg.evaluate(()=>{const G=__game;__quiet=false;H.go(8,-3);G.S.p.vz=10;__norender=true;for(let i=0;i<30;i++)G.advance(1/60);__norender=false;G.press('grind')});
 const K=process.argv[3];for(let i=0;i<9;i++){await pg.evaluate(([i,K])=>{for(let j=0;j<4;j++){__game.advance(1/60);if(j===2)__game.release('grind')}if(K==='push'&&i===2){__game.press('flip');__game.advance(1/60);__game.release('flip')}},[i,K]);await pg.screenshot({path:`V${K}${i}.png`,clip:{x:200,y:130,width:300,height:186}})}}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
