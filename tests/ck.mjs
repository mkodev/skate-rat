import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg}=await open({width:900,height:560});await pg.evaluate(lib);
console.log(await pg.evaluate(()=>{const G=__game,o=[];for(const [i,r] of G.RAILS.entries()){if(!r.wire)continue;for(const [x,y,z] of r.pts.slice(17,-17)){let m=0;for(const dx of[-.6,0,.6])for(const dz of[-.6,0,.6])m=Math.max(m,G.solidH(x+dx,z+dz));if(m>y-.2){o.push(`${i} hits ${m.toFixed(1)} at ${x.toFixed(0)},${y.toFixed(1)},${z.toFixed(0)}`)}}
 G.RAILS.forEach((q,j)=>{if(q.wire||q===r)return;for(const P of [r.wire.posts[0],r.wire.posts.at(-1)])for(const a of q.pts||[])if(Math.hypot(a[0]-P[0],a[2]-P[1])<1)o.push(`post ${P} on rail ${j}`)})}return o.join('\n')||'clear'}));await b.close();
