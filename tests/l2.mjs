import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:900,height:560});await pg.evaluate(lib);
await pg.evaluate(()=>{const G=__game;const at=(v)=>{const L=G.LINES[0];H.go(L.z0-8,L.x);G.S.p.vz=v;G.S.chz[0]=99;G.stick(0,0)};
 for(const v of [9,13.5,22])for(const hands of ['steady','late','off']){let f=0,N=30;for(let k=0;k<N;k++){at(v);let on=0;for(let i=0;i<120*9;i++){if(hands==='steady'||(hands==='late'&&i%30===0))H.auto();else if(hands==='off')G.stick(0,0);H.one();const s=G.S.p.st;if(s==='grind')on=1;if(s==='bail'){f++;break}if(on&&s==='ground')break}}log.push(`v${v} ${hands}: falls on the line ${f}/${N}`)}
 // cats with the cheese, on the ground
 let n=0;for(let k=0;k<5;k++){const c=[0,1,2,3,4][k];H.go([84,120,143,190,256][k]-1.6,0);G.S.big=5;G.S.p.x=G.S.p.s=G.S.cat[c].x;G.S.p.vz=13;H.run(.2);n+=G.S.cats;H.run(1.2);if(k===0)H.note('after cat')}log.push('cats bopped '+n+'/5');
 // boxes and walls with the cheese
 for(const [z,x,vs,vz] of [[60,8,0,22],[88,8.6,-14,3],[97,1,14,2],[150,-11,10,0]]){H.go(z,x);G.S.big=9;Object.assign(G.S.p,{vs,vz});G.stick(0,0);let m=0,st={};for(let i=0;i<240;i++){H.one();m=Math.max(m,G.S.p.y);st[G.S.p.st]=1}H.note('box '+m.toFixed(1)+Object.keys(st))}
 // rewind across eating the cheese; same cheese comes back
 at(13.5);G.S.chz[0]=0;H.run(4,undefined,()=>G.S.big>0);H.run(.5);const a=G.S.big;G.press('rewind');for(let i=0;i<120&&G.S.big>0;i++)G.advance(1/120);G.release('rewind');H.run(.3);log.push(`rewind big ${a.toFixed(1)} -> ${G.S.big.toFixed(1)} chz ${G.S.chz[0]} ${G.phase}/${G.S.p.st}`);
 // trick switching and dark grind on the wire, jump on the wire over gems
 at(13.5);H.run(1.9);H.tap('flip');H.run(.4);H.tap('grab');H.run(.4);H.note('switch');H.jump(.2);let up=0;for(let i=0;i<300&&G.S.p.st==='air';i++){up=Math.max(up,G.S.p.y);H.one()}H.note('hop back on, top '+up.toFixed(1));
 // from the wire into the frozen water
 at(13.5);H.run(9,-5,s=>s.p.z>62&&s.p.st==='ground');H.run(.5,-5);H.note('banked');H.tap('pause');let ok=0;H.run(.35,-5);H.jump(.1,-5);H.run(1.5,-5,s=>s.p.st==='grind'&&(ok=1));H.note('water '+ok);
});
console.log((await pg.evaluate(()=>log)).join('\n'),errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
