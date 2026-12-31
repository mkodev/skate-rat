import {open} from './shot_out.mjs';import {bslib} from './bslib.mjs';
const mode=process.argv[2]||'shot',pre=process.argv[3]||'/tmp/bs';const {b,pg,errs}=await open({width:+(process.argv[4]||1280),height:+(process.argv[5]||720)});await pg.evaluate(bslib);
const snap=async(n,f)=>{await pg.evaluate(f);await pg.evaluate(()=>{__norender=false;G=__game;A(1)});await pg.waitForTimeout(60);await pg.screenshot({path:n});await pg.evaluate(()=>{__norender=true})};
await pg.evaluate(()=>{window.G=__game;__norender=true;G.setEasy(0)});
if(mode==='shot'){
 await snap(pre+'1.png',()=>{G.beginBoss();window.F=bot();drive(80,F)});
 await snap(pre+'2.png',()=>{drive(330,F)});
 await snap(pre+'3.png',()=>{drive(1500,F,()=>G.S.bs.atk?.k==='laser'&&G.S.bs.atk.t>1.25)});
 await snap(pre+'4.png',()=>{drive(1500,F,()=>G.S.bs.atk?.k==='wave'&&G.S.bs.atk.z>G.S.p.z-9)});
 await snap(pre+'5.png',()=>{drive(1500,F,()=>G.S.bs.atk?.k==='yarn'&&G.S.bs.atk.z>G.S.p.z-9)});
 await snap(pre+'6.png',()=>{drive(1500,F,()=>G.S.bs.cops.some(c=>c.st==='side'&&c.t>.3))});
 await snap(pre+'7.png',()=>{G.S.bs.z=G.S.p.z-14;drive(30,F)});
 await snap(pre+'8.png',()=>{G.S.combo={pts:4000,mult:9.5,names:['Kickflip','Manual','50-50'],t:2,pow:{},f:1,five:1};G.S.p.link=1.5;G.S.combo.mult=10;drive(14,()=>{});});
 await snap(pre+'9.png',()=>{G.S.p.z=G.BFIN-30;G.S.p.safe=9;G.S.bs.z=G.S.p.z-34;drive(400,()=>{B(2,0);B(0,0);gp.axes[0]=0},()=>G.S.bs.crash>.5)});
}
console.log(JSON.stringify(await pg.evaluate(()=>({ph:G.phase,z:G.S.p.z,x:G.S.p.x,why:G.S.p.why,bs:{...G.S.bs,ob:0,cops:G.S.bs?.cops.map(c=>c.st+c.z.toFixed(0))}}))));
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
