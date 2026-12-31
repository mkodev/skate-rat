// pictures of the clip editor: node r2.mjs place WxH …
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { rlib2 } from './rlib.mjs';
const place=process.argv[2];for(const a of process.argv.slice(3)){const [width,height]=a.split('x').map(Number);const {b,pg,errs}=await open({width,height});await pg.evaluate(dlib);await pg.evaluate(rlib2);
 console.log(await pg.evaluate(async place=>{window.__norender=true;if(place==='city'){G.beginStory();A(5);while(G.talk)G.nextTalk();A(5)}else if(place==='boss'){G.beginBoss();A(30)}else{G.begin();A(20)}
  __norender=false;A(1);const id=await takeOf(()=>{__norender=true;tricks(place==='boss'?3:5)});A(2);return JSON.stringify({n:lastTake().n,best:lastTake().best,pic:lastTake().pic.length,id})},place));
 await pg.evaluate(()=>{$('tapb').click();__norender=false;A(3)});await pg.screenshot({path:`/tmp/r2-${place}-list-${a}.png`});
 await pg.evaluate(async()=>{await edit(lastTake().id);G.film.on=false;const c=G.film.combos.find(c=>c.v);G.filmGo(c?c.a+(c.b-c.a)*.55:G.film.len/2);A(2)});await pg.screenshot({path:`/tmp/r2-${place}-edit-${a}.png`});
 const e=errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));if(e.length)console.log(a,e.slice(0,5));await b.close()}
