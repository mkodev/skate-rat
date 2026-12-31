import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const m=process.argv[2];const {b,pg,errs}=await open(m==='small'?{width:390,height:780}:{width:900,height:558});await pg.evaluate(lib);
const fr=async p=>{await pg.evaluate(()=>{__quiet=false});await pg.evaluate(()=>{for(let i=0;i<60;i++){__norender=i<59;__game.advance(1/60)}});await pg.screenshot({path:p})};
if(m==='logic'){console.log(await pg.evaluate(()=>{const G=__game,o=[],P=()=>G.S.p;
 const run=(z,x,v,s)=>{H.go(z,x);P().vz=v;G.stick(0,0);let r='';for(let i=0;i<s*120;i++){H.one();if(P().st==='bail'){r='bail '+P().why;break}}return r||P().st+' score'+G.S.score+' combo'+(G.S.combo?.names||'')};
 const cat=()=>{H.go(113,-5);G.S.cat[1].x=-5;P().vz=13.5;G.stick(0,0);for(let i=0;i<100;i++){G.S.cat[1].x=P().x;H.one();if(P().st==='bail')return P().why}return P().st};
 const all=t=>o.push(`${t}: cat ${cat()} | trap ${run(28,6.5,13.5,.8)} | fan ${run(206,1,13.5,1.2)} | housing ${run(206,3.8,13.5,1.2)} | goals ${gl.children.length}`);
 all('on');for(const k of ['cats','traps','fan']){G.setObst(k,0);all(k+' off');G.setObst(k,1)}for(const k of ['cats','traps','fan'])G.setObst(k,0);all('all off');o.push('saved '+localStorage.getItem('skaterat.obst'));
 G.startLesson(G.LESSONS.findIndex(l=>l.id==='cats'));{let r='';for(let i=0;i<360;i++){G.S.cat[1].x=P().x;H.one();if(P().st==='bail'){r=P().why;break}}o.push('lesson with all off: '+r)}
 leave.click();H.go(113,-5);P().vz=.5;G.S.cat[1].x=-5;H.run(.5);H.go(119.5,-5);P().vz=.5;G.S.cat[1].x=-5;G.setObst('cats',1);o.push('switched on beside a cat: '+[...Array(20)].map((_,i)=>{for(let j=0;j<12;j++)H.one();return P().st[0]}).join(''));
 // finish text
 return o.join('\n')}))}
else if(m==='pad'){console.log(await pg.evaluate(()=>{const G=__game,log=[];window.gp={index:0,connected:true,id:'8BitDo',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v},A=n=>{for(let i=0;i<n;i++)G.advance(1/60)},T=i=>{B(i,1);A(2);B(i,0);A(2)},F=()=>document.activeElement.textContent.slice(0,20)+'/'+(document.activeElement.dataset.k||''),W=t=>log.push(t+': '+G.phase+' focus '+F()+' '+JSON.stringify(G.obst));
 A(2);for(let i=0;i<6&&document.activeElement.id!=='obsb';i++){T(i<3?13:15);W('move')}T(0);W('A');T(0);W('toggle cats');T(13);T(0);W('down, toggle');T(13);W('down');T(1);W('B back');T(9);W('start');A(30);T(9);W('pause');obsb.focus();T(0);W('open');T(0);W('toggle');obsb.click();W('again');T(9);W('resume');return log.join('\n')}))}
else{if(m==='small'){await fr('SM0.png');await pg.click('#obsb');await fr('SM1.png');await pg.click('#custb');await pg.click('#tabs button:nth-child(7)');await fr('SM2.png')}
 else{await pg.evaluate(()=>{__game.setObst('fan',0)});await fr('O0.png');await pg.click('#obsb');await pg.click('#olist [data-k=traps]');await fr('O1.png');await pg.click('#custb');await pg.click('#tabs button:nth-child(7)');await pg.click('[data-v="Cape"]');await fr('O2.png');await pg.click('#tabs button:nth-child(5)');await pg.click('[data-v="Viking helmet"]');await fr('O3.png');await pg.click('#cdone');
 await pg.click('#play');await pg.evaluate(()=>{__game.S.p.vz=18;for(let i=0;i<90;i++){__norender=i<89;__game.S.p.vz=18;__game.advance(1/60)}});await pg.screenshot({path:'O4.png'});await pg.keyboard.press('KeyP');await pg.click('#obsb');await fr('O5.png')}}
console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
