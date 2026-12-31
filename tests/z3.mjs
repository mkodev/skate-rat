import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1280,height:660}});
await pg.goto('file://'+process.env.HOME+'/skate/pack/t/Skate%20Rat/Skate%20Rat.html');await pg.waitForFunction(()=>!document.getElementById('play').disabled);await pg.click('#play');await pg.waitForTimeout(500);await pg.keyboard.press('Escape');await pg.waitForTimeout(300);await pg.screenshot({path:'R0.png'});await b.close();
