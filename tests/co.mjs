import {open} from './shot_out.mjs';import {execSync} from 'child_process';
const CL=process.env.LOW?{x:560,y:330,width:300,height:225}:{x:500,y:60,width:380,height:490};const [,,part='0',N='3']=process.argv;const {b,pg,errs}=await open({width:900,height:558});
await pg.evaluate(()=>{custb.click()});const n0={hat:'No hat',specs:'No glasses',neck:'Nothing',back:'Nothing',legs:'Long pants',shoes:'Sneakers',glove:'Bare paws',tail:'Plain',print:'No print',shirt:'Hoodie',shirtC:'#1f6fe0',printC:'#ffc21a',pantsC:'#2e6f9e',fur:'#8b7f86',art:'Plain'};
const L=[
{hat:'Police cap',shirt:'Varsity jacket',shirtC:'#ee4b2b',printC:'#fff6e4',specs:'Aviators',specsC:'#d9a520',shoes:'High tops',shoeC:'#ee4b2b'},
{hat:'Sombrero',hatC:'#ee4b2b',neck:'Flower lei',neckC:'#ff7fb0',back:'Guitar',backC:'#ff8a1f',print:'Flowers',legs:'Track pants',pantsC:'#23386b'},
{hat:'Space helmet',hatC:'#ff8a1f',shirt:'Puffer vest',shirtC:'#fff6e4',printC:'#6cc8f0',shoes:'Rain boots',shoeC:'#ffc21a',glove:'Boxing gloves',gloveC:'#ee4b2b'},
{hat:'Frog hat',hatC:'#3fa34d',back:'Turtle shell',backC:'#3fa34d',shirt:'T-shirt',print:'Checkers',shoes:'Bunny slippers',shoeC:'#ff7fb0',tail:'Bow',tailC:'#ff7fb0'},
{hat:'Traffic cone',hatC:'#ff8a1f',back:'Boombox',backC:'#ee4b2b',print:'Flames',shirtC:'#2b2833',legs:'Ripped jeans',glove:'Fingerless gloves',gloveC:'#2b2833'},
{hat:'Beret',hatC:'#ee4b2b',legs:'Kilt',pantsC:'#ee4b2b',neck:'Bell collar',neckC:'#ee4b2b',tail:'Fluffy',shirt:'T-shirt',shirtC:'#fff6e4',print:'Stripes',printC:'#23386b'},
{hat:'Santa hat',hatC:'#ee4b2b',specs:'Swirl specs',neck:'Cheese pendant',neckC:'#d9a520',tail:'Gold rings',shirtC:'#ee4b2b'},
{hat:'Flower crown',hatC:'#ff7fb0',specs:'Ski goggles',specsC:'#fff6e4',back:'Shark fin',backC:'#8b8f98',tail:'Stripes',tailC:'#2b2833',shirt:'No shirt'},
{hat:'Ninja headband',hatC:'#ee4b2b',shirt:'Varsity jacket',shirtC:'#2b2833',print:'Rat skull',printC:'#ffc21a',glove:'Wristbands',gloveC:'#ee4b2b',legs:'Kilt',pantsC:'#3fa34d',back:'Cape'},
{hat:'Cat ears',hatC:'#2b2833',shirt:'Puffer vest',shirtC:'#ff8a1f',printC:'#2b2833',back:'Boombox',backC:'#8b8f98',neck:'Scarf',neckC:'#3fa34d',specs:'Aviators',specsC:'#2b2833'},
];
const i0=+part*+N;const list=process.env.ONE?JSON.parse(process.env.ONE):L.slice(i0,i0+ +N);
let r=0;for(const o of list){await pg.evaluate(o=>{const G=__game;Object.assign(G.RAT,o);document.querySelectorAll('#tabs button')[1].click();document.querySelector('#opts [aria-pressed=true]').click()},{...n0,...o});
 for(let k=0;k<4;k++){await pg.evaluate(k=>{if(k)cturn.click();for(let i=0;i<40;i++){__norender=i<39;__game.advance(1/60)}},k);await pg.screenshot({path:`out/co_${part}_${r}_${k}.png`,clip:CL})}r++}
console.log(errs.filter(e=>!/GPU stall|GL|ERR_FAILED/.test(e)));await b.close();
