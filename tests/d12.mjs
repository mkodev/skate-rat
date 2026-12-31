// one player screens with the real fonts, to see that nothing else moved
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); const ev=(f,a)=>pg.evaluate(f,a),snap=async n=>{await ev(()=>{__norender=false;A(1);__norender=true});await pg.screenshot({path:`/tmp/d12-${n}.png`})};
await ev(()=>{window.__norender=true;A(5)});await snap('home');
await ev(()=>{$('play').click();A(90);T(0,2);A(30)});await snap('free');await ev(()=>{T(0,9);A(3)});await snap('pause');
await ev(()=>{$('custb').click();A(5)});await snap('closet');await ev(()=>{$('cdone').click();A(2);$('homeb').click();A(3);$('storyb').click();A(60)});await snap('story');
await ev(()=>{T(0,9);A(2);$('homeb').click();A(3);$('bossb').click();A(150)});await snap('boss');
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
