import {open} from './shot_out.mjs';
const {b,pg,errs}=await open({width:900,height:560});
console.log(await pg.evaluate(()=>{const G=__game,o=[];__norender=true;window.gp={index:0,connected:true,id:'8BitDo (STANDARD GAMEPAD)',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v?1:0},A=n=>{for(let i=0;i<n;i++)G.advance(1/60)},T=(i,n=5)=>{B(i,1);A(n);B(i,0);A(2)};
 const ff=(m,prep)=>{const seen=new Set();let n=0;for(let k=0;k<12;k++){prep&&prep();const was=G.S.combo?G.S.combo.names.length:0;const st=G.S.p.st;B(1,1);let hit=false;for(let i=0;i<20;i++){A(1);if(i===5)B(1,0);if(G.S.p.flipKind===5&&G.S.p.flip>0)hit=true}n+=hit;seen.add(st+(G.S.p.skid>0?'/skid':'')+(hit?'+':'-'));A(50)}o.push(m+': '+n+'/12 '+[...seen].join(' '))};
 const put=(x=6,v=13.5)=>()=>{Object.assign(G.S.p,{st:'ground',s:x,x,y:0,z:6,vs:0,vz:v,skid:0,vert:0,manual:0,flip:0,grab:0});G.S.combo=null};
 A(3);T(0);A(30);ff('fresh start',put());ff('centre',put(0));ff('slow roll',put(6,3));ff('60 mph',put(6,26));
 for(const [n,x,y] of [['stick forward',0,-1],['stick right',1,0],['stick left',-1,0],['stick back',0,1]]){ff(n,()=>{put(0)();G.view.a=0;gp.axes[0]=x;gp.axes[1]=y;A(3)});gp.axes[0]=gp.axes[1]=0}
 ff('holding X push',()=>{put()();B(2,1);A(4)});B(2,0);ff('holding RT',()=>{put()();B(7,1);A(3)});B(7,0);ff('holding LT',()=>{put()();B(6,1);A(3)});B(6,0);ff('holding A',()=>{put()();B(0,1);A(3)});B(0,0);ff('holding LB',()=>{put()();B(4,1);A(3)});B(4,0);
 T(9);const h=document.getElementById('homeb');if(h){h.click();A(3);document.getElementById('custb').click();A(3);T(5);T(1);A(3)}T(9);T(0);if(G.phase!=='play')document.getElementById('play').click();A(20);ff('after customize',put());
 ff('with cheese',()=>{put()();G.S.big=9});G.S.big=0;ff('unforced rolling',()=>{});
 return o.join('\n')}),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));
await pg.reload();await pg.waitForFunction(()=>window.__game);await pg.evaluate(()=>{__manual=true;__norender=true;play.click();const G=__game;for(let i=0;i<20;i++)G.advance(1/60);Object.assign(G.S.p,{s:6,x:6,z:6})});await pg.keyboard.down('l');console.log('keyboard L',await pg.evaluate(()=>{for(let i=0;i<15;i++)__game.advance(1/60);return [__game.S.p.st,__game.S.p.flipKind,__game.S.p.flip]}));await b.close();
