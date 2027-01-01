// pictures of a map from fixed spots: node look.mjs <city|place id> <prefix> "cx,cy,cz>tx,ty,tz@x,z" …   HTML=other build   W=.. H=.. FOV=..
import fs from 'fs'; import { dlib } from './dlib.mjs';
const [map,pre,...shots]=process.argv.slice(2); let html=process.env.HTML; const W=+(process.env.W||960),H=+(process.env.H||540);
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:W,height:H}}),errs=[];
pg.on('pageerror',e=>errs.push(String(e)+(e.stack||'').split('\n')[1])); pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('three.module'))return r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'text/javascript',body:fs.readFileSync('/root/skate/node_modules/three/build/three.module.min.js')});
 if(u==='http://t/')return r.fulfill({contentType:'text/html',body:fs.readFileSync(html||'/root/skate/out/index.html')});return r.abort()});
await pg.goto('http://t/');await pg.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled,null,{timeout:12000}).catch(e=>{console.log(errs);process.exit(1)});await pg.evaluate(()=>{window.__manual=true;window.__norender=true});await pg.evaluate(dlib);
await pg.evaluate(m=>{if(m==='city')G.beginStory();else if(m!=='drain')G.beginPlace(m);else G.begin();A(4);document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden')},map);
const t0=Date.now();
for(let i=0;i<shots.length;i++){const [cam,at]=shots[i].split('@'),[c,t]=cam.split('>').map(q=>q.split(',').map(Number)),a=(at?at.split(',').map(Number):[t[0],t[2]]);
 await pg.evaluate(([c,t,a,fov])=>{const p=G.S.p;Object.assign(p,{x:a[0],s:a[0],z:a[1],vs:0,vz:0,vx:0,vy:0,st:'ground'});p.y=a[2]??G.groundY(a[0],a[1]);window.__shotCam=cam=>{cam.position.set(...c);cam.lookAt(...t);cam.fov=fov;cam.updateProjectionMatrix()};if(fov<0){fov=-fov;G.R3.scene.fog.near=1e4;G.R3.scene.fog.far=2e4}window.__norender=false;A(1);window.__norender=true},[c,t,a,+(process.env.FOV||60)]);
 await pg.screenshot({path:`/tmp/w51/${pre}${i}.png`})}
const inf=await pg.evaluate(()=>{try{return JSON.stringify(G.info())}catch(e){return String(e)}});console.log(pre,shots.length,'pictures',((Date.now()-t0)/1000).toFixed(1)+'s',inf,errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,5));await b.close();
