import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:600});await pg.evaluate(lib);
console.log((await pg.evaluate(()=>{const G=__game,$=i=>document.getElementById(i),out=[];__norender=true;const A=n=>{for(let i=0;i<n;i++)G.advance(1/60)};const s=l=>out.push(`${l}: ${G.phase} ${G.MAP} tut=${!!G.tut} title=${$('mt').textContent} again=${$('again').hidden} rails=${G.RAILS.length} warm=${!!G.warm} city=${document.body.classList.contains('city')} goals=${$('goals').firstElementChild.textContent}`);
 $('storyb').click();while(G.phase==='talk')G.nextTalk();A(20);s('story');G.S.p.x=G.S.p.s=25;G.S.p.z=112;const z=G.S.p.z;G.advance(1/60);
 const pause=()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));A(2)};pause();s('paused');out.push($('ml').textContent);
 $('tutb').click();A(5);s('tut');G.startLesson(3);A(30);s('lesson');pause();s('tutpause');
 out.push([...document.querySelectorAll('#main button')].filter(e=>!e.hidden).map(e=>e.id+':'+e.textContent).join(', '));const q=$('quit')||[...document.querySelectorAll('#main button')].find(e=>/leave|quit|exit|back/i.test(e.textContent)&&!e.hidden);if(q){q.click();A(3);s('left tut via '+q.textContent);out.push('z '+G.S.p.z.toFixed(1)+' was '+z)}
 if(G.phase==='menu'){$('play').click();A(20);s('resume')}pause();const h=document.getElementById('homeb');h.click();A(3);s('home via '+h?.textContent);$('play').click();A(30);s('free');out.push('clock '+G.S.clock.toFixed(1)+' '+$('clock').style.display+' gl '+$('gl').children.length);
 G.goHome();$('storyb').click();A(10);s('story again');return out})).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));
// frame weight, and the new looks
await pg.evaluate(()=>{__norender=false;__quiet=false;for(let i=0;i<3;i++)__game.advance(1/60)});console.log('city',await pg.evaluate(()=>JSON.stringify(__game.info())));
await b.close();
const o=await open({width:900,height:600});await o.pg.evaluate(lib);await o.pg.evaluate(()=>{__quiet=false;__norender=false;for(let i=0;i<3;i++)__game.advance(1/60)});console.log('drain',await o.pg.evaluate(()=>JSON.stringify(__game.info())));
const L=[{shoes:'Wheat boots',hat:'Liberty crown',neck:'Gold rope',print:'Pizza',shirt:'T-shirt',art:'Taxi'},{hat:'Pizza hat',back:'Pizza box',art:'Pizza',shoes:'Wheat boots'}];let k=0;
await o.pg.evaluate(()=>{const s=__game.story;s.slices.push(0,1,2,3);document.getElementById('custb').click()});
for(const l of L){await o.pg.evaluate(l=>{__game.setRat?.(l);for(let i=0;i<70;i++){__norender=i<69;__game.advance(1/60)}},l);await o.pg.screenshot({path:`L${k++}.png`})}
console.log(await o.pg.evaluate(()=>{const bs=[...document.querySelectorAll('#opts button,#tabs button')];return [typeof __game.setRat,document.querySelectorAll('.lk').length,bs.length]}));await o.b.close();
