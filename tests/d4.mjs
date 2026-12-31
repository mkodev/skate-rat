// two players in the city: cops, cats, loose gems, wires, pigeons; and long random play
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const [,,place='city',seed='1',secs='240',game='free',swap='']=process.argv;
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__norender=true;A(5)});
if(place==='city')await show(pg,()=>{join('city');A(10);ok('city',document.body.className,JSON.stringify([P(0).p.x,P(0).p.z,P(1).p.x,P(1).p.z].map(v=>+v.toFixed(1))));ok('no story things',!P(0).story?.talk&&getComputedStyle(document.querySelector('.pane.p0 #hint')).opacity!=='x');
 // cop chases whoever is near
 const c=P(0).cops[0],i=0;Object.assign(P(1).p,{x:c.x+3,s:c.x+3,z:c.z-9,y:0,st:'ground',vs:0,vz:9,manual:0});Object.assign(P(0).p,{x:30,s:30,z:c.z>300?60:700,y:0,st:'ground',vs:0,vz:3});let who=[];for(let n=0;n<240;n++){A(1);if(c.who!=null&&who.at(-1)!==c.who)who.push(c.who)}ok('cop chased player 2',who.includes(1)&&!who.includes(0),JSON.stringify(who)+' '+c.st);
 return done()});
const r=await pg.evaluate(([place,seed,secs,game,swap])=>{let q=+seed*7919+13;const R=()=>(q=(q*1103515245+12345)&0x7fffffff)/0x7fffffff;if(swap)G.duoSet.first=1;join(place,game);if(swap){G.goHome();$('duob').click();A(2);$('dswap').click();$('dgo').click();A(1)}let ends=0;const bad=[],st=[{},{}],seen={};let worst=0,ph={};
 const BT=[0,1,2,3,4,5,6,7,8];const hold=[{},{}];const fin=o=>{for(const k in o)if(typeof o[k]==='number'&&!Number.isFinite(o[k]))return k};
 for(let f=0;f<secs*60;f++){for(const j of[0,1]){if(R()<.05){const a=R()*6.28,m=R()<.2?0:1;X(j,Math.sin(a)*m,-Math.abs(Math.cos(a))*m*(R()<.8?1:-1))}for(const i of BT){const h=hold[j];if(h[i]>0){if(--h[i]===0)B(j,i,0)}else if(R()<(i===8?.0006:i===5?.0015:i===4?.003:i===2?.03:.018)){B(j,i,1);h[i]=2+Math.floor(R()*(i===0?35:i===5?60:20))}}}
  if(R()<.0004){P(R()<.5?0:1).ch[['slow','pause','ff'][Math.floor(R()*3)]]=2}
  const t=performance.now();A(1);worst=Math.max(worst,performance.now()-t);
  for(const j of[0,1]){const s=P(j),p=s.p;st[j][p.st]=(st[j][p.st]||0)+1;for(const n of s.combo?.names||[])seen[n]=1;const b=fin(p)||fin(s.pw)||fin(s);if(b&&bad.length<9)bad.push(`f${f} P${j+1} ${b}`);if(p.y<-1.2&&bad.length<9)bad.push(`f${f} P${j+1} y ${p.y.toFixed(2)} ${p.st}`)}
  for(const k of['gem','cat','cops','chz','trap','flk'])if(P(0)[k]!==P(1)[k]&&bad.length<9)bad.push(`f${f} ${k} split`);if((P(0).loose!==P(1).loose||P(0).wt!==P(1).wt)&&bad.length<9)bad.push(`f${f} world split ${P(0).wt} ${P(1).wt}`);
  ph[G.phase]=(ph[G.phase]||0)+1;if(G.phase==='menu'){if(/wins|tie/.test($('mt').textContent)){ends++;if(!vis($('res')))bad.push('no results')}else bad.push('menu '+$('ml').textContent);$('play').click();A(2)}if(f%600===0&&bad.length>8)break}
 return{place,game,rats:G.duo.rats.join(),ends,wins:G.duo.wins,seed,score:[P(0).score,P(1).score],st,names:Object.keys(seen).length,bad,worst:worst.toFixed(1),ph}},[place,seed,+secs,game,swap]);
console.log(JSON.stringify(r));console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
