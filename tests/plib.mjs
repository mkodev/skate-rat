// an autopilot for the places: it drives the rat with the stick and the buttons of a simulated controller, like a player would
export const plib = () => {
  const ang = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); window.ang = ang;
  window.stick = (a, m = 1) => { const r = ang(a, G.view.a); X(0, -Math.sin(r) * m, -Math.cos(r) * m); };
  window.pos = () => { const p = G.S.p; return `${p.st} ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`; };
  window.put = (x, z, a, v = 13, y) => { const p = G.S.p; Object.assign(p, { st: 'ground', x, s: x, z, y: y ?? G.groundY(x, z), vs: Math.sin(a) * v, vz: Math.cos(a) * v, vx: 0, vy: 0, vert: 0, manual: 0, grab: 0, flip: 0, spin: 0, safe: .5, bump: 0, rail: -1, railCd: 0, charge: 0, push: 0, skid: 0, slide: 0, link: 0, needRevert: 0, lap: 0, wet: 0 }); G.S.combo = null; G.view.a = a; G.view.free = 0; X(0, 0, 0); for (let i = 0; i < 17; i++) B(0, i, 0); };
  // through a list of points. v: how fast to go (it kicks when it is slower), jump: press A so many metres before the last point, for n frames
  window.drive = (pts, o = {}) => { let t = 0, k = 0, i = 0, held = 0; const p = () => G.S.p, max = o.max || 900; while (t++ < max && i < pts.length) { const [x, z] = pts[i], dx = x - p().x, dq = z - p().z, d = Math.hypot(dx, dq); if (p().st === 'bail') { X(0, 0, 0); return `bail: ${p().why} at ${pos()}`; } if (p().st === 'grind' && o.stop !== 0) break; if (d < (o.r || 1.6)) { i++; continue; } stick(Math.atan2(dx, dq));
      const sp = Math.hypot(p().vs, p().vz); if (o.v && p().st === 'ground' && sp < o.v && k-- <= 0) { B(0, 2, 1); k = 24; } else if (k < 20) B(0, 2, 0);
      if (o.jump && i === pts.length - 1 && !held && d < o.jump + sp * (o.n || 10) / 60) { held = 1; B(0, 0, 1); } if (held && held++ > (o.n || 10)) { B(0, 0, 0); held = -999; X(0, 0, 0); let q = 0; while (q++ < 90 && p().st !== 'grind' && !(q > 6 && p().st === 'ground')) A(1); return pos(); } A(1); }
    B(0, 2, 0); X(0, 0, 0); return i >= pts.length ? pos() : `${p().st === 'grind' ? 'on a rail' : 'too slow'} ${pos()}`; };
  // onto a rail from one of its ends, then along it until it lets go (or n laps)
  window.mount = (f, dir = 1, o = {}) => { const i = G.RAILS.findIndex(r => r.pts && f(r)), r = G.RAILS[i], at = d => { d = Math.max(0, Math.min(r.len, d)); let k = 1; while (k < r.cum.length - 1 && r.cum[k] < d) k++; const a = r.pts[k - 1], c = r.pts[k], l = r.cum[k] - r.cum[k - 1] || 1, t = (d - r.cum[k - 1]) / l; return [a.map((v, j) => v + (c[j] - v) * t), a.map((v, j) => (c[j] - v) / l)]; };
    const d0 = o.d ?? (dir > 0 ? 0 : r.len), [q, u] = at(dir > 0 ? d0 + .01 : d0 - .01), h = Math.hypot(u[0], u[2]), a = Math.atan2(u[0] / h * dir, u[2] / h * dir), back = o.back || 11, side = o.side || 0; put(q[0] - Math.sin(a) * back + Math.cos(a) * side, q[2] - Math.cos(a) * back - Math.sin(a) * side, a, o.v0 || 13, o.y); const e = drive([[q[0] + Math.sin(a) * 1.5, q[2] + Math.cos(a) * 1.5]], { jump: o.jump ?? 4.5, n: o.n || 10, stop: 0, r: .6 });
    if (G.S.p.st !== 'grind') return `not on it: ${e}`; if (G.S.p.rail !== i) return `on another rail (${G.RAILS[G.S.p.rail].name}) ${e}`; if (o.go === 0) return 'on'; let t = 0; while (t++ < (o.max || 1500) && G.S.p.st === 'grind' && !(o.until && o.until())) A(1); return `rode ${(t / 60).toFixed(1)} s, then ${pos()}`; };
  window.has = (id, g) => !!JSON.parse(localStorage.getItem('skaterat.places') || '{}')[id]?.goals.includes(g);
  window.foundN = id => JSON.parse(localStorage.getItem('skaterat.places') || '{}')[id]?.finds.length || 0;
};
