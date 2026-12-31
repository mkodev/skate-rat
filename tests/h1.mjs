import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const m=process.argv[2];const {b,pg,errs}=await open({width:900,height:558});await pg.evaluate(lib);
if(!m)console.log(await pg.evaluate(()=>{const G=__game,o=[],P=()=>G.S.p,nm=i=>{const r=G.RAILS[i];return r.coping?(r.sg>0?'edge+':'edge-'):r.name.replace(' ','')+'#'+i};
 const on=(i,z,v,dir=1)=>{H.go(4,0);const r=G.RAILS[i];let d=0;const p=P();if(r.coping)d=z;else for(let k=0;k<r.pts.length-1;k++)if((r.pts[k][2]-z)*(r.pts[k+1][2]-z)<=0)d=r.cum[k]+(z-r.pts[k][2])/((r.pts[k+1][2]-r.pts[k][2])||1)*(r.cum[k+1]-r.cum[k]);Object.assign(p,{st:'grind',rail:i,rd:d,rdir:dir,rv:v,b:0,bv:0,gk:0,sw:0,gA:1,x:0,wired:1});G.S.combo=null;H.one()};
 let none=0,far=0,n=0,ok=0,badl=[],maxy=0,mint=9,maxt=0;const via={};
 for(let i=0;i<G.RAILS.length;i++){const r=G.RAILS[i];if(r.jet)continue;const zs=r.coping?[...Array(28)].map((_,k)=>k*10):[...Array(8)].map((_,k)=>r.pts[0][2]+3+k*(r.pts.at(-1)[2]-r.pts[0][2]-6)/7);
  for(const z of zs)for(const v of [9,13.5,22,31.3])for(const dir of [1,-1])for(const st of [0,1,-1]){on(i,z,v,dir);if(P().st!=='grind')continue;G.stick(st,0);n++;const z0=P().z;H.tap('grind');if(P().st!=='air'){none++;continue}{const t=G.RAILS[P().hop.i],hp=P().hop,gap=Math.hypot(hp.x1-hp.x0,hp.y1-hp.y0);far=Math.max(far,gap)}const to=P().hop.i,TT=P().hop.T,dx=P().hop.x1-P().hop.x0;mint=Math.min(mint,TT);maxt=Math.max(maxt,TT);if(st===0)via[nm(i)+'>'+nm(to)]=(via[nm(i)+'>'+nm(to)]||0)+1;let j=0;while(P().st==='air'&&j++<400){H.one();maxy=Math.max(maxy,P().y)}for(let q=0;q<10;q++)H.one();
   if(P().st==='grind'&&P().rail===to&&Math.abs(P().rv-v)<.1&&P().rdir===dir)ok++;else badl.push(`${nm(i)} z${z|0} v${v} d${dir} s${st} > ${nm(to)}: ${P().st} ${P().why||''} z${P().z.toFixed(0)}`)}}
 G.stick(0,0);o.push(`hops ${n} in reach ${n-none} landed ${ok} widest ${far.toFixed(2)} time ${mint.toFixed(2)}-${maxt.toFixed(2)} top ${maxy.toFixed(1)}`,...badl.slice(0,25),JSON.stringify(via));
 // from a full game: get on by mashing Y, chain
 H.go(4,0);P().vz=13.5;let seq=[];const log=()=>{const k=P().st+(P().st==='grind'?':'+nm(P().rail):'');if(seq.at(-1)!==k)seq.push(k)};H.run(.6);H.jump(.12);for(let i=0;i<30*120;i++){H.auto();if(P().st==='grind'&&P().gA>.5&&P().gA<.51)H.tap('grind');else H.one();log()}o.push('chain '+seq.join(' ')+' '+(G.S.combo?G.S.combo.mult+'x':'')+G.S.score);
 // lip
 H.go(28,2);Object.assign(P(),{vs:13,vz:0});G.press('grind');H.run(2,undefined,s=>s.p.st==='lip');H.run(.3);const a=P().st;G.release('grind');H.run(.03);H.tap('grind');const h=P().hop&&nm(P().hop.i);H.run(1.6,undefined,s=>s.p.st==='grind');G.release('grind');o.push('lip: '+a+' > '+h+' '+P().st);
 // rewind through a hop
 on(1,94,10);H.run(.1);H.tap('grind');H.run(.1);const q=P().hopT;G.press('rewind');H.run(.5);G.release('rewind');H.run(.1);o.push(`rewind mid hop: ${q.toFixed(2)} > ${P().st} hop ${!!P().hop}`);H.run(1);o.push('after '+P().st);
 // tricks on the way
 on(1,94,10);H.run(.1);H.tap('grind');H.run(.05);H.tap('flip');H.run(1.5,undefined,s=>s.p.st==='grind');o.push('flip on the way: '+G.S.combo.names.join('+')+' x'+G.S.combo.mult+' '+P().st);
 return o.join('\n')}));
else{await pg.evaluate(m=>{const G=__game;__quiet=false;H.go(m==='edge'?243.5:87,m==='edge'?4:4.2);G.S.p.vz=10;;__norender=true;for(let i=0;i<(m==='edge'?1:18);i++)G.advance(1/60);G.press('jump');for(let i=0;i<6;i++)G.advance(1/60);G.release('jump');for(let i=0;i<(m==='edge'?100:34);i++){G.S.p.b=0;G.advance(1/60)}__norender=false;if(m==='edge')Object.assign(G.S.p,{st:'grind',rail:5,rd:12,rdir:1,rv:12,b:0,bv:0,gk:0,sw:0,gA:1});for(let i=0;i<90&&!(G.S.p.st==='grind'&&G.S.p.gA>.2);i++){G.S.p.b=0;G.advance(1/60)}window.R0=G.S.p.st;G.press('grind')},m);
 for(let i=0;i<9;i++){await pg.evaluate(i=>{for(let j=0;j<2;j++){__norender=j<1;__game.S.p.b=0;__game.advance(1/60)}if(!i)__game.release('grind')},i);await pg.screenshot({path:`H${m}${i}.png`,clip:{x:200,y:60,width:500,height:400}})}}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
