  /* ---------- rollerblades ----------
     The blader faces the way he goes, feet side by side, on the two legs with knees. A pose is a row of numbers the body eases towards:
     height, across, along, lean, tilt, twist, head turn, head nod, then left and right ankle (across, up, along, turn, nod, roll) and left and right hand, seen from the shoulder. */
  const shellBM = mat('#fff6e4'), trimBM = mat('#ff7fb0'), frameM = mat('#2b2833'), WZ = [-.24, -.075, .175, .34], WR = .08, BH = .34; // wheels along the foot, how big they are, how far the ankle is above the ground
  const fuse = l => { const P = [], N = []; for (const [g1, x, y, z, r, s] of l) { const g0 = facet(g1), g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new V(...(s || [1, 1, 1])))); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; };
  const skates = kick.map((k, n) => {
    const g = new THREE.Group(), out = n ? -1 : 1; k.foot.add(g); k.foot.rotation.order = 'YXZ';
    // two side rails with a gap between the middle wheels: that gap is what sits on a rail
    const side = flat([[-.26, -.15], [.36, -.15], [.385, -.262], [.125, -.262], [.095, -.212], [.005, -.212], [-.025, -.262], [-.285, -.262]], .025), X90 = [0, -Math.PI / 2, 0];
    mk(g, fuse([[side, .055, 0, 0, X90], [side, -.03, 0, 0, X90], [box(.09, .02, .5), 0, -.165, .05], [box(.29, .035, .58), 0, -.143, .05]]), frameM, 0, 0, 0);
    mk(g, fuse([[new THREE.CapsuleGeometry(.125, .22, 6, 16), 0, -.03, .07, [Math.PI / 2, 0, 0], [1.05, 1, 1]], [new THREE.SphereGeometry(.145, 16, 10), 0, .0, -.03, null, [1, .9, 1]], [box(.2, .1, .1), 0, -.08, -.12]]), shellBM, 0, 0, 0);
    // the cuff is hinged at the ankle and leans with the shin
    const cuff = new THREE.Group(); cuff.position.set(0, .0, -.02); g.add(cuff); mk(cuff, fuse([[cyl(.155, .142, .26, 20), 0, .15, 0]]), shellBM, 0, 0, 0);
    mk(cuff, fuse([[new THREE.TorusGeometry(.136, .034, 8, 20), 0, .28, 0, [Math.PI / 2, 0, 0]], [box(.15, .2, .05), 0, .22, .125, [-.06, 0, 0]], [cyl(.162, .16, .045, 20), 0, .2, 0]]), trimBM, 0, 0, 0); mk(cuff, box(.03, .06, .085), steelM, out * .16, .2, .05);
    mk(g, fuse([[box(.272, .05, .07), 0, .05, .165, [.45, 0, 0]], [new THREE.SphereGeometry(.126, 14, 8, 0, TAU, 0, 1.1), 0, -.03, .185, [Math.PI / 2, 0, 0], [1.06, 1.02, 1.03]]]), trimBM, 0, 0, 0);
    mk(g, box(.03, .05, .07), steelM, out * .135, .055, .155);
    const wheels = WZ.map(z => { const w = new THREE.Group(); w.position.set(0, -BH + WR, z); g.add(w); mk(w, cyl(WR, WR, .058, 11), wheelM, 0, 0, 0, [0, 0, Math.PI / 2]); mk(w, cyl(.036, .036, .066, 5), steelM, 0, 0, 0, [0, 0, Math.PI / 2]); return w; });
    g.visible = false; return { g, wheels, cuff };
  });
  const cuffTo = () => kick.forEach((k, i) => { iQ.copy(k.foot.quaternion).invert(); iC.subVectors(k.knee.position, k.foot.position).applyQuaternion(iQ).normalize(); if (iC.y < .45) { iC.y = .45; iC.normalize(); } skates[i].cuff.quaternion.setFromUnitVectors(kY, iC); });
  const onG = a => WR + Math.max(...WZ.map(z => .26 * Math.cos(a) + z * Math.sin(a))); // ankle height with the skate tipped and its lowest wheel on the ground
  const bv = (y, hx, hz, lean, tilt, tw, hy, hp, L, R, lh, rh) => [y, hx, hz, lean, tilt, tw, hy, hp, ...L, ...R, ...lh, ...rh], NB = 26;
  const BP = {
    roll: bv(.89, 0, -.02, .24, 0, 0, 0, -.12, [.16, BH, .09, .06, 0, 0], [-.16, BH, -.09, -.06, 0, 0], [.2, -.5, .14], [-.2, -.5, .08]),
    low: bv(.56, 0, -.16, .78, 0, 0, 0, -.56, [.19, BH, .12, .1, 0, 0], [-.19, BH, -.04, -.1, 0, 0], [.3, -.2, -.46], [-.3, -.2, -.46]),
    pop: bv(1.11, 0, .04, .03, 0, 0, 0, .04, [.13, .47, -.06, .04, .62, 0], [-.13, .49, -.14, -.04, .7, 0], [.3, .48, .22], [-.3, .48, .22]),                                // leaving the ground: long from the toes to the fingers
    air: bv(.97, 0, -.05, .5, 0, .12, -.08, -.36, [.2, .78, .2, .14, -.06, .08], [-.2, .7, .02, -.14, .32, -.08], [.54, .24, .12], [-.52, .32, .02]),                       // the top of a jump: knees up
    reach: bv(.97, 0, -.07, .24, 0, 0, 0, -.24, [.17, .42, .22, .06, -.14, 0], [-.17, .46, -.08, -.06, .06, 0], [.55, .04, .16], [-.55, .08, .12]),                          // feeling for the ground, one skate ahead
    tuck: bv(1.02, 0, 0, .95, 0, 0, 0, .35, [.14, .76, .2, 0, .25, 0], [-.14, .76, .2, 0, .25, 0], [-.06, -.45, .38], [.06, -.45, .38]),
    heel: bv(.77, 0, -.18, .3, 0, 0, 0, -.2, [.17, onG(-.5), .32, .05, -.5, 0], [-.17, onG(-.5), -.02, -.05, -.5, 0], [.5, .14, .32], [-.5, .14, .32]),                       // sitting back on the heels, arms out in front
    toe: bv(1.05, 0, .02, .14, 0, 0, 0, -.1, [.15, onG(.64), .12, 0, .64, 0], [-.15, onG(.64), -.22, 0, .64, 0], [.46, .36, -.14], [-.46, .36, -.14]),                       // tall on the toes, arms up
    stop: bv(.6, 0, -.1, .44, 0, 0, 0, -.24, [.3, BH, .18, .05, 0, 0], [-.34, BH, -.06, -.05, 0, 0], [.52, .26, .08], [-.48, -.14, .26]),
    brake: bv(.73, 0, -.16, .32, 0, 0, 0, -.2, [.34, BH, .16, -.62, 0, .24], [-.34, BH, .16, .62, 0, -.24], [.46, -.04, .36], [-.46, -.04, .36]),                             // toes in, a snow plough
    wall: bv(.6, 0, -.1, .5, 0, .3, -.25, -.3, [.22, BH, .26, .12, 0, 0], [-.22, BH, -.2, -.12, 0, 0], [.5, .3, .05], [-.5, -.16, .12]),
    star: bv(1.02, 0, 0, 0, 0, 0, 0, 0, [.42, .5, 0, .5, .2, -.5], [-.42, .5, 0, -.5, .2, .5], [.26, .52, .02], [-.26, .52, .02]),
    spin: bv(.93, 0, 0, .28, 0, 0, 0, -.2, [.1, .74, .18, .1, .05, 0], [-.1, .66, .0, -.1, .3, 0], [-.16, -.24, .42], [.16, -.18, .44]),
    show: bv(.87, .06, -.06, .2, 0, 0, 0, .1, [.15, BH, -.06, .2, 0, 0], [-.2, onG(-.45), .42, -.3, -.45, 0], [.22, -.5, .1], [-.3, -.44, .12]),
  };
  // grabs, in the order of the stick: none, up, down, left, right. The last two numbers: the skate each hand holds (1 left, 2 right)
  const BGRAB = [
    [bv(.9, 0, -.06, .66, .1, -.3, .24, -.36, [.24, .92, .24, .3, .05, .12], [-.24, .88, .1, -.2, .2, -.12], [.58, .62, -.1], [-.2, -.5, .1]), 0, 2],
    [bv(.98, 0, -.22, .52, 0, 0, 0, -.34, [.48, .96, .4, .6, -.35, -.2], [-.48, .96, .4, -.6, -.35, .2], [0, -.4, .4], [0, -.4, .4]), 1, 2],
    [bv(.95, 0, .02, -.1, .2, -.5, .4, -.04, [-.02, .93, -.34, .35, 1.45, 0], [-.28, .74, .26, -.1, .05, 0], [.58, .6, .06], [-.2, -.4, -.4]), 0, 1],
    [bv(.92, 0, -.04, .6, -.16, .42, -.36, -.3, [.06, .9, .3, -1, .15, .24], [-.2, .84, .08, -.5, .3, .2], [.58, .5, -.1], [.2, -.4, .3]), 0, 1],
    [bv(.93, 0, -.1, .16, .16, -.28, .22, -.12, [.18, .86, .04, .3, .6, 0], [-.44, .98, .5, -.55, -.2, 0], [.2, -.5, .1], [-.5, .56, -.16]), 1, 0]];
  /* grinds, written along the rail: how far the body is turned, height, across, along, lean, tilt, then the right and the left ankle, and the skate each hand holds.
     On the frame the ankle is GF above the rail, on the plate of the boot GP, with the frame hanging down one side. */
  // the arms in each grind, turned round for the other nine: they spread across the rail, which is where the balance is
  const BARM = [[[.34, .3, .5], [-.46, .4, -.42]], [[.56, .44, -.14], [-.6, .22, .2]], [[.34, .04, .56], [-.42, .58, -.34]], [[.44, .56, -.3], [-.34, .04, .56]], [[.62, .2, .06], [-.62, .2, .06]], [[.28, .12, .62], [-.36, .66, -.22]], [[.62, .36, .06], [-.62, .36, .06]], [[.36, .64, .24], [-.46, -.02, -.44]], [[.34, .66, -.32], [-.54, .1, .1]]];
  const GF = .172, GP = .13, BRAIL = [[
    [1.4, .5, 0, 0, .5, 0, [-.05, GF, .42, 1.5, 0, 0], [-.05, GF, -.4, 1.62, 0, 0]],                     // Frontside: both frames across the rail
    [.4, .68, .03, 0, .42, -.14, [.12, GP, .08, .12, 0, 0], [.46, .7, -.36, .5, 1.2, 0]],                // Makio: one plate, the other leg tucked behind
    [1.05, .48, -.02, 0, .5, .08, [-.05, GF, .42, 1.55, 0, 0], [-.12, GP, -.38, .18, 0, 0]],               // Soul: front frame, back plate
    [.95, .48, .02, 0, .5, -.08, [.12, GP, .4, .15, 0, 0], [-.05, GF, -.4, 1.55, 0, 0]],                  // Mizou: front plate, back frame
    [.1, .48, 0, 0, .54, 0, [.05, GF, .4, -1.2, 0, 0], [-.12, GP, -.36, .25, 0, 0]],                      // Acid: back plate, front frame turned the other way
    [1.3, .52, 0, -.16, .06, -.46, [0, .16, .42, 1.1, 0, -.46], [0, .16, -.26, 1.2, 0, -.46]],             // Royale: both on their edges, leaning back
    [0, .42, 0, 0, .56, 0, [.08, GF, .26, .95, 0, .3], [-.08, GF, -.22, -.95, 0, -.3]],                      // Unity: legs crossed, sitting low
    [1, .48, 0, 0, .46, -.18, [0, .16, .44, 1.05, 0, .46], [-.12, GP, -.38, .18, 0, 0]],                   // Torque Soul: back plate, front skate rolled over
    [1.45, .62, 0, -.06, .4, .1, [.05, .74, .54, 1.25, -.35, 0], [-.05, GF, -.05, 1.56, 0, 0], 0, 2],       // Backslide: back skate alone, the front one held
  ], [
    [-1.4, .5, 0, 0, .5, 0, [.05, GF, -.4, -1.62, 0, 0], [.05, GF, .42, -1.5, 0, 0]],                    // Backside
    [-.2, .56, -.03, 0, .5, .1, [-.12, GP, 0, -.15, 0, .1], [.34, .74, .46, .3, -.5, 0], 1, 0],              // Fishbrain: Makio from above, free skate held out front
    [.75, .47, .02, 0, .5, .1, [-.05, GF, .41, 1.4, 0, 0], [.12, GP, -.36, -.12, 0, -.12]],              // Topside Soul
    [.9, .47, -.02, 0, .5, -.08, [-.12, GP, .39, .45, 0, .12], [-.05, GF, -.4, 1.35, 0, 0]],               // Sweatstance
    [.15, .47, 0, 0, .54, 0, [.05, GF, .4, -1.2, 0, 0], [.12, GP, -.36, -.15, 0, -.12]],                  // Topside Acid
    [-1.3, .52, 0, -.16, .06, .46, [0, .16, -.26, -1.2, 0, .46], [0, .16, .42, -1.1, 0, .46]],             // Backside Royale
    [0, .42, 0, 0, .56, 0, [.08, GF, -.22, .95, 0, .3], [-.08, GF, .26, -.95, 0, -.3]],                      // Savannah: crossed the other way
    [1.1, .5, 0, -.12, .12, -.4, [0, .16, .44, 1.05, 0, -.46], [-.12, GP, -.32, .3, 0, 0]],               // Soyale
    [1.45, .64, 0, .04, .56, -.1, [-.05, GF, .06, 1.56, 0, 0], [-.44, .7, -.5, 1.2, 1.1, 0]],             // Fastslide: front skate alone
  ]].map((l, n) => l.map(([psi, y, x, z, lean, tilt, R, L, lh = 0, rh = 0], i) => {
    const c = Math.cos(psi), s = Math.sin(psi), q = ([a, u, b, yaw, n, r]) => [a * c - b * s, u, a * s + b * c, yaw - psi, n, r], [la, ra] = BARM[i], flip = a => [-a[0], a[1], a[2]];
    return { psi, lh, rh, v: bv(y, x * c - z * s, x * s + z * c - .09, lean, tilt, -psi * .34, -psi * .42, -lean * .5, q(L), q(R), n ? flip(ra) : la, n ? flip(la) : ra) }; // hips back over the heels, chest forward, head up
  }));
  const BLIPS = [[0, 0, -1], [2, 0, 1], [4, 0, -1], [1, 0, 1], [3, 0, -1], [5, 0, 1], [6, 0, 1], [1, 1, -1]]; // edge stalls: a grind, turned over or not, and which way round
  // upside-down stalls: the same row as IPOSE, then left ankle, right ankle and the skate each hand holds
  const BINV = [
    [.45, .05, .1, 0, 0, 0, .8, .7, .1, .02, -.95, .16, 0, 1, 0, .3, .5, [.24, .36, .1, .2, .1, 0], [-.2, .3, -.16, -.2, .3, 0], 0, 0],      // Invert: one hand down, legs long
    [.05, .1, .55, 0, 0, 0, .34, 1.02, .2, -.34, 1.02, .2, .001, .5, .5, 0, -.5, [.3, .62, .22, .7, .2, -.3], [-.3, .62, .22, -.7, .2, .3], 0, 0],  // Spider: both hands down, knees wide
    [.6, .05, .4, 0, 0, 0, .8, .9, .05, -.1, -.4, .3, 0, 1, 0, .6, .5, [.06, .68, .3, .3, .2, 0], [-.18, .28, -.1, -.1, 0, 0], 0, 1],           // Sad Plant: the front leg bent and held
    [-.6, .1, .8, 0, 0, 0, .1, -.4, .3, -.8, .9, .05, 0, 0, 1, -.5, -.6, [.18, .62, .1, .1, .3, 0], [-.18, .62, .1, -.1, .3, 0], 1, 0],        // Eggplant: outside hand, tucked, skate held
    [.12, 0, .05, 0, 0, 0, .3, 1.06, .1, .06, -.9, .05, 0, 1, 0, 0, .2, [.2, .3, .34, .1, .2, 0], [-.2, .3, -.36, -.1, .4, 0], 0, 0]];         // Hand Spin: round and round on one hand
  // the stride, for the left foot: when, across, up from the ground, along, turn, nod, roll
  const SEND = .52, SKEYS = [[0, .16, 0, .06, .06, 0, 0], [.05, .2, 0, .05, .5, 0, .1], [.12, .36, 0, -.1, .72, 0, .26], [.19, .56, .01, -.34, .8, .06, .38], [.27, .52, .14, -.58, .62, .45, .3], [.36, .3, .2, -.42, .28, .5, .1], [.45, .17, .07, -.08, .06, .12, 0], [SEND, .16, 0, .06, .06, 0, 0]];
  const strideAt = (t, j) => { let i = 0; while (i < SKEYS.length - 2 && t > SKEYS[i + 1][0]) i++; const K = SKEYS, a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), m = n => n <= 0 || n >= K.length - 1 ? 0 : (K[n + 1][j] - K[n - 1][j]) / (K[n + 1][0] - K[n - 1][0]); return (2 * u ** 3 - 3 * u * u + 1) * a[j] + (u ** 3 - 2 * u * u + u) * h * m(i) + (3 * u * u - 2 * u ** 3) * b[j] + (u ** 3 - u * u) * h * m(i + 1); };
  const bc = BP.roll.slice(), bt = BP.roll.slice(), blend = (to, w) => { for (let i = 0; i < NB; i++) bt[i] += (to[i] - bt[i]) * w; }, smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const bq = new THREE.Quaternion(), bq2 = new THREE.Quaternion(), bC = new V(), bE = new THREE.Euler(), ZA = new V(0, 0, 1), XA = new V(1, 0, 0); // bq: tumbling round the middle of the body
  let blade = false, by = 0, br = 0, brl = 0, bup = 0, st = -1, sideS = 1, spB = 0, hl = 0, hr = 0, hlw = 0, hrw = 0, wheelA = 0, over = 0, spun = 0, twB = 0, sDust = 0;
  const strideOff = () => { st = -1; };
  function bladePose(dt, p) {
    const E = r => 1 - Math.exp(-dt * r), live2 = phase === 'play', v = speedNow(p), B = beat(dt, p), ch = p.charge > 0 ? .4 * clamp(p.charge / .1, 0, 1) + .6 * B.c2 : 0, { onB } = stage(), wob = Math.sin(vis * 3.3) * .05;
    let rate = 14, yaw = 0, yr = 18, roll = 0, bodyR = 0, up = 0, LH = 0, RH = 0, yawNow = null, bob = 0, tumble = false; bt.splice(0, NB, ...BP.roll);
    // a stride starts with every push, one leg after the other
    if (live2 && p.st === 'ground' && p.push > spB + .1) { sideS = -sideS; st = 0; } else if (st >= 0 && live2) { st += dt; if (st > SEND) st = -1; } else if (phase === 'rewind') st = p.push > 0 ? T.pushCd - p.push : -1; spB = p.push;
    // the knees take the landing, the arms go out for balance, and near a fall they swing round
    const soak = (k, arms = k) => { bt[0] += (-.32 * B.down2 + .04 * B.over2) * k; bt[2] -= .1 * B.down2 * k; bt[3] += (.46 * B.down2 - .06 * B.over2) * k; bt[7] -= (.3 * B.down2 - .1 * B.over2) * k; for (const f of [20, 23]) { bt[f + 1] -= (.06 * B.down2 - .1 * B.over2) * arms; bt[f] += (f === 20 ? .3 : -.3) * B.down2 * arms; bt[f + 2] += .24 * B.down2 * arms; } if (B.down2 > .02) rate = Math.max(rate, 34); };
    const flail = (b, amt) => { const a = vis * 15; bt[21] += b * .38 + wob + Math.sin(a) * .2 * amt; bt[22] += Math.cos(a) * .22 * amt; bt[24] -= b * .38 + wob + Math.sin(a) * .2 * amt; bt[25] -= Math.cos(a) * .22 * amt; }, wildOf = () => up1(Math.abs(clamp(p.b, -1.1, 1.1)), .4, .95);
    const turnT = p.st === 'ground' && p.gt > 0 ? 1 - p.gt / T.turnTime : -1; if (p.st !== 'ground' || p.manual || p.skid > 0 || p.gt > 0 || p.ff > 0) strideOff();
    // coming down backwards: step round to face the road again
    const ds = spun - p.spin; spun = p.spin; if (Math.abs(ds) > 1 || (live2 && p.spin === 0 && Math.abs(ds) > .3)) { const h = Math.round(ds / Math.PI); if (h % 2) over += Math.PI * Math.sign(h); by += ds - h * Math.PI; } over -= Math.sign(over) * Math.min(Math.abs(over) * E(p.st === 'ground' ? 9 : 14), dt * 15); if (Math.abs(over) < .004) over = 0;
    if (p.st === 'ground') {
      if (p.manual) {
        blend(p.nose ? BP.toe : BP.heel, 1); rate = 15; const b = clamp(p.b, -1.1, 1.1), wild = wildOf(); bt[3] += b * .34; bt[2] -= b * .06; bt[7] -= b * .2; bt[0] += Math.sin(vis * 2.6) * .012 - .05 * wild; bt[12] += b * .08; bt[18] += b * .08; flail(0, wild); bt[21] -= b * .1; bt[24] -= b * .1; soak(.6);
        if (turnT >= 0 && p.gm) { yawNow = p.tc * TAU * smooth(turnT / .85); rate = 10; const hp = Math.sin(Math.PI * clamp(turnT / .9, 0, 1)); bt[0] -= .08 * hp; for (const f of [20, 23]) { bt[f] *= 1 - .5 * hp; bt[f + 1] += .3 * hp; } } // the change from heels to toes is one turn on the spot
      } else if (turnT >= 0 || p.skid > .1) { // both skates across the road, weight thrown back
        const w = turnT >= 0 ? smooth(turnT / .2) * (1 - smooth((turnT - .62) / .38)) : 1, dir = turnT >= 0 ? p.tc : Math.sign(p.skA || 1); blend(BP.stop, w); rate = 22; yaw = dir * 1.45 * w; yr = 26; bodyR = -dir * .34 * w; bt[5] = -dir * .62 * w; bt[6] = -dir * .55 * w; up = -.01; if (turnT < 0) soak(.6);
      } else {
        roll = -turnIn() * .3 * clamp(v / 9, .15, 1); bt[8 + 2] -= turnIn() * .16; bt[14 + 2] += turnIn() * .16; // lean in, inside skate ahead
        const k = clamp(v / 16, 0, 1) * (1 - ch); bt[0] -= .05 * k; bt[3] += .16 * k; bob = Math.sin(vis * 2.1) * .012 * (1 - k); bt[0] += bob; bt[3] += bob;
        if (st >= 0) {
          const s = sideS, a = s > 0 ? 8 : 14, o = s > 0 ? 14 : 8, e = smooth(st / .1) * (1 - smooth((st - .36) / .16)), reach = clamp((st - .02) / .17, 0, 1) * (1 - smooth((st - .24) / .2));
          for (let j = 1; j < 7; j++) bt[a + j - 1] = strideAt(st, j) * (j === 1 || j === 4 || j === 6 ? s : 1) + (j === 2 ? BH : 0); if (st > .19) bt[a + 1] += Math.max(0, onG(bt[a + 4]) - BH) * .8;
          bt[o] = -s * lerp(.16, .05, e); bt[o + 2] = lerp(-.05, .12, e); bt[o + 3] = -s * .08; bt[o + 5] = -s * .06 * e; bt[1] = -s * .1 * e; bt[2] = .02 * e; bt[0] -= .17 * e; bt[3] += .34 * e; bt[4] = s * .1 * reach; bt[5] = s * .34 * (reach * 2 - 1) * e * -1; bt[6] = -bt[5] * .9; bt[7] -= .3 * e;
          const f = s > 0 ? 20 : 23, g = s > 0 ? 23 : 20, w = reach; // the arm on the pushing side swings forward, the other one back
          bt[f] = s * lerp(.24, .02, w); bt[f + 1] = lerp(-.46, -.3, w); bt[f + 2] = lerp(-.2, .46, w); bt[g] = -s * lerp(.22, .34, w); bt[g + 1] = lerp(-.46, -.24, w); bt[g + 2] = lerp(.3, -.44, w); rate = 48;
          if (live2 && st > .05 && st < .2 && (sDust += dt) > .03) { sDust = 0; const q = kick[s > 0 ? 0 : 1].foot, o2 = bodyG.localToWorld(kC.set(q.position.x, q.position.y - .3, q.position.z)); puff(o2.x, o2.y, o2.z, 1, inTown() ? '#d9cdbb' : '#efe0c2', 1.4, .8); }
        }
        if (p.slide > 0) { blend(BP.brake, .95); rate = 20; }
        if (ch > 0) { blend(BP.low, ch); rate = Math.max(rate, 22); }
        if (B.ld < .6) { blend(BP.reach, .55 * (1 - up1(B.ld, .1, .5)) * (1 - ch)); bt[9] = bt[15] = BH; bt[12] = bt[18] = 0; soak(1 - ch * .8); }
        if (p.ff > 0) { blend(BP.star, .55); bt[8 + 1] = bt[14 + 1] = BH; bt[0] = .74; rate = 26; }
      }
    } else if (p.st === 'air') {
      // off the ground long and stretched, knees up at the top, then the legs feel for the landing
      const { t, top, big, reach, fall } = B; rate = 20;
      if (p.vert) { const k = clamp((p.vy0 - p.vy) / (2 * p.vy0 || 1), 0, 1), tk = Math.sin(Math.PI * k) ** 1.4; blend(BP.reach, 1); blend(BP.air, tk); bt[7] -= .16 * up1(k, .55, .95); blend(BP.reach, reach * .5); }
      else if (B.pop) { const go = 1 - up1(t, .03, Math.max(.16, top * .7)), tk = up1(t, .05, Math.max(.2, top * .9)); blend(BP.reach, 1); blend(BP.air, tk * lerp(.55, 1, big) * (1 - .35 * fall)); blend(BP.pop, go); blend(BP.reach, reach); rate = t < .2 ? 25 : 20; }
      else { blend(BP.air, .6); blend(BP.reach, reach); }
      if (p.hop) { const m = Math.sin(Math.PI * clamp((p.hopT || 0) / (p.hop.T || .5), 0, 1)); blend(BP.air, m); bt[20] += .04; bt[21] += .2 * m; bt[24] += .2 * m; rate = 30; } // from rail to rail: a tuck in the middle of the leap
      if (p.tw > 0) { const u = 1 - p.tw / (p.twd || .8), k = up1(u, 0, .2) * (1 - up1(u, .74, .97)), d = Math.sign(p.twg || 1); blend(BP.spin, k); bt[5] += d * .3 * k; bt[6] += d * .5 * k; if (u > .74) { bt[21] += .2; bt[24] += .2; } rate = 26; }
      else if (p.flip > 0) {
        const d = p.flipKind, u = clamp(1 - p.flip / (d >= 5 ? p.fd : p.fn || .42), 0, 1), e = u - Math.sin(TAU * u) * .11, a = e * TAU, open = 1 - smooth((u - .72) / .28); tumble = true; bq.identity();
        if (d === 7) { // Heel Click: a hop, both legs thrown out to one side, heels knocked together, and back under the body. The chest keeps facing the way it goes.
          tumble = false; const s = p.fs || 1, back = 1 - smooth((u - .62) / .34), out = smooth(u / .34) * back, meet = smooth((u - .12) / .32) * back, tap = Math.max(0, 1 - Math.abs(u - .46) / .05) * .03 - (u > .46 && u < .62 ? Math.sin((u - .46) / .16 * Math.PI) * .07 : 0), l = s > 0 ? 8 : 14, r = s > 0 ? 14 : 8;
          const at = (o, w, x, y, z, yaw, nod, rl) => { bt[o] = lerp(bt[o], s * x, w); bt[o + 1] = lerp(bt[o + 1], y, w); bt[o + 2] = lerp(bt[o + 2], z, w); bt[o + 3] = lerp(bt[o + 3], s * yaw, w); bt[o + 4] = lerp(bt[o + 4], nod, w); bt[o + 5] = lerp(bt[o + 5], s * rl, w); };
          at(l, out, .6 - tap * .4, .84 - tap, -.02, .42, .1, -.82); at(r, meet, .43, .61, -.02, -.42, .1, -.82);
          const f = s > 0 ? 20 : 23, g = s > 0 ? 23 : 20; bt[f] = s * .24; bt[f + 1] = lerp(-.1, .5, out); bt[f + 2] = .02; bt[g] = -s * .52; bt[g + 1] = lerp(-.05, .2, out); bt[g + 2] = .1; bt[0] = 1.02; bt[3] = .1; bt[4] = s * .3 * out; bt[7] = -.02; rate = 46; }
        else if (d === 5) { // cartwheel: turn side on, hands down, over and round
          const h = smooth(u / .16) * (1 - smooth((u - .84) / .16)), c = clamp((u - .06) / .88, 0, 1), g = groundY(p.x, wrap(p.z)); blend(BP.star, 1); rate = 24; yawNow = 1.57 * h; bq.setFromAxisAngle(ZA, (c - Math.sin(TAU * c) * .05) * TAU); up = -Math.max(0, p.y - g) * Math.sin(Math.PI * u) ** 2 * .82; bt[6] = -.5 * h; }
        else if (d === 0 && !(p.fn > .65)) { tumble = false; const m = Math.sin(Math.PI * smooth(u)), w = m * 1.5; blend(BP.air, m); const c = Math.cos(w), s = Math.sin(w); for (const f of [8, 14]) { const x = bt[f], z = bt[f + 2]; bt[f] = x * c + z * s; bt[f + 2] = -x * s + z * c - Math.abs(w) * .06; bt[f + 3] += w; bt[f + 1] += .1 * Math.abs(w); } bt[5] = -w * .6; bt[6] = w * .42; bt[20] = .52; bt[21] = .1 + .2 * m; bt[22] = -.26 * w; bt[23] = -.52; bt[24] = .1 + .1 * m; bt[25] = .34 * w; rate = 30; }
        else {
          blend(BP.tuck, open); rate = 20; twB = 0;
          if (p.fn > .65) bq.setFromAxisAngle(XA, a * 2); // Cheese Roll: twice over, curled up
          else if (d === 1) bq.setFromAxisAngle(XA, a); else if (d === 2) { bq.setFromAxisAngle(XA, -a); bt[7] = -.3; }
          else if (d === 3) { const k = Math.sin(Math.PI * smooth(u)); bq.setFromAxisAngle(UP, a).multiply(bq2.setFromAxisAngle(XA, -1.3 * k)); blend(BP.air, open); bt[3] = lerp(bt[3], .1, open); bt[8 + 2] += .22 * open; bt[14 + 2] += .3 * open; } // Flatspin: lying back, round and round
          else if (d === 4) { bE.set(a, 0, .5 * Math.sin(Math.PI * u)); bq.setFromEuler(bE).multiply(bq2.setFromAxisAngle(UP, a)); blend(BP.air, .3 * open); } // Misty Flip: over the front with a turn in it
          else if (d === 6) { twB = Math.PI * smooth((u - .15) / .75); bq.setFromAxisAngle(XA, a).multiply(bq2.setFromAxisAngle(UP, twB)); } // Barani: over the front with half a turn, down backwards
        }
      } else if (p.grab > 0) { const g = BGRAB[p.vert ? 0 : p.grabKind || 0]; blend(g[0], 1); LH = g[1]; RH = g[2]; rate = 20; }
    } else if (p.st === 'grind' || p.st === 'lip') {
      const lip = p.st === 'lip', inv = lip && p.lk >= NLIP, L = lip && !inv ? BLIPS[p.lk] : null, r = lip ? null : RAILS[p.rail], q = inv ? null : BRAIL[L ? L[1] : p.dark ? 1 : 0][L ? L[0] : p.gk]; rate = 18;
      if (q) { blend(q.v, 1); yaw = q.psi + (L ? L[2] * Math.PI / 2 : 0); LH = q.lh; RH = q.rh; up = lip || r.coping ? .08 : r.pipe ? -.05 : 0; const b = clamp(p.b, -1.1, 1.1), wild = wildOf(), sink = lip ? (1 - up1(p.lt, .06, .32)) * up1(p.lt, 0, .05) : B.down2 * .6; roll = -b * .32; flail(b, wild); bt[4] -= b * .2; bt[0] += Math.sin(vis * 2.6) * .012 - .05 * wild - .15 * sink; bt[3] += .2 * sink + .08 * wild; if (p.sw > 0) { const m = Math.sin(p.sw / T.grindSwitch * Math.PI); up += m * .2; bt[21] += .2 * m; bt[24] += .2 * m; } if (lip) roll = -b * .2; }
      if (ch > 0) { bt[0] -= .1 * ch; bt[3] += .24 * ch; for (const f of [20, 23]) { bt[f + 1] -= .3 * ch; bt[f + 2] -= .45 * ch; } }
      if (inv) { const I = BINV[p.lk - NLIP]; I[17].forEach((x, i) => { bt[8 + i] = x; }); I[18].forEach((x, i) => { bt[14 + i] = x; }); LH = I[19]; RH = I[20]; rate = 14; yr = 14; }
    }
    else if (p.st === 'wall') { blend(BP.wall, 1); bt[21] += wob; bt[24] -= wob; rate = 20; if (ch > 0) blend(BP.low, ch); }
    if (onB) { blend(BP.show, 1); rate = 9; }
    // a flip cut short by a landing or a rail goes the short way round; a Barani comes down backwards and turns out of it
    if (twB && !(p.flip > 0 && p.flipKind === 6)) { over += twB; bq.premultiply(bq2.setFromAxisAngle(UP, -twB)); twB = 0; }
    if (!tumble) bq.slerp(bq2.identity(), E(20));
    const e = E(rate); for (let i = 0; i < NB; i++) bc[i] = lerp(bc[i], bt[i], i > 5 && i < 8 ? E(12) : e);
    if (yawNow !== null) by = yawNow; else { by = Math.atan2(Math.sin(by), Math.cos(by)); if (Math.abs(yaw - by) > Math.PI) by += Math.sign(yaw - by) * TAU; by = lerp(by, yaw, E(yr)); }
    brl = lerp(brl, roll, E(9)); br = lerp(br, bodyR, E(20)); bup = tumble && p.flipKind === 5 ? up : lerp(bup, up, E(24));
    const rev = p.revT > 0 ? smooth(1 - p.revT / .35) * TAU : 0; // a revert is one quick turn on the wheels
    spin.position.set(0, bup, 0); spin.rotation.set(0, by + over + p.spin + rev, brl);
    bodyG.quaternion.copy(bq).multiply(bq2.setFromAxisAngle(ZA, br)); bC.set(0, 1.02, .04); bodyG.position.copy(bC).sub(kA.copy(bC).applyQuaternion(bq));
    torso.position.set(bc[1], bc[0], bc[2]); torso.rotation.set(bc[3], bc[5], bc[4]); head.rotation.set(-bc[3] * .62 + bc[7], bc[6] + Math.sin(vis * 1.3) * .06, 0); torso.position.z += 0;
    freeArm(armL, bc[20], bc[21], bc[22]); freeArm(armR, bc[23], bc[24], bc[25]);
    if (LH) hl = LH; if (RH) hr = RH; hlw = clamp(hlw + (LH ? dt * 9 : -dt * 7), 0, 1); hrw = clamp(hrw + (RH ? dt * 9 : -dt * 7), 0, 1);
    wheelA = (wheelA + (p.st === 'ground' || p.st === 'air' || p.st === 'wall' ? v : 0) * dt / WR) % TAU; for (const s of skates) for (const w of s.wheels) w.rotation.x = wheelA;
  }
  const freeArm = (l, x, y, z) => { iC.set(x, y, z).normalize(); l.g.quaternion.setFromUnitVectors(iDown, iC); l.g.scale.y = 1; l.paw.scale.y = 1; };
  // the last step of a pose: legs from the hips to the skates, and any hand that holds a skate
  const kHip = new V();
  function bladeLegs(dt, p) {
    const phi = p.st === 'ground' ? brl + br : 0, sn = Math.sin(phi), cs = Math.cos(phi), tw = torso.rotation.y * .4; torso.updateMatrix(); tI.copy(torso.matrix).invert();
    kick.forEach((k, i) => {
      const f = i ? 14 : 8, s = i ? -1 : 1, near = clamp(1 - (bc[f + 1] - BH) / .3, 0, 1); k.g.visible = true;
      kA.set(torso.position.x + s * .14 * Math.cos(tw), torso.position.y + .05 - Math.abs(torso.rotation.x) * .02, torso.position.z - s * .14 * Math.sin(tw)); kickTmp.set(bc[f], bc[f + 1] + ((bc[f + 1] - bc[f] * sn) / cs - bc[f + 1]) * near, bc[f + 2]);
      const d = kickTmp.distanceTo(kA); if (d > .76) kickTmp.sub(kA).multiplyScalar(.76 / d).add(kA); kHip.copy(kA); legTo(k, kHip, kickTmp, bc[f + 4], 1, bc[f + 3], bc[f + 5], kneeTo(i, bc[f + 3], iw > 0 ? null : kneeOut(kHip, kickTmp, bc[f + 3], .365, kSide.set(s * Math.cos(tw), 0, -s * Math.sin(tw))), dt)); }); cuffTo();
    torso.updateMatrix(); iM.copy(torso.matrix).invert();
    for (const [l, h, w] of [[armL, hl, hlw], [armR, hr, hrw]]) if (w > .001 && h) { const f = kick[h - 1].foot; iA.set((h > 1 ? -1 : 1) * .06, -.02, .16).applyEuler(f.rotation).add(f.position).applyMatrix4(iM); iB.copy(iA).sub(l.g.position); const d = iB.length(); if (d > .95) iA.sub(iB.multiplyScalar(1 - .95 / d)); armTo(l, iA, smooth(w)); }
  }
