import {open} from './shot_out.mjs';
const {b,pg,errs}=await open({width:1280,height:760});const bad=()=>errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e));
await pg.evaluate(()=>{window.gp={index:0,connected:true,id:'8BitDo Pro 2 (STANDARD GAMEPAD)',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[null,gp];
 window.B=(i,v)=>{gp.buttons[i]={pressed:!!v,value:v?1:0}};window.A=(n=1)=>{for(let i=0;i<n;i++)__game.advance(1/60)};
 window.N=m=>{const p=__game.S.p;return `${m}: ${__game.phase} ${p.st} x=${p.x.toFixed(1)} y=${p.y.toFixed(1)} z=${p.z.toFixed(1)} man=${p.manual.toFixed(2)} combo=${__game.S.combo?.names.join('+')||'-'} ch=${JSON.stringify(__game.S.ch)} pw=${JSON.stringify(__game.S.pw)} ${p.why||''}`};A(5)});
const ev=f=>pg.evaluate(f);
await pg.screenshot({path:'c1.png'});
console.log(await ev(()=>{B(0,1);A(2);B(0,0);A(2);return N('start with A')}));
console.log(await ev(()=>{A(15);B(0,1);A(22);B(0,0);A(2);const o=[N('ollie')];for(let i=0;i<60&&__game.S.p.st==='air';i++)A(1);o.push(N('auto grind'));A(12);return o.join('\n')}));
await pg.screenshot({path:'c2.png'});
console.log(await ev(()=>{const o=[];for(let i=0;i<200&&__game.S.p.st==='grind';i++){gp.axes[0]=Math.max(-1,Math.min(1,(__game.S.p.b+__game.S.p.bv*.45)*3));A(1)}gp.axes[0]=0;o.push(N('off rail'));
 gp.axes[1]=-1;A(3);gp.axes[1]=1;A(3);gp.axes[1]=0;for(let i=0;i<25;i++)A(1);o.push(N('flick manual'));
 for(let i=0;i<40;i++){gp.axes[1]=(__game.S.p.b+__game.S.p.bv*.45)*3;A(1)}gp.axes[1]=0;B(7,1);A(2);B(7,0);A(30);o.push(N('manual out + bank'));
 __game.S.ch.slow=1;B(4,1);A(1);B(3,1);A(2);B(3,0);A(1);o.push(N('LB+Y'));B(2,1);A(2);B(2,0);B(4,0);A(1);o.push(N('LB+X'));return o.join('\n')}));
console.log(await ev(()=>{const G=__game;const o=[];G.begin();G.S.p.z=205;G.S.p.s=G.S.p.x=1.5;for(let i=0;i<90&&G.S.p.st!=='bail';i++)A(1);o.push(N('bail'));A(10);B(7,1);A(2);B(7,0);o.push(N('RT'));A(60);o.push(N('after rewind'));B(9,1);A(1);B(9,0);A(2);o.push(N('start'));return o.join('\n')}));
// vert air must not auto-grind the coping
console.log(await ev(()=>{const G=__game;navigator.getGamepads=()=>[];A(1);G.begin();window.__quiet=true;G.press('left');for(let i=0;i<70;i++)G.step(1/120);G.release('left');for(let i=0;i<500&&G.S.p.st!=='air';i++)G.step(1/120);const a=G.S.p.vert;for(let i=0;i<300&&G.S.p.st==='air';i++)G.step(1/120);return N('ramp air vert='+a)}));
console.log(bad());await b.close();
