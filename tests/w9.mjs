import {open} from './shot_out.mjs';
const {b,pg,errs}=await open({width:1000,height:640});
console.log(await pg.evaluate(()=>{const G=__game,o=[];__norender=true;window.gp={index:0,connected:true,id:'8BitDo (X)',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 const B=(i,v)=>gp.buttons[i]={pressed:!!v,value:v?1:0},A=n=>{for(let i=0;i<n;i++)G.advance(1/60)},T=i=>{B(i,1);A(3);B(i,0);A(3)};const P=()=>padst.textContent;A(3);ctlb.click();
 for(const i of [1,2,3,4,5,6,7,8]){T(i);o.push(i+' -> '+P()+' ['+G.card+']')}
 remap.click();A(3);for(const i of [1,0,2,3,4,6,7,5,9]){B(i,1);A(3);B(i,0);A(3)}o.push('remapped: '+P()+' reset shown '+!padreset.hidden+' '+localStorage.getItem('skaterat.pad'));T(0);o.push('0 -> '+P());padreset.click();o.push(P()+' '+padreset.hidden+' '+localStorage.getItem('skaterat.pad'));T(1);o.push('1 -> '+P());
 T(9);A(20);Object.assign(G.S.p,{s:6,x:6,z:6});B(1,1);A(10);B(1,0);o.push('B in play: '+G.S.p.st+' kind '+G.S.p.flipKind);return o.join('\n')}),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
