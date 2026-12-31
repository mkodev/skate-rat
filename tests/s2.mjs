import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:520});await pg.evaluate(lib);
if(0)console.log(await pg.evaluate(()=>{const G=__game,o=[],P=()=>G.S.p;
 G.RAILS.forEach((r,i)=>{if(r.pts){const d=Math.max(...r.pts.map(p=>Math.abs(p[0]-r.pts[0][0])));o.push(`${i} ${r.name} x${r.pts[0][0]} z${r.pts[0][2]}-${r.pts.at(-1)[2]} sideways ${d}`)}});
 G.RAILS.forEach((r,i)=>{if(!r.pts||r.wire)return;for(const v of [13.5,31]){H.go(r.pts[0][2]+1,r.pts[0][0]);const p=P();if(r.jet){G.S.pw.pause=6}Object.assign(p,{st:'air',x:r.pts[0][0],y:r.pts[0][1]+.7,vx:0,vy:-1,vz:v});let g=0,off=null,l='';for(let j=0;j<900;j++){H.auto();H.one();if(P().st==='grind'&&P().rail===i)g++;else if(g&&!off){off=P().st+' vx'+P().vx.toFixed(1)+' vz'+P().vz.toFixed(1)+' z'+P().z.toFixed(0)+' x'+P().x.toFixed(1)}if(off&&P().st!=='air'){l=P().st+(P().why||'')+' z'+P().z.toFixed(0)+' x'+P().x.toFixed(1);break}}o.push(`${i} ${r.name} v${v}: grind ${(g/120).toFixed(1)}s off ${off} then ${l}`)}});
 // ledge line: ledge > rail
 H.go(93,4);Object.assign(P(),{st:'air',x:4,y:2,vx:0,vy:-1,vz:13.5});let seq=[];for(let j=0;j<700;j++){G.stick(0,0);H.auto();H.one();const k=P().st+(P().st==='grind'?P().rail:'');if(seq.at(-1)!==k)seq.push(k)}o.push('ledge line '+seq);
 return o.join('\n')}));
const V=[[108,2,3],[158,3,2],[241,2,3],[249,-1.5,3]];
for(let i=0;i<4;i++){await pg.evaluate(([z,x])=>{const G=__game;__quiet=false;__norender=false;H.go(z,x);G.S.p.vz=4;G.S.cat.forEach(c=>c.down=99);for(let j=0;j<40;j++)G.advance(1/60)},V[i]);await pg.screenshot({path:`S${i}.png`})}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
