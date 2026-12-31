import {open} from './shot_out.mjs';
const {b,pg}=await open({width:600,height:400});
console.log(await pg.evaluate(()=>{const G=__game,o=[];__norender=true;window.gp={index:0,connected:true,id:'8BitDo',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v?1:0},A=n=>{for(let i=0;i<n;i++)G.advance(1/60)};A(3);B(0,1);A(5);B(0,0);A(30);
 for(const i of [-1,7,6,2,5,3]){for(let r=0;r<2;r++){const p=G.S.p;Object.assign(p,{st:'ground',s:6,x:6,y:0,z:6,vs:0,vz:13.5,skid:0,vert:0,manual:0,flip:0,grab:0,ff:0});G.S.combo=null;if(i>=0)B(i,1);A(3);B(1,1);const t=[];for(let k=0;k<40;k++){A(1);if(k===5)B(1,0);const p=G.S.p;const q=G.phase+' '+p.st+(p.manual?'/m':'')+(p.ff>0?'/ff':'')+(p.skid>0?'/skid':'')+(p.flip>0?'/flip'+p.flipKind:'');if(t.at(-1)!==q)t.push(q)}if(i>=0)B(i,0);A(60);o.push(i+': '+t.join(' > ')+' z'+G.S.p.z.toFixed(0))}}
 return o.join('\n')}));await b.close();
