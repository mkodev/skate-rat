import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const mode=process.argv[2];const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
const {readFileSync}=await import('fs');const ff=readFileSync('node_modules/@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2').toString('base64');await pg.addStyleTag({content:`@font-face{font-family:'Bowlby One';src:url(data:font/woff2;base64,${ff})}`});
if(mode!=='logic')await pg.evaluate(()=>{__quiet=false});await pg.evaluate(()=>{window.A=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);__game.advance(1/60)}}});
if(mode==='logic'){await pg.evaluate(()=>{const G=__game;const o=[];
 let ok=0;for(let n=0;n<20;n++){H.go(20,-8);H.run(.3,-8);H.jump(.4,-8);H.run(.1);G.press('grab');H.run(2,-8,s=>s.p.st!=='air');const st=G.S.p.st;H.run(.3,-8);H.tap('jump');H.run(.15);const auto=G.S.combo?.names.join('+');G.release('grab');if(st==='ground')ok++;if(!n)log.push('after landing+hop with grab held: '+auto)}log.push('grab-held landings ok '+ok+'/20');
 H.go(20,0);H.run(.2);G.press('grab');for(let i=0;i<600&&G.S.p.st!=='air';i++){H.dir(Math.PI/2);H.one()}H.run(3,undefined,s=>s.p.st!=='air');log.push('ramp grab held: '+G.S.p.st);G.release('grab');
 // ragdoll soundness over many falls
 __quiet=false;__norender=true;let bad=0,far=0,stretch=0,low=0,n=0;const t0=performance.now();
 for(;n<40&&performance.now()-t0<25000;n++){H.go(20+Math.random()*30,(Math.random()-.5)*28);const p=G.S.p;p.vs=(Math.random()-.5)*30;p.vz=(Math.random()-.3)*28;if(n%3===0){p.st='air';p.y=4+Math.random()*4;p.vx=p.vs;p.vy=2}G.S.p.safe=0;p.st='bail';p.bt=0;p.why=['Lost your balance','Hit a wall','Clawed by a robot cat'][n%3];if(n%3){p.vs*=-.35;p.vz*=-.35}
  for(let i=0;i<92&&p.st==='bail';i++){G.advance(1/60);const r=G.rag;if(!r)break;if(i>84)window.endd=Math.max(window.endd||0,Math.hypot(r.p[0].x-p.x,r.p[0].z-p.z));if(!r.p.every(v=>Number.isFinite(v.x+v.y+v.z)))bad++;far=Math.max(far,Math.hypot(r.p[0].x-p.x,r.p[0].z-p.z));low=Math.min(low,...r.p.map(v=>v.y));const d=r.p[1].distanceTo(r.p[2]);stretch=Math.max(stretch,Math.abs(d-.72))}A(3);if(G.rag)bad++}
 log.push(`falls ${n}: bad ${bad}, max distance ${far.toFixed(1)}, lowest ${low.toFixed(2)}, end distance ${endd.toFixed(1)}, stretch ${stretch.toFixed(2)}`)});}
if(mode==='fall'){for(const [k,z,x,why] of [[0,30,-8,'Lost your balance'],[1,100,8,'Clawed by a robot cat']]){await pg.evaluate(([z,x])=>{H.go(z,x);__norender=true;A(60,i=>{if(i<30)H.dir(0)});__norender=false},[z,x]);await pg.evaluate(w=>{const p=__game.S.p;p.st='bail';p.bt=0;p.why=w;p.vy=0;if(/cat/.test(w)){p.vs*=-.35;p.vz*=-.35}},why);for(let i=0;i<8;i++){await pg.evaluate(n=>A(n),[2,7,9,10,14,18,26,14][i]);await pg.screenshot({path:`r${k}${i}.png`,clip:{x:250,y:200,width:400,height:300}})}}}
if(mode==='pop'){const s=async(n,f,a)=>{await pg.evaluate(f,a);await pg.addStyleTag({content:'#pop.go,#pop.go .num{animation-play-state:paused!important;animation-delay:-.7s!important}'});await pg.screenshot({path:n+'.png',animations:'allow'})};
 await pg.evaluate(()=>{H.go(40,-8);A(30,()=>H.dir(0))});
 await s('p0',()=>{__game.comic('RAT-DICULOUS!',14250,'Pause banked',1.3);A(45)});
 await s('p1',()=>{__game.S.ch.forward=1;H.tap('forward');A(20,()=>H.dir(0));__game.comic('WOW!',1240,'',.85);A(45,()=>H.dir(0))});
 await s('p2',()=>{const G=__game;H.go(20,-8);A(40,()=>H.dir(0));H.tap('flip');A(4,()=>H.dir(0));__game.comic('BAM!',400,'',.7);A(45,()=>H.dir(0))});
 await s('p3',()=>{const G=__game;H.go(170,1.8);for(let i=0;i<400&&G.S.p.st!=='bail';i++)G.advance(1/60);A(18)});}
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
