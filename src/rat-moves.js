  /* ---------- the moves on the skateboard ----------
     Everything here is worked out from the state of the game (how long in the air, how fast up or down, how long since the wheels touched),
     never from a clip that plays by itself. So it starts in the same frame as the button, and runs backwards in a rewind.
     `act` writes down where the body, the board, the feet and the hands want to be; `aw` is how much of that counts. The legs step puts it on.
     Feet are named by their place on the board: across, along, turn, lift, tilt. Hands are measured from the shoulder. */
  const REST = { x: 0, y: .93, z: 0, lean: .15, turn: .35, roll: 0, bend: 0, back: 0, nod: -.12, look: -.35, pitch: 0, byaw: 0, brl: 0, bpx: 0, by: 0, free: 0, grab: 0, gx: -.3, gy: .34, gz: .16, hold2: 0, hx: .3, hy: .34, hz: -.12, fx: .02, fz: .33, fa: .5, fl: 0, ft: 0, bx: -.035, bz: -.33, ba: 1.05, bl: 0, bt: 0, lx: .24, ly: -.5, lz: .1, rx: -.24, ry: -.5, rz: .02 }, AK = Object.keys(REST);
  const aq = { ...REST }, aT = { ...REST }, FAST = { pitch: 60, free: 36, by: 36, fx: 34, fz: 34, fl: 40, bl: 40, bz: 34, bx: 34 }, up1 = (x, a, b) => smooth2(clamp((x - a) / (b - a), 0, 1)), mixA = (o, k) => { for (const n in o) aT[n] = lerp(aT[n], o[n], k); };
  /* where the board touches what it slides on: turn, nose down, and the spot under the board that rests on the rail (up from the ground, along the board).
     Hangers, the middle of the deck, the nose or the tail: `seat` puts that very spot on top of the rail. Turned over, the grip side lies on it instead. */
  const HNG = .084, SPOT = [[0, 0, HNG, 0], [0, .34, HNG, .5], [0, -.34, HNG, -.5], [.42, .26, HNG, -.5], [-.42, .1, HNG, -.5], [-Math.PI / 2, 0, .25, 0], [-Math.PI / 2, 0, .3, .78], [-Math.PI / 2, 0, .3, -.78], [-.46, .3, HNG, .5]];
  const LSPOT = [[0, -.18, .25, 0], [Math.PI, -.06, .3, -.78], [Math.PI / 2, 0, HNG, 0], [.3, -.2, .25, -.1], [0, .1, .3, .78], [Math.PI, .32, .25, .05], [Math.PI / 2 + .45, .3, HNG, -.5], null], BLUNT = [0, -1.05, 0, .37, .51];
  const railTop = r => r.coping ? .04 : r.pipe ? -.1 : r.wire ? -.02 : r.thin ? -.07 : -.04;
  const seat = ([a, t, y, z], top, dark, low = -9) => { if (dark) y = .18 - dY(z); const c = Math.cos(t), n = Math.sin(t), along = y * n + z * c; return [a, t, -along * Math.sin(a), Math.max(low, top - y * c + z * n), -along * Math.cos(a)]; };
  const boardOn = p => p.st === 'grind' ? seat(SPOT[p.gk], railTop(RAILS[p.rail]), p.dark, RAILS[p.rail].thin && Math.abs(SPOT[p.gk][0]) > 1 && !p.dark ? -.16 : -9) : p.st === 'lip' && p.lk < NLIP ? LSPOT[p.lk] ? seat(LSPOT[p.lk], .04) : BLUNT : [0, 0, 0, 0, 0];
  // the board in a flip, q from 0 to 1: pitch, turn, roll. Quick and even, a touch too far, then flat under the feet
  const flipTurn = (p, d, q) => { const k = kfRoll(q), e = up1(q, .06, .82), s = p.fs || 1;
    if (d === 8) return [0, 0, kfRoll(Math.min(1, q * 1.04)) * 2]; if (d === 7) return [-.5 * Math.sin(clamp(q / .4, 0, 1) * Math.PI) * (1 - q * .4), s * e * Math.PI, -s * .16 * Math.sin(e * Math.PI)];
    return [[0, 0, k], [-k, 0, 0], [-.16 * Math.sin(Math.PI * e), -e * TAU, .14 * Math.sin(e * TAU)], [0, 0, -k], [0, -e * TAU, k], [-.22 * Math.sin(Math.min(1, q * 1.6) * Math.PI), 0, -k], [-.22 * Math.sin(Math.min(1, q * 1.6) * Math.PI), e * Math.PI, -k]][d]; };
  const flipOf = p => p.flipKind < 5 && p.fn > .6 ? 8 : p.flipKind, flipAt = p => clamp(1 - p.flip / (p.flipKind >= 5 ? p.fd || .42 : p.fn || .42), 0, 1);
  // five grabs: none, up, down, left, right. `grab` is the front hand, `hold2` the back one; gx gy gz and hx hy hz say where on the board they close
  const GRABP = [
    { x: .15, y: .99, z: -.2, lean: .5, turn: .1, roll: .36, nod: -.38, look: -.05, by: .34, pitch: -.2, brl: -.26, fz: .42, bz: -.42, fa: .4, ba: .95, ft: 0, lx: .42, ly: .5, lz: -.1, rx: -.3, ry: -.5, rz: .1, grab: 1 },
    { x: -.02, y: 1.02, z: -.24, lean: .74, turn: .5, roll: .1, nod: -.5, look: -.3, by: .3, pitch: -.42, fx: .06, fz: .3, bz: -.46, fa: 1.3, ba: 1.1, ft: 0, lx: .35, ly: .55, lz: -.45, grab: 1, gx: -.03, gy: .41, gz: .95 },
    { y: .92, z: -.04, lean: -.3, turn: .78, roll: -.05, nod: .1, look: -.7, by: .32, pitch: .42, fz: .46, bz: -.3, fa: .6, ba: 1.1, ft: 0, hold2: 1, hx: .03, hy: .41, hz: -.95, rx: -.3, ry: .46, rz: .42 },
    { x: .14, y: 1.02, z: -.05, lean: .1, bend: -.34, turn: .9, nod: .16, look: -.75, by: .55, bpx: -.5, brl: -.75, pitch: -.12, fz: .4, bz: -.4, fa: .7, ba: 1.1, ft: 0, grab: 1, gx: -.3, gy: .34, gz: .12, lx: .42, ly: .52, lz: .2 },
    { x: -.05, y: .94, z: -.06, lean: .22, bend: .55, turn: .75, roll: -.08, nod: -.25, look: -.6, by: .36, pitch: -.1, brl: .28, fz: .42, bz: -.42, fa: .7, ba: 1.1, ft: 0, hold2: 1, hx: .3, hy: .34, hz: -.12, rx: -.5, ry: .45, rz: -.1 }];
  // the body in each grind, in the frame of the board: weight over the spot that grinds, the other leg long, arms out
  const GA = [
    { y: .74, z: -.08, lean: .4, turn: .5, nod: -.2, look: -.48, fz: .45, fa: .6, bz: -.46, ba: 1.1, lx: .5, ly: -.04, lz: .26, rx: -.52, ry: .26, rz: -.16 },
    { y: .87, z: .3, lean: .34, turn: .3, nod: -.26, look: -.28, fz: .62, fa: .6, bz: -.34, ba: 1.1, lx: .42, ly: .34, lz: -.36, rx: -.46, ry: -.1, rz: .3 },
    { y: .86, z: -.44, lean: -.06, bend: .14, turn: .6, nod: .02, look: -.56, fz: .3, fa: .55, bz: -.62, ba: 1.15, lx: .5, ly: .12, lz: -.14, rx: -.36, ry: .18, rz: .44 },
    { y: .9, z: -.08, lean: .1, bend: .2, turn: .2, roll: .1, nod: -.14, look: -.6, fz: .44, fa: .7, bz: -.46, ba: 1.2, lx: .5, ly: .24, lz: -.1, rx: -.5, ry: .02, rz: .26 },
    { y: .8, z: -.22, lean: .06, bend: .24, turn: .9, roll: -.06, nod: -.1, look: -.42, fz: .42, fa: .7, bz: -.5, ba: 1.15, lx: .48, ly: .3, lz: -.1, rx: -.5, ry: .06, rz: .22 },
    { y: .84, x: -.06, lean: 0, bend: .42, turn: 1.25, nod: -.1, look: .2, fz: .44, fa: 1.2, bz: -.44, ba: 1.4, lx: .55, ly: .06, lz: .12, rx: -.55, ry: .06, rz: .12 },
    { y: .86, x: -.05, z: .3, lean: .12, bend: .32, turn: 1.1, nod: -.1, look: .35, fz: .66, fa: 1.1, bz: -.26, ba: 1.4, lx: .55, ly: .24, lz: .05, rx: -.5, ry: -.08, rz: .2 },
    { y: .86, x: -.05, z: -.3, lean: -.12, bend: .32, turn: 1.35, nod: -.1, look: .15, fz: .28, fa: 1.1, bz: -.68, ba: 1.4, lx: .52, ly: -.06, lz: .2, rx: -.55, ry: .26, rz: .05 },
    { y: .9, z: .24, lean: .32, bend: .1, turn: .1, roll: -.06, nod: -.24, look: .25, fz: .62, fa: .7, bz: -.36, ba: 1.1, lx: .4, ly: .42, lz: -.3, rx: -.5, ry: .02, rz: .22 }];
  // the body at the edge of the half pipe. Forward along the board is towards the deck, or into the pipe where the board is turned round
  const LA = [
    { y: .84, z: -.08, lean: .14, bend: .2, turn: .8, nod: -.05, look: -.6, fz: .44, bz: -.44, lx: .5, ly: .1, lz: .2, rx: -.5, ry: .22, rz: .1 },
    { y: 1, z: -.5, lean: -.04, bend: .16, turn: .6, nod: .2, look: -.5, fz: .3, bz: -.7, ba: 1.2, lx: .5, ly: .26, lz: -.1, rx: -.46, ry: .1, rz: .34 },
    { y: .76, x: -.04, lean: .02, bend: .5, turn: 1.2, nod: -.02, look: .2, fz: .44, fa: 1.1, bz: -.44, ba: 1.35, lx: .55, ly: .12, lz: .16, rx: -.55, ry: .12, rz: .16 },
    { y: .82, z: -.1, lean: .05, bend: .2, turn: 1.5, nod: .06, look: .75, fz: .44, bz: -.44, lx: .44, ly: .3, lz: -.24, rx: -.44, ry: .1, rz: .4 },
    { y: 1, z: .5, lean: .12, bend: .14, turn: .35, nod: .1, look: -.3, fz: .7, fa: .6, bz: -.28, ba: 1.1, lx: .44, ly: .36, lz: -.3, rx: -.5, ry: .1, rz: .24 },
    { y: .86, z: -.2, lean: -.02, bend: .24, turn: .7, nod: .12, look: -.5, fz: .42, bz: -.46, ba: 1.15, lx: .5, ly: .28, lz: 0, rx: -.46, ry: .12, rz: .34 },
    { y: .9, z: -.1, lean: .06, bend: .26, turn: .4, roll: .1, nod: .02, look: -.5, fz: .44, fa: .7, bz: -.46, ba: 1.2, lx: .5, ly: .24, lz: -.1, rx: -.5, ry: .04, rz: .26 },
    { y: .44, z: -.68, lean: .4, bend: .12, turn: .6, nod: -.1, look: -.5, fz: .2, fa: .6, bz: -.7, ba: 1.1, lx: .5, ly: .2, lz: .1, rx: -.44, ry: .3, rz: .36 }];
  const MAN = [{ y: .95, z: -.36, lean: -.1, bend: .12, turn: .6, nod: -.02, look: -.55, fz: .3, fa: .55, bz: -.68, ba: 1.15, lx: .54, ly: .08, lz: -.02, rx: -.44, ry: .18, rz: .36 }, { y: .93, z: .32, lean: .3, bend: .06, turn: .3, nod: -.2, look: -.28, fz: .66, fa: .6, bz: -.3, ba: 1.1, lx: .44, ly: .3, lz: -.32, rx: -.5, ry: 0, rz: .24 }];
  const face = { open: 0, brow: 0, ex: 0, ey: 0, bx: 0, by: 0, t: 0, at: new V(), on: false }, aimV = new V(), aimQ = new THREE.Quaternion(); let aw = 0, airT = 0, dip = 0, flow1 = 0, grabW = 0;
  const kfRoll = q => { const u = clamp((q - .06) / .78, 0, 1); return TAU * (u < 1 ? u * u * (2.2 - 1.2 * u) * .25 + u * .75 : 1) + (q > .84 ? Math.sin((q - .84) / .16 * Math.PI) * .13 : 0); }; // quick and even, a touch too far, then flat
  const leftAir = (p, g) => { const gy = p.vert ? R : floorAt(p.x, p.z); return (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - gy)))) / g; };
  // where the rat is in a jump or a landing, the same for both rats: t since the take-off, top when it is highest, left until it is down, tuck and reach of the legs, down2 and over2 for the knees after the wheels touch
  function beat(dt, p) {
    const g = T.gAir * (S.pw.slow > 0 ? .5 : 1), old = film?.by && !film.by['p.air'], air = p.st === 'air', gr = p.st === 'ground'; airT = air ? airT + dt : 0;
    const t = old ? airT : p.air, ld = old ? 1 : p.ld ?? 1, hit2 = clamp((p.lh || 0) / 15, .2, 1), pop = old ? p.vert ? 0 : 1 : p.oj;
    // the wheels touch: the knees take it, a harder landing goes deeper, and the body comes up a little too far before it settles
    const down2 = ld < .6 ? hit2 * up1(ld, -.025, .07) * (1 - up1(ld, .08, .3)) : 0, over2 = ld < .6 ? hit2 * Math.sin(clamp((ld - .26) / .3, 0, 1) * Math.PI) : 0, c = clamp(p.charge / T.chargeTime, 0, 1), c2 = 1 - (1 - c) ** 2;
    const v0 = clamp(p.vy + g * t, 0, 15), top = Math.max(.14, v0 / g), h = Math.max(0, v0 * t - g * t * t / 2), left = air ? leftAir(p, g) : 0, big = clamp((v0 - 5.6) / 7.9, 0, 1), reach = air ? 1 - up1(left, .03, .2) : 0, fall = up1(t, top, top * 1.7);
    // how the loose parts trail behind: ears, tail and strings drag against the way up, and flop when the wheels touch
    const vy = gr || p.st === 'grind' || p.st === 'lip' ? 0 : p.vy, flop = ld < .7 ? hit2 * Math.exp(-ld * 7) * Math.sin(ld * 26) : 0; flow1 = lerp(flow1, clamp(-vy / 12, -1, 1.2), 1 - Math.exp(-dt * 16)); drag.v = flow1 * .8 - flop;
    return { g, air, gr, t, ld, pop, down2, over2, c, c2, top, h, left, big, reach, fall };
  }
  function act(dt, p) {
    const { g, air, gr, t, ld, pop, down2, over2, c, c2, top, h, left, big, reach, fall } = beat(dt, p), kind = air && p.flip > 0 ? flipOf(p) : -1, fq = kind < 0 ? -1 : flipAt(p), fing = kind === 5 || kind === 6, kf = kind === 0 ? fq : -1, tw = air && p.tw > 0 ? 1 - p.tw / (p.twd || .8) : -1, held = air && p.grab > 0 && kind < 0 && tw < 0;
    Object.assign(aT, REST); let w = 0; dip = 0; tiltT = 0; grabW = clamp(grabW + (held ? dt / .13 : -dt / .11), 0, 1); if (held) grabK = p.vert ? 4 : p.grabKind || 0;
    const s = vis * 15, sway = Math.sin(vis * 3.3) * .07, br = Math.sin(vis * 2.6) * .012, flail = (b, amt) => { aT.ly += b * .4 + Math.sin(s) * .2 * amt; aT.lz += Math.cos(s) * .22 * amt; aT.ry -= b * .4 + Math.sin(s) * .2 * amt; aT.rz -= Math.cos(s) * .22 * amt; };
    // crouched on a rail, an edge or a wall, ready to jump off
    const ready = () => { if (!(p.charge > 0)) return; aT.y -= .17 * c2; aT.lean += .2 * c2; aT.nod -= .16 * c2; mixA({ lz: -.3, rz: -.34, ly: -.3, ry: -.2 }, .8 * c2); };
    const soak = k => { aT.y += (-.36 * down2 + .035 * over2) * k; aT.z -= .1 * down2 * k; aT.lean += (.5 * down2 - .05 * over2) * k; aT.nod += (-.2 * down2 + .1 * over2) * k; aT.ly -= (.26 * down2 - .05 * over2) * k; aT.ry -= (.24 * down2 - .05 * over2) * k; aT.lz += .1 * down2 * k; };
    const nose = (k, x) => mixA({ y: .6, z: .1, x: .08, lean: .95, bend: 0, turn: .6, nod: -.5, look: -.5, fx: .06, fz: .34, fa: 1.3, bz: -.36, lx: .42, ly: .3, lz: -.4, grab: x, gx: 0, gy: .4, gz: .95 }, k); // folded down, the front hand on the nose of the board
    if (p.bump > 0) { /* drawn by `bonk` */ }
    else if (gr && p.ff > 0) { w = 1; nose(1, up1(1 - p.ff / T.fingerWind, 0, .7)); }
    else if (gr && p.manual) {
      // on two wheels: the weight sits over them, the free end is carried by a bent leg, and the arms swing round when it gets close
      w = 1; const b = clamp(p.b, -1.1, 1.1), wild = up1(Math.abs(b), .4, .95), turn2 = p.gt > 0 ? 1 - p.gt / T.turnTime : -1, n = p.nose ? 1 : 0;
      if (turn2 >= 0) { const k = up1(turn2, .3, .95), hp = Math.sin(Math.PI * turn2); mixA(MAN[1 - n], 1); mixA(MAN[n], k); mixA({ fz: .36, bz: -.36, z: 0, lean: .12 }, 1 - Math.abs(2 * k - 1)); aT.y -= .1 * hp; aT.turn += p.tc * .5 * Math.sin(TAU * turn2); mixA({ lx: .56, ly: .16, lz: .1 * p.tc, rx: -.56, ry: .16, rz: -.1 * p.tc }, hp); }
      else mixA(MAN[n], 1);
      aT.lean += b * .4; aT.nod -= b * .22; aT.pitch = clamp(b, -1, 1) * .09; aT.y += br - .05 * wild; aT.ly += sway; aT.ry -= sway; const a = Math.sin(s) * .34 * wild, e = Math.cos(s) * .34 * wild; aT.ly += a - b * .1; aT.ry += a - b * .1; aT.lz += e; aT.rz += e; soak(.6);
    } else if (gr && p.gt > 0) { // the board whips round first, led by the shoulders, and the rat hops after it
      const u = 1 - p.gt / T.turnTime, hp = Math.sin(Math.PI * u), a = p.tc * .5 * Math.sin(TAU * u); w = 1; mixA({ y: .86 - .17 * up1(u, 0, .18) * (1 - up1(u, .3, .5)) - .12 * up1(u, .72, .86) * (1 - up1(u, .88, 1)), lean: .24, bend: .16 * hp, turn: .4 + a, nod: -.16, look: -.4 - a * .6 + (1 - Math.cos(fb)) * .45 * (p.tc || 1), fz: .38, bz: -.38, lx: .55, ly: -.1 + .2 * hp, lz: .12 + a * .6, rx: -.55, ry: -.06 + .2 * hp, rz: -a * .6 }, 1); }
    else if (gr && p.revT > 0) { const u = 1 - p.revT / .35, hp = Math.sin(Math.PI * u); w = 1; mixA({ y: .8 - .14 * hp, lean: .3, bend: .2 * hp, turn: .45 + .5 * Math.sin(TAU * u), nod: -.2, fz: .4, bz: -.4, lx: .54, ly: -.06, lz: .3 * hp, rx: -.54, ry: .06, rz: -.3 * hp }, 1); }
    else if (gr && p.skid > .1) { // sideways to a halt: sitting back against the road, one hand low behind
      const r = Math.sign(p.skA || 1), sp = clamp(speedNow(p) / 7, .25, 1); w = 1; mixA({ y: .9 - .2 * sp, x: r * .12 * sp, back: -.4 * sp, bend: .34 * sp, turn: r > 0 ? -.35 : 1.15, nod: .06, look: r > 0 ? -.8 : .3, fz: .46, bz: -.46, fa: r > 0 ? .5 : 1.1, ba: 1.15, lx: .54, ly: .14 - r * .2, lz: .2, rx: -.54, ry: .14 + r * .2, rz: .2, brl: -r * .08 * sp }, 1); soak(.7); }
    else if (gr && p.slide > 0) { w = 1; mixA({ y: .74, z: -.17, back: -.3, lean: .05, bend: .26, turn: .25, nod: -.05, look: -.2, byaw: -1.2, fz: .44, bz: -.44, fa: 1, ba: 1.2, lx: .52, ly: .16, lz: .26, rx: -.5, ry: -.18, rz: -.2 }, 1); }
    else if (gr) {
      const c1 = clamp(p.charge / .1, 0, 1);
      if (p.charge > 0) { // winding up, for as long as the button is held: back foot on the tail, weight down, arms behind
        mixA({ y: lerp(.88, .74, c2), z: -.07 - .19 * c2, lean: .28 + .24 * c2, turn: .5, nod: -.28 - .22 * c2, look: -.45, fz: .15, fa: .62, bx: -.02, bz: -.7, ba: 1.2, lx: .26, ly: -.5 + .1 * c2, lz: -.06 - .34 * c2, rx: -.34, ry: -.42 + .12 * c2, rz: -.12 - .5 * c2 }, c1); w = c1; }
      if (ld < .6) { const k = (1 - up1(ld, .24, .58)) * (1 - w); w = Math.max(w, 1 - up1(ld, .3, .58)); mixA({ fz: .37, bz: -.4, lx: .5, ly: -.16, lz: .2, rx: -.5, ry: -.12, rz: -.04, turn: .42 }, k); }
      soak(1); if (c1 > 0) aT.y = Math.max(aT.y, .58);
    } else if (air) {
      w = 1;
      if (pop && !p.vert && !fing) {
        // the tail stays on the ground until the nose is up, the front foot drags up to the nose and levels the board, the knees come up, then the legs reach for the ground
        const lev = up1(t, .05, Math.max(.17, top * .62)), tuck = up1(t, .05, top * .85) * (1 - reach), snap = 1 - up1(t, .03, top * .55);
        mixA({ pitch: kind === 7 ? 0 : -Math.asin(Math.min(.5, h / .8 + .14)) * (1 - lev) + .05 * fall * (1 - reach), y: lerp(1.08, lerp(.84, .7, big), tuck), z: lerp(-.24, -.07, lev), lean: lerp(.02, lerp(.36, .56, big), tuck), turn: lerp(.6, .5, lev), nod: lerp(-.02, -.28, tuck) + .2 * fall * (1 - reach), look: -.4,
          fz: lerp(.16, .56, lev) - .18 * fall, fa: .62 + .5 * Math.sin(Math.PI * lev), ft: -.3 * Math.sin(Math.PI * lev), bx: -.02, bz: lerp(-.7, -.42, up1(t, .04, top * .8)), ba: 1.15,
          lx: lerp(.5, .34, snap), ly: lerp(-.06, .46, snap), lz: lerp(.28, .2, snap), rx: lerp(-.5, -.44, snap), ry: lerp(.34, .36, snap), rz: lerp(-.16, .02, snap) }, 1);
      } else if (p.vert) { // above the half pipe: long on the way up, knees to the chest at the top, and looking down at the ramp on the way back
        const k = clamp((p.vy0 - p.vy) / (2 * p.vy0 || 1), 0, 1), tuck = Math.sin(Math.PI * k) ** 1.4, dn = up1(k, .55, .95);
        mixA({ y: lerp(1.02, .74, tuck), z: lerp(-.1, .02, k), lean: lerp(.08, .5, tuck), turn: .45 + .25 * tuck, nod: lerp(0, -.26, tuck) - .12 * dn, look: -.4 - .2 * dn, fz: .42, bz: -.42, fa: .6, lx: lerp(.44, .54, tuck), ly: lerp(.3, .1, tuck) - .1 * dn, lz: lerp(-.24, .2, tuck), rx: lerp(-.44, -.5, tuck), ry: lerp(.4, .28, tuck), rz: lerp(.2, -.16, tuck) }, 1);
      } else mixA({ y: .84, lean: .3, nod: -.15, turn: .45, lx: .52, ly: .02, lz: .18, rx: -.54, ry: .08, rz: -.06, fz: .36, bz: -.38 }, 1);
      if (p.hop) { const k = clamp((p.hopT || 0) / (p.hop.T || .5), 0, 1), m = Math.sin(Math.PI * k); mixA({ y: .74, lean: .42, pitch: -.24 * (1 - 2 * k), lx: .5, ly: .34, lz: .06, rx: -.52, ry: .4, rz: -.02, nod: -.26 }, m); } // from rail to rail: a tuck in the middle of the leap
      mixA({ y: .99, lean: .16, nod: .02, fz: .37, bz: -.4, fa: .5, ba: 1.05, lx: .54, ly: -.06, lz: .2, rx: -.54, ry: 0, rz: -.04 }, reach * (pop ? 1 : p.vert ? .6 : .8));
      if (kind >= 0) flips(p, kind, fq, h);
      if (tw >= 0) { // 360 Air: one hand on the edge, curled up to turn faster, the head goes first, and it all opens to stop the turn
        const k = up1(tw, 0, .2) * (1 - up1(tw, .74, .97)), r = Math.sign(p.twg || 1); mixA(GRABP[4], k); aT.hold2 = k; aT.turn += r * .35 * k; aT.look += r * .55 * k; mixA({ lx: .56, ly: .3, rx: -.56, ry: .3, y: .96 }, up1(tw, .74, .92)); }
      if (grabW > 0) { const gw = smooth2(grabW); mixA(GRABP[grabK], gw); } // the board comes up to the hand: knees to the chest, one hand on the edge, the other thrown back
    } else if (p.st === 'grind') { // low over the trucks, arms out like a tightrope walker, and they work harder the nearer the fall
      const b = clamp(p.b, -1.1, 1.1), wild = up1(Math.abs(b), .4, .95), G = GA[p.gk]; w = 1; mixA(G, 1); aT.y += br - .05 * wild - .17 * down2 + .03 * over2; aT.lean += .26 * down2 + .1 * wild; aT.nod -= .2 * down2;
      if (p.gk === 0) aT.roll = -b * .5; else tiltT = -b * .5; aT.ly += sway; aT.ry -= sway; flail(b, wild); aT.ly += .2 * down2; aT.ry += .2 * down2;
      if (p.dark) { aT.y += .02; aT.fz = Math.min(aT.fz, .25); aT.bz = Math.max(aT.bz, -.25); aT.z *= .5; }
      if (p.sw > 0) { const m = Math.sin(p.sw / T.grindSwitch * Math.PI); mixA({ ly: .46, ry: .5 }, m * .7); aT.y -= .1 * m; } ready();
    } else if (p.st === 'lip' && p.lk < NLIP) { // standing on the edge, still for a moment: the knees take the arrival, then the balance works
      const b = clamp(p.b, -1.1, 1.1), wild = up1(Math.abs(b), .4, .95), sink = (1 - up1(p.lt, .06, .32)) * up1(p.lt, 0, .05); w = 1; mixA(LA[p.lk], 1); aT.y += br - .14 * sink; aT.lean += .16 * sink; aT.ly += sway; aT.ry -= sway; tiltT = -b * .5; flail(b, wild); if (p.lk === 3) aT.turn += Math.sin(p.lt * 6) * .12; ready();
    } else if (p.st === 'wall') { // riding the wall: folded up small against the pull, head up the wall, the back hand trailing over the bricks
      const up = Math.sign(X.y) || 1; w = 1; mixA({ y: .76, z: -.06, x: up * .04, lean: .34, bend: .2, turn: .55, roll: -up * .3, nod: -.24, look: -.4, fz: .44, bz: -.44, fa: .6, ba: 1.1, hold2: .96, hx: .56, hy: .06, hz: -.42, rx: -.5, ry: .3, rz: .12 }, 1); ready(); aT.hold2 = .96 * (1 - up1(c, 0, .5)); }
    if (rag || iw > 0) w = 0; const k = r => 1 - Math.exp(-dt * r), fresh2 = aw < .02; aw = dt > 0 ? lerp(aw, w, k(w > aw ? 32 : 26)) : aw; if (aw < .002) aw = 0; if (w > 0 || fresh2) for (const n of AK) aq[n] = lerp(aq[n], aT[n], fresh2 ? 1 : k(FAST[n] || 28)); tiltQ = lerp(tiltQ, tiltT, k(24));
  }
  // flip tricks: both feet wait above the board while it turns, and land on it when it is flat again. What starts the turn is different every time
  function flips(p, d, q, h) {
    const f = up1(q, 0, .12) * (1 - up1(q, .8, .93)), m = Math.sin(clamp((q - .03) / .9, 0, 1) * Math.PI), fk = up1(q, 0, .14) * (1 - up1(q, .24, .52)), k = Math.max(f, m * .8), r = p.fs || 1, sw = Math.sin(TAU * q);
    const over = o => mixA({ y: 1.1, lean: .34, nod: .22, look: -.15, z: -.04, turn: .5, fx: .05, fz: .36, fa: .55, ft: 0, bx: -.06, bz: -.4, ba: 1.05, lx: .56, ly: .2, lz: .12, rx: -.56, ry: .26, rz: -.04, ...o }, k), lift = (a, b, n = .1, c = .3) => { aT.free = f; aT.by = -Math.min(n, h * c) * m; aT.fl = a * m; aT.bl = b * m; aT.pitch *= 1 - .6 * m; };
    if (d === 0 || d === 3) { // the front foot flicks off one side: the heel side for a kickflip, the toe side for a heelflip
      const s = d ? 1 : -1; over(d ? { lean: .28, turn: .66, roll: -.06 } : {}); lift(.42, .39); aT.fx += (d ? .38 : -.42) * fk; aT.fz += (d ? .24 : .3) * fk; aT.fa += s * .6 * fk; aT.fl += .02 * fk; aT.ft = (d ? -.2 : .25) * fk; }
    else if (d === 1) { // Impossible: legs wide apart, and the whole board loops between them
      over({ y: 1.28, lean: .12, bend: .2, z: 0, nod: .3, fx: .02, fz: .52, bx: -.03, bz: -.52, ly: .46, ry: .52, lz: .04, rz: .04 }); lift(.52, .54, .3, .5); aT.bl -= .1 * fk; }
    else if (d === 2) { // Tail Shove-it: the back foot scoops the tail away behind, the shoulders turn against the board
      over({ y: 1.06, lean: .24, turn: .5 + .4 * sw, look: -.15 - .3 * sw, lz: .1 - .34 * sw, rz: .34 * sw }); lift(.34, .36); aT.bx -= .34 * fk; aT.bz -= .12 * fk; aT.ba -= .3 * fk; aT.bt = .3 * fk; }
    else if (d === 4) { // Whisker Flip: scoop and flick together
      over({ y: 1.14, lean: .3, turn: .5 + .3 * sw, look: -.15 - .2 * sw, lz: .1 - .3 * sw, rz: .3 * sw, ly: .34, ry: .4 }); lift(.46, .46, .14, .35); aT.fx -= .36 * fk; aT.fz += .2 * fk; aT.fa -= .5 * fk; aT.bx -= .26 * fk; aT.bz -= .14 * fk; }
    else if (d === 7) { // Pop Shove-it: a light hop, the board slips half way round underneath
      over({ y: 1.02, lean: .2, turn: .45 - r * .35 * sw, look: -.3 + r * .25 * sw, ly: .1, ry: .16, lz: .1 + r * .3 * sw, rz: -.3 * r * sw }); lift(.24, .26, .06, .2); aT.bx -= r * .22 * fk; aT.bz -= .08 * fk; }
    else if (d === 8) { // Cheese Roll: curled up tight for a full turn with the board going round twice, then thrown open
      const o = up1(q, .72, .92); over({ y: lerp(1.02, 1.1, o), lean: lerp(.5, .2, o), bend: lerp(.3, 0, o), turn: .4, nod: lerp(-.2, .1, o), fz: .26, bz: -.26, lx: lerp(-.16, .5, o), ly: lerp(-.3, .5, o), lz: lerp(.42, .1, o), rx: lerp(.16, -.5, o), ry: lerp(-.34, .5, o), rz: lerp(.4, .05, o) }); lift(.46, .46, .12, .3); }
    else { // off the fingers: the hand that holds the nose flicks the board over, the legs come up, and the body opens out above it
      const go = 1 - up1(q, .14, .32), u = up1(q, .1, .45); mixA({ y: lerp(.66, 1.1, u), z: lerp(.08, -.02, u), x: .08 * (1 - u), lean: lerp(.9, .22, u), turn: .55, nod: lerp(-.45, .16, u), look: -.3, fx: .06, fz: .36, fa: lerp(1.3, .6, u), bz: -.38, lx: .54, ly: lerp(.3, .36, u), lz: lerp(-.4, .05, u), rx: lerp(-.3, -.5, u), ry: lerp(-.3, .5, u), rz: lerp(.4, .16, u), gx: 0, gy: .4, gz: .95 }, 1 - up1(q, .84, 1)); aT.grab = go; lift(.4, .42, .04, .1); if (d === 6) aT.turn += .5 * sw; }
  }
  const drag = { v: 0 }, aQ = new THREE.Quaternion(), aQ2 = new THREE.Quaternion(), aE = new THREE.Euler(), aV = new V(); let tiltT = 0, tiltQ = 0, grabK = 0;
  // the body, the board and the head, before the legs are placed
  function actBody() {
    const p = S.p; if (dip > 0) { dSave.push([torso, torso.position.clone(), torso.quaternion.clone(), torso.scale.clone(), null]); torso.position.y -= dip; } if (!(aw > 0)) return;
    for (const o of [torso, head, board]) dSave.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), null]); const w = aw, q = aq, rt = torso.rotation, psi = spin.rotation.y;
    rt.set(lerp(rt.x, q.lean, w), lerp(rt.y, q.turn, w), lerp(rt.z, q.roll + (p.st === 'ground' && !(p.skid > 0) ? rt.z : 0), w)); head.rotation.set(lerp(head.rotation.x, q.nod - q.bend * .7, w), lerp(head.rotation.y, q.look, w), lerp(head.rotation.z, -q.roll * .6, w));
    torso.quaternion.multiply(aQ.setFromAxisAngle(kX, q.bend * w)); // bending at the waist, whichever way the chest points
    if (Math.abs(tiltQ) > .001) { aQ.setFromAxisAngle(aV.set(-Math.sin(psi), 0, Math.cos(psi)), tiltQ * w); torso.quaternion.premultiply(aQ); aQ2.copy(torso.quaternion).invert(); head.quaternion.premultiply(aQ.setFromAxisAngle(aV.applyQuaternion(aQ2), -tiltQ * .6 * w)); } // over to one side of the road or rail
    if (Math.abs(q.back) > .001) torso.quaternion.premultiply(aQ.setFromAxisAngle(aV.set(Math.cos(psi), 0, Math.sin(psi)), q.back * w));
    // nose up or down and the turn of a slide come on top of a flip, so the place of the board turns with them
    if (q.pitch || q.byaw || q.brl) { aQ.setFromEuler(aE.set(q.pitch * w, q.byaw * w, q.brl * w)); board.quaternion.premultiply(aQ); if (loose > .01) board.position.applyQuaternion(aQ); }
    board.position.y += q.by * w; board.position.x += q.bpx * w; if (p.st === 'ground' && !(p.bump > 0)) { const r = Math.abs(Math.asin(clamp(2 * (board.quaternion.y * board.quaternion.z - board.quaternion.w * board.quaternion.x), -1, 1))); if (!(p.flip > 0) && loose < .05) board.position.y += .5 * Math.sin(r) + .115 * (Math.cos(r) - 1); } // on two wheels, and not through the road
  }
  // no leg is longer than it is: while a sole is on the board, the hips stay within reach of it
  function actReach() {
    let top = 9; for (const n of ['f', 'b']) { const s = n === 'b' ? -1 : 1; kA.set(aq[n + 'x'], SOLE + dY(aq[n + 'z']), aq[n + 'z']).applyMatrix4(sM); const a = torso.position.x + s * .1 - kA.x, b = torso.position.z + s * .1 - kA.z; top = Math.min(top, kA.y + Math.sqrt(Math.max(.01, .83 * .83 - a * a - b * b)) - .01); }
    torso.position.y = lerp(torso.position.y, Math.min(torso.position.y, top), aw * hold * (1 - aq.free) * (1 - Math.min(1, lv[2] * 3)));
  }
  const armV = new V(), armM = new THREE.Matrix4();
  // the arms, once the body has its final place. A grabbing hand goes to the board itself
  function actArms() {
    if (!(aw > 0)) return; for (const l of [armL, armR]) dSave.push([l.g, l.g.position.clone(), l.g.quaternion.clone(), l.g.scale.clone(), l.paw.scale.y]); const q = aq, w = aw;
    if (q.grab > .01 || q.hold2 > .01) { torso.updateMatrix(); armM.copy(torso.matrix).invert().multiply(sM); }
    armV.set(q.lx, q.ly, q.lz).setLength(.58).add(armL.g.position); if (q.hold2 > .01) armV.lerp(iC.set(q.hx, q.hy, q.hz).applyMatrix4(armM), q.hold2); armTo(armL, armV, w);
    armV.set(q.rx, q.ry, q.rz).setLength(.58).add(armR.g.position); if (q.grab > .01) armV.lerp(iC.set(q.gx, q.gy, q.gz).applyMatrix4(armM), q.grab); armTo(armR, armV, w);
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
