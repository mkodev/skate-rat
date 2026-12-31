import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg}=await open({width:1000,height:620});await pg.evaluate(lib);
await pg.evaluate(()=>{__quiet=false;storyb.click();__game.nextTalk(true);window.put=(x,z,a,n=50)=>{const G=__game,p=G.S.p;for(let i=0;i<n;i++){if(G.phase==='talk')G.nextTalk(true);G.warm=null;__norender=i<n-1;Object.assign(p,{x,s:x,z,y:Math.max(0,G.solidH(x,z)),vs:Math.sin(a)*.3,vz:Math.cos(a)*.3,st:'ground'});G.view.a=a;G.S.cops.forEach(c=>c.cool=9);G.advance(1/60)}}});
let k=0;for(const v of [[30,30,1.57],[30,30,-1.57],[60,29,-1.57],[20,112,1.57]]){await pg.evaluate(v=>put(...v),v);await pg.screenshot({path:`W${k++}.png`})}
await b.close();
