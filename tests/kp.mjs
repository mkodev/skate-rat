// frames of a push: old|new, side or back
import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const [,,mode='side',pre='K',looks='']=process.argv;const {b,pg,errs}=await open({width:600,height:560});await pg.evaluate(lib);if(looks){await pg.evaluate(l=>localStorage.setItem('skaterat.rat',l),looks);await pg.reload();await pg.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled);await pg.evaluate(()=>{window.__manual=true});await pg.evaluate(lib)}
await pg.evaluate(([mode,looks])=>{window.G=__game;__quiet=false;G.begin();document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');if(mode==='close')camb?.click();
 if(mode==='jump')window.JUMP=1;window.go=(v)=>{const p=G.S.p;G.S.flk.forEach(o=>o.t=50);Object.assign(p,{x:0,s:0,z:112,y:0,vs:0,vz:v,st:'ground',manual:0,push:0});G.S.trap.forEach(c=>c.t=99);G.S.cat.forEach(c=>c.down=99);G.view.a=0};
 if(mode!=='back'&&mode!=='close')window.__shotCam=(c,p)=>{const m=mode==='front'?[1.6,1.3,2.6]:[3.4,1.1,.2];c.position.set(p.x+m[0],m[1],p.z+m[2]);c.lookAt(p.x,.85,p.z);c.fov=40;c.updateProjectionMatrix()};go(9);for(let i=0;i<40;i++){G.advance(1/60);G.S.p.z=112;}},[mode,looks]);
const T=mode==='jump'?[4,8,11,14,17,18,20,23,28]:mode==='twice'?[2,8,14,20,23,26,29,33,37]:[1,3,6,9,13,17,22,28,36];let done=0,k=0;
await pg.evaluate(()=>{go(9);G.press('flip');G.advance(1/60);G.release('flip')});
for(const n of T){await pg.evaluate(([n,d,tw])=>{for(let i=d;i<n;i++){if(tw&&i===24){G.press('flip')}if(window.JUMP&&i===9)G.press('jump');if(window.JUMP&&i===17)G.release('jump');G.advance(1/60);G.release('flip')}},[n,done,mode==='twice']);done=n;await pg.waitForTimeout(60);await pg.screenshot({path:`${pre}${k++}.png`,clip:mode==='back'||mode==='close'?{x:130,y:150,width:340,height:340}:{x:60,y:40,width:480,height:480}})}
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
