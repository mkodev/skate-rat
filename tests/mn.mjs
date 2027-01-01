import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const D='/tmp/w55/'+process.argv[2]; const { b, pg, errs } = await open({ width: 1280, height: 720 }); await pg.evaluate(()=>{window.__norender=true}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__manual=true});
const snap=async n=>{await pg.evaluate(()=>{for(let i=0;i<50;i++)G.R3.draw(.05);__norender=false;G.R3.draw(.01);__norender=true});await pg.screenshot({path:`${D}-${n}.png`})};
await snap('m');await pg.getByText('Customize rat',{exact:true}).first().click({force:true});await snap('c');const t=await pg.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(x=>/^(Hat|Board|Fur)$/.test(x)).join());
await pg.getByText('Hat',{exact:true}).first().click({force:true}).catch(()=>{});await snap('h');
await pg.evaluate(()=>{G.goHome&&0;});
await pg.evaluate(()=>{window.__manual=true;const pads=[0,1].map(i=>({index:i,connected:true,id:'8BitDo '+i,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>pads;G.seats.splice(0,2,0,1);G.beginDuo();for(let i=0;i<90;i++)G.advance(1/60);__norender=false;G.advance(1/60);__norender=true});await pg.screenshot({path:`${D}-2.png`});
console.log(t,errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4)); await b.close();
