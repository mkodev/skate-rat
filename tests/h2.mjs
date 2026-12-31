import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:558});await pg.evaluate(lib);
console.log(await pg.evaluate(()=>{const G=__game,o=[],P=()=>G.S.p;
 // how close every pair of grinds gets (metres), same test the game uses: gap across at the same spot down the level
 const at=(r,z)=>{if(r.coping)return null;for(let k=0;k<r.pts.length-1;k++){const a=r.pts[k],c=r.pts[k+1];if((a[2]-z)*(c[2]-z)<=0&&a[2]!==c[2]){const u=(z-a[2])/(c[2]-a[2]);return[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u]}}};
 const cop=G.RAILS.filter(r=>r.coping);o.push(JSON.stringify(G.RAILS.map((r,i)=>r.coping?i+' edge '+r.sg:`${i} ${r.name} x${r.pts[0][0]} y${r.pts[0][1]} z${r.pts[0][2]}-${r.pts.at(-1)[2]}`)));
 const pairs={};G.RAILS.forEach((r,i)=>G.RAILS.forEach((q,j)=>{if(j<=i||r.coping||q.coping)return;let m=99;for(let z=0;z<300;z++){const a=at(r,z),c=at(q,z);if(a&&c)m=Math.min(m,Math.hypot(a[0]-c[0],a[1]-c[1]))}if(m<14)pairs[i+'-'+j]=+m.toFixed(1)}));o.push(JSON.stringify(pairs));
 // the picture case, step by step
 H.go(87,4.2);P().vz=10;for(let i=0;i<18;i++)G.advance(1/60);G.press('jump');for(let i=0;i<6;i++)G.advance(1/60);G.release('jump');for(let i=0;i<22;i++){P().b=0;G.advance(1/60)}
 o.push(P().st+' gA '+P().gA+' rail '+P().rail+' t '+G.S.t);G.press('grind');for(let i=0;i<8;i++){G.advance(1/60);o.push(P().st+' '+P().gA+' '+!!P().hop+' z'+P().z.toFixed(1)+' '+G.S.t.toFixed(2))}
 return o.join('\n')}));console.log(errs.length);await b.close();
