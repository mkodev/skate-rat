// the closet opened from the pause menu: node e2.mjs WxH …
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
for(const a of process.argv.slice(2)){const [width,height]=a.split('x').map(Number);const {b,pg,errs}=await open({width,height});await pg.evaluate(dlib);
 const r=await pg.evaluate(()=>{window.__norender=true;A(5);$('play').click();A(200);const st=G.S.t;document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',bubbles:true}));A(5);const ph=G.phase;$('custb').click();A(10);[...$('tabs').children][2]?.click();A(200);__norender=false;A(1);return {st,ph,phase:G.phase,scr:$('menu').dataset.scr,open:!$('custom').hidden}});
 console.log(a,JSON.stringify(r));await pg.screenshot({path:`/tmp/e2-${a}.png`});await b.close()}
