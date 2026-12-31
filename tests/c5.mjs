// menu and customize pictures while idle
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { execFileSync } from 'child_process';
const {b,pg,errs}=await open({width:1100,height:640});await pg.evaluate(dlib);await pg.evaluate(()=>{__norender=true;A(60)});const f=[];
for(const c of [0,1]){if(c)await pg.evaluate(()=>{[...document.querySelectorAll('button')].find(b=>/customi/i.test(b.textContent)&&vis(b)).click();A(90)});for(const d of ['look','wave','scratch','stretch']){const n=`/tmp/c5-${c}${d}.png`;await pg.evaluate(d=>{G.R3.rigs[0].idle.do(d);A(50);__norender=false;A(1);__norender=true},d);await pg.screenshot({path:n});f.push(n)}}
execFileSync('python3',['sheet.py','/tmp/c5.png','4','440',...f]);console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
