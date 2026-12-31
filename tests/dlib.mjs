// helpers for two simulated controllers (or one and the keyboard)
export const dlib=()=>{const G=__game;window.G=G;__quiet=false;window.$=i=>document.getElementById(i);window.vis=e=>!!e&&!e.hidden&&e.offsetParent!==null;window.txt=e=>e.textContent.replace(/\s+/g,' ').trim();
 const mk=i=>({index:i,connected:true,id:'8BitDo '+i,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});window.gps=[mk(0),mk(1)];navigator.getGamepads=()=>gps;
 window.B=(j,i,v)=>gps[j].buttons[i]={pressed:!!v,value:v?1:0};window.X=(j,x,y=0)=>{gps[j].axes[0]=x;gps[j].axes[1]=y};window.A=n=>{for(let i=0;i<n;i++)G.advance(1/60)};
 window.T=(j,i,n=3)=>{B(j,i,1);A(n);B(j,i,0);A(2)};
 window.K=(code,t='keydown')=>{const e=new KeyboardEvent(t,{code,key:code.startsWith('Key')?code.slice(3).toLowerCase():code==='Space'?' ':code,bubbles:true,cancelable:true});(document.activeElement||document.body).dispatchEvent(e);return e.defaultPrevented};
 window.P=i=>i===G.duo.i?G.S:G.duo.ps[i].S;   // state of player i (0 or 1)
 window.join=(place='drain',game='free')=>{if(G.duo)G.goHome();if(vis($('two')))$('duob').click();$('duob').click();A(2);if(G.seats.includes(null)){T(0,0);T(1,0)}[...$('dplace').children].find(b=>b.dataset.v===place).click();[...$('dgame').children].find(b=>b.dataset.v===game).click();$('dgo').click();A(1)};
 window.out=[];window.ok=(n,v,x='')=>out.push(`${v?'ok  ':'FAIL'} ${n} ${x}`);window.done=()=>{const r=out.splice(0);return r}};
export const show=async(pg,f,a)=>{try{for(const l of await pg.evaluate(f,a))console.log(l)}catch(e){for(const l of await pg.evaluate(()=>done()))console.log(l);console.log('CRASH',String(e.message).split('\n').slice(0,4).join(' '))}};
