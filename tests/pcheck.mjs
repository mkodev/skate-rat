// static check of a place: nothing hidden inside walls, every rail free to ride.   node pcheck.mjs [place …]
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:480,height:270});await pg.evaluate(dlib);await pg.evaluate(()=>{window.__norender=true});
const ids=process.argv.slice(2);
await show(pg,ids=>{const f=(v,n=1)=>v.toFixed(n);for(const id of ids.length?ids:G.REAL){G.beginPlace(id);A(2);const m=G.MAPS[id],S0=G.S.p;S0.y=0;
 const solidAt=(x,y,z)=>{S0.y=y;return G.inSolid(x,y,z)};
 let bad=[];G.RAILS.forEach((r,i)=>{if(r.coping)return;let run=null;for(let d=.3;d<r.len-.2;d+=.5){let k=0,u=d;const q=(()=>{let i=1;while(i<r.cum.length-1&&r.cum[i]<u)i++;const a=r.pts[i-1],b=r.pts[i],l=r.cum[i]-r.cum[i-1]||1,t=(u-r.cum[i-1])/l;return a.map((v,k)=>v+(b[k]-v)*t)})();
   const steep=r.wire&&(d<10||d>r.len-10);if(!steep)for(const [dx,dz] of [[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]])for(const h of [.45,1.1,1.75])if(solidAt(q[0]+dx,q[1]+h,q[2]+dz))k=1;if(Math.abs(q[0])>m.W+13)k=1;
   if(k){if(run)run[1]=d;else run=[d,d,q.map(v=>+v.toFixed(1)).join()]}else if(run){bad.push([i,r.name,...run]);run=null}}if(run)bad.push([i,r.name,...run])});
 ok(id+' rails free',!bad.length,bad.slice(0,14).map(v=>`#${v[0]} ${v[1]} ${f(v[2])}-${f(v[3])}m at ${v[4]}`).join(' | '));
 const near=(l,h=1)=>l.filter(g=>[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].some(([a,c])=>solidAt(g.x+a,(g.y??.4)+.0*h,g.z+c))).map(g=>`${g.type||''}${f(g.x)},${f(g.y??0)},${f(g.z)}`);
 ok(id+' gems free',!near(G.GEMS).length,near(G.GEMS).slice(0,9).join(' '));ok(id+' cheese free',!near(G.CHEESE).length,near(G.CHEESE).join(' '));ok(id+' finds free',!near(m.finds).length,near(m.finds).join(' '));
 {const t=G.TRAPS.filter(t=>{S0.y=0;return [[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].some(([a,c])=>G.solidH(t.x+a,t.z+c)>.02)||(m.wet&&m.wet(t.x,t.z))}).map(t=>`${t.x},${t.z}`);ok(id+' traps on flat ground',!t.length,t.join(' '))}
 {const t=m.CATS.filter(c=>{S0.y=0;for(let x=Math.min(c.x0,c.x1);x<=Math.max(c.x0,c.x1);x+=.5)for(const a of [-.8,0,.8])if(G.solidH(x,c.z+a)>.02||(m.wet&&m.wet(x,c.z)))return true}).map(c=>`${c.x0}..${c.x1},${c.z}`);ok(id+' cats walk free',!t.length,t.join(' '))}
 {S0.y=0;const [x,z,a]=m.start;let free=0,was=0;for(let d=0;d<30;d+=.5){const h=G.solidH(x+Math.sin(a)*d,z+Math.cos(a)*d);if(h-was<=.5){free=d;was=h}else break}ok(id+' start free',free>12,free+' m ahead')}
 {const g=G.GEMS;let c=[];for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const d=Math.hypot(g[i].x-g[j].x,g[i].y-g[j].y,g[i].z-g[j].z);if(d<2.9)c.push(`${f(g[i].x)},${f(g[i].z)} ${f(d)}m`)}ok(id+' gems 3 m apart',!c.length,c.slice(0,8).join(' | '))}
 {const c=[];for(const [i,r] of G.RAILS.entries()){if(!r.wire)continue;r.wire.posts.forEach(([x,z])=>{S0.y=0;for(const [a,b2] of [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]])if(G.solidH(x+a,z+b2)>.02){c.push(`${x},${z}`);break}})}ok(id+' lamp posts stand free',!c.length,c.join(' '))}
 out.push(`     ${id}: ${G.RAILS.length} rails, ${f(G.RAILS.reduce((a,r)=>a+(r.len||0),0),0)} m, ${G.SOLIDS.length} solids, ${G.GEMS.length} gems, ${m.birds.reduce((a,b)=>a+b[2],0)}+ birds`)}return done()},ids);
const e=errs.filter(e=>!/GL|ERR_FAILED/.test(e));if(e.length)console.log(e);await b.close();
