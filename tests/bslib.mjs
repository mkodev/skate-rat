export const bslib=()=>{const G=__game;__norender=true;__quiet=false;window.$=i=>document.getElementById(i);window.gp={index:0,connected:true,id:'8BitDo',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=window.B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v},A=window.A=n=>{for(let i=0;i<n;i++)G.advance(1/60)};
 // a simple driver: picks the clearest lane, jumps what it cannot go round. skill 0..1 adds slowness and mistakes
 window.bot=(o={})=>{const L=[-8,-4,0,4,8];let tgt=0,jump=0,cd=0,push=0,think=0,r=o.seed||7;const rnd=()=>(r=r*16807%2147483647)/2147483647;
  return ()=>{const S=G.S,p=S.p,b=S.bs;if(G.phase!=='play'){gp.axes[0]=0;return}
   const v=Math.max(12,p.st==='grind'?p.rv:p.vz),look=v*(o.look||1.5);
   if(think--<=0){think=o.react??6;
    const cost=L.map(x=>{let c=Math.abs(x-p.x)*.12+Math.abs(x)*.02;for(let i=0;i<G.BOBS.length;i++){const q=G.BOBS[i];if(b.ob[i]||q.z<p.z-2||q.z>p.z+look)continue;const K=G.BK[q.k];const lo=Math.min(x,p.x),hi=Math.max(x,p.x),d=q.z-p.z;if(Math.abs(q.x-x)<K.w+.6)c+=(q.k==='car'?20:q.k==='cone'?2:8)*(1.6-d/look);else if(d<v*.45&&q.x>lo&&q.x<hi)c+=12}
     for(const t of G.TRAPS)if(t.z>p.z&&t.z<p.z+look&&Math.abs(t.x-x)<1.5)c+=8;for(const s of G.SOLIDS)if(s.z1>p.z&&s.z0<p.z+look&&x>s.x0-1&&x<s.x1+1)c-=3;
     const a=b.atk;if(a&&a.k==='laser'&&a.t>.5&&Math.abs(a.x-x)<1.8)c+=30;if(a&&a.k==='yarn'&&!a.hit&&Math.abs(a.x-x)<2.5)c+=5;return c});tgt=L[cost.indexOf(Math.min(...cost))]}
   const e=tgt-p.x;gp.axes[0]=p.st==='bail'?0:Math.max(-1,Math.min(1,e*.5));if(Math.abs(gp.axes[0])<.2)gp.axes[0]=0;
   // jump
   let need=0;for(let i=0;i<G.BOBS.length;i++){const q=G.BOBS[i];if(b.ob[i]||q.k==='car')continue;const d=q.z-p.z;if(d<0||d>v*.36)continue;if(Math.abs(q.x-p.x)<G.BK[q.k].w+.7)need=1}
   for(const t of G.TRAPS)if(t.z>p.z&&t.z<p.z+v*.3&&Math.abs(t.x-p.x)<1.4)need=1;const a=b.atk;if(a&&a.k==='wave'&&!a.hit&&a.t>.75&&p.z-a.z<7&&p.z>a.z)need=1;if(b.cops.some(c=>c.st==='lunge'))need=2;
   if(o.tuck){if(need&&p.st==='ground'&&cd<=0&&!(o.miss&&rnd()<o.miss&&(cd=25))){B(0,0);cd=20}else if(p.st==='ground'&&cd<14)B(0,1);cd--;if(cd<-99)cd=-1}
   else if(jump>0){jump--;if(!jump)B(0,0)}else if(need&&p.st==='ground'&&cd<=0&&!(o.miss&&rnd()<o.miss&&(cd=25))){B(0,1);jump=need>1?2:8;cd=20}if(!o.tuck)cd--;
   if(o.push!==0){if(--push<=0){B(2,1);push=o.push||50}else if(push===(o.push||50)-3)B(2,0)}
   if(o.rewind&&p.st==='bail'&&p.bt>.4)B(5,1);else B(5,0);
   if(o.power&&b.rage>0&&p.st!=='bail'){const k=['pause','slow','forward'].find(k=>S.ch[k]>0);if(k&&!Object.values(S.pw).some(v=>v>0)){G.press(k);G.release(k)}}}};
 window.drive=(n,f,cb)=>{for(let i=0;i<n;i++){f();A(1);if(cb&&cb(i))return i}return -1}};
