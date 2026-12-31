// move list: is every trick in it, does it work with pad and keys, and can the Cheese Roll be done
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs'; import fs from 'fs';
const src=fs.readFileSync('src/game.js','utf8'),lit=[...src.matchAll(/(?:trick|smash)\((?:'[a-z]+', )?(?:post \? )?'([A-Z][^']+)'/g)].map(m=>m[1]),more=[...src.matchAll(/'(Live Wire|Frozen Water Grind)'/g)].map(m=>m[1]),W1=process.env.WHO==='1';
const {b,pg,errs}=await open({width:1280,height:760});await pg.evaluate(dlib);
await pg.evaluate(a=>{window.LIT=a[0];window.W1=a[1]},[[...new Set([...lit,...more])],W1]);
await show(pg,()=>{__norender=true;const pause=()=>{T(0,9,2);A(3)},shown=()=>!$('moves').hidden,tab=()=>$('mvtabs').querySelector('[aria-pressed=true]').textContent;
 G.begin();A(20);pause();ok('button in the pause menu',vis($('movb'))&&$('movb').textContent==='Move list');$('movb').click();ok('opens',shown()&&$('movb').textContent==='Controls');
 const read=()=>{let t='';for(let i=0;i<6;i++){$('mvtabs').children[i].click();t+='\n'+[...$('mvlist').querySelectorAll('td b, .gr td')].map(e=>e.textContent).join('\n')}return t.split('\n')};
 $('mvrat').children[0].click();const board=read();$('mvrat').children[1].click();const blade=read();
 const names=G.moveNames(),miss=[...names,...LIT.map(n=>n.replace('Signature: ',''))].filter(n=>!board.includes(n)&&!/^Coping|\d/.test(n));ok(`skateboard: ${names.length} listed tricks and ${LIT.length} others are all there`,!miss.length,miss);
 const mb=names.map(n=>G.bladeName(n)).filter(n=>!blade.includes(n)&&!/^Coping/.test(n));ok('rollerblades: all there',!mb.length,mb);
 $('mvtabs').children[0].click();T(0,5,2);A(2);ok('RB next page',tab()==='Air',tab());T(0,4,2);A(2);T(0,4,2);A(2);ok('LB goes back round',tab()==='Time',tab());T(0,4,2);A(2);T(0,4,2);A(2);const y0=$('mvlist').scrollTop;T(0,13,2);A(3);ok('down scrolls',$('mvlist').scrollTop>y0,tab());gps[0].axes[3]=1;A(30);const y1=$('mvlist').scrollTop;ok('right stick scrolls',y1>200,y1);gps[0].axes[3]=0;A(2);
 for(let i=0;i<20;i++){T(0,12,2);A(2)}ok('up leaves the list for the rat buttons',document.activeElement.id!=='mvlist'&&!$('mvtabs').contains(document.activeElement),document.activeElement.textContent);
 T(0,1,2);A(3);ok('B closes it, still paused',!shown()&&G.phase==='menu'&&document.activeElement===$('movb'),G.phase);$('movb').click();K('Escape');A(1);ok('Escape too',!shown()&&G.phase==='menu',G.phase);
 $('movb').click();T(0,9,2);A(3);ok('Start goes on skating',G.phase==='play',G.phase);
 G.goHome();A(3);ok('not on the home page',!vis($('movb')));
 for(const [n,f] of [['story',()=>{G.beginStory();A(5);while(G.talk)G.nextTalk();A(10)}],['boss',()=>{G.beginBoss();A(30)}],['tutorial',()=>{G.startLesson(2);A(20)}]]){G.goHome();f();pause();$('movb').click();ok(n,shown()&&$('mvlist').querySelectorAll('tr').length>5);T(0,9,2);A(3)}
 // Cheese Roll by hand: jump, hold B, then X
 G.goHome();G.begin();A(3);const roll=(gap,rush)=>{G.begin();A(3);Object.assign(G.S.p,{st:'ground',x:0,s:0,y:0,z:6,vs:0,vz:10});G.S.rush=rush;B(0,0,1);A(48);B(0,0,0);A(4);B(0,1,1);A(gap);B(0,2,1);A(3);const n=(G.S.combo?.names||[]).join('+');B(0,2,0);B(0,1,0);A(4);return n};
 ok('Cheese Roll with a full line',/Cheese Roll/.test(roll(8,1)),roll(8,1));ok('not without',!/Cheese Roll/.test(roll(8,.5)),roll(8,.5));
 G.begin();A(3);G.S.combo={pts:9500,mult:1,names:['a'],t:0,pow:{}};Object.assign(G.S.p,{manual:0,link:.02});A(180);ok('line still full 3 s after a 9,500 combo',G.S.rush>=.9,G.S.rush.toFixed(2));
 G.goHome();A(5);join();A(20);T(0,9,2);A(3);ok('two players',vis($('movb')));$('movb').click();ok('... opens',shown());return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
