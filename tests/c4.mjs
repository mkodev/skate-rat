import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(dlib);
console.log(await pg.evaluate(()=>{__norender=true;const I=()=>G.R3.rigs[0].idle,o=[];const s=l=>{const q=I(),p=G.S.p;o.push([l,G.phase,q.w,q.at,q.k,p.st,p.vz,p.vs,p.charge,p.push,p.manual,p.gt].join(' '))};G.begin();A(5);G.S.cat.forEach(c=>c.down=999);A(1);Object.assign(G.S.p,{x:0,s:0,vz:0,vs:0});A(200);s('a');I().do('stretch');A(1);s('b');A(59);s('c');T(0,9);A(3);s('d');A(60);s('e');T(0,9);A(3);s('f');return o.join('\n')}));
// boss distance over time
console.log(await pg.evaluate(()=>{G.goHome();A(5);G.beginBoss();const o=[];const d=()=>{const c=G.R3.camPos,p=G.S.p;return Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z).toFixed(1)};for(const z of [0,0,0,.875,.875,-.9,-.9]){G.view.z=[z,z];A(120);o.push(z+':'+d()+':'+G.S.p.st+':'+G.phase)}return o.join(' ')}));await b.close();
