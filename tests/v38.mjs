import {open} from './shot_out.mjs';import {lib} from './lib.mjs';import {bslib} from './bslib.mjs';
const {b,pg,errs}=await open({width:1280,height:760});await pg.evaluate(lib);await pg.evaluate(bslib);
const show=async f=>console.log((await pg.evaluate(f)).join('\n'));
await pg.evaluate(()=>{const G2=()=>{const G=__game;return G.groundY(200,30)};window.o=[];window.ok=(n,v,x='')=>o.push(`${v?'ok  ':'FAIL'} ${n} ${x}`);window.P=()=>__game.S.p;window.T=(i,n=3)=>{B(i,1);A(n);B(i,0);A(2)};window.RR=G2();window.nm=()=>__game.S.combo?.names.join('+')||'-';
 window.clr=()=>{const S=__game.S;S.cat.forEach(c=>c.down=99);S.trap.forEach(c=>c.t=99);S.flk.forEach(q=>q.t=50)};window.txt=e=>e.textContent;
 window.out=()=>{const r=o.slice();o.length=0;return r}});
// 1. the stick never starts a manual
await show(()=>{const G=__game;G.setEasy(1);let man=0,n=0;
 for(const gap of[0,1,2,4,8,14])for(const d of[1,-1])for(const where of['ground','air','landing']){G.begin();clr();A(20);if(where!=='ground'){B(0,1);A(10);B(0,0);A(3);if(where==='landing'){let i=0;while(P().st==='air'&&P().vy>-6&&i++<100)A(1)}}
  gp.axes[1]=d;A(3);gp.axes[1]=0;A(gap);gp.axes[1]=-d;A(3);gp.axes[1]=0;for(let i=0;i<50;i++){A(1);if(P().manual)man++}n++}
 ok('stick flicks never start a manual',man===0,`${n} tries, ${man} frames in a manual`);
 man=0;for(const [x,y]of[['up','down'],['down','up']])for(const gap of[1,6,12]){G.begin();clr();A(20);G.press(x);A(3);G.release(x);A(gap);G.press(y);A(3);G.release(y);for(let i=0;i<40;i++){A(1);if(P().manual)man++}}ok('keys neither',man===0);
 G.begin();clr();A(20);T(7);A(5);ok('RT starts a manual',P().manual>0,nm());A(70);T(7);A(5);ok('RT again: nose manual',P().nose===1,nm());A(70);T(7);A(5);ok('third time: all wheels down',!P().manual);
 G.begin();clr();A(20);T(6);A(10);ok('LT does not',!P().manual);ok('names',$('ctab').textContent.includes('RT')&&G.PAD.manual===7&&G.PAD.shift===6);
 // LT up the ramp reaches the deck
 G.begin();clr();Object.assign(P(),{s:5,x:5,z:28,vs:15.5,vz:1});B(6,1);let d=0;for(let i=0;i<300&&!d;i++){A(1);if(/Deck Transfer/.test(nm()))d=1}B(6,0);ok('LT held reaches the upper deck',!!d);
 // and LT as you land is the revert
 G.begin();clr();Object.assign(P(),{s:5,x:5,z:28,vs:15.5,vz:1});let i=0;while(P().st!=='air'&&i++<200)A(1);while(!(P().vy<-9)&&i++<400)A(1);while(P().st==='air'&&P().y>9.2&&i++<500)A(1);T(6);let r=0;for(let k=0;k<40&&!r;k++){A(1);if(/Revert/.test(nm()))r=1}ok('LT as you land reverts',!!r,nm());
 return out()});
