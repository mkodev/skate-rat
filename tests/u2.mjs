// real moments: which word shows for each event, and pictures with the animation running
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:760});await pg.evaluate(dlib);
await show(pg,()=>{__norender=true;const t=()=>$('pop').classList.contains('go')?($('pop').querySelector('text')?.textContent||'').trim():'',W=G.words.WORDS;const flat=w=>w.replace(/[- ]/g,''),of=(k,x)=>W[k].some(q=>flat(q)===flat(x));const fresh=()=>{G.begin();A(3);A(120)};
 const bank=(pts,mult,o={})=>{Object.assign(G.S.p,{st:'ground',x:0,s:0,y:0,manual:0,vs:0,vz:6,link:.02});G.S.combo={pts,mult,names:['a','b'],t:0,pow:{},...o};A(8);const x=t();A(120);return x};
 fresh();ok('100 points: no word',bank(100,1)==='');ok('200',of('quick',bank(200,1)));ok('900',of('small',bank(900,1)));ok('3000',of('big',bank(1000,3)));ok('8000',of('bigger',bank(2000,4)));
 for(const [p,w] of [[13000,'RAT-TASTROPHIC!'],[21000,'SEWER-IOUSLY?!'],[36000,'RATMAGEDDON!'],[61000,'RAT-SURRECTION!'],[101000,'ALL HAIL THE RAT KING!']]){const x=bank(p,1);ok(p+' '+w,flat(x)===flat(w),x)}
 ok('grind',of('grind',bank(900,1,{tg:3})));ok('manual',of('manual',bank(900,1,{tm:3})));ok('air',of('air',bank(900,1,{hi:6})));
 const all=new Set;for(let i=0;i<40;i++)all.add(bank(900,1,{tg:3}));ok('all grind words come round',all.size===4,[...all]);
 for(const k of ['slow','pause','forward']){G.S.ch[k]=1;G.S.pw[k]=0;K({slow:'KeyQ',pause:'KeyE',forward:'KeyF'}[k]);A(2);K({slow:'KeyQ',pause:'KeyE',forward:'KeyF'}[k],'keyup');A(2);ok(k,flat(t())===flat(G.words.POWERW[k]),t());A(120)}
 T(0,5,30);ok('rewind',/SQUEAK/.test(t()),t());A(150);
 G.S.big=.1;A(15);ok('cheese over',/THYME/.test(t()),t());A(110);
 G.S.p.st='ground';Object.assign(G.S.p,{s:0,x:0,y:0,manual:1,b:.99,bv:5,link:0,z:30,vz:8});G.S.combo={pts:10,mult:1,names:['a'],t:0,pow:{}};A(12);ok('fall',of('fall',t()),t()+' '+G.S.p.st);
 return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
