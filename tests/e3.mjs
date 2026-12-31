// the screen while playing: node e3.mjs mode WxH …   mode: free, story, boss, duo, battle, tut
import { open } from './shot_out.mjs'; import { dlib } from './dlib.mjs';
const mode=process.argv[2];for(const a of process.argv.slice(3)){const [width,height]=a.split('x').map(Number);const {b,pg,errs}=await open({width,height});await pg.evaluate(dlib);
 await pg.evaluate(mode=>{window.__norender=true;A(5);const own=s=>{s.ch={slow:3,pause:0,forward:1};s.pw.forward=0;s.pw.slow=3.4;s.tray=['slow','slow','pause'];s.top=12850;s.score=48210;s.rush=.6;s.p.vz=14;s.p.manual=1;s.p.link=0;s.combo={pts:1850,mult:4,names:['Kickflip','50-50','Pop Shove-it','Manual'],t:1,pow:{}}};
  if(mode==='free'){G.begin();A(20);own(G.S)}else if(mode==='story'){G.beginStory();A(5);while(G.talk)G.nextTalk();A(20);own(G.S)}else if(mode==='boss'){G.beginBoss();A(200);own(G.S)}else if(mode==='tut'){G.begin();A(5);G.startLesson(G.LESSONS.findIndex(l=>l.id==='popshove'));A(20)}
  else{join('drain',mode==='battle'?'battle':'free');A(30);own(P(0));own(P(1))}A(6);__norender=false;A(1)},mode);
 await pg.screenshot({path:`/tmp/e3-${mode}-${a}.png`});await b.close()}
