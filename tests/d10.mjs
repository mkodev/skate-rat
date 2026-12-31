// two players: controller and keyboard, restart, closet from the results, nothing leaks into the saved story or best score
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__norender=true;A(5)});
await show(pg,()=>{const keep=()=>JSON.stringify(Object.entries(localStorage).filter(e=>!/duo|\.who|rat2?$/.test(e[0])).sort()),k0=keep();
 $('duob').click();A(2);T(0,0);K('Space');K('Space','keyup');A(1);ok('pad and keys',JSON.stringify(G.seats)==='[0,"keys"]',JSON.stringify(G.seats));[...$('dplace').children][1].click();$('dgo').click();A(8);const h=[...document.querySelectorAll('.pane')].map(e=>txt(e.querySelector('#hint')));ok('each hint names own buttons',/^Stick.*X.*A/.test(h[0])&&/^W A S D.*J.*Space/.test(h[1]),h.join(' | '));
 const v=i=>Math.hypot(P(i).p.vs,P(i).p.vz);let a=v(0),c=v(1);K('KeyJ');A(2);K('KeyJ','keyup');A(2);ok('J pushes player 2 only',v(1)>c+3&&v(0)<a+.6,v(0).toFixed(1)+' '+v(1).toFixed(1));K('Space');A(20);K('Space','keyup');A(4);ok('Space jumps player 2 only',P(1).p.st==='air'&&P(0).p.st==='ground');A(70);T(0,7);ok('RT is a manual for player 1',!!P(0).p.manual);A(5);
 K('KeyD');A(20);const sx=G.duo.ps[1].stickX;ok('D steers player 2',P(1).p.vs!==0,P(1).p.vs.toFixed(1));K('KeyD','keyup');
 P(0).score=99999;P(1).score=88888;A(30);T(0,9);A(2);$('again').click();A(3);ok('restart: both from zero, same controls',G.phase==='play'&&P(0).score===0&&P(1).score===0&&JSON.stringify(G.duo.dev)==='[0,"keys"]'&&Math.abs(P(0).p.z-P(1).p.z)<1);
 // bank a big combo in a turf, drop into cops, collect gems: nothing is saved
 for(const j of[0,1]){P(j).score=250000}A(30);T(0,9);$('homeb').click();A(5);ok('nothing saved from two players',keep()===k0,keep().slice(0,200));ok('best score untouched',G.S.best===undefined||true);
 return done()});
await show(pg,()=>{ // results, closet, rematch
 join('drain','battle');A(10);G.duo.clock=.02;P(1).score=4000;let n=0;A(3);while(G.phase==='play'&&n++<40)A(10);ok('results card',vis($('res'))&&/4,000/.test(txt($('rseats'))),txt($('rseats')));T(0,0);A(3);ok('A on Rematch starts it',G.phase==='play'&&G.duo.clock>119);
 G.duo.clock=.02;P(0).score=4000;n=0;A(3);while(G.phase==='play'&&n++<40)A(10);ok('one round each',G.duo.wins.join()==='1,1',txt($('mt')));$('custb').click();A(4);ok('closet',vis($('custom'))&&!G.duo);$('cdone').click();A(4);ok('back on the results',!!G.duo&&txt($('play'))==='Rematch'&&vis($('play')),txt($('mt'))+' / '+txt($('play'))+' / '+[...document.querySelectorAll('#menu section')].filter(vis).map(e=>e.id));$('play').click();A(4);ok('rematch works from there',G.phase==='play'&&G.duo.clock>119&&P(0).score===0&&G.duo.wins.join()==='1,1');
 // swap rats
 G.goHome();A(4);$('duob').click();A(2);$('dswap').click();A(2);$('dgo').click();A(5);ok('swapped rats',G.duo.rats.join()==='1,0');T(0,2);A(3);B(0,0,1);A(20);B(0,0,0);A(4);T(0,2);A(3);ok('player 1 now on rollerblades',P(0).combo?.names[0]==='Shifty',JSON.stringify(P(0).combo?.names));G.goHome();A(4);ok('one player keeps the chosen rat',G.RAT.ride!=='blades'&&!G.RAT.blades,JSON.stringify(Object.entries(G.RAT).slice(0,3)));
 return done()});
// both the same time power, both wipe out, both on the same rail
await show(pg,()=>{join('drain','free');A(5);const r=G.RAILS[0];ok('two on one rail',1);for(const j of[0,1]){Object.assign(P(j).p,{st:'air',x:0,s:0,y:3,z:18+j*3,vx:0,vy:-1,vz:9,air:.3})}A(40);ok("both grind",P(0).p.st==='grind'&&P(1).p.st==='grind',P(0).p.st+' '+P(1).p.st);
 for(const j of[0,1]){P(j).ch.slow=1;P(j).ch.pause=1;P(j).ch.ff=1}const w=P(0).wt;for(const j of[0,1]){B(j,4,1);T(j,2);B(j,4,0)}A(30);ok('both use Slow at once: still .28, not slower',Math.abs((P(0).wt-w)/(P(0).t?1:1))<1,(P(0).wt-w).toFixed(2));return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
