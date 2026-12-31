import {open} from './shot_out.mjs';import {bslib} from './bslib.mjs';
const {b,pg,errs}=await open({width:640,height:360});await pg.evaluate(bslib);
console.log(await pg.evaluate(sd=>{let r=sd;const R=()=>(r=r*16807%2147483647)/2147483647,G=__game;__norender=true;__quiet=true;G.setEasy(0);G.beginBoss();let bad=[],ends={},runs=0,why={},maxz=0,stuck=0,lz=0,n=0;const T=performance.now();
 while(performance.now()-T<45000){n++;if(R()<.09)B([0,1,2,3,4,5,6,7][R()*8|0],R()<.55?1:0);if(R()<.05){gp.axes[0]=R()*2-1;gp.axes[1]=R()*2-1}if(R()<.002){B(9,1);A(1);B(9,0)}
  A(1);const S=G.S,p=S.p;if(G.phase==='menu'){ends[$('mt').textContent]=(ends[$('mt').textContent]||0)+1;for(let i=0;i<17;i++)B(i,0);A(2);if($('mt').textContent==='Paused')$('play').click();else{runs++;$('play').click()}if(!G.S.bs)G.beginBoss()}
  if(S.bs&&G.phase==='play'){const v=[p.x,p.y,p.z,p.vz,p.vx,S.bs.z,S.bs.v,S.score,S.bs.x];if(v.some(q=>!Number.isFinite(q)))bad.push('nan '+v);if(Math.abs(p.x)>11)bad.push('out '+p.x.toFixed(1)+p.st);if(p.y<-.6)bad.push('under '+p.y);if(p.st==='bail')why[p.why]=(why[p.why]||0)+1/60;maxz=Math.max(maxz,p.z);stuck=Math.abs(p.z-lz)<.001&&p.st!=='bail'&&!G.frozen?stuck+1:0;lz=p.z;if(stuck>240){bad.push('stuck '+p.st+p.z.toFixed(0));stuck=0}}
  if(bad.length>8)break}
 return JSON.stringify({n,runs,ends,maxz:maxz|0,bad,why:Object.keys(why)})},+process.argv[2]||1));
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
