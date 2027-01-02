// two players: joining, separate controls, one shared level, powers, rewind, freeze, pause menu
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__norender=true;A(5)});
await show(pg,()=>{const seat=()=>JSON.stringify(G.seats);
 $('duob').click();A(2);ok('mouse: nobody joined yet',seat()==='[null,null]',seat());
 K('Space');K('Space','keyup');A(1);ok('Space joins the keyboard',seat()==='["keys",null]'&&/Player 2.*Press A on a controller$/.test(txt($('seats'))),txt($('seats')));
 T(0,0);ok('A joins controller 1',seat()==='["keys",0]',seat());ok('ready, focus on Start',document.activeElement.id==='dgo'&&!$('dgo').disabled&&!G.duo);
 T(1,0);ok('second controller takes over from the keyboard',seat()==='[1,0]',seat()+' '+!!G.duo);
 $('dseat').click();A(1);ok('change controllers empties both',seat()==='[null,null]'&&$('dgo').disabled,txt($('dgo')));
 T(1,0);ok('first press is player 1',seat()==='[1,null]',txt($('seats')));T(1,1);ok('B closes the card',!vis($('two'))&&document.activeElement.id==='duob',document.activeElement.id);
 T(1,0);ok('opening it with a controller keeps the seat',vis($('two'))&&seat()==='[1,null]',seat());
 const g=gps[1];navigator.getGamepads=()=>[gps[0],null];A(2);ok('unplugged controller loses its seat',seat()==='[null,null]',seat());navigator.getGamepads=()=>gps;A(2);
 T(0,0);T(1,0);ok('both in',seat()==='[0,1]',seat());$('dswap').click();ok('swap rats',G.duoSet.rats[0]===G.RATS[1]&&/Player 1 ?Rollerblader/.test(txt($('seats'))),txt($('seats')));$('dswap').click();
 [...$('dgame').children][1].click();ok('game choice is saved',JSON.parse(localStorage.getItem('skaterat.duo')).game==='battle'&&/Two minutes/.test(txt($('dhow'))));[...$('dgame').children][0].click();
 $('dgo').focus();T(0,0);ok('starts',!!G.duo&&G.phase==='play'&&P(1).p.st==='ground',document.body.className);
 A(5);ok('A from the menu is no jump',P(0).p.st==='ground'&&P(0).p.charge===0);
 return done()});
await show(pg,()=>{join();A(10);const v=i=>Math.hypot(P(i).p.vs,P(i).p.vz);
 let a=v(0),c=v(1);T(0,2);A(3);ok('push moves only player 1',v(0)>a+3&&v(1)<c+.5,`${v(0).toFixed(1)} ${v(1).toFixed(1)}`);
 B(1,0,1);A(20);B(1,0,0);A(4);ok('jump lifts only player 2',P(1).p.st==='air'&&P(0).p.st==='ground');T(1,2);A(2);ok('flip: own combo, own trick names',P(1).combo?.names[0]==='Shifty'&&!P(0).combo,JSON.stringify(P(1).combo?.names));
 A(90);ok('own score',P(1).score>0&&P(0).score===0,P(1).score+' '+P(0).score);T(0,7);A(3);ok('manual: only player 1',!!P(0).p.manual&&!P(1).p.manual,JSON.stringify(P(0).combo?.names));A(120);
 return done()});
await show(pg,()=>{join();A(10);const w0=P(0).wt,t0=P(0).t,t1=P(1).t;A(60);ok('level time runs once',Math.abs(P(0).wt-w0-1)<.02&&P(0).wt===P(1).wt,(P(0).wt-w0).toFixed(3));ok('both clocks run',Math.abs(P(0).t-t0-1)<.02&&Math.abs(P(1).t-t1-1)<.02);
 ok('one level',P(0).gem===P(1).gem&&P(0).cat===P(1).cat&&P(0).cops===P(1).cops&&P(0).flk===P(1).flk&&P(0).trap===P(1).trap&&P(0).chz===P(1).chz);ok('own rest',P(0).p!==P(1).p&&P(0).ch!==P(1).ch&&P(0).reps!==P(1).reps&&P(0).tray!==P(1).tray);
 // a gem taken by one is gone for the other; its timer runs once
 const i=0,g=G.GEMS[0];Object.assign(P(1).p,{st:'air',x:g.x,y:g.y-.8,z:g.z,vx:0,vy:0,vz:0,vert:0,air:1});A(1);ok('gem goes to player 2 only',P(1).tray.length===1&&P(0).tray.length===0&&P(0).gem[0]>13);const m=P(0).gem[0];Object.assign(P(1).p,{x:0,s:0,y:0,st:'ground',vs:0,vz:0});A(60);ok('gem timer runs once',Math.abs(m-P(0).gem[0]-1)<.03,(m-P(0).gem[0]).toFixed(3));
 return done()});
