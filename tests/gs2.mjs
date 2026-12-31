// new gem places are free, pickup reach is the same, boss picture
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const {b,pg,errs}=await open({width:960,height:540});await pg.evaluate(dlib);
await show(pg,()=>{__norender=true;G.begin();A(3);const hit=dx=>{G.begin();A(2);const i=11;G.S.gem.fill(0);const g=G.GEMS[i];Object.assign(G.S.p,{st:'air',x:g.x+dx,s:g.x+dx,y:g.y-.9,z:g.z-.1,vx:0,vy:0,vz:1,vs:0});A(3);return G.S.gem[i]>0};
 ok('pickup in the middle',hit(0));ok('pickup 1.0 m to the side',hit(1));ok('not 2 m to the side',!hit(2));
 G.goHome();G.beginStory();A(5);while(G.talk)G.nextTalk();A(5);
 const bad=G.GEMS.slice(-9).filter(g=>G.groundY(g.x,g.z)>.6||G.SOLIDS.some(s=>g.x>s.x0-1&&g.x<s.x1+1&&g.z>s.z0-1&&g.z<s.z1+1)||G.RAILS.some(r=>r.pts&&r.pts.some(q=>q[1]<4&&Math.hypot(q[0]-g.x,q[2]-g.z)<1.5)));ok('practice gems stand free',!bad.length,JSON.stringify(bad));
 return done()});
await pg.evaluate(()=>{Object.assign(G.S.p,{st:'ground',x:41,s:41,y:0,z:8,vs:0,vz:0});__norender=false;A(30)});await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/gsw.png'});
await pg.evaluate(()=>{G.goHome();G.beginBoss();A(20);const g=G.GEMS[1];Object.assign(G.S.p,{st:'ground',x:g.x-4,s:g.x-4,z:g.z-9});A(2)});await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/gsb.png'});
console.log(errs.filter(e=>!/GL|ERR_FAILED/.test(e)));await b.close();
