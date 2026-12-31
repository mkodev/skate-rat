import {open} from './shot_out.mjs';import {lib} from './lib.mjs';
const {b,pg,errs}=await open({width:1000,height:620});await pg.evaluate(lib);
console.log(await pg.evaluate(()=>{const G=__game,o=[];const w=n=>{for(let i=0;i<n*120;i++)G.advance(1/120)};const go=(k,d,h)=>{if(d)G.press(d);G.press('jump');w(h);G.release('jump');w(.12);G.press(k);w(.25);G.release(k);const n=G.S.combo?.names.join('+');if(d)G.release(d);w(1.3);return n+' '+G.tut.done};
 for(const [i,k,h] of [[3,'flip',.4],[4,'grab',.6]])for(const seq of [['',''],['','left'],['up','up'],['','down']]){G.startLesson(i);o.push(G.LESSONS[i].id+' '+seq.map(d=>(d||'none')+': '+go(k,d,h)).join(' | '))}G.startLesson(3);__quiet=false;w(.3);return o.join('\n')}));
await pg.screenshot({path:'k_f.png'});console.log(errs.filter(e=>!/GPU stall|ERR_FAILED/.test(e)));await b.close();
