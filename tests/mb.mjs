// words and the balance meter must not cover each other: node mb.mjs WxH [duo|boss|story]
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs'; import { rlib2 } from './rlib.mjs';
const [width,height]=process.argv[2].split('x').map(Number),mode=process.argv[3]||'free';const {b,pg,errs}=await open({width,height});await pg.evaluate(dlib);await pg.evaluate(()=>{window.__norender=true});await pg.evaluate(rlib2);
const box=()=>pg.evaluate(()=>{const v=G.duo?document.querySelector('.pane.p0'):document;const q=i=>{const e=G.duo?v.querySelector('#'+i):$(i);const r=e.getBoundingClientRect(),c=getComputedStyle(e);return c.display==='none'||!r.height?null:[r.left,r.top,r.right,r.bottom].map(Math.round)};const t=G.duo?v.querySelector('#msg'):$('msg');const rg=document.createRange();rg.selectNodeContents(t);const r=rg.getBoundingClientRect();return {msg:t.textContent.trim()?[r.left,r.top,r.right,r.bottom].map(Math.round):null,text:t.textContent.trim(),up:t.classList.contains('up'),bal:q('bal'),hint:q('hint'),st:G.S.p.st,manual:G.S.p.manual}});
const hit=(a,c)=>!!a&&!!c&&a[0]<c[2]&&c[0]<a[2]&&a[1]<c[3]&&c[1]<a[3];let bad=0;
const look=async n=>{const r=await box();const k=hit(r.msg,r.bal),h=hit(r.msg,r.hint);if(k||h)bad++;console.log(k||h?'FAIL':'ok  ',n,JSON.stringify(r));await pg.evaluate(()=>{__norender=false;A(1);__norender=true});await pg.screenshot({path:`/tmp/mb-${process.argv[2]}-${mode}-${n}.png`})};
await pg.evaluate(m=>{if(m==='duo')join('drain','free');else if(m==='boss')G.beginBoss?.();else if(m==='story'){G.beginStory();A(5);while(G.talk)G.nextTalk()}else G.begin();A(30)},mode);
// a grind: pop onto the first rail that comes
await pg.evaluate(()=>{const R=G.rails?.()||null;T(0,2,2);for(let k=0;k<14&&G.S.p.st!=='grind';k++){B(0,0,1);A(22);B(0,0,0);for(let i=0;i<50&&G.S.p.st!=='grind';i++)A(1);if(G.S.p.st==='ground')T(0,2,2)}});
await look('grind-quiet');await pg.evaluate(()=>{REC();A(6)});await look('grind-rec');await pg.evaluate(()=>{A(4)});
await pg.evaluate(()=>{for(let i=0;i<400&&G.S.p.st!=='ground';i++)A(1);A(100);B(0,7,1);A(8)});await look('manual-quiet');await pg.evaluate(()=>{if(G.S.p.manual){B(0,7,0);REC();A(4)}});await look('manual-saved');
await pg.evaluate(()=>{A(300);if(G.S.p.st==='ground')REC();A(4)});await look('ground-rec');
console.log(bad?`FAIL ${bad} overlaps`:'none overlap',errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
