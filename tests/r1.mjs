// recording: node r1.mjs cut|modes|duo|lists|fall      (WHO=1 for the rollerblader)
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const what=process.argv[2];const {b,pg,errs}=await open();await pg.evaluate(dlib);
export const rlib=()=>{window.__norender=true;A(5);
 window.REC=()=>{B(0,4,1);A(1);B(0,0,1);A(3);B(0,0,0);A(1);B(0,4,0);A(2)};
 window.on=e=>!!e&&!e.hidden&&getComputedStyle(e).display!=='none';window.truth=[];window.KS='st x y z vs vz vx vy flip spin manual nose dark rail grab push ff fd tw charge skid gt'.split(' ');
 window.see=()=>{const s=G.S;if(G.phase!=='play')return;while(truth.length&&truth.at(-1).t>=s.t-1e-6)truth.pop();truth.push({t:s.t,p:{...s.p,tan:s.p.tan?.slice()},gem:s.gem.filter(v=>v>0).length,cat:s.cat.map(c=>[c.x,c.down>0]),score:s.score,combo:s.combo?Math.round(s.combo.pts):null,a:G.view.a,wt:s.wt,cops:s.cops.map(c=>[c.x,c.z,c.st])})};
 window.AS=n=>{for(let i=0;i<n;i++){G.advance(1/60);see()}};
 window.TS=(i,n=3)=>{B(0,i,1);AS(n);B(0,i,0);AS(2)};
 window.wait=async f=>{for(let i=0;i<300;i++){if(f())return true;await new Promise(r=>setTimeout(r,20))}return false};
 window.lastTake=()=>[...G.shelf.takes.values()].sort((a,b)=>a.made-b.made).at(-1);
 // compare the playback with what happened, at every moment that was seen
 window.compare=(t0,step=1)=>{const f=G.film,r={n:0,worst:{},st:0,bad:[]};const D=(k,a,b,L)=>k==='z'?Math.abs(((a-b+L/2)%L+L)%L-L/2):Math.abs(a-b);const L=G.MAP==='drain'?280:G.MAP==='city'?1000:3000;
  for(let i=0;i<truth.length;i+=step){const q=truth[i],t=q.t-t0;if(t<0||t>f.len)continue;G.filmPut(t*30);r.n++;const p=f.F[0].p;for(const k of KS){const a=p[k],b=q.p[k];if(k==='st'){if(a!==b)r.st++;continue}if(typeof b!=='number')continue;const d=D(k,a||0,b,L);if(d>(r.worst[k]?.[0]||0))r.worst[k]=[+d.toFixed(3),+t.toFixed(2),p.st]}}
  return r}};
await pg.evaluate(rlib);
if(what==='cut')await show(pg,async()=>{
 G.begin();A(20);const s0=G.S.t,c0=G.S.p.charge;B(0,4,1);A(1);B(0,0,1);A(2);ok('LB + A starts a recording',!!G.rec);ok('it does not jump, charge or stop time',G.S.p.st==='ground'&&!G.S.p.charge&&!G.frozen&&!G.down.jump,`${G.S.p.st} ${G.S.p.charge} ${G.frozen}`);AS(20);ok('still nothing while both are held',!G.frozen&&G.S.p.st==='ground');B(0,0,0);B(0,4,0);AS(3);ok('letting go does nothing',!!G.rec&&G.S.p.st==='ground'&&!G.frozen);ok('sign on screen',!$('recd').hidden,txt($('recd')));
 const t0=G.rec.ts[0];X(0,.2,0);AS(20);X(0,0);B(0,0,1);AS(12);B(0,0,0);AS(4);TS(2);AS(60);ok('a normal jump works again',truth.some(q=>q.p.st==='air'));AS(60);
 const n1=G.rec.n,t1=G.S.t;B(0,5,1);A(1);let k=0;while(k++<60)A(1);B(0,5,0);let g=0;while(G.phase!=='play'&&g++<200)A(1);const t2=G.S.t;ok('rewound about 2 seconds or more',t1-t2>1.5,(t1-t2).toFixed(2)+' s');ok('that part is gone from the recording',Math.abs(G.rec.n-(1+Math.round((t2-t0)*30)))<=0&&G.rec.n<n1,`${n1} to ${G.rec.n} frames, last ${(G.rec.ts.at(-1)-t2).toFixed(4)}`);ok('no event of the rewound part is left',G.rec.ev.every(e=>e[0]<=(G.rec.n-1)/30+.003),G.rec.ev.length);
 see();AS(30);TS(1);AS(20);B(0,0,1);AS(20);B(0,0,0);AS(3);TS(1,20);AS(90);const end=G.S.t;REC();ok('LB + A again stops it',!G.rec);const tk=lastTake();ok('saved',!!tk,tk&&`${tk.n} frames, ${(tk.n/30).toFixed(1)} s, truth ${(end-t0).toFixed(1)} s, best ${tk.best}`);ok('as long as the final run, without the rewound part',Math.abs(tk.n/30-(end-t0))<.12);
 T(0,9);ok('pause menu open',G.phase==='menu');$('tapb').click();A(2);ok('list shows it',vis($('tapes'))&&$('tlist').querySelectorAll('.tp').length===1,txt($('tlist')));$('tlist').querySelector('button').click();ok('editor opens',await wait(()=>G.film));A(2);ok('editor on screen',on($('film'))&&!on($('menu')));
 const r=compare(t0);ok('playback matches what happened: states',r.st<=r.n*.03,`${r.st} of ${r.n} differ`);for(const k in r.worst)out.push(`     ${k}: ${r.worst[k].join(' ')}`);
 G.closeFilm(true);A(2);ok('back in the pause menu with the run kept',G.phase==='menu'&&!G.film&&on($('menu'))&&Math.abs(G.S.t-end)<.3,`${G.S.t.toFixed(2)} ${end.toFixed(2)} ${G.MAP}`);$('play').click();A(10);ok('and the run goes on',G.phase==='play'&&G.S.t>end);return done()});
for(const e of errs)console.log('ERR',e);await b.close();
