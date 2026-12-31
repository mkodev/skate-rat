import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const [,,mode='logic',pre='I']=process.argv;const {b,pg,errs}=await open({width:560,height:520});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=window.G=__game;__quiet=false;__norender=true;G.setEasy(1);G.begin();window.at=(o)=>{const p=G.S.p;for(const k in G.down)G.release(k);G.S.combo=null;G.S.flk.forEach(q=>q.t=50);Object.assign(p,{x:0,s:0,z:30,y:0,vs:0,vz:3,st:'ground',manual:0,push:0,vert:0,plan:0,tw:0,ff:0,vf:0,gt:0,skid:0,link:0,latch:0,needRevert:0,grabLock:0},o);p.x=p.s;G.S.trap.forEach(c=>c.t=99);G.S.cat.forEach(c=>c.down=99);G.advance(1/60)};window.A=n=>{for(let i=0;i<n;i++)G.advance(1/60)};
 window.until=(f,n=200)=>{let i=0;while(i++<n&&!f(G.S.p))A(1);return i<n};window.nm=()=>G.S.combo?.names.join('+')||'-'});
if(mode==='logic')console.log((await pg.evaluate(()=>{const o=[],P=()=>G.S.p;
 const go=(name,s,v,a,b,gap,hold=1)=>{at({s,vs:v});if(Math.abs(s)>11){}G.press(a);A(gap);G.press(b);if(!hold){A(2);G.release(a);G.release(b)}const ok=until(p=>p.st==='lip',160);A(16);o.push(`${ok&&P().lk>=8?'ok  ':'FAIL'} ${name}: ${P().st} ${nm()}`);G.release(a);G.release(b);until(p=>p.st!=='lip',200);A(5);o.push('     then '+P().st+' '+P().s.toFixed(1))};
 for(const sg of[1,-1])for(const [a,b]of[['grab','grind'],['grind','grab']])for(const gap of[0,4,9])go(`near flat ${sg} ${a} gap${gap}`,sg*7,sg*13,a,b,gap);
 for(const [a,b]of[['grab','grind'],['grind','grab']])for(const gap of[0,5,9])go(`on ramp ${a} gap${gap}`,13.5,12,a,b,gap);
 go('tap only',8,13,'grab','grind',0,0);go('slow ride',9.5,6,'grab','grind',0);
 at({s:0,vs:0,vz:14});G.press('grab');G.press('grind');A(12);o.push('flat far: '+nm());at({s:5,vs:13});A(1);G.press('grind');until(p=>p.st==='lip');A(10);o.push('Y alone: '+nm());G.press('grab');A(4);G.release('grab');o.push('late B: '+nm());G.press('flip');A(1);G.release('flip');A(25);o.push('switch: '+nm());G.release('grind');A(80);o.push(P().st);
 at({s:9,vs:15});until(p=>p.st==='air');A(12);o.push('air '+P().st+P().vert);G.press('grab');G.press('grind');const k=until(p=>p.st==='lip');o.push('from air: '+k+nm());A(60);G.press('jump');A(20);G.release('jump');A(4);o.push('jump out '+P().st);until(p=>p.st==='ground');o.push(P().st+' '+(P().why||''));
 G.setEasy(0);at({s:8,vs:13});G.press('grab');G.press('grind');until(p=>p.st==='lip');until(p=>p.st==='bail',900);A(20);o.push('hard: '+P().st+' '+P().why);G.setEasy(1);
 // birds
 for(const pw of[0,1]){G.begin();G.S.pw.slow=pw?7:0;const f=G.flocks()[2],q=f.birds[0],os=G.S.flk[2];Object.assign(G.S.p,{x:f.x,s:f.x,z:f.z-6,vz:12});const r=[];until(()=>os.t>=0||G.S.flk[2].t>=0);for(let i=0;i<4;i++){A(15);const w=G.birdPose(f,G.S.flk[2],q,G.S.wt);r.push(w?Math.hypot(w.x-q.x,w.z-q.z).toFixed(1)+'/'+w.y.toFixed(1):'gone')}o.push('birds slow='+pw+' far/high each .25 s: '+r.join('  '))}
 for(const i of [G.LESSONS.findIndex(l=>l.id==='invert')]){G.startLesson(i);G.advance(1/60);o.push(document.getElementById('tut').textContent);let t=0;while(t++<100&&P().st!=='lip'){if(P().s>12&&!G.down.grab){G.press('grab');G.press('grind')}A(1)}A(20);G.press('flip');A(1);G.release('flip');A(30);G.release('grab');G.release('grind');A(150);o.push('lesson now '+G.tut?.i+' was '+i)}
 return o})).join('\n'));
else {let k=0;for(const n of mode==='seq'?[0]:[0,1,2,3,4])for(const f of mode==='seq'?[2,6,10,14,18,30]:[45]){
 await pg.evaluate(([n,f,seq,cam])=>{document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');if(f===2||!seq){__norender=true;at({s:8,vs:13,vz:1});G.S.invN=n-1;G.press('grab');G.press('grind');until(p=>p.st==='lip');window.dn=0}
 if(cam!=='g')window.__shotCam=(c,p)=>{const m=cam==='b'?[-4.2,1.6,-.6]:cam==='d'?[3.6,1.5,-2.2]:[-2.4,1.2,-4];c.position.set(p.x+m[0],p.y+m[1],p.z+m[2]);c.lookAt(p.x,p.y+1,p.z);c.fov=42;c.updateProjectionMatrix()};A(f-dn-1);dn=f;__norender=false;A(1)},[n,f,mode==='seq',process.argv[4]||'s']);
 await pg.waitForTimeout(60);await pg.screenshot({path:`${pre}${k++}.png`})}}
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
