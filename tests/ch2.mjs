// pictures of the character screen at other sizes, and with a controller
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
for (const [n,w,h,pad] of [['pad',1280,720,1],['phone',390,780,0],['wide',844,390,1]]) { const { b, pg, errs } = await open({ width: w, height: h });
 await pg.evaluate(()=>{window.__manual=true;window.__norender=true;G0=__game;}).catch(()=>{}); await pg.evaluate(dlib);
 console.log(n, await pg.evaluate(pad=>{if(pad){X(0,0,1);A(2);X(0,0);A(2)}for(const n of ['Cheddar','Munster Jr','WWWWWWWWWWWW']){G.newRat();G.setRat({name:n})}$('custb').click();$('cdel').click();A(1);const o=$('opts'),c=$('custom').getBoundingClientRect();return JSON.stringify({opts:[o.clientHeight,o.scrollHeight,o.scrollWidth-o.clientWidth],card:[c.top,c.bottom,c.right]})},pad));
 const s=async k=>{await pg.evaluate(()=>{for(let i=0;i<20;i++)G.R3.draw(.05);__norender=false;G.R3.draw(.01);__norender=true});await pg.screenshot({path:`/tmp/w56/${n}-${k}.png`})};
 await s('ask'); await pg.evaluate(()=>{$('cno').click();$('cnew').click();A(1)}); await s('new'); console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e))); await b.close(); }
