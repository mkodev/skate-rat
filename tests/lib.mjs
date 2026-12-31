export const lib=()=>{const G=__game;window.__quiet=true;window.log=[];const D=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 window.H={dir(w,m=1){const d=D(w,G.view.a);G.stick(-Math.sin(d)*m,Math.cos(d)*m)},
 auto(tx){const p=G.S.p;if(p.st==='grind'){const c=(p.b+p.bv*.45)*3;G.stick(Math.max(-1,Math.min(1,c)),0)}else if(p.st==='ground'&&p.manual){const c=(p.b+p.bv*.45)*3;G.stick(0,Math.max(-1,Math.min(1,-c)))}
  else if(p.st==='ground'&&tx!==undefined)H.dir(Math.max(-.8,Math.min(.8,(tx-p.x)*.25)));else G.stick(0,0)},
 one(){if(G.phase==='play')G.step(1/120);else G.advance(1/120)},
 run(sec,tx,cb){for(let i=0;i<sec*120;i++){H.auto(tx);if(cb&&cb(G.S))return true;H.one()}return false},
 tap(k){G.press(k);H.one();G.release(k)}, go(z,x=0){G.begin();G.S.p.z=z;G.S.p.s=G.S.p.x=x},
 jump(hold,tx){G.press('jump');H.run(hold,tx);G.release('jump');H.one()},
 note(m){const p=G.S.p;log.push(`${m}: ${G.phase}/${p.st} x=${p.x.toFixed(1)} y=${p.y.toFixed(1)} z=${p.z.toFixed(1)} v=${Math.hypot(p.vs,p.vz).toFixed(1)} clk=${G.S.clock.toFixed(1)} sc=${G.S.score} combo=${G.S.combo?Math.round(G.S.combo.pts)+'x'+G.S.combo.mult+' '+G.S.combo.names.join('+'):'-'} tray=${G.S.tray} ch=${Object.values(G.S.ch)} pw=${Object.values(G.S.pw).map(v=>v.toFixed(1))} ${p.why||''}`)}}};
