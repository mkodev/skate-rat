// gem size: gaps between gems in every map, and pictures. node gs.mjs <prefix>
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const pre=process.argv[2]||'/tmp/gs';const {b,pg,errs}=await open({width:960,height:540});await pg.evaluate(dlib);
const near=()=>{const g=G.GEMS,o=[];for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const d=Math.hypot(g[i].x-g[j].x,g[i].y-g[j].y,g[i].z-g[j].z);if(d<5)o.push([+d.toFixed(2),g[i].type,g[j].type,g[i].x,g[i].z])}return JSON.stringify([G.MAP,g.length,o.sort((a,b)=>a[0]-b[0]).slice(0,12)])};
const shot=async(n,x,z)=>{await pg.evaluate(([x,z])=>{Object.assign(G.S.p,{st:'ground',x,s:x,y:0,z,vs:0,vz:12});for(let i=0;i<50;i++){G.S.p.x=G.S.p.s=x;G.advance?0:0}window.__norender=false},[x,z]);await pg.evaluate(([x,z])=>{A(40)},[x,z]);await pg.waitForTimeout(400);await pg.screenshot({path:`${pre}_${n}.png`})};
await pg.evaluate(()=>{G.begin();A(3)});console.log(await pg.evaluate(near));
await shot('drain',0,5);await shot('mid',4,82);
await pg.evaluate(()=>{G.goHome();G.beginStory();A(5);while(G.talk)G.nextTalk();A(10)});console.log(await pg.evaluate(near));
await shot('wiz',41,8);await shot('park',11.5,110);
await pg.evaluate(()=>{G.goHome();G.beginBoss();A(30)});console.log(await pg.evaluate(near));
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
