import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
await pg.evaluate(()=>{window.gp={index:0,connected:true,id:'8BitDo',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.out=[];window.pad=0;
 window.A=(n,r)=>{for(let i=0;i<n;i++){window.__norender=!(r&&i===n-1);if(__game.phase==='play'&&!window.pad)H.auto();__game.advance(1/60)}};window.B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v};window.T=i=>{B(i,1);A(3);B(i,0);A(3)};
 window.at=(x,z,a,v)=>{const p=__game.S.p;__game.S.combo=null;Object.assign(p,{x,s:x,z,y:0,vs:Math.sin(a)*v,vz:Math.cos(a)*v,vx:0,vy:0,st:'ground',manual:0,skid:0,link:0});__game.view.a=a}});
if(process.argv[2]==='pad')await pg.evaluate(()=>{navigator.getGamepads=()=>[gp];window.pad=1});
const pad=process.argv[2]==='pad',shot=async f=>{if(!pad){await pg.evaluate(()=>{__quiet=false;A(3,1);__quiet=true});await pg.screenshot({path:f})}};
await pg.evaluate(()=>{storyb.click();while(__game.phase==='talk')__game.nextTalk();A(5);out.push('turf warm '+__game.warm.i);at(27.6,27.2,-2.4,1);A(4);out.push('near: '+hint.textContent)});
await pg.evaluate(()=>{if(pad)T(3);else{__game.press('grind');A(2);__game.release('grind')}out.push('talk '+__game.phase+' '+talk.textContent.slice(0,60))});await pg.evaluate(()=>{A(30)});await shot('Z0.png');
await pg.evaluate(()=>{let n=0;while(__game.phase==='talk'&&n++<9){if(pad)T(0);else __game.nextTalk();}out.push('lines '+n+' warm '+__game.warm.i)});
await pg.evaluate(()=>{at(27,30,1.57,.5);A(20)});await shot('Z1.png');
const rows=[["slow",36],["pause",30],["forward",24]];const padB={slow:2,pause:3,forward:1};let k=2;
for(const [w,z] of rows){await pg.evaluate(([w,z])=>{at(31,z,1.5708,9);let g=0;for(let i=0;i<150&&__game.S.p.x<48;i++){if(!pad)H.auto();A(1)}out.push(w+' tray '+__game.S.tray);if(pad){B(0,1);A(14);B(0,0);A(3);T(2)}else{__game.press('jump');A(14);__game.release('jump');A(3);__game.press('flip');A(2);__game.release('flip')}A(110);out.push('banked '+__game.S.ch[w]+' done '+__game.warm.done.join(''))},[w,z]);
 await pg.evaluate(([w,b])=>{const c=__game.S.t;if(pad){B(4,1);A(2);T(b);B(4,0)}else{__game.press(w);A(2);__game.release(w)}A(3);out.push('used '+__game.S.pw[w].toFixed(1)+' done '+__game.warm.done.join(''))},[w,padB[w]]);if(w!=='forward'){await shot(`Z${k++}.png`);await pg.evaluate(()=>A(30))}}
await pg.evaluate(()=>A(120));await shot('Z4.png');await pg.evaluate(()=>{const t=[];let n=0;while(__game.phase==='talk'&&n++<9){t.push(talk.querySelector('p').textContent.slice(0,40));if(pad)T(0);else __game.nextTalk()}A(5);out.push('end '+t.join(' / '),'after '+__game.phase+' warm back '+__game.warm?.i+' wiz '+__game.story.wiz+' lock "'+__game.lockOf('neck','Hourglass')+'" saved '+/"wiz":1/.test(localStorage['skaterat.story']));
 // after the first turf the list points to him
 __game.warm=null;__game.story.wiz=0;__game.story.own.stoop=1200;__quiet=false;A(3);out.push(st2.textContent);at(27.6,27.2,-2.4,.3);A(2)});await shot('Z5.png');
await pg.evaluate(()=>{const G=__game;G.story.wiz=1;at(27.6,27.2,-2.4,.3);A(2);if(pad)T(3);else{G.press('grind');A(2);G.release('grind')}out.push('again '+talk.textContent.slice(0,70));if(pad)T(1);else G.nextTalk(true);out.push(G.phase+' '+G.warm)});
if(!pad){await pg.evaluate(()=>{__game.goHome();custb.click();[...document.querySelectorAll('#tabs button')][6].click();__game.setRat({neck:'Hourglass'});A(70,1)});await pg.screenshot({path:'Z6.png'})}
console.log(await pg.evaluate(()=>out.join('\n')),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
