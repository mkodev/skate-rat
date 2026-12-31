// the rollerblading rat in the menus. node rd.mjs [WxH]
import {open} from './shot_out.mjs';import {bslib} from './bslib.mjs';const [W,H]=(process.argv[2]||'1280x720').split('x').map(Number);
const {b,pg,errs}=await open({width:W,height:H});await pg.evaluate(bslib);const t=`/tmp/rd-${W}`;
const sh=async n=>{await pg.evaluate(()=>{for(let i=0;i<70;i++){__norender=i<69;__game.advance(1/60)}__norender=true});await pg.screenshot({path:`${t}-${n}.png`})};
await sh('home0');await pg.click('#who button:nth-child(2)');await sh('home1');
await pg.click('#custb');await sh('fur');const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button')].map(e=>e.textContent));console.log(tabs.join(','));
for(const [i,n] of tabs.entries())if(['Blades','Wheels','Board'].includes(n)){await pg.evaluate(i=>document.querySelectorAll('#tabs button')[i].click(),i);await sh(n)}
console.log(await pg.evaluate(()=>[...document.querySelectorAll('#opts h3,#opts legend,#opts strong')].map(e=>e.textContent).join('|')));
await pg.evaluate(()=>document.querySelector('#who2 button').click());await sh('back0');
console.log(errs.filter(e=>!/GPU stall|GL|ERR_FAILED/.test(e)));await b.close();
