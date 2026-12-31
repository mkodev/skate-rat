import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
export async function open(size={width:1280,height:760}){
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:size}); const errs=[];
 pg.on('pageerror',e=>errs.push(String(e))); pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text().slice(0,300))});
 const H={'access-control-allow-origin':'*'};
 await pg.route('**/*',r=>{const u=r.request().url();
  if(u.includes('three.module'))return r.fulfill({headers:H,contentType:'text/javascript',body:fs.readFileSync('/root/skate/node_modules/three/build/three.module.min.js'.replace('/root',process.env.HOME))});
  if(u.startsWith('http://t/')){const f=process.env.HOME+'/skate/out/'+(u.slice(9)||'index.html');return fs.existsSync(f)?r.fulfill({contentType:f.endsWith('js')?'text/javascript':'text/html',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})}
  return r.abort()});
pg.on('pageerror',e=>console.log('PE',e.stack.slice(0,400)));pg.on('console',m=>console.log('C',m.text().slice(0,400)));await pg.goto('http://t/');await pg.waitForTimeout(3000);return {b,pg,errs:[]};
 await pg.evaluate(()=>{window.__manual=true}); return {b,pg,errs};
}
