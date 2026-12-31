import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__norender=true;A(5)});
await show(pg,()=>{const cv=document.querySelector('canvas'),w0=cv.width;join('city');const st=()=>`${G.R3.ease} ${cv.width}`;A(600);ok('fast computer: nothing changes',G.R3.ease===0&&cv.width===w0,st());const l=[];for(let i=0;i<900;i++){G.advance(.04);const s=st();if(l.at(-1)!==s)l.push(s)}ok('slow computer: sharpness, then shadows',G.R3.ease===3,l.join(' > '));A(600);ok('stays there',G.R3.ease===3);G.goHome();A(5);ok('one player is as sharp as before',G.R3.ease===0&&cv.width===w0,st());return done()});
await pg.evaluate(()=>{join('city');A(100);for(let i=0;i<900;i++)G.advance(.04);__norender=false;A(2);__norender=true});await pg.screenshot({path:'/tmp/d9.png'});
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
