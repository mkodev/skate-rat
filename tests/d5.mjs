import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); await pg.evaluate(()=>{window.__norender=true;A(5)});
await show(pg,()=>{ join('drain','battle');A(60);T(0,9);A(60);T(0,9);P(0).ch.pause=1;B(0,4,1);T(0,3);B(0,4,0);A(60);P(0).pw.pause=.001;B(0,5,1);A(30);B(0,5,0);A(3);
 P(0).score=1000;P(1).score=5000;G.duo.clock=.02;Object.assign(P(0).p,{st:'air',y:9,vy:7,vx:0,vz:6,x:0,s:0,air:.1});T(0,2,1);const l=[];for(let i=0;i<240&&G.phase==='play';i++){if(i===18)T(1,2);if(i===22)T(1,7);A(1);const s=P(0),k=`${s.p.st} ${s.combo?s.combo.names.join('+')+' '+s.combo.pts+'x'+s.combo.mult:'-'} ${s.score} ${G.duo.done}`;if(l.at(-1)?.k!==k)l.push({i,k,y:s.p.y.toFixed(1),z:s.p.z.toFixed(1),why:s.p.why})}out.push(JSON.stringify(l));
 G.goHome();A(5);$('tutb').click();A(3);$('lessons').querySelector('button').click();A(5);out.push(['tutorial',G.phase,!!G.tut,document.body.className,getComputedStyle($('score')).display,getComputedStyle(document.querySelector('.pane')).display].join(' | '));return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
