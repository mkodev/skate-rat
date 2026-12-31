import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const mode=process.argv[2];const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);await pg.evaluate(()=>{__quiet=false;window.A=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);__game.advance(1/60)}}});
const clip={x:270,y:130,width:360,height:300};
if(mode==='lip')for(let k=0;k<8;k++){await pg.evaluate(k=>{const G=__game;G.stick(0,0);H.go(24,0);G.S.lipN=k-1;Object.assign(G.S.p,{s:18.2,vs:9,vz:3});G.press('grab');__norender=true;A(30,()=>{G.view.a=.75;G.S.p.b=G.S.p.bv=0});__norender=false;A(1);G.release('grab')},k);await pg.screenshot({path:`l${k}.png`,clip})}
else{const s=async(n,f,c)=>{await pg.evaluate(f);await pg.screenshot({path:n+'.png',...(c?{clip}:{})})};
 await s('m0',()=>{const G=__game;H.go(8);H.jump(.12,0);H.run(1.5,0,s=>s.p.st==='grind');H.tap('grab');A(8,()=>{H.auto();G.view.a=.9})},1);
 await s('m1',()=>{const G=__game;A(20,()=>{H.auto();G.S.p.b=0;G.view.a=.9})},1);
 await s('m2',()=>{const G=__game;H.go(20,-8);H.run(.3,-8);H.tap('manual');A(5,()=>H.auto());H.run(.2);H.tap('manual');A(25,()=>{H.auto();G.S.p.b=0;G.view.a=.9})},1);
 await s('m3',()=>{const G=__game;H.go(20,-8);H.jump(.4,-8);while(G.S.p.st==='air'){G.S.p.spin=1.5;G.advance(1/60)}A(14,()=>{G.stick(0,0)})},1);
 await s('m4',()=>{const G=__game;H.go(218,-6);G.S.tray=['slow','pause','forward'];G.S.ch.forward=1;A(40,()=>H.dir(.1))});
 await s('m5',()=>{const G=__game;H.go(4,0);A(20,()=>H.dir(0))});}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
