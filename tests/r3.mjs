// one picture per camera and place: node r3.mjs place WxH -> /tmp/r3-place.png (a sheet)
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { rlib2 } from './rlib.mjs'; import fs from 'fs'; import { execSync } from 'child_process';
const place=process.argv[2];const {b,pg,errs}=await open({width:1000,height:640});await pg.evaluate(dlib);await pg.evaluate(rlib2);
const n=await pg.evaluate(async place=>{window.__norender=true;if(place==='city'){G.beginStory();A(5);while(G.talk)G.nextTalk();A(5)}else if(place==='boss'){G.beginBoss();A(30)}else{G.begin();A(20)}
 const id=await takeOf(()=>{tricks(place==='boss'?3:5)});__norender=false;await edit(id);G.film.on=false;return [G.film.n,G.film.combos.length,G.film.falls.length]},place);console.log(place,n);
const shots=[['follow'],['fixed'],['orbit'],['tripod'],['free']],angles=['Behind','Side','Front','Low','High','Top'];const cap=async name=>{fs.writeFileSync(`/tmp/r3c-${name}.png`,Buffer.from((await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');G.R3.drawFilm(0);g.drawImage(G.R3.canvas,0,0,640,360);return c.toDataURL()})).split(',')[1],'base64'))};
const names=[];for(const a of angles){await pg.evaluate(a=>{const f=G.film;G.filmGo(Math.min(f.len*.55,8));A(2);[...document.querySelectorAll('#fmangles button')].find(b=>b.textContent===a).click();A(2)},a);await cap(a);names.push(a)}
for(const m of ['fixed','orbit','tripod','free']){await pg.evaluate(m=>{const f=G.film;G.filmGo(Math.min(f.len*.55,8));A(2);G.setMode('follow');[...document.querySelectorAll('#fmangles button')].find(b=>b.textContent==='Side').click();G.setMode(m);G.filmGo(f.t+1.2);A(3)},m);await cap(m);names.push(m)}
fs.writeFileSync('/tmp/sheet3.py',`from PIL import Image,ImageDraw
n=${JSON.stringify(names)};o=Image.new('RGB',(640*3,360*4));d=ImageDraw.Draw(o)
for i,k in enumerate(n):
  o.paste(Image.open(f'/tmp/r3c-{k}.png').convert('RGB'),((i%3)*640,(i//3)*360));d.text(((i%3)*640+8,(i//3)*360+6),k,fill='red')
o.resize((1440,1080)).save('/tmp/r3-${place}.png')`);execSync('python3 /tmp/sheet3.py');const e=errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));if(e.length)console.log(e.slice(0,6));await b.close();
