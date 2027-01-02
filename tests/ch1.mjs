// the character library: make, name, save, copy, delete, undo, old saves, broken saves, controller, two players
import { open } from './shot_out.mjs'; import { dlib, show } from './dlib.mjs';
const D='/tmp/w56/'; const { b, pg, errs } = await open({ width: 1280, height: 720 });
const prep=()=>pg.evaluate(()=>{window.__manual=true;window.__norender=true});
const load=async s=>{await pg.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},s);await re()};
const re=async()=>{await pg.reload();await pg.waitForFunction(()=>window.__game&&!document.getElementById('play').disabled);await prep();await pg.evaluate(dlib)};
const snap=async n=>{await pg.evaluate(()=>{for(let i=0;i<40;i++)G.R3.draw(.05);__norender=false;G.R3.draw(.01);__norender=true});await pg.screenshot({path:`${D}${n}.png`})};
await load({'skaterat.rat':JSON.stringify({name:'Gouda',fur:'#8b7f86',mark:'Stripe',hat:'Crown'}),'skaterat.who':'1'});
await show(pg,()=>{ok('old saves load',G.RATS.length===2&&G.RATS[0].name==='Gouda'&&G.RATS[0].hat==='Crown'&&G.RATS[0].mark[0]==='Stripe'&&G.who===1);ok('two rats: plain switch',$('who').children.length===2);return done()});
await snap('home2');
// mouse and keyboard
await pg.click('#custb');await pg.click('#cnew');await pg.keyboard.type('Brie!<b>');
await show(pg,()=>{ok('typed name',G.RAT.name==='Brie!b'&&G.RATS.length===3&&G.who===2,G.RAT.name);ok('name in list',$('chl').children[2].textContent.includes('Brie!b'));ok('says saved',$('cst').textContent==='Saved');
 [...$('tabs').children].find(b=>b.textContent==='Hat').click();[...$('opts').querySelectorAll('button')].find(b=>b.textContent==='Top hat').click();ok('undo on',!$('cundo').disabled);$('cdone').click();ok('closed',G.card==='');return done()});
await re();
await show(pg,()=>{ok('kept after reload',G.RATS.length===3&&G.RAT.name==='Brie!b'&&G.RAT.hat==='Top hat'&&G.who===2);ok('others untouched',G.RATS[0].hat==='Crown'&&G.RATS[1].name==='');ok('stepper',$('who').children.length===3&&/Brie!b\s*3 of 3/.test(txt($('who'))),txt($('who')));
 $('who').children[2].click();ok('next wraps',G.who===0&&document.activeElement===$('who').children[2]);$('who').children[0].click();ok('back',G.who===2);
 $('custb').click();$('ccopy').click();ok('copy',G.RATS.length===4&&G.RAT.hat==='Top hat'&&G.RAT.name===''&&txt($('chl').children[3]).startsWith('Rat 4'),txt($('chl').children[3]));
 const was=JSON.stringify(G.RAT);$('crand').click();const ch=JSON.stringify(G.RAT)!==was;$('cundo').click();ok('undo brings it back',ch&&JSON.stringify(G.RAT)===was&&$('cundo').disabled);ok('copy does not touch original',G.RATS[2].name==='Brie!b');
 $('cdel').click();ok('asks first',G.RATS.length===4&&vis($('cyes'))&&document.activeElement===$('cno'));K('Escape');ok('escape keeps',G.card==='custom'&&G.RATS.length===4&&vis($('cdel')));$('cdel').click();$('cyes').click();ok('deleted',G.RATS.length===3&&G.who===2);
 $('chl').children[0].click();ok('stock has no delete',G.who===0&&!$('cdel'));ok('saved list',JSON.parse(localStorage['skaterat.chars']).length===1);return done()});
