// animation strip
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { execFileSync } from 'child_process';
const {b,pg}=await open({width:1000,height:600});await pg.evaluate(dlib);await pg.evaluate(()=>{__norender=true;G.begin();A(150)});const f=[];
for(const [w,k] of [['RAT-ICAL!','big'],['NICE & CHEESY!','small'],['SLOW-ZARELLA!','slow'],["THAT'S GONNA LEAVE A MOUSE!",'fall'],['ALL HAIL THE RAT KING!','huge'],['LITTER-ALLY WRECKED!','cat'],['FUHGEDD-ABOUD-CHEESE!','city'],['TIPPY-CLAWS!','manual']]){await pg.evaluate(([w,k])=>{G.words.comic(w,2400,'',1,k);A(1);__norender=false;A(1);__norender=true},[w,k]);await pg.waitForTimeout(500);const q=`/tmp/u3-${f.length}.png`;await pg.screenshot({path:q,clip:{x:0,y:180,width:330,height:240}});f.push(q);await pg.evaluate(()=>A(120))}
execFileSync('python3',['sheet.py','/tmp/u3.png','4','330',...f]);await b.close();
