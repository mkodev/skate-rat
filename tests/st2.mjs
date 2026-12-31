// fuzz in the city
import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:500,height:320});await pg.evaluate(lib);const seed=+process.argv[2]||1;
console.log(await pg.evaluate(seed=>{const G=__game;__norender=true;let s=seed*9973;const R=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;document.getElementById('storyb').click();while(G.phase==='talk')G.nextTalk(true);
 const K=['jump','flip','grab','grind','manual','shift','rewind','slow','pause','forward'];const bad=[],why={};let stuck=0,maxStuck=0,sx=0,sz=0,bails=0,was='',seen=new Set(),talks=0,busts=0;const t0=performance.now();let n=0;
 while(performance.now()-t0<30000){n++;if(G.phase==='talk'){talks++;G.nextTalk(R()<.5)}const p=G.S.p;if(n%600===0&&G.S.p.st==='ground'){let x,z;do{x=(R()*2-1)*82;z=22+R()*396}while(G.solidH(x,z)>0);if(R()<.5&&p.st==='ground'){Object.assign(p,{x,s:x,z,y:0})}}
  if(n%25===0)G.stick(R()*2-1,R()*2-1);if(n%7===0){const k=K[Math.floor(R()*K.length)];if(R()<.5)G.press(k);else G.release(k)}if(n%300===0)K.forEach(k=>G.release(k));
  G.advance(1/60);const q=G.S.p;if(![q.x,q.y,q.z].every(Number.isFinite)){bad.push('nan');break}
  if(q.z<19.5||q.z>420.5||Math.abs(q.x)>98)bad.push(`out ${q.x.toFixed(1)},${q.z.toFixed(1)} ${q.st}`);
  if(q.st!=='bail'&&G.phase==='play'){const h=G.groundY(q.x,q.z);if(h>q.y+1)bad.push(`in ${q.st} ${q.x.toFixed(1)},${q.y.toFixed(1)},${q.z.toFixed(1)} h${h.toFixed(1)}`)}
  if(q.st==='bail'&&was!=='bail'){bails++;why[q.why]=(why[q.why]||0)+1}was=q.st;
  if(q.st!=='bail'&&Math.hypot(q.x-sx,q.z-sz)<.3)stuck++;else{maxStuck=Math.max(maxStuck,stuck);stuck=0;sx=q.x;sz=q.z}
  if(bad.length>8)break}
 return JSON.stringify({n,bad,bails,why,maxStuck,talks,sl:G.story.slices,own:G.story.own,rep:G.story.rep})},seed));console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
