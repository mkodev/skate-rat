import {open} from './shot_out.mjs';
const {b,pg}=await open({width:640,height:360});
console.log(await pg.evaluate(()=>{const c={},f={};for(const o of __game.BOBS){c[o.k]=(c[o.k]||0)+1;f[o.k]=f[o.k]||[];f[o.k].push(Math.round(o.z))}return JSON.stringify([c,f])}));await b.close();