await snap('chars');
// controller only
await show(pg,()=>{const press=i=>T(0,i);const go=(x,y)=>{X(0,x,y);A(2);X(0,0,0);A(2)};const at=()=>document.activeElement;
 $('cdone').focus();press(5);press(4);ok('on the first tab',at()===$('tabs').children[0]);let n=0;while(at().id!=='cnew'&&n++<12)go(0,1);ok('reach New',at().id==='cnew',n);press(0);ok('new, on the letters',G.RATS.length===4&&at().dataset.c==='A',at().textContent);
 press(0);go(1,0);press(0);ok('typed by controller',G.RAT.name==='Ab',G.RAT.name);n=0;while(!/^c(new|opy|copy|del)$/.test(at().id)&&n++<9)go(0,-1);n=0;while(at().id!=='cdel'&&n++<3)go(1,0);ok('reach Delete',at().id==='cdel',at().id);press(0);ok('on Keep',at().id==='cno');press(1);ok('B keeps it',G.card==='custom'&&G.RATS.length===4);press(1);ok('B closes',G.card==='');
 return done()});
await snap('home4');
// two players
await show(pg,()=>{$('duob').click();A(2);const names=()=>[...$('seats').querySelectorAll('.seat')].map(s=>txt(s.querySelector('span')));let a=names();ok('seats',a[0]==='Ab'&&a[1]==='Gouda',a);const btn=(v)=>$('seats').querySelector(`[data-v="${v}"]`);
 btn('11').click();btn('11').click();a=names();ok('seat 2 steps',a[1]==='Brie!b',a);btn('11').focus();btn('11').click();ok('skips the other',names()[1]==='Gouda',names());ok('focus kept',document.activeElement===btn('11'));btn('1-1').click();$('dswap').click();a=names();ok('swap',a[0]==='Brie!b'&&a[1]==='Ab',a);return done()});
await snap('two');
await show(pg,()=>{if(G.seats.includes(null)){if(!G.seats.includes(0))T(0,0);T(1,0)}$('dgo').click();A(5);ok('start',G.duo&&G.duo.ps[1].RAT.name==='Ab'&&G.RAT.name==='Brie!b');T(0,9);$('custb').click();G.pickRat(3);$('cdel')||1;[...$('tabs').children][0].click();$('cdel').click();$('cyes').click();ok('deleted mid game',G.RATS.length===3);$('cdone').click();ok('game goes on',G.duo&&G.duo.ps[1].RAT.name==='Ab');T(0,9);A(20);G.goHome();ok('home',!G.duo&&G.RATS.includes(G.RAT));$('duob').click();ok('seats valid',G.duoSet.rats.every(r=>G.RATS.includes(r))&&G.duoSet.rats[0]!==G.duoSet.rats[1]);$('duob').click();return done()});
// pause menu mid run, limit, lost unlocks
await show(pg,()=>{G.begin();A(60);const z=G.S.p.z;K('Escape');A(1);if(G.phase!=='menu')T(0,9);$('custb').click();$('cnew').click();$('cdone').click();ok('run kept',G.S.p.z===z&&G.RATS.length===4,G.phase);G.goHome();
 for(let i=0;i<40;i++)G.newRat();ok('limit',G.RATS.length===30);$('custb').click();ok('new off at the limit',$('cnew').disabled&&$('ccopy').disabled,txt($('chn')));$('cdone').click();
 G.RATS[5].neck='Hourglass';G.resetStory();ok('story reset takes earned items everywhere',G.RATS[5].neck==='Nothing'&&!localStorage['skaterat.chars'].includes('Hourglass'));
 const s=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw 1};G.setRat({name:'X'});ok('says when not kept',/not keeping/.test($('cst').textContent));Storage.prototype.setItem=s;return done()});
await load({'skaterat.chars':'[null,5,{"name":"<img>","hat":"Nope","fur":"red","no":3},{"no":3,"name":"Two"}]','skaterat.who':'77'});
await show(pg,()=>{ok('broken saves',G.RATS.length===4&&G.RATS[2].hat==='Backwards cap'&&G.RATS[2].name==='img'&&G.RATS[3].no===4&&G.who===0,JSON.stringify(G.RATS.map(r=>[r.name,r.no])));return done()});
console.log(errs.filter(e=>!/GL|ERR_FAILED|404/.test(e)).slice(0,5)); await b.close();