await show(pg,()=>{ // powers
 join();A(10);const w=()=>P(0).wt;P(0).ch.pause=1;P(1).ch.slow=2;const cx=()=>P(0).cat.map(c=>c.x).join();
 B(0,4,1);T(0,3);B(0,4,0);A(2);ok('LB + Y pauses',P(0).pw.pause>5&&!(P(1).pw.pause>0),P(0).pw.pause);let a=w(),c=cx();A(30);ok('level stands still for both',w()===a&&cx()===c);ok('no revert from LB + Y',!P(0).combo);ok('both keep skating',P(1).p.vz>3&&P(0).p.vz>3);
 P(0).pw.pause=.001;A(2);a=w();A(30);ok('runs again',w()>a+.4);
 B(1,4,1);T(1,2);B(1,4,0);A(1);a=w();A(60);ok('slow by player 2 slows the level',Math.abs(w()-a-.28)<.02&&P(1).pw.slow>4,(w()-a).toFixed(3));
 // floating longer is only for the one who used it
 for(const j of[0,1]){Object.assign(P(j).p,{st:'ground',manual:0,vs:0,s:0,x:0,y:0,z:4,vz:8})}B(0,0,1);B(1,0,1);A(20);B(0,0,0);B(1,0,0);A(2);const va=[P(0).p.vy,P(1).p.vy];A(12);const d=[va[0]-P(0).p.vy,va[1]-P(1).p.vy];ok('only player 2 floats',d[0]>d[1]*1.8,d.map(q=>q.toFixed(2)).join(' '));P(1).pw.slow=.001;A(80);
 return done()});
await show(pg,()=>{ // rewind takes back one rat
 join();X(0,0,-1);X(1,0,-1);A(150);const g=0;P(0).score=500;G.sw(0);A(1);const z1=P(1).p.z,w0=P(0).wt,s1=P(1).score;P(0).gem[3]=0;Object.assign(P(0).p,{st:'air',x:G.GEMS[3].x,y:G.GEMS[3].y-.8,z:G.GEMS[3].z,vx:0,vy:0,vz:0,vert:0,air:1});A(1);const had=P(0).gem[3]>13&&P(0).tray.length===1;Object.assign(P(0).p,{x:0,s:0,st:'ground',y:0,vs:0,vz:3});A(20);
 const zb=P(0).p.z;B(0,5,1);A(40);const ph=[G.duo.i===0?G.phase:G.duo.ps[0].phase,G.duo.ps[1].phase];ok('player 1 rewinds, player 2 plays',ph[0]==='rewind'&&ph[1]==='play',ph.join());ok('player 2 keeps moving',P(1).p.z>z1+5,(P(1).p.z-z1).toFixed(1));ok('level time goes on',P(0).wt>w0+.9&&P(1).wt===P(0).wt,(P(0).wt-w0).toFixed(2));B(0,5,0);A(4);ok('back to skating',G.phase==='play');
 ok('gem from the rewound time is back',had&&P(0).tray.length===0&&P(0).gem[3]<1,`${had} ${P(0).tray} ${P(0).gem[3]}`);ok('still one level',P(0).gem===P(1).gem&&P(0).cat===P(1).cat&&P(0).loose===P(1).loose);X(0,0,0);X(1,0,0);
 // fall and rewind
 G.as(0,()=>{G.S.p.safe=0});Object.assign(P(0).p,{st:'air',x:0,y:3,z:20,vx:0,vy:-3,vz:9,air:.5,flip:0,safe:0});A(2);const p=P(0).p;p.st='bail';p.bt=0;p.why='test';A(10);ok('one falls, the other skates',P(0).p.st==='bail'&&P(1).p.st!=='bail');T(0,5);A(60);ok('and gets back up by rewinding',P(0).p.st!=='bail'&&G.phase==='play',P(0).p.st);
 return done()});