// 2. upside down only on the way up
await show(()=>{const G=__game;const INV=['Invert','Spider','Hand Spin','Headplant','Handplant','Sad Plant','Eggplant','Andrecht'],inv=()=>INV.some(n=>nm().includes(n));
 const up=(v=15,z=28)=>{G.begin();clr();Object.assign(P(),{s:9,x:9,z,vs:v,vz:.5})},until=(f,n=300)=>{let i=0;while(i++<n&&!f(P()))A(1);return i<n};
 let good=0,tot=0;for(const s of[3,6,9,12,13.5])for(const gap of[0,3,7])for(const ord of[[1,3],[3,1]]){G.begin();clr();Object.assign(P(),{s,x:s,z:28,vs:14,vz:.5});B(ord[0],1);A(gap);B(ord[1],1);const k=until(p=>p.st==='lip',200);A(20);tot++;if(k&&inv())good++;else o.push('     missed at s='+s+' gap '+gap+' '+ord+' '+P().st+' '+nm());B(1,0);B(3,0);A(3)}
 ok('rolling up: B + Y stalls upside down',good===tot,`${good} of ${tot}`);
 let bad=0,n=0,ends={};for(const wait of[6,10,20,30,40,50,60,70,80])for(const gap of[0,3,8,15])for(const ord of[[1,3],[3,1]]){up(16);until(p=>p.st==='air');A(wait);if(P().st!=='air')continue;B(ord[0],1);A(gap);B(ord[1],1);n++;let e='';for(let i=0;i<150;i++){A(1);if(inv())bad++;if(!e&&P().st!=='air')e=P().st+(P().st==='lip'?' '+nm().split('+').at(-1):'')}ends[e.split(' ')[0]]=(ends[e.split(' ')[0]]||0)+1;B(1,0);B(3,0);A(4)}
 ok('coming down from an air: never upside down',bad===0,`${n} tries, ended in ${JSON.stringify(ends)}`);
 // an edge trick caught on the way down, then Y: stays an ordinary edge trick
 let c2=0,m=0;for(const w of[.2,.6]){up(16);until(p=>p.st==='air');until(p=>p.vy<0&&(p.y-RR)/-p.vy<.09,200);B(1,1);until(p=>p.st==='lip',60);if(P().st==='lip'){m++;A(6);T(3);A(20);T(2);A(20);if(inv())c2++}else o.push('     '+P().st+' y '+P().y.toFixed(1)+' '+nm());B(1,0);A(5)}ok('edge trick from above, then Y and X: not upside down',m>0&&!c2,`${m} caught`);
 // ollie towards the ramp with a grab: not upside down until it rolls up
 G.begin();clr();Object.assign(P(),{s:2,x:2,z:28,vs:12,vz:.5});B(0,1);A(20);B(0,0);A(6);B(1,1);A(2);B(3,1);let q=0;while(P().st==='air'&&q++<100)A(1);ok('ollie at the ramp with both held lands first',P().st==='ground'&&!inv(),nm());B(1,0);B(3,0);
 return out()});
// 3. start the story over
await show(()=>{const G=__game,vis=e=>!e.hidden&&!!e.offsetParent;localStorage.clear();G.resetStory();G.goHome();A(3);ok('no progress: no button',!vis($('replay')));
 Object.assign(G.story,{met:1,wiz:1,rep:1234,slices:[0,3,5],won:0});G.story.own.stoop=1500;G.story.warm.stoop=1;G.saveStory();G.setRat({hat:'Pizza hat',neck:'Hourglass'});G.goHome();A(3);ok('home shows it',vis($('replay')),txt($('replay')));
 $('replay').click();A(2);ok('asks first',/turfs, reputation/.test(txt($('ml')))&&txt($('replay'))==='Yes, start over'&&G.story.rep===1234,txt($('ml')));$('custb').click();A(2);$('cdone').click();A(2);ok('going elsewhere cancels',txt($('replay'))==='Start story over'&&!/Start the story over/.test(txt($('ml'))),txt($('ml')));
 $('replay').click();A(2);$('replay').click();A(4);ok('starts at the beginning',G.MAP==='city'&&G.phase==='talk'&&!G.story.rep&&!G.story.slices.length&&!Object.keys(G.story.own).length&&!G.story.wiz,JSON.stringify(G.story));
 ok('looks stay unlocked',G.RAT.hat==='Pizza hat'&&!G.lockOf('hat','Pizza hat')&&!G.lockOf('neck','Hourglass')&&!!G.lockOf('back','Pizza box')&&!!G.lockOf('shoes','Wheat boots'),JSON.stringify(G.earned));
 while(G.phase==='talk')G.nextTalk();A(30);T(9);A(3);ok('pause menu has it',vis($('replay')),txt($('ml')));$('replay').click();A(2);$('replay').click();A(4);ok('again from the pause menu',G.phase==='talk'&&!Object.keys(G.story.warm).length&&!G.story.met);
 while(G.phase==='talk')G.nextTalk();G.warm=null;const s0=G.SLICES[0];Object.assign(P(),{x:s0[0]??s0.x,s:s0[0]??s0.x});A(2);G.story.slices.length=0;for(let i=0;i<4;i++){const s=G.SLICES[i];Object.assign(P(),{st:'air',x:s.x,s:s.x,z:s.z,y:s.y-.8,vy:0,vx:0,vz:0,vert:0,air:.2});A(1);o.push('     '+txt($('pn')));}
 G.goHome();G.begin();A(20);T(9);A(2);ok('free skate pause does not have it',!vis($('replay')));T(9);A(2);G.startLesson(0);A(5);T(9);A(2);ok('nor lessons',!vis($('replay')));$('leave').click();A(2);
 return out()});
