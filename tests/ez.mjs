import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
console.log((await pg.evaluate(()=>{const G=__game,out=[],$=i=>document.getElementById(i);__norender=true;window.gp={index:0,connected:true,id:'8BitDo',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v},A=n=>{for(let i=0;i<n;i++)G.advance(1/60)},T=i=>{B(i,1);A(2);B(i,0);A(2)};A(2);
 const find=()=>{let n=0;while(document.activeElement.id!=='difb'&&n++<12)T(15);if(document.activeElement.id!=='difb'){n=0;while(document.activeElement.id!=='difb'&&n++<12)T(13)}return document.activeElement.id};
 out.push('home: '+$('difb').textContent+' reach '+find());T(0);out.push('home pressed: '+$('difb').textContent);T(0);out.push('again: '+$('difb').textContent);
 const clean=()=>{G.S.trap.forEach(c=>c.t=1e9);G.S.cat.forEach(c=>c.down=1e9);G.S.flk=[]};
 const long=(easy,what)=>{G.setEasy(easy);G.begin();clean();const p=G.S.p;Object.assign(p,{x:-3,s:-3,z:6,vz:12});let t=0;if(what==='manual'){G.press('manual');A(2);G.release('manual');while(t<600&&p.manual&&G.S.p.st==='ground'){if(G.S.p.z>60)G.S.p.z=8;A(1);t++}}
  if(what==='grind'){Object.assign(G.S.p,{st:'grind',rail:G.RAILS.findIndex(r=>r.name==='flat bar'),rd:1,rdir:1,rv:10,b:.5,bv:0,gk:0,sw:0,dark:0});G.S.combo={pts:1,mult:1,names:['x'],t:0,pow:{},f:1};while(t<600&&G.S.p.st==='grind'){if(G.S.p.rd>30)G.S.p.rd=2;A(1);t++}}
  if(what==='lip'){Object.assign(p,{x:9,s:9,z:30,vs:13,vz:1});let k=0;while(k++<200&&G.S.p.st!=='lip'){if(G.S.p.y>3.8)G.press('grind');A(1)}while(t<600&&G.S.p.st==='lip'){A(1);t++}G.release('grind')}
  const bal=$('bal').style.display;return `${easy?'easy':'hard'} ${what}: ${(t/60).toFixed(1)}s then ${G.S.p.st} ${G.S.p.why||''} meter ${bal} b ${G.S.p.b.toFixed(2)}`};
 for(const w of['manual','grind','lip'])for(const e of[0,0,1])out.push(long(e,w));
 G.setEasy(1);G.begin();clean();G.press('manual');A(5);G.release('manual');A(60);T(9);out.push('pause '+G.phase+' reach '+find()+' '+$('difb').textContent);T(0);out.push('now '+$('difb').textContent);T(9);A(3);out.push('resumed '+G.phase+' meter '+$('bal').style.display);T(9);T(9);
 G.setEasy(1);G.startLesson(G.LESSONS.findIndex(l=>l.id==='manual'));A(3);out.push($('tut').textContent.slice(0,180));G.startLesson(G.LESSONS.findIndex(l=>l.id==='rail'));A(3);out.push($('tut').textContent.slice(0,180));out.push('saved '+localStorage.getItem('skaterat.easy'));return out})).join('\n'));
await pg.reload();await pg.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled);console.log('after reload',await pg.evaluate(()=>difb.textContent));await pg.screenshot({path:'E0.png'});await pg.evaluate(()=>{__game.begin();for(let i=0;i<30;i++)__game.advance(1/60);dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));__game.advance(1/60)});await pg.waitForTimeout(300);await pg.screenshot({path:'E1.png'});
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
