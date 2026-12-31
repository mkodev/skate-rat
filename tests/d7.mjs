// cost of drawing: one player against two, drain and city
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const [,,mode='two',place='city']=process.argv;
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib);
await pg.evaluate(([m,p])=>{window.__norender=true;A(5);if(m==='two')join(p);else{(p==='city'?$('storyb'):$('play')).click();A(5)}A(60)},[mode,place]);
const r=await pg.evaluate(()=>{const R=G.R3?.renderer||G.renderer||window.__r;const n=[];window.__norender=false;const proto=WebGL2RenderingContext.prototype;let calls=0,tris=0;for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=proto[k];proto[k]=function(...a){calls++;const c=k.startsWith('drawElements')?a[1]:a[2],i=k.endsWith('Instanced')?a.at(-1):1;tris+=c*i/3;return o.apply(this,a)}}
 for(let i=0;i<6;i++){calls=0;tris=0;const t=performance.now();A(1);n.push([calls,Math.round(tris/1000)+'k',Math.round(performance.now()-t)+'ms'].join(' '))}return n});
console.log(mode,place,r.join(' | '),errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
