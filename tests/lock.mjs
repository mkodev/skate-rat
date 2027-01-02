// do the feet stay on the deck, does the grabbing hand hold the edge, and does anything jump from one frame to the next?   node lock.mjs
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const { b, pg, errs } = await open({ width: 320, height: 200 });
await pg.evaluate(()=>{window.__manual=true;window.__norender=true}); await pg.evaluate(dlib);
console.log(await pg.evaluate(()=>{ let sd=7;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647; G.begin();A(20);for(const k of Object.keys(G.obst||{}))G.setObst(k,0);
 const flat={x:-2,s:-2,z:118,vz:11},rail={x:0,s:0,z:3.2,vz:11},J=(f,at=0)=>[0,at-f,at]; let n=0; const V=rat=>rat;
 const M={'high ollie':{at:flat,on:[J(40)],e:90},'tap ollie':{at:flat,on:[J(2)],e:50},'kickflip':{at:flat,on:[J(30),[2,6,9]],e:80},'kickflip at once':{at:flat,on:[J(30),[2,3,6]],e:80},'late kickflip, cut by the ground':{at:flat,on:[J(20),[2,28,31]],e:80},'two kickflips':{at:flat,on:[J(48),[2,4,7],[2,31,34]],e:90},'grab':{at:flat,on:[J(45),[1,8,38]],e:90},'grab held to the ground':{at:flat,on:[J(20),[1,8,70]],e:90},'flip then grab':{at:flat,on:[J(48),[2,4,7],[1,32,48]],e:90},
  'grind and jump off':{at:rail,on:[J(25),J(20,80),[2,86,89]],e:150},'grind to the end':{at:rail,on:[J(25)],e:220},'two ollies in a row':{at:flat,on:[J(30),J(25,70)],e:130},'pop shove-it':{at:flat,on:[J(30),[0,8,12],[2,8,12]],e:80},'half pipe':{at:{x:6,s:6,z:60,vz:3,vs:16},on:[],e:170}};
 const out=[]; const g=G.R3.rigs[0];
 for(const [name,m] of Object.entries(M)){ for(let i=0;i<17;i++)B(0,i,0);X(0,0,0);G.begin();A(6);const t0=Math.min(...m.on.map(o=>o[1]),-4)-6;A(2);Object.assign(G.S.p,{y:0},m.at); let was=null,foot=0,hand=0,worst={},fa=0,ha=0,st='';
  for(let i=t0;i<m.e;i++){for(const[bt,a,z]of m.on){if(i===a)B(0,bt,1);if(i===z)B(0,bt,0)} A(1); if(name==='half pipe'&&i<2)G.S.p.vs=16; const p=G.S.p,d=g.dbg,now={}; if(p.st[0]!==st.at(-1))st+=p.st[0]; if(g.rag){was=null;continue}
   g.rat.updateMatrixWorld(true); const P=(o,x=0,y=0,z=0)=>{const v=g.rat.position.clone().set(x,y,z);o.localToWorld(v);g.rat.worldToLocal(v);return v};
   now.head=P(d.head);now.hips=P(d.torso);now.footF=P(d.kick[0].foot);now.footB=P(d.kick[1].foot);now.handL=P(d.armL.paw);now.handR=P(d.armR.paw);now.nose=P(d.board,0,.3,.8);now.tail=P(d.board,0,.3,-.8);
   if(was)for(const k in now){const q=now[k].distanceTo(was[k]);if(!worst[k]||q>worst[k][0])worst[k]=[+q.toFixed(2),i]} was=now;
   if(d.hold>.98&&d.aw>.9&&!(p.flip>0))for(const k of d.kick){const v=d.board.worldToLocal(k.foot.getWorldPosition(g.rat.position.clone()));const a=Math.abs(v.z),c=Math.max(0,a-.56),want=d.sole+c*.1+c*c*.62;const q=Math.abs(v.y-want);if(q>foot){foot=q;fa=i}}
   if(d.aq.grab>.97&&d.aw>.95){const v=d.board.worldToLocal(d.armR.paw.getWorldPosition(g.rat.position.clone()));const q=Math.hypot(v.x+.3,v.y-.34,v.z-.16);if(q>hand){hand=q;ha=i}} }
  out.push(name.padEnd(34)+st.padEnd(8)+` sole off deck ${foot.toFixed(3)}@${fa}  hand off edge ${hand.toFixed(3)}@${ha}  biggest move in a frame: `+Object.entries(worst).map(([k,v])=>k+' '+v.join('@')).join('  ')) }
 return out.join('\n') })); console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4)); await b.close();