// 4. markings
await show(()=>{const G=__game;G.goHome();A(2);G.setRat({mark:'Stripe'});ok('old single marking',JSON.stringify(G.RAT.mark)==='["Stripe"]');$('custb').click();A(2);const tab=n=>[...$('tabs').children].find(b=>txt(b)===n).click();tab('Fur');A(2);const mk=n=>[...document.querySelectorAll('#opts [data-k=mark]')].find(b=>b.dataset.v===n),on=()=>[...document.querySelectorAll('#opts [data-k=mark]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(txt).join('+');
 mk('Freckles').click();A(1);mk('Light snout').click();A(1);ok('three at once',on()==='Light snout+Stripe+Freckles',on());ok('focus stays',document.activeElement===mk('Light snout'));mk('Stripe').click();A(1);ok('click again takes one off',on()==='Light snout+Freckles',on());ok('saved',localStorage.getItem(localStorage.getItem('skaterat.who')==='1'?'skaterat.rat2':'skaterat.rat').includes('"mark":["Light snout","Freckles"]'));mk('None').click();A(1);ok('None clears',on()==='None');
 for(const n of['Light snout','Eye patch','Rosy cheeks','Stripe','Freckles','Buck teeth','Whisker tuft'])mk(n).click();ok('all seven',G.RAT.mark.length===7);$('creset').click();A(1);ok('reset',G.RAT.mark.length===0);let mx=0,s=0;for(let i=0;i<60;i++){$('crand').click();mx=Math.max(mx,G.RAT.mark.length);s+=G.RAT.mark.length}ok('surprise mixes them',mx>1,`up to ${mx}, average ${(s/60).toFixed(1)}`);$('creset').click();$('cdone').click();return out()});
// 5. saved controls and rats from before
const pre=async(name,val,rat)=>{await pg.evaluate(([v,r])=>{localStorage.clear();if(v)localStorage.setItem('skaterat.controls',JSON.stringify(v));if(r)localStorage.setItem('skaterat.rat',JSON.stringify(r))},[val,rat]);await pg.reload();await pg.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled);console.log(name,await pg.evaluate(()=>JSON.stringify([__game.PAD.manual,__game.PAD.shift,__game.PAD.flip,__game.RAT.mark,__game.RAT.fur])))};
const base={jump:0,grab:1,flip:2,grind:3,power:4,manual:6,shift:7,rewind:5,start:9},keys={up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD',jump:'Space',flip:'KeyJ',grab:'KeyL',grind:'KeyI',manual:'KeyK',shift:'ShiftLeft',rewind:'KeyR',power:'KeyT',slow:'KeyQ',pause:'KeyE',forward:'KeyF'};
await pre('nothing saved -> 7,6:',null);await pre('old defaults saved -> 7,6:',{keys,labels:{},std:base,other:base},{name:'Zip',fur:'#c47a45',mark:'Eye patch'});await pre('old set, X and Y swapped -> 7,6,3:',{keys,labels:{},std:{...base,flip:3,grind:2},other:base});await pre('manual already on RT -> 7,6:',{keys,std:{...base,manual:7,shift:6},other:base});await pre('manual on RB, rewind on LT -> 5,7:',{keys,std:{...base,manual:5,rewind:6},other:base});await pre('new set, moved back to LT -> 6,7:',{v:2,keys,std:base,other:base});
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
