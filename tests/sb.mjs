// every menu with the scrollbars a Windows browser shows: SB=1 node sb.mjs WxH      pictures in /tmp/sb-WxH-*.png, prints what scrolls
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { rlib2 } from './rlib.mjs';
const [width,height]=process.argv[2].split('x').map(Number);const {b,pg,errs}=await open({width,height});await pg.evaluate(dlib);await pg.evaluate(()=>{window.__norender=true});await pg.evaluate(rlib2);
const shot=async n=>{await pg.evaluate(()=>{__norender=false;A(2);__norender=true});await pg.screenshot({path:`/tmp/sb-${width}x${height}-${n}.png`});console.log(n,await pg.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e);return e.offsetParent!==null||c.position==='fixed'}).filter(e=>{const c=getComputedStyle(e);return(e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(c.overflowY)||e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(c.overflowX))&&e.clientHeight>0}).map(e=>`${e.id||e.className||e.tagName} ${e.clientWidth}x${e.clientHeight} holds ${e.scrollWidth}x${e.scrollHeight}`).join(' | ')))};
await pg.evaluate(()=>{G.goHome();A(200)});await shot("home");
await pg.evaluate(()=>{[...document.querySelectorAll('#menu button')].find(q=>/Customize/.test(q.textContent)&&q.offsetParent).click();A(5)});await shot('custom');
await pg.evaluate(()=>{G.goHome();A(3);G.begin();A(20);for(let i=0;i<5;i++){REC();__norender=false;A(2);__norender=true;tricks(1);REC();A(5)}T(0,9);A(3)});await shot('paused');
await pg.evaluate(()=>{$('tapb').click();A(2)});await shot('list');
await pg.evaluate(async()=>{const id=[...G.shelf.takes.keys()][0];G.openFilm(id);for(let i=0;i<60&&!G.film;i++)await new Promise(r=>setTimeout(r,50));A(5)});await shot('edit');
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
