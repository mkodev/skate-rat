import {open} from './shot_out.mjs';
const {b,pg,errs}=await open({width:960,height:600});
console.log(await pg.evaluate(()=>{const G=__game;window.__quiet=true;G.begin();G.press('left');for(let i=0;i<70;i++)G.step(1/120);G.release('left');for(let i=0;i<500&&G.S.p.st!=='air';i++)G.step(1/120);const a=G.S.p.vert;for(let i=0;i<300&&G.S.p.st==='air';i++)G.step(1/120);
 const r='vert '+a+' -> '+G.S.p.st+' why '+(G.S.p.why||'-');
 // held RT must not trigger rewind; a fresh press must
 window.gp={index:0,connected:true,id:'t',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];window.__quiet=false;
 G.begin();G.S.p.z=213;G.S.p.s=G.S.p.x=1.5;gp.buttons[7]={pressed:true,value:1};for(let i=0;i<24;i++)G.advance(1/60);const h=G.phase+'/'+G.S.p.st;gp.buttons[7]={pressed:false,value:0};G.advance(1/60);gp.buttons[7]={pressed:true,value:1};G.advance(1/60);G.advance(1/60);
 return r+' | held: '+h+' | fresh press: '+G.phase}));
await pg.evaluate(()=>{const G=__game;gp.buttons[7]={pressed:false,value:0};navigator.getGamepads=()=>[gp];while(G.phase==='rewind')G.advance(1/60);G.begin();G.S.p.z=112;G.S.p.s=G.S.p.x=9;G.S.tray=['slow','pause','slow'];G.S.ch.slow=1;for(let i=0;i<6;i++)G.advance(1/60)});
await pg.screenshot({path:'c3.png'});console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
