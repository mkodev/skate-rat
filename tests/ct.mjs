import {open} from './shot_out.mjs';
const {b,pg,errs}=await open({width:1280,height:720});await pg.evaluate(()=>{custb.click()});
const S=async(tab,o,n)=>{await pg.evaluate(([tab,o])=>{Object.assign(__game.RAT,o);document.querySelectorAll('#tabs button')[tab].click();document.querySelector('#opts [aria-pressed=true]')?.click();for(let i=0;i<60;i++){__norender=i<59;__game.advance(1/60)}},[tab,o]);await pg.screenshot({path:`out/ct${n}.png`})};
await S(4,{hat:'Frog hat',hatC:'#3fa34d'},0);await S(6,{tail:'Bow',glove:'Boxing gloves',back:'Turtle shell'},1);await S(2,{shirt:'Varsity jacket'},2);
let n=3;for(const a of ['Racing stripes','Cat eyes','Skyline','Flowers'])await S(7,{art:a,artC:'#ffc21a',deckC:'#1f6fe0'},n++);
console.log(await pg.evaluate(()=>{const G=__game,bad=[];for(let k=0;k<60;k++){crand.click();for(const [n,fs] of [...document.querySelectorAll('#tabs button')].entries()){}const v=JSON.parse(localStorage.getItem('skaterat.rat'));if(v.hat==='Police cap'||v.shoes==='Wheat boots')bad.push(v.hat+v.shoes)}return JSON.stringify(bad)}));
console.log(errs.filter(e=>!/GPU stall|GL|ERR_FAILED/.test(e)));await b.close();
