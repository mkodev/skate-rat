import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const [,,mode='two',place='drain']=process.argv;
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib);
await pg.evaluate(([m,p])=>{window.__norender=true;A(5);if(m==='two')join(p);else{(p==='city'?$('storyb'):$('play')).click();A(5)}A(60);window.__norender=false;A(2)},[mode,place]);
console.log(mode,place,await pg.evaluate(()=>{const sc=G.R3.scene,rows=[];let all=0;const vis=o=>{let q=o;while(q){if(!q.visible)return false;q=q.parent}return true};
 sc.children.forEach((c,i)=>{let n=0,cast=0;c.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&vis(o)){n++;if(o.castShadow)cast++}});all+=n;rows.push([n,cast,i,c.type,c.name||'',c.children.length,(c.position.x|0)+','+(c.position.y|0)+','+(c.position.z|0)].join(' '))});rows.sort((a,b)=>parseInt(b)-parseInt(a));return 'all '+all+' top '+sc.children.length+'\n'+rows.slice(0,26).join('\n')}));await b.close();
