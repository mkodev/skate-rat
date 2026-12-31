import {open} from './shot_out.mjs';
const {b,pg,errs}=await open({width:640,height:400});
const fuzz=await Promise.resolve(pg.evaluate(()=>{window.__quiet=true;const G=__game;const keys=['forward','rewind','left','right','up','down','jump','flip','grab','grind','manual','shift','slow','pause'];const st={bails:{},rew:0,runs:0,states:{},max:0,wraps:0,bad:[],stuck:0,minClk:999,scores:[]};
 let t0=performance.now(),slow=0,lastz=0;
 for(let run=0;run<200&&performance.now()-t0<40000;run++){G.begin();st.runs++;let n=0;
  while(G.phase!=='menu'&&n<120*300&&performance.now()-t0<44000){n++;
   if(n%8===0){const k=keys[Math.floor(Math.random()*keys.length)];if(Math.random()<(k==='rewind'?.1:.5))G.press(k);else G.release(k)}
   if(n%40===0)G.stick(...(Math.random()<.3?[0,0]:[Math.random()*2-1,Math.random()*2-1]));if(G.phase==='rewind'){G.advance(1/60);continue}
   const p=G.S.p;if(p.st==='bail'&&p.bt>.4&&p.bt<.42){st.bails[p.why]=(st.bails[p.why]||0)+1;if(Math.random()<.7){G.press('rewind');G.release('rewind');st.rew++}}
   G.step(1/120);const q=G.S.p;st.states[q.st]=(st.states[q.st]||0)+1;st.max=Math.max(st.max,q.y);
   if(Math.abs(q.z-lastz)>200)st.wraps++;lastz=q.z;
   if(![q.x,q.y,q.z,q.vx,q.vy,q.vz,q.vs,G.S.clock,G.S.score].every(Number.isFinite)||q.y<-.5||q.y>50||Math.abs(q.x)>24.1){st.bad.push(JSON.stringify(q).slice(0,300));break}
   if(q.st==='ground'&&Math.hypot(q.vs,q.vz)<.5)slow++;else slow=0;
  } st.scores.push([G.S.score,Math.round(n/120)])}
 st.ms=performance.now()-t0;return st}));
console.log(JSON.stringify(fuzz,null,1));
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
