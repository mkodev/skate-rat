// pictures of the split screen: node d6.mjs WxH prefix [place]
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const [,,size='1280x720',pre='/tmp/d6',place='city']=process.argv,[width,height]=size.split('x').map(Number);
const {b,pg,errs}=await open({width,height}); await pg.evaluate(dlib); const ev=(f,a)=>pg.evaluate(f,a),snap=async n=>{await ev(()=>{__norender=false;A(2);__norender=true});await pg.screenshot({path:`${pre}-${n}.png`})};
await ev(()=>{A(5);$('duob').click();A(2);T(0,0);T(1,0)});await snap('card');
await ev(place=>{window.__norender=true;join(place,'battle');A(150);P(0).score=12450;P(1).score=8300;
 // player 1 grinds, player 2 jumps close by
 T(1,2);B(1,0,1);A(22);B(1,0,0);A(3);T(1,2);A(8)},place);await snap('a');
await ev(()=>{A(60);P(0).ch.slow=2;P(0).ch.pause=1;P(1).ch.ff=3;X(1,-1,-.4);for(let i=0;i<5;i++){T(1,2);A(16)}X(1,0,-1);A(40);B(0,4,1);A(14)});await snap('b');
await ev(()=>{B(0,4,0);A(3);T(0,7);A(20);T(0,2);A(10);T(1,9);A(20)});await snap('pause');
await ev(()=>{T(1,9);A(5);G.duo.clock=.02;for(const j of[0,1]){P(j).combo=null;Object.assign(P(j).p,{manual:0,st:"ground",rail:-1,y:0})}A(4)});await snap('up');await ev(()=>{let n=0;while(G.phase==='play'&&n++<1200)A(1);A(5)});await snap('end');
console.log(size,errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
