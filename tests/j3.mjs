import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
// real play: ride with random input, drawing logic on; check pop-ups, dial, falls, rewinding out of a fall
await pg.evaluate(()=>{const G=__game;__quiet=false;__norender=true;const D=[];window.D=D;let falls=0,rew=0,pops=new Set(),badv=0,maxd=0,t0=performance.now(),end=0;const ks=['jump','flip','grab','manual','forward'];G.begin();
 for(let i=0;performance.now()-t0<25000;i++){if(G.phase==='menu')G.begin();if(i%6===0){const k=ks[Math.floor(Math.random()*ks.length)];Math.random()<.5?G.press(k):G.release(k)}if(i%30===0){G.stick(Math.random()*2-1,Math.random()*1.4-.4);if(Math.random()<.1)G.S.ch.forward=1}
  const was=G.S.p.st;if(was==='bail'&&G.S.p.bt>.6&&Math.random()<.02){G.press('rewind');G.advance(1/60);G.release('rewind');rew++;for(let k=0;k<200&&G.phase==='rewind';k++)G.advance(1/60);falls++}
  G.advance(1/60);const p=G.S.p,r=G.rag;if(p.st==='bail'&&was!=='bail')falls++;if((p.st==='bail')!==!!r&&G.phase==='play')badv++;
  if(r){const d=Math.hypot(r.p[0].x-p.x,r.p[0].z-p.z);maxd=Math.max(maxd,d);if(d>3&&p.bt>1.42&&D.length<8)D.push([p.why,p.bt.toFixed(2),'d'+d.toFixed(1),'rag t'+r.t.toFixed(2),'p',p.x.toFixed(1),p.y.toFixed(1),p.z.toFixed(1),'v',p.vs.toFixed(1),p.vz.toFixed(1),'r',r.p[0].x.toFixed(1),r.p[0].y.toFixed(1),r.p[0].z.toFixed(1)].join(' '));if(p.bt>1.45)end=Math.max(end,d);if(!Number.isFinite(d))badv++}
  const w=document.querySelector('#pop.go text');if(w)pops.add(w.textContent);if(!Number.isFinite(+document.getElementById('spd').textContent))badv++}
 log.push(D.join('\n')+`falls ${falls} rewound ${rew} mismatches ${badv} max apart ${maxd.toFixed(1)} at getup ${end.toFixed(1)} pops ${[...pops].join(' ')}`)});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
