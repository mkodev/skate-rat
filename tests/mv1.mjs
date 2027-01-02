// the moves follow the state of the game: in the same frame as the button, backwards in a rewind, in Slow, in recordings new and old, for two rats.   node mv1.mjs
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs'; import { rlib2 } from './rlib.mjs';
const { b, pg, errs } = await open({ width: 640, height: 360 }); await pg.evaluate(dlib); await pg.evaluate(rlib2);
await pg.evaluate(()=>{window.__norender=true;let r=7;Math.random=()=>(r=(r*16807)%2147483647)/2147483647;window.rig=i=>G.R3.rigs[i||0];window.pitch=i=>rig(i).dbg.board.rotation.x;
 window.seen=()=>({up:0,hand:0,low:9,roll:0,rz:null,ra:0,bad:0});window.look=(o,i)=>{const d=rig(i).dbg;o.up=Math.min(o.up,pitch(i));o.hand=Math.max(o.hand,d.aq.grab*d.aw);o.low=Math.min(o.low,d.torso.position.y);{const z=d.board.rotation.z;if(o.rz!==null){const q=z-o.rz;o.ra+=Math.atan2(Math.sin(q),Math.cos(q))}o.rz=z;o.roll=Math.max(o.roll,Math.abs(o.ra))}for(const v of [d.torso.position.y,d.kick[0].foot.position.y,d.kick[1].foot.position.z,d.armR.g.scale.y,d.head.rotation.x])if(!Number.isFinite(v))o.bad++};
 window.flat=()=>{G.begin();A(20);for(const k of Object.keys(G.obst||{}))G.setObst(k,0);Object.assign(G.S.p,{x:-2,s:-2,z:108,y:0,vz:12,vs:0})};
 window.combo=f=>{B(0,0,1);for(let i=0;i<40;i++){A(1);f()}B(0,0,0);for(let i=0;i<4;i++){A(1);f()}B(0,2,1);for(let i=0;i<3;i++){A(1);f()}B(0,2,0);for(let i=0;i<24;i++){A(1);f()}B(0,1,1);for(let i=0;i<14;i++){A(1);f()}B(0,1,0);for(let i=0;i<50;i++){A(1);f()}}});
await show(pg,async()=>{
 // the first frame
 flat();const d=rig().dbg,y0=d.torso.position.y,z0=d.kick[1].foot.position.z;B(0,0,1);A(1);A(1);ok('winding up starts with the button',d.kick[1].foot.position.z<z0-.01,`${z0.toFixed(3)} ${d.kick[1].foot.position.z.toFixed(3)}`);A(20);B(0,0,0);A(1);if(G.S.p.st!=='air')A(1);ok('the nose comes up in the frame of the jump',G.S.p.st==='air'&&pitch()<-.08,`${pitch().toFixed(3)}`);A(80);ok('flat again on the ground',Math.abs(pitch())<.01&&G.S.p.st==='ground',pitch().toFixed(3));
 // a whole combo live
 flat();const live=seen();combo(()=>look(live));ok('live: nose up, board rolls, hand on the board, knees take the landing',live.up<-.45&&live.roll>6&&live.hand>.95&&!live.bad,JSON.stringify(live));
 // rewind from the air
 flat();B(0,0,1);A(40);B(0,0,0);A(22);const before=pitch();B(0,5,1);const back=seen();let low=0,n=0;for(let i=0;i<70;i++){A(1);look(back);if(G.phase==='rewind')n++}B(0,5,0);let g=0;while(G.phase!=='play'&&g++<400)A(1);ok('rewind plays the ollie backwards',n>20&&back.up<-.4&&back.up<before-.3&&!back.bad,`${n} frames, ${before.toFixed(2)} ${back.up.toFixed(2)}`);
 // slow motion
 flat();G.S.pw.slow=6;const slow=seen();combo(()=>look(slow));ok('slow motion',slow.up<-.4&&slow.roll>6&&!slow.bad,JSON.stringify(slow));
 // pause menu holds the pose
 flat();B(0,0,1);A(30);B(0,0,0);A(10);const h=pitch();T(0,9);A(30);ok('the pause menu keeps the pose',Math.abs(pitch()-h)<.25,`${h.toFixed(2)} ${pitch().toFixed(2)}`);G.goHome();A(5);
 return done()});
await show(pg,async()=>{
 const id=await takeOf(()=>{Object.assign(G.S.p,{x:-2,s:-2,z:108,y:0,vz:12});combo(()=>{});A(30)}).catch(async e=>{return null});
 let tid=id;if(!tid){flat();REC();combo(()=>{});REC();tid=lastTake().id;G.goHome()}
 await edit(tid);ok('recording opens',!!G.film);const F=G.film;F.on=false;const play=()=>{const o=seen();G.filmPut(0);A(1);F.on=true;F.t=0;for(let i=0;i<F.len*60+5&&F.t<F.len-.05;i++){A(1);look(o)}F.on=false;return o};
 ok('new columns are written',['air','ld','lh','oj'].every(k=>F.by['p.'+k]));const a=play();ok('a recording shows the same moves',a.up<-.4&&a.roll>5.5&&a.hand>.9&&!a.bad,JSON.stringify(a));
 F.cols=F.cols.filter(c=>!/^p\.(air|ld|lh|oj)$/.test(c.k));for(const k of ['air','ld','lh','oj'])delete F.by['p.'+k];Object.assign(F.F[0].p,{air:0,ld:undefined,lh:undefined,oj:undefined});const c=play();ok('a recording from an older version too',c.up<-.3&&c.roll>5.5&&c.hand>.9&&!c.bad,JSON.stringify(c));$('fmback').click();A(2);return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)).slice(0,4)); await b.close();
