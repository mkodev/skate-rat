// ride every rail of a place from both ends: does the rat stay on, how fast, and where does it end up?   node pride.mjs <place> [who]  ALL=1 lists every rail
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:480,height:270});await pg.evaluate(dlib);await pg.evaluate(()=>{window.__norender=true});
await show(pg,([id,all])=>{const f=(v,n=1)=>v.toFixed(n);G.setEasy(true);G.beginPlace(id);A(2);const m=G.MAPS[id];let bad=0;
 G.RAILS.forEach((r,i)=>{if(r.coping)return;for(const dir of r.loop?[1]:[1,-1]){const at=(d)=>{let i=1;while(i<r.cum.length-1&&r.cum[i]<d)i++;const a=r.pts[i-1],b=r.pts[i],l=r.cum[i]-r.cum[i-1]||1,t=(d-r.cum[i-1])/l;return {p:a.map((v,k)=>v+(b[k]-v)*t),t:a.map((v,k)=>(b[k]-v)/l)}};
  const s=dir>0?Math.min(.9,r.len*.2):r.len-Math.min(.9,r.len*.2),q=at(s),h=Math.hypot(q.t[0],q.t[2])||1,p=G.S.p;if(r.wire){continue}
  Object.assign(p,{st:'air',x:q.p[0],s:q.p[0],y:q.p[1]+.25,z:q.p[2],vx:q.t[0]/h*13*dir,vz:q.t[2]/h*13*dir,vs:0,vy:-1,air:.3,railCd:0,vert:0,manual:0,grab:0,flip:0,spin:0,safe:0,bump:0,rail:-1});A(4);
  let t=0,on=G.S.p.st==='grind'&&G.S.p.rail===i,lap=0;const L=r.len;if(!on){out.push(`FAIL ${id} #${i} ${r.name} dir ${dir}: not on it (${G.S.p.st} ${G.S.p.rail}) at ${q.p.map(v=>f(v)).join()}`);bad++;continue}
  let far=0;while(t<60*40&&G.S.p.st==='grind'&&G.S.p.rail===i){A(2);t+=2;far=G.S.p.rd;if(r.loop&&G.S.p.lap!==undefined&&t>30&&G.S.p.lap<1)lap=1;if(lap)break}
  const e=G.S.p,off=[e.x,e.y,e.z].map(v=>f(v)).join();const done=r.loop?lap:dir>0?far>L-1.5:far<1.5;let st=e.st;A(100);const g=G.S.p;const fell=['bail','rag','fall'].includes(g.st);
  if(!done||fell){bad++}if(!done||fell||all||r.cable||r.pipe||r.hi)out.push(`${done&&!fell?'ok  ':'FAIL'} ${id} #${i} ${r.name} ${f(L,0)} m dir ${dir}: ${f(t/60)} s, off at ${off} (${st}); then ${g.st} at ${[g.x,g.y,g.z].map(v=>f(v)).join()}`);if(r.loop){G.S.p.st='air';G.S.p.railCd=1}}});
 out.push(`${bad?'FAIL':'ok  '} ${id}: ${bad} rides with trouble`);return done()},[process.argv[2],process.env.ALL]);
const e=errs.filter(e=>!/GL|ERR_FAILED/.test(e));if(e.length)console.log(e);await b.close();
