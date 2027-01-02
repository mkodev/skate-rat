// every trick on both rats: do the soles stay on the deck, do the hands hold what they grab, do wheels sink into the road, does anything jump from one frame to the next?   node lock2.mjs [WHO=1] [move,move]   HTML=other build
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs'; import { M } from './moves.mjs';
const only=process.argv[2]?.split(','), who=+process.env.WHO||0, { b, pg, errs } = await open({ width: 320, height: 200 });
await pg.evaluate(()=>{window.__manual=true;window.__norender=true}); await pg.evaluate(dlib);
await pg.evaluate(w=>{let r=7;Math.random=()=>(r=(r*16807)%2147483647)/2147483647;G.begin();A(20);for(const k of Object.keys(G.obst||{}))G.setObst(k,0);if(w)G.pickRat(1,1)},who);
const rows=await pg.evaluate(([M,only,who,process_w])=>{ const out=[],g=G.R3.rigs[0],V0=g.rat.position;
 for(const [n,m] of Object.entries(M)){ if(only&&!only.includes(n))continue; for(let i=0;i<17;i++)B(0,i,0);X(0,0,0);window.l0=undefined;window.li=-1;G.begin();A(6);Object.assign(G.S.p,m.at,{y:0});const t0=Math.min(0,...m.on.map(o=>o[1]))-6;A(2);Object.assign(G.S.p,m.at);
  const fix=m.fix?new Function('i','p',m.fix):null,end=m.t.at(-1)+12; let was=null,w1=null,foot=[0],hand=[0],sink=[0],worst={};
  for(let i=t0;i<400;i++){for(const[bt,a,z]of m.on){if(i===a)B(0,bt,1);if(i===z)B(0,bt,0)}for(const[a,z,x,y]of m.stick||[]){if(i===a)X(0,x,y);if(i===z)X(0,0,0)}if(fix)fix(i,G.S.p);if(m.air){if(G.S.p.vert&&window.l0===undefined)window.l0=i;window.li=window.l0===undefined?-1:i-window.l0}
   const q0=m.lip||m.air?window.li:i; if(q0>end)break; A(1); const p=G.S.p,d=g.dbg,now={}; if(g.rag){was=null;continue}
   g.rat.updateMatrixWorld(true); const W=(o,x=0,y=0,z=0)=>o.localToWorld(V0.clone().set(x,y,z)),P=(...a)=>process_w?W(...a).sub(V0):g.rat.worldToLocal(W(...a));
   now.head=P(d.head);now.hips=P(d.torso);now.footF=P(d.kick[0].foot);now.footB=P(d.kick[1].foot);now.kneeF=P(d.kick[0].knee);now.kneeB=P(d.kick[1].knee);now.handL=P(d.armL.paw);now.handR=P(d.armR.paw);if(!who){now.nose=P(d.board,0,.3,.8);now.tail=P(d.board,0,.3,-.8)}
   if(was)for(const k in now){const q=now[k].distanceTo(was[k]),w=w1?.[k]||0,jump=q-Math.max(w*1.6,.16);(w1??={})[k]=q;if(jump>0&&(!worst[k]||q>worst[k][0]))worst[k]=[+q.toFixed(2),q0]} was=now;
   if(!who&&d.hold>.98&&d.aw>.9&&!(p.flip>0)&&!p.dark)for(const k of d.kick){const v=d.board.worldToLocal(k.foot.getWorldPosition(V0.clone()));const a=Math.abs(v.z),c=Math.max(0,a-.56),want=d.sole+c*.1+c*c*.62,q=Math.abs(v.y-want);if(q>foot[0])foot=[q,q0]}
   if(!who&&d.aw>.95)for(const[w,h,paw]of[['grab','g',d.armR.paw],['hold2','h',d.armL.paw]])if(d.aq[w]>.97&&p.st!=='wall'){const v=W(d.board,d.aq[h+'x'],d.aq[h+'y'],d.aq[h+'z']),q=v.distanceTo(paw.getWorldPosition(V0.clone()));if(q>hand[0])hand=[q,q0]}
   if(who&&d.hands)for(const[h,w,l]of d.hands())if(h&&w>.97){const q=l.distanceTo(W(d.kick[h-1].foot,(h>1?-1:1)*.06,-.02,.16));if(q>hand[0])hand=[q,q0]}
   if(p.st==='ground'&&!p.vert&&Math.abs(p.s)<5.5){const y=who?Math.min(...d.kick.flatMap(k=>[-.24,.34].map(z=>W(k.foot,0,-.26,z).y-.08*.86))):Math.min(...[-.5,.5].map(z=>W(d.board,0,.084-.0,z).y)); const s=who?p.y-y:0; if(s>sink[0])sink=[s,q0]} }
  out.push(n.padEnd(11)+` sole ${foot[0].toFixed(3)}@${foot[1]??''}`.padEnd(18)+` hand ${hand[0].toFixed(3)}@${hand[1]??''}`.padEnd(18)+` sink ${sink[0].toFixed(3)}@${sink[1]??''}`.padEnd(18)+' sudden: '+Object.entries(worst).map(([k,v])=>k+' '+v.join('@')).join('  ')) }
 return out },[M,only,who,!!process.env.WORLD]); console.log(rows.join('\n')); const e=errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4); if(e.length)console.log(e); await b.close();
