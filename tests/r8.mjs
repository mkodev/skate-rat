// film strips from the editor: node r8.mjs [side|front] -> /tmp/r8-0.png (kickflip + grab), 1 (pop shove-it / heel click), 2 (fingerflip), 3 (fall)     WHO=1 for the rollerblader
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { rlib2 } from './rlib.mjs'; import fs from 'fs'; import { execSync } from 'child_process';
const ang=process.argv[2]||'Side',who=process.env.WHO?'b':'s';const {b,pg,errs}=await open({width:640,height:420});await pg.evaluate(dlib);await pg.evaluate(()=>{window.__norender=true});await pg.evaluate(rlib2);
const at=await pg.evaluate(async ang=>{G.begin();A(20);for(const k of ['cats','traps','fan'])if(k in G.obst)G.setObst(k,0);T(0,2,2);A(40);REC();const t0=G.rec.ts[0],m=[];const mark=n=>m.push([n,G.S.t-t0]);
 B(0,0,1);A(18);B(0,0,0);A(4);mark('flip');T(0,2,2);A(75);B(0,7,1);A(2);mark('pop');T(0,3,2);B(0,7,0);A(75);mark('finger');T(0,1,2);A(80);const p=G.S.p;p.st='bail';p.bt=0;p.why='test';p.br=.3;p.vy=3;mark('fall');A(110);REC();const id=lastTake().id;G.goHome();await edit(id);G.film.on=false;const e=[...document.querySelectorAll('#fmangles button')].find(b=>b.textContent===ang);e.click();G.film.clip.shots[0].dist=5.2;K('KeyH');A(1);const nm=G.film.by['p.names'];return [m,nm.t.map((t,i)=>[+(t/30).toFixed(2),nm.v[i]])]},ang);
console.log(JSON.stringify(at));let s=0;for(const [n,t] of at[0]){const w=n==='fall'?1.7:.75;const pics=await pg.evaluate(([t,w])=>{const o=[];__norender=false;for(let i=0;i<12;i++){G.filmGo(t-.08+w*i/11);A(1);const c=document.createElement('canvas');c.width=320;c.height=240;const f=$('fmt').getBoundingClientRect(),cv=G.R3.canvas,k=cv.width/innerWidth;G.R3.drawFilm(0);const h=f.height*k,ww=h*320/240;c.getContext('2d').drawImage(cv,(f.left+f.width/2)*k-ww/2,f.top*k,ww,h,0,0,320,240);o.push(c.toDataURL('image/jpeg',.85))}return o},[t,w]);pics.forEach((p,i)=>fs.writeFileSync(`/tmp/r8c-${i}.jpg`,Buffer.from(p.split(',')[1],'base64')));
 execSync(`python3 -c "
from PIL import Image
o=Image.new('RGB',(320*6,480))
for i in range(12): o.paste(Image.open(f'/tmp/r8c-{i}.jpg'),((i%6)*320,(i//6)*240))
o.save('/tmp/r8-${who}${s}.png')"`);s++}
const e=errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));if(e.length)console.log(e.slice(0,6));await b.close();
