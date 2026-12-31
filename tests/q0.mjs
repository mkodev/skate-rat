import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
await pg.evaluate(()=>{__quiet=false;__norender=true;for(let i=0;i<30;i++)__game.advance(1/60);__norender=false;__game.advance(1/60)});await pg.screenshot({path:'C0.png'});
await pg.evaluate(()=>{const t=performance.now();document.getElementById('storyb').click();for(let i=0;i<10;i++){__norender=i<9;__game.advance(1/60)}window.bt=performance.now()-t});await pg.screenshot({path:'C1.png'});
console.log(await pg.evaluate(()=>JSON.stringify({bt,info:__game.info(),ph:__game.phase,map:__game.MAP})));
const V=[[30,80,.2],[-28,45,-.3],[0,112,0],[60,215,1.2],[0,250,0],[-2,344,0],[10,60,3.1]];
for(let k=0;k<V.length;k++){await pg.evaluate(([x,z,a])=>{const G=__game;if(G.phase==='talk')G.nextTalk(true);G.warm=null;const p=G.S.p;Object.assign(p,{x,s:x,z,y:0,vs:Math.sin(a)*3,vz:Math.cos(a)*3,st:'ground'});G.view.a=a;for(let i=0;i<40;i++){__norender=i<39;p.x=x;p.s=x;p.z=z;p.vs=Math.sin(a)*3;p.vz=Math.cos(a)*3;G.view.a=a;G.S.cops.forEach(c=>c.cool=9);G.advance(1/60)}},V[k]);await pg.screenshot({path:`C${k+2}.png`})}
console.log(await pg.evaluate(()=>JSON.stringify(__game.info())),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
