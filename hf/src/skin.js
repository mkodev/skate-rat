  /* ---------- Higgsfield edition: the generated rat ----------
     One skinned model is stretched over the same skeleton of groups that every trick, fall and recording already moves.
     The model was made in a T pose, 1.7 tall, looking along +z. Each of its 13 pieces gets a matrix from "where it was in that pose" to "where it is now", seen from the rat. */
  const SK = ART.skin ||= (() => {
    const { g, h } = ART.geo.rat, P = ['pelvis', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'], to = {}, set = (n, ...l) => to[n] = l.map(([k, w]) => [P.indexOf(k), w]);
    set('Hips', ['pelvis', 1]); set('Spine02', ['pelvis', .55], ['chest', .45]); set('Spine01', ['pelvis', .15], ['chest', .85]); for (const n of ['Spine', 'LeftShoulder', 'RightShoulder']) set(n, ['chest', 1]); set('neck', ['chest', .6], ['head', .4]); for (const n of ['Head', 'head_end', 'headfront']) set(n, ['head', 1]);
    for (const [a, b] of [['Left', 'L'], ['Right', 'R']]) { set(a + 'Arm', ['arm' + b, 1]); for (const n of ['ForeArm', 'Hand', 'Hand_End']) set(a + n, ['fore' + b, 1]); set(a + 'UpLeg', ['thigh' + b, 1]); set(a + 'Leg', ['shin' + b, 1]); for (const n of ['Foot', 'ToeBase', 'Toe_end']) set(a + n, ['foot' + b, 1]); }
    const si = new Uint16Array(h.n * 4), sw3 = new Float32Array(h.n * 4);
    for (let i = 0; i < h.n; i++) { const s = new Float32Array(P.length); for (let j = 0; j < 4; j++) { const w = h.W[i * 4 + j]; if (w) for (const [k, q] of to[h.names[h.J[i * 4 + j]]]) s[k] += w * q; } const l = [...s.keys()].sort((a, b) => s[b] - s[a]).slice(0, 4), sum = l.reduce((a, k) => a + s[k], 0); l.forEach((k, j) => { si[i * 4 + j] = k; sw3[i * 4 + j] = s[k] / sum; }); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw3, 4));
    const B = {}; for (const n in h.bones) B[n] = new V(...h.bones[n]); return { g, B, n: P.length };
  })();
  const B0 = SK.B, K1 = 1.16, KH = 1.5, PY = .2, HY = .02, hipC = new V().addVectors(B0.LeftUpLeg, B0.RightUpLeg).multiplyScalar(.5), headC = new V(0, 1.42, 0);
  const skTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 2048; c.getContext('2d', { willReadFrequently: true }).drawImage(ART.img.rat, 0, 0, 2048, 2048); const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, t }; })();
  const bonesN = Array.from({ length: SK.n }, () => new THREE.Bone()), skel = new THREE.Skeleton(bonesN, bonesN.map(() => new THREE.Matrix4())), skinMat = mat('#ffffff', { map: skTex.t });
  for (const m of [skinMat, inkM(.008)]) { const e = new THREE.SkinnedMesh(SK.g, m); e.bindMode = THREE.DetachedBindMode; e.bind(skel, new THREE.Matrix4()); e.frustumCulled = false; e.castShadow = m === skinMat; rat.add(e); }
  // the old body still moves, but is no longer drawn
  const gone = o => o.traverse(e => e.layers.set(5)); for (const o of [...head.children]) if (o !== hatG && o !== specG) gone(o);
  for (const o of [...torso.children]) if (o !== head && o !== neckG && o !== backG && o !== tailSeg[0].parent) gone(o); gone(legF.g); gone(legB.g); for (const k of kick) for (const o of [...k.g.children]) if (o !== k.foot) gone(o); for (const k of kick) for (const o of [...k.foot.children]) if (!skates.some(s => s.g === o)) gone(o);
  hatG.scale.setScalar(.8); hatG.position.set(0, .13, .0); specG.scale.setScalar(.74); specG.position.set(0, .005, .0); neckG.scale.set(.72, .74, .72); neckG.position.set(0, .22, .02); backG.scale.setScalar(.85); backG.position.set(0, .14, .13); tailSeg[0].parent.position.set(0, .06, -.15);
  // eyelids for the painted eyes: the spot on the face is looked up in the model
  const lidM = mat('#7a6a68'), lids2 = makeLids(head, lidM, [-1, 1].map(s => { const a = SK.g.attributes.position; let z = 0; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i) - s * .075) < .03 && Math.abs(a.getY(i) - 1.484) < .03) z = Math.max(z, a.getZ(i)); return [s * .075 * KH, (1.484 - headC.y) * KH + HY, z * KH - .045]; }), .085, .7);
  // colors: every dot of the picture belongs to the hoodie, the jeans, the fur, the skin or nothing, and keeps its own light and shade
  let skKey = '';
  function tint(q) {
    const want = [q.shirtC, q.pantsC, q.fur, q.skin].join(); if (want === skKey) return; skKey = want; lidM.color.set(q.fur).multiplyScalar(.8); const c = skTex.c.getContext('2d'); c.drawImage(ART.img.rat, 0, 0, 2048, 2048);
    const base = [[250, 184, 8], [34, 88, 130], [121, 104, 103], [246, 125, 135]], stock = [RAT0.shirtC, RAT0.pantsC, RAT0.fur, RAT0.skin], rgb = h => [1, 3, 5].map(i => parseInt(h.length < 5 ? h[(i + 1) / 2] + h[(i + 1) / 2] : h.slice(i, i + 2), 16)), sel = [q.shirtC, q.pantsC, q.fur, q.skin].map((h, i) => h === stock[i] ? null : rgb(h));
    if (sel.some(Boolean)) { const im = c.getImageData(0, 0, 2048, 2048), d = im.data, lb = base.map(b => b[0] * .35 + b[1] * .5 + b[2] * .15);
      for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], hi = r > g ? (r > b ? r : b) : g > b ? g : b, lo = r < g ? (r < b ? r : b) : g < b ? g : b, s = hi ? (hi - lo) / hi : 0; let k = -1;
        if (r > b && g > b && s > .6 && r >= g && g > r * .42) k = 0; else if (b > r * 1.25 && b >= g && s > .3) k = 1; else if (r > 200 && s > .28 && s < .68 && b > g * .9) k = 3; else if (s < .34 && hi < 185 && hi > 45 && r >= b * .97) k = 2;
        const t = k < 0 ? null : sel[k]; if (!t) continue; const l = (r * .35 + g * .5 + b * .15) / lb[k]; for (let j = 0; j < 3; j++) d[i + j] = l > 1 ? t[j] + (255 - t[j]) * Math.min(1, (l - 1) * .6) : t[j] * l; }
      c.putImageData(im, 0, 0); }
    skTex.t.needsUpdate = true;
  }
  const inv = new THREE.Matrix4(), mT = new THREE.Matrix4(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), qB = new THREE.Quaternion(), qTo = new THREE.Quaternion(), qP = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), one = new V(1, 1, 1), tmp = new V(), px1 = new V(), py1 = new V(), pz1 = new V();
  const rel = (o, out) => out.multiplyMatrices(inv, o.matrixWorld), put2 = (i, at, q, k, from) => { const m = bonesN[i].matrixWorld; m.compose(at, q, tmp.set(k, k, k)); mB.makeTranslation(-from.x, -from.y, -from.z); m.multiply(mB); };
  const frameQ = (a, b, out) => { px1.copy(a).normalize(); py1.copy(b).addScaledVector(px1, -b.dot(px1)); if (py1.lengthSq() < 1e-6) py1.set(px1.y, -px1.x, .01); py1.normalize(); pz1.crossVectors(px1, py1); return out.setFromRotationMatrix(mA.makeBasis(px1, py1, pz1)); };
  // two straight pieces from a to b that bend towards pole. Returns the joint between them
  const bend = (a, b, l1, l2, pole, out) => { const d0 = a.distanceTo(b), d = clamp(d0, Math.abs(l1 - l2) + .01, l1 + l2 - .002), u = tmp.subVectors(b, a).multiplyScalar(1 / Math.max(d0, 1e-4)), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); b.copy(a).addScaledVector(u, d); out.copy(a).addScaledVector(u, x); py1.copy(pole).addScaledVector(u, -pole.dot(u)).normalize(); return out.addScaledVector(py1, h); };
  const limbs2 = [['LeftArm', 'LeftForeArm', 'LeftHand', 3, 1], ['RightArm', 'RightForeArm', 'RightHand', 5, -1]].map(([a, b, c, i, s]) => { const A = B0[a], E = B0[b], H = B0[c].clone().lerp(B0[c + '_End'], .25), back = new V(0, 0, -1); return { A, E, H, i, s, l1: A.distanceTo(E) * K1, l2: E.distanceTo(H) * K1, q1: frameQ(E.clone().sub(A), back, new THREE.Quaternion()).invert(), q2: frameQ(H.clone().sub(E), back, new THREE.Quaternion()).invert() }; });
  const legs2 = [['LeftUpLeg', 'LeftLeg', 'LeftFoot', 7], ['RightUpLeg', 'RightLeg', 'RightFoot', 10]].map(([a, b, c, i]) => { const A = B0[a], E = B0[b], H = B0[c], fwd = new V(0, 0, 1); return { A, E, H, i, l1: A.distanceTo(E) * K1, l2: E.distanceTo(H) * K1, q1: frameQ(E.clone().sub(A), fwd, new THREE.Quaternion()).invert(), q2: frameQ(H.clone().sub(E), fwd, new THREE.Quaternion()).invert(), yaw: 0 }; });
  const sA = new V(), sH = new V(), sE = new V(), sP = new V(), sD = new V(), sF = new V(), sU = new V(), pelP = new V(), qF = new THREE.Quaternion(), FY = [-.55, -1.2]; let twist2 = -.8;
  function skinOn(dt) {
    lids2.set(window.LIDS ?? lids.k); rat.updateMatrixWorld(true); inv.copy(rat.matrixWorld).invert(); const kicking = kick[0].g.visible, e = 1 - Math.exp(-dt * 14), sideways = !blade && !rag;
    rel(torso, mT); mT.decompose(tmp, qTo, sP); qTo.normalize(); rel(bodyG, mA).decompose(tmp, qB, sP);
    twist2 = lerp(twist2, blade ? 0 : rag ? -.3 : kicking ? -.15 : -.8, dt > 0 ? e : 0);
    // chest and hips turn on the same point; the hips follow the feet, the chest looks down the road
    pelP.set(0, PY, 0).applyMatrix4(mT); qa.setFromAxisAngle(UP, twist2 * .3); qb.copy(qTo).multiply(qa); put2(1, pelP, qb, K1, hipC);
    qP.copy(qB).slerp(qTo, rag ? 1 : blade ? .7 : .45); qa.setFromAxisAngle(UP, twist2); qP.multiply(qa); put2(0, pelP, qP, K1, hipC);
    rel(head, mA).decompose(sA, qa, sP); sA.copy(tmp.set(0, HY, 0).applyMatrix4(mA)); put2(2, sA, qa.normalize(), KH, headC);
    for (const l of limbs2) { const g = l.s > 0 ? armL.g : armR.g; sA.copy(l.A).applyMatrix4(bonesN[1].matrixWorld); sH.set(0, -.55, 0).applyMatrix4(rel(g, mA)); sP.set(l.s * .35, -.25, -1).applyQuaternion(qb); bend(sA, sH, l.l1, l.l2, sP, sE);
      frameQ(sD.subVectors(sE, sA), sP, qa).multiply(l.q1); put2(l.i, sA, qa, K1, l.A); frameQ(sD.subVectors(sH, sE), sP, qa).multiply(l.q2); put2(l.i + 1, sE, qa, K1, l.E); }
    legs2.forEach((l, n) => {
      const k = kick[n], lg = n ? legB.g : legF.g; sA.copy(l.A).applyMatrix4(bonesN[0].matrixWorld); let pole = sP;
      if (k.g.visible) { rel(k.foot, mA).decompose(sH, qF, tmp); if (!blade) { l.yaw = lerp(l.yaw, n ? -.1 : -.35, e); qF.multiply(qa.setFromAxisAngle(UP, l.yaw)); } tmp.copy(k.knee.position); rel(k.g, mA); sE.copy(tmp).applyMatrix4(mA); pole.copy(sE).addScaledVector(sA, -.5).addScaledVector(sH, -.5); sF.set(0, 0, 1).applyQuaternion(qF); pole.normalize().addScaledVector(sF, .5); }
      else { l.yaw = lerp(l.yaw, FY[n], e); rel(lg, mA).decompose(tmp, qF, sU); sH.set(0, -.55, 0).applyMatrix4(mA); if (!rag) { qF.copy(qB); const bx = Math.atan2(Math.sin(board.rotation.x), Math.cos(board.rotation.x)); if (Math.abs(bx) < .7) qF.multiply(qa.setFromAxisAngle(X1, bx)); } qF.multiply(qa.setFromAxisAngle(UP, l.yaw)); sF.set(0, 0, 1).applyQuaternion(qF); pole.set(0, 0, 1).applyQuaternion(qP).add(sF); }
      // the ankle sits above and behind the middle of the shoe
      sU.set(0, 1, 0).applyQuaternion(qF); if (blade) sH.addScaledVector(sU, .02).addScaledVector(sF, -.02); else { sH.addScaledVector(sU, -.12); // the sole, which never goes through the deck it stands on
        if (!rag && Math.abs(Math.sin(board.rotation.z)) < .2 && Math.cos(board.rotation.z) > 0) { rel(board, mA); mB.copy(mA).invert(); tmp.copy(sH).applyMatrix4(mB); if (tmp.y > -.25 && tmp.y < .335 && Math.abs(tmp.x) < .4 && Math.abs(tmp.z) < .85) { tmp.y = .335; sH.copy(tmp).applyMatrix4(mA); } }
        sH.addScaledVector(sU, l.H.y * K1).addScaledVector(sF, -.1); }
      bend(sA, sH, l.l1, l.l2, pole, sE); sP.copy(pole); frameQ(sD.subVectors(sE, sA), sP, qa).multiply(l.q1); put2(l.i, sA, qa, K1, l.A); frameQ(sD.subVectors(sH, sE), sP, qa).multiply(l.q2); put2(l.i + 1, sE, qa, K1, l.E); put2(l.i + 2, sH, qF, blade ? .35 : K1, l.H);
    });
  }
  const X1 = new V(1, 0, 0);
