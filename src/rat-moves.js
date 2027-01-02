  /* ---------- the moves on the skateboard ----------
     Everything here is worked out from the state of the game (how long in the air, how fast up or down, how long since the wheels touched),
     never from a clip that plays by itself. So it starts in the same frame as the button, and runs backwards in a rewind.
     `act` writes down where the body, the board, the feet and the hands want to be; `aw` is how much of that counts. The legs step puts it on.
     Feet are named by their place on the board: across, along, turn, lift, tilt. Hands are measured from the shoulder. */
  const AK = ['x', 'y', 'z', 'lean', 'turn', 'roll', 'nod', 'look', 'pitch', 'by', 'free', 'grab', 'fx', 'fz', 'fa', 'fl', 'ft', 'bx', 'bz', 'ba', 'bl', 'bt', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz'], REST = { x: 0, y: .93, z: 0, lean: .15, turn: .35, roll: 0, nod: -.12, look: -.35, pitch: 0, by: 0, free: 0, grab: 0, fx: .02, fz: .33, fa: .5, fl: 0, ft: 0, bx: -.035, bz: -.33, ba: 1.05, bl: 0, bt: 0, lx: .24, ly: -.5, lz: .1, rx: -.24, ry: -.5, rz: .02 };
  const aq = { ...REST }, aT = { ...REST }, FAST = { pitch: 60, free: 36, by: 36, fx: 34, fz: 34, fl: 40, bl: 40, bz: 34 }, up1 = (x, a, b) => smooth2(clamp((x - a) / (b - a), 0, 1)), mixA = (o, k) => { for (const n in o) aT[n] = lerp(aT[n], o[n], k); };
  const face = { open: 0, brow: 0, ex: 0, ey: 0, bx: 0, by: 0, t: 0, at: new V(), on: false }, aimV = new V(), aimQ = new THREE.Quaternion(); let aw = 0, airT = 0, dip = 0, flow1 = 0, grabW = 0;
  const kfRoll = q => { const u = clamp((q - .06) / .78, 0, 1); return TAU * (u < 1 ? u * u * (2.2 - 1.2 * u) * .25 + u * .75 : 1) + (q > .84 ? Math.sin((q - .84) / .16 * Math.PI) * .13 : 0); }; // quick and even, a touch too far, then flat
  const leftAir = (p, g) => { const gy = p.vert ? R : floorAt(p.x, p.z); return (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - gy)))) / g; };
  function act(dt, p) {
    const g = T.gAir * (S.pw.slow > 0 ? .5 : 1), old = film?.by && !film.by['p.air'], air = p.st === 'air', gr = p.st === 'ground'; airT = air ? airT + dt : 0;
    const t = old ? airT : p.air, ld = old ? 1 : p.ld ?? 1, hit2 = clamp((p.lh || 0) / 15, .2, 1), pop = old ? p.vert ? 0 : 1 : p.oj, fing = air && p.fd > 0 && p.flipKind >= 5 && !(p.ap && !(p.flip > 0)), kf = air && p.flip > 0 && p.flipKind === 0 && p.fn < .45 ? 1 - p.flip / p.fn : -1, held = air && p.grab > 0 && !(p.tw > 0) && !p.vert;
    Object.assign(aT, REST); let w = 0; dip = 0; grabW = clamp(grabW + (held ? dt / .13 : -dt / .11), 0, 1);
    // the wheels touch: the knees take it, a harder landing goes deeper, and the body comes up a little too far before it settles
    const down2 = ld < .6 ? hit2 * up1(ld, -.025, .07) * (1 - up1(ld, .08, .3)) : 0, over2 = ld < .6 ? hit2 * Math.sin(clamp((ld - .26) / .3, 0, 1) * Math.PI) : 0;
    if (gr && !p.manual && !(p.gt > 0) && !(p.skid > 0) && !(p.ff > 0) && !(p.slide > 0) && !(p.bump > 0) && !(p.revT > 0)) {
      const c = clamp(p.charge / T.chargeTime, 0, 1), c1 = clamp(p.charge / .1, 0, 1), c2 = 1 - (1 - c) ** 2;
      if (p.charge > 0) { // winding up, for as long as the button is held: back foot on the tail, weight down, arms behind
        mixA({ y: lerp(.88, .74, c2), z: -.07 - .19 * c2, lean: .28 + .24 * c2, turn: .5, nod: -.28 - .22 * c2, look: -.45, fz: .15, fa: .62, bx: -.02, bz: -.7, ba: 1.2, lx: .26, ly: -.5 + .1 * c2, lz: -.06 - .34 * c2, rx: -.34, ry: -.42 + .12 * c2, rz: -.12 - .5 * c2 }, c1); w = c1; }
      if (ld < .6) { const k = (1 - up1(ld, .24, .58)) * (1 - w); w = Math.max(w, 1 - up1(ld, .3, .58)); mixA({ fz: .37, bz: -.4, lx: .5, ly: -.16, lz: .2, rx: -.5, ry: -.12, rz: -.04, turn: .42 }, k); }
      aT.y += -.36 * down2 + .035 * over2; aT.z -= .1 * down2; aT.lean += .5 * down2 - .05 * over2; aT.nod += -.2 * down2 + .1 * over2; aT.ly -= .26 * down2 - .05 * over2; aT.ry -= .24 * down2 - .05 * over2; aT.lz += .1 * down2;
      if (c1 > 0) aT.y = Math.max(aT.y, .58);
    } else if (gr) dip = .16 * down2;
    else if (air && !fing && !(p.tw > 0) && !(p.bump > 0) && !p.hop && (!p.vert || kf >= 0)) {
      w = 1; const v0 = clamp(p.vy + g * t, 0, 15), top = Math.max(.14, v0 / g), h = Math.max(0, v0 * t - g * t * t / 2), left = leftAir(p, g), big = clamp((v0 - 5.6) / 7.9, 0, 1), reach = 1 - up1(left, .03, .2), fall = up1(t, top, top * 1.7);
      if (pop && !p.vert) {
        // the tail stays on the ground until the nose is up, the front foot drags up to the nose and levels the board, the knees come up, then the legs reach for the ground
        const lev = up1(t, .05, Math.max(.17, top * .62)), tuck = up1(t, .05, top * .85) * (1 - reach), snap = 1 - up1(t, .03, top * .55);
        mixA({ pitch: -Math.asin(Math.min(.5, h / .8 + .14)) * (1 - lev) + .05 * fall * (1 - reach), y: lerp(1.08, lerp(.84, .7, big), tuck), z: lerp(-.24, -.07, lev), lean: lerp(.02, lerp(.36, .56, big), tuck), turn: lerp(.6, .5, lev), nod: lerp(-.02, -.28, tuck) + .2 * fall * (1 - reach), look: -.4,
          fz: lerp(.16, .56, lev) - .18 * fall, fa: .62 + .5 * Math.sin(Math.PI * lev), ft: -.3 * Math.sin(Math.PI * lev), bx: -.02, bz: lerp(-.7, -.42, up1(t, .04, top * .8)), ba: 1.15,
          lx: lerp(.5, .34, snap), ly: lerp(-.06, .46, snap), lz: lerp(.28, .2, snap), rx: lerp(-.5, -.44, snap), ry: lerp(.34, .36, snap), rz: lerp(-.16, .02, snap) }, 1);
      } else mixA({ y: .84, lean: .3, nod: -.15, turn: .45, lx: .52, ly: .02, lz: .18, rx: -.54, ry: .08, rz: -.06, fz: .36, bz: -.38 }, 1);
      mixA({ y: .99, lean: .16, nod: .02, fz: .37, bz: -.4, fa: .5, ba: 1.05, lx: .54, ly: -.06, lz: .2, rx: -.54, ry: 0, rz: -.04 }, reach * (pop ? 1 : .8));
      if (kf >= 0) { // kickflip: the front foot flicks off the heel side, both feet wait above the board, and land on it when it is flat again
        const q = kf, f = up1(q, 0, .12) * (1 - up1(q, .8, .93)), m = Math.sin(clamp((q - .03) / .9, 0, 1) * Math.PI), fk = up1(q, 0, .14) * (1 - up1(q, .24, .52)), k = Math.max(f, m * .8);
        mixA({ y: 1.1, lean: .34, nod: .22, look: -.15, z: -.04, turn: .5, fx: .05, fz: .36, fa: .55, ft: 0, bx: -.06, bz: -.4, ba: 1.05, lx: .56, ly: .2, lz: .12, rx: -.56, ry: .26, rz: -.04 }, k); aT.free = f; aT.by = -Math.min(.1, h * .3) * m; aT.fl = .42 * m; aT.bl = .39 * m; aT.pitch *= 1 - .6 * m;
        aT.fx -= .42 * fk; aT.fz += .3 * fk; aT.fa -= .6 * fk; aT.fl += .02 * fk; aT.ft = .25 * fk; }
      if (grabW > 0) { const gw = smooth2(grabW); // the board comes up to the hand: knees to the chest, one hand on the edge, the other thrown back
        mixA({ x: .15, y: .99, z: -.2, lean: .5, turn: .1, roll: .36, nod: -.38, look: -.05, by: .34, pitch: -.2, fz: .42, bz: -.42, fa: .4, ba: .95, ft: 0, lx: .42, ly: .5, lz: -.1, rx: -.3, ry: -.5, rz: .1 }, gw); aT.grab = gw; }
    } else if (p.st === 'grind') {
      const b = clamp(p.b, -1.1, 1.1), wild = up1(Math.abs(b), .4, .95);
      if (p.gk === 0 && !p.dark && !(p.sw > 0) && !RAILS[p.rail]?.wire) { // 50-50: low over both trucks, arms out like a tightrope walker, and they work harder the nearer the fall
        w = 1; const s = vis * 15, br = Math.sin(vis * 2.6) * .012, sway = Math.sin(vis * 3.3) * .07;
        mixA({ y: .74 - .17 * down2 + .03 * over2 + br - .05 * wild, z: -.08, lean: .4 + .26 * down2 + .1 * wild, turn: .5, roll: -b * .5, nod: -.2 - .2 * down2, look: -.48, fz: .45, fa: .6, bz: -.46, ba: 1.1,
          lx: .5, ly: -.04 + sway + b * .4 + Math.sin(s) * .2 * wild, lz: .26 + Math.cos(s) * .22 * wild, rx: -.52, ry: .26 - sway - b * .4 - Math.sin(s) * .2 * wild, rz: -.16 - Math.cos(s) * .22 * wild }, 1); aT.ly += .2 * down2; aT.ry += .2 * down2; }
      else dip = .2 * down2;
    }
    if (rag || iw > 0) w = 0; const k = r => 1 - Math.exp(-dt * r), fresh2 = aw < .02; aw = dt > 0 ? lerp(aw, w, k(w > aw ? 48 : 26)) : aw; if (aw < .002) aw = 0; if (w > 0 || fresh2) for (const n of AK) aq[n] = lerp(aq[n], aT[n], fresh2 ? 1 : k(FAST[n] || 28));
    // how the loose parts trail behind: ears, tail and strings drag against the way up, and flop when the wheels touch
    const vy = gr ? 0 : p.st === 'grind' ? 0 : p.vy, flop = ld < .7 ? hit2 * Math.exp(-ld * 7) * Math.sin(ld * 26) : 0; flow1 = lerp(flow1, clamp(-vy / 12, -1, 1.2), k(16)) ; drag.v = flow1 * .8 - flop;
  }
  const drag = { v: 0 };
  // the body, the board and the head, before the legs are placed
  function actBody() {
    if (dip > 0) { dSave.push([torso, torso.position.clone(), torso.quaternion.clone(), torso.scale.clone(), null]); torso.position.y -= dip; } if (!(aw > 0)) return;
    for (const o of [torso, head, board]) dSave.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), null]); const w = aw, q = aq, rt = torso.rotation;
    rt.set(lerp(rt.x, q.lean, w), lerp(rt.y, q.turn, w), lerp(rt.z, q.roll + (S.p.st === 'ground' ? rt.z : 0), w)); head.rotation.set(lerp(head.rotation.x, q.nod, w), lerp(head.rotation.y, q.look, w), lerp(head.rotation.z, -q.roll * .6, w));
    board.rotation.x += q.pitch * w; board.position.y += q.by * w; if (q.grab > .01) board.rotation.z -= .26 * q.grab * w;
  }
  // no leg is longer than it is: while a sole is on the board, the hips stay within reach of it
  function actReach() {
    let top = 9; for (const n of ['f', 'b']) { const s = n === 'b' ? -1 : 1; kA.set(aq[n + 'x'], SOLE + dY(aq[n + 'z']), aq[n + 'z']).applyMatrix4(sM); const a = torso.position.x + s * .1 - kA.x, b = torso.position.z + s * .1 - kA.z; top = Math.min(top, kA.y + Math.sqrt(Math.max(.01, .83 * .83 - a * a - b * b)) - .01); }
    torso.position.y = lerp(torso.position.y, Math.min(torso.position.y, top), aw * hold * (1 - aq.free));
  }
  const armV = new V(), armM = new THREE.Matrix4();
  // the arms, once the body has its final place. A grabbing hand goes to the edge of the board itself
  function actArms() {
    if (!(aw > 0)) return; for (const l of [armL, armR]) dSave.push([l.g, l.g.position.clone(), l.g.quaternion.clone(), l.g.scale.clone(), l.paw.scale.y]); const q = aq, w = aw;
    armTo(armL, armV.set(q.lx, q.ly, q.lz).setLength(.58).add(armL.g.position), w); armV.set(q.rx, q.ry, q.rz).setLength(.58).add(armR.g.position);
    if (q.grab > .01) { torso.updateMatrix(); armM.copy(torso.matrix).invert().multiply(sM); armV.lerp(iC.set(-.3, .34, .16).applyMatrix4(armM), q.grab); } armTo(armR, armV, w);
  }
  /* the face: eyes that look where it matters next, brows, and a jaw that drops */
  function drawFace(dt, p) {
    const live2 = phase !== 'menu' || film, air = p.st === 'air', k = 1 - Math.exp(-dt * 13), wild = p.st === 'grind' || p.manual ? up1(Math.abs(p.b), .4, .95) : 0, big = air ? up1(p.vert ? p.y - R : p.y, 1.6, 5) : 0, wind = p.st === 'ground' ? clamp(p.charge / T.chargeTime, 0, 1) : 0, hurt = rag || p.bump > 0 ? 1 : 0; let ex = 0, ey = 0;
    if (live2 && !hurt) {
      if (air && p.flip > 0) { ex = .35; ey = .1; } // down at the board
      else {
        if ((face.t -= dt) <= 0) { face.t = .16; face.on = aimAt(p, face.at); }
        if (face.on) { aimV.copy(face.at); aimV.z = nearZ(aimV.z, rat.position.z); head.updateWorldMatrix(true, false); head.worldToLocal(aimV); aimV.y -= .135; aimV.z -= .27; if (aimV.z > .5) { ey = clamp(Math.atan2(aimV.x, aimV.z), -.5, .5); ex = clamp(Math.atan2(-aimV.y, aimV.z), -.35, .45); } }
      }
    }
    face.ex = lerp(face.ex, ex, k); face.ey = lerp(face.ey, ey, k); face.open = lerp(face.open, live2 ? Math.max(hurt, wild * .9, big * .75, air && p.flip > 0 ? .35 : 0) : 0, k); face.brow = lerp(face.brow, live2 ? Math.max(hurt, big, wild) - (wild || big ? 0 : wind) : 0, k);
    for (const e of pupils) e.rotation.set(face.ex, face.ey, 0, 'YXZ'); jaw.rotation.x = face.open * .42; brows.forEach((b, i) => { b.position.set(0, face.brow * (face.brow > 0 ? .035 : .022), face.brow < 0 ? .012 : 0); b.rotation.z = (i ? 1 : -1) * 0; });
    const v = drag.v; for (const e of ears) e.e.rotation.x = -.08 - clamp(v, -1, 1.2) * .34;
  }
  // the next thing worth a look: the landing when coming down, the end of the rail in a grind, or else the nearest gem or rail ahead
  function aimAt(p, out) {
    const gnd = p.st === 'ground', vx = gnd ? p.vs : p.vx, n = Math.hypot(vx, p.vz) || 1, dx = vx / n, dzz = p.vz / n;
    if (p.st === 'grind') { const t = p.tan || [0, 0, 1]; out.set(p.x + t[0] * 7, p.y + .3 + t[1] * 7, p.z + t[2] * 7); return true; }
    if (p.st === 'air' && p.vy < 0) { const t = Math.min(.8, leftAir(p, T.gAir)); out.set(p.x + p.vx * t, floorAt(p.x + p.vx * t, p.z + p.vz * t), p.z + p.vz * t); return true; }
    if (!gnd || n < 2) return false; let best = 22, ok = false;
    const see = (x, y, z) => { const ax = x - p.x, az = dz(z, p.z), al = ax * dx + az * dzz; if (al < 2.5) return; const side = Math.abs(ax * dzz - az * dx), d = al + side * 2.5; if (d < best) { best = d; ok = true; out.set(x, y, z); } };
    GEMS.forEach((e, i) => { if (!(S.gem[i] > 0)) see(e.x, e.y, e.z); }); for (const r of RAILS) if (r.pts && !r.coping && !r.wire) for (const q of [r.pts[0], r.pts.at(-1)]) see(q[0], q[1], q[2]); return ok;
  }
