import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:{width:1000,height:600},offline:true});const pg=await c.newPage();const e=[],rq=[];
pg.on('pageerror',x=>e.push(String(x)));pg.on('console',m=>m.type()==='error'&&e.push(m.text()));pg.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))rq.push(r.url())});
await pg.goto('file://'+process.env.HOME+'/skate/pack/t/Skate%20Rat/Skate%20Rat.html');await pg.waitForFunction(()=>!document.getElementById('play').disabled,null,{timeout:20000});
await pg.screenshot({path:'z0.png'});await pg.click('#play');await pg.keyboard.down('KeyW');await pg.waitForTimeout(3000);await pg.keyboard.down('Space');await pg.waitForTimeout(1200);await pg.keyboard.up('Space');await pg.waitForTimeout(700);
await pg.screenshot({path:'z1.png'});console.log(await pg.evaluate(()=>[__game.phase,__game.S.p.st,__game.S.p.z.toFixed(1),__game.S.clock.toFixed(1),document.fonts.check('20px "Bowlby One"'),window.isSecureContext,typeof navigator.getGamepads]),'errors',e,'network',rq);await b.close();
