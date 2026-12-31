// both rats close together in different states, seen by both players
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const {b,pg,errs}=await open({width:1280,height:720}); await pg.evaluate(dlib); const ev=(f,a)=>pg.evaluate(f,a),snap=async n=>{await ev(()=>{__norender=false;A(1);__norender=true});await pg.screenshot({path:`/tmp/d11-${n}.png`})};
await ev(()=>{window.__norender=true;A(5);join('drain');A(120)});
// push together
await ev(()=>{for(const j of[0,1])Object.assign(P(j).p,{x:j?-1.5:1.2,s:j?-1.5:1.2,z:j?52:50,vs:0,vz:6});T(0,2,2);T(1,2,2);A(12)});await snap('push');
// manual and grind
await ev(()=>{A(60);T(0,7);Object.assign(P(1).p,{st:'air',x:0,s:0,y:2.2,z:P(0).p.z+3,vx:0,vy:-1,vz:9,air:.3,manual:0});A(26)});await snap('grind');
// both on the wall: grab above the edge, and a stall
await ev(()=>{const c=G.duo;for(const j of[0,1]){Object.assign(P(j).p,{st:'ground',x:15,s:15,y:0,z:60+j*5,vs:20,vz:1.5,rail:-1,manual:0})}A(24);B(0,1,1);A(14)});await snap('air');
await ev(()=>{B(0,1,0);A(200);const p=P(1).p;p.st='bail';p.bt=0;p.why='test';Object.assign(P(1).p,{x:2,s:2,z:P(0).p.z+4,vx:0,vy:5,vz:7});Object.assign(P(0).p,{st:'ground',x:0,s:0,y:0,vs:0,vz:8});A(18)});await snap('bail');
console.log(errs.filter(e=>!/GL|ERR_FAILED|GPU/.test(e)));await b.close();
