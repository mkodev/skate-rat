import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
await pg.evaluate(()=>{__quiet=false;document.getElementById('storyb').click();__game.nextTalk(true);
 window.put=(x,z,a,n=50)=>{const G=__game,p=G.S.p;if(G.phase==='talk')G.nextTalk(true);G.view.free=9;for(let i=0;i<n;i++){__norender=i<n-1;Object.assign(p,{x,s:x,z,y:Math.max(0,G.solidH(x,z)),vs:Math.sin(a)*.3,vz:Math.cos(a)*.3,st:'ground'});G.view.a=a;G.S.cops.forEach(c=>c.cool=9);G.advance(1/60)}}});
const V=[[33.5,57,1.57],[-31,73,0],[-20.5,110,-1.57],[0,129,0],[60.9+6,205,.6],[0,256,0],[-56,190,0],[24,300,.5],[-70,280,-1]];
for(let k=0;k<V.length;k++){await pg.evaluate(v=>{put(...v)},V[k]);await pg.screenshot({path:`D${k}.png`})}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