await show(pg,()=>{ // LB on its own
 join();A(20);B(0,4,1);A(12);const z=P(0).p.z,z1=P(1).p.z,w=P(1).wt;ok('player 1 is frozen',G.frozen&&G.duo.ps[1].frozen===false);A(30);ok('stands still, the other rolls on',P(0).p.z===z&&P(1).p.z>z1+2&&P(1).wt>w+.4,(P(1).p.z-z1).toFixed(1));const pn=[...document.querySelectorAll('.pane')];ok('only the left half shows the picker',pn[0].classList.contains('still')&&!pn[1].classList.contains('still')&&getComputedStyle(pn[0].querySelector('#pick')).display==='block'&&getComputedStyle(pn[1].querySelector('#pick')).display==='none');
 B(1,4,1);A(12);const w2=P(0).wt,za=P(1).p.z;A(30);ok('both frozen: level stands still',P(0).wt===w2&&P(1).p.z===za);B(0,4,0);B(1,4,0);A(3);ok('both go on',!G.frozen&&!G.duo.ps[1].frozen);
 return done()});
await show(pg,()=>{ // pause menu
 join();A(30);T(1,9);ok('Start by player 2 pauses both',G.phase==='menu'&&G.duo.ps[1].phase==='menu'&&vis($('play')),txt($('ml')));const z=[P(0).p.z,P(1).p.z];A(20);ok('nobody moves',P(0).p.z===z[0]&&P(1).p.z===z[1]);ok('buttons',!vis($('tutb'))&&vis($('homeb'))&&vis($('again'))&&!vis($('replay'))&&!vis($('storyb')),[...document.querySelectorAll('#main button')].filter(vis).map(txt).join(', '));
 T(0,0);A(2);ok('A by player 1 goes on',G.phase==='play'&&G.duo.ps[1].phase==='play');A(10);ok('no jump, no button stuck',P(0).p.st==='ground'&&P(1).p.st==='ground'&&!P(0).p.charge);
 K('Escape');A(1);ok('Esc pauses too',G.phase==='menu');T(1,9);ok('Start goes on',G.phase==='play');
 // held through the menu
 T(0,9);A(1);B(0,0,1);A(20);ok('A held: skating again, no jump charged',G.phase==='play'&&!P(0).p.charge);B(0,0,0);A(10);ok('no jump when let go',P(0).p.st==='ground');
 // obstacles, difficulty, customize
 T(0,9);$('difb').click();$('difb').click();$('obsb').click();A(1);ok('obstacles card',vis($('obst')));$('custb').click();A(3);ok('closet opens without the split',!G.duo&&!document.body.classList.contains('duo')&&vis($('custom')));$('cdone').click();A(3);ok('and back to the paused game',!!G.duo&&G.phase==='menu'&&document.body.classList.contains('duo')&&P(1).p.z===G.duo.ps[1].S.p.z&&vis($('play')),txt($('play')));$('play').click();A(5);ok('goes on',G.phase==='play'&&G.duo.ps[1].phase==='play'&&P(0).gem===P(1).gem);
 // a controller drops out
 navigator.getGamepads=()=>[gps[0],null];A(2);ok('lost controller pauses',G.phase==='menu',txt($('ml')));gps.push({...gps[1],index:2,buttons:gps[1].buttons.map(q=>({...q})),axes:[0,0,0,0]});navigator.getGamepads=()=>[gps[0],null,gps[2]];T(2,2);ok('another one steps in',JSON.stringify(G.duo.dev)==='[0,2]',JSON.stringify(G.duo.dev));$('play').click();A(5);const v=Math.hypot(P(1).p.vs,P(1).p.vz);T(2,2);A(2);ok('and works',Math.hypot(P(1).p.vs,P(1).p.vz)>v+3);
 return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
