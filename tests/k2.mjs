import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
const r=await pg.evaluate(()=>{const G=__game;window.gp={index:0,connected:true,id:'8BitDo (STANDARD GAMEPAD)',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v},A=n=>{for(let i=0;i<n;i++)G.advance(1/60)},T=i=>{B(i,1);A(2);B(i,0);A(2)},F=()=>document.activeElement.textContent.slice(0,30);
 A(2);T(0);A(60);T(9);log.push('paused, focus: '+F());T(15);log.push('right: '+F());T(15);log.push('right: '+F());T(0);log.push('A on it: '+(lessons.hidden?'controls':'lessons')+', focus '+F());
 T(13);log.push('down: '+F());T(13);log.push('down: '+F());T(15);log.push('right: '+F());for(let i=0;i<26;i++)T(14);log.push('left all: '+F());
 T(9);log.push('Start resumes: '+G.phase);T(9);tutb.click();llist.querySelectorAll('button')[15].click();A(5);__quiet=false;__norender=true;A(1);log.push(document.getElementById('tut').textContent);
 B(6,1);let seq=[];for(let i=0;i<300&&!G.tut.done[0];i++)A(1);log.push('LT held up the ramp: '+G.tut.done);B(6,0);T(8);log.push('Back skips to '+G.LESSONS[G.tut.i].id);
 for(const i of [19,8,10]){G.startLesson(i);A(2);log.push(tut.querySelector('p').textContent)}
 T(9);log.push('Start: '+G.phase+' focus '+F());T(13);log.push('down '+F());__quiet=true;leave.click();log.push(mt.textContent);
 // revert against deck transfer: tap RT at different moments of a normal ramp jump
 const go=(at)=>{G.begin();Object.assign(G.S.p,{z:28,x:2,s:2,vs:15.5,vz:1});G.view.a=Math.PI/2;for(let i=0;i<400&&G.S.p.st!=='air';i++)G.advance(1/120);const g=25.5,T=2*G.S.p.vy/g;const o=[];for(let i=0;i<120*(T+at);i++)G.advance(1/120);G.press('shift');for(let i=0;i<6;i++)G.advance(1/120);G.release('shift');for(let i=0;i<60;i++){G.advance(1/120);if(G.S.combo)o.push(...G.S.combo.names)}return [...new Set(o)].join('+')||'-'};
 log.push('RT tap before(-)/after landing: '+[-.6,-.4,-.3,-.2,-.1,-.03,.05,.15].map(a=>a+' '+go(a)).join(' | '));
 // sit still or roll past: lessons start over by themselves
 for(const id of ['rail','post','pause','air','slow','gems','cats']){const i=G.LESSONS.findIndex(l=>l.id===id);G.startLesson(i);let n=0,z=G.S.p.z;for(let k=0;k<60*25;k++){const t=G.S.t;G.press(id==='air'?'left':'up');G.advance(1/60);if(G.S.t<t)n++}G.release('up');G.release('left');log.push(id+' ignored for 25 s: restarts '+n+', '+G.S.p.st+' lesson '+G.LESSONS[G.tut.i].id)}
 // random play through the lessons
 const keys=['left','right','up','down','jump','flip','grab','grind','manual','shift','slow','pause','forward','rewind'];let bad=0,seen={};const t0=performance.now();
 while(performance.now()-t0<25000){G.startLesson(Math.floor(Math.random()*G.LESSONS.length));for(let n=0;n<120*20;n++){if(n%8===0){const q=keys[Math.floor(Math.random()*keys.length)];Math.random()<(q==='rewind'?.1:.5)?G.press(q):G.release(q)}if(n%50===0)G.stick(Math.random()*2-1,Math.random()*2-1);G.advance(1/120);if(!G.tut)break;seen[G.LESSONS[G.tut.i].id]=1;const p=G.S.p;if(![p.x,p.y,p.z,p.vs].every(Number.isFinite)||p.y<-.5||p.y>50){bad++;break}}for(const q of keys)G.release(q)}log.push('random: bad '+bad+' lessons seen '+Object.keys(seen).length+' goals '+Object.keys(G.done).length);
 return log.join('\n')});console.log(r);
await pg.evaluate(()=>{const G=__game;__quiet=false;__norender=false;if(!G.tut)G.startLesson(3);G.startLesson(19);for(let i=0;i<30;i++)G.advance(1/60)});await pg.screenshot({path:'k_e.png'});
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
