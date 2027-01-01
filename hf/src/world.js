  /* ---------- Higgsfield edition: the robot cat and the rat trap, with their moving parts cut loose ---------- */
  // turns a still model into one with joints. part(x, y, z) says which joint a point hangs on and how strongly: [joint, 0..1], the rest stays with the body
  const jointed = (name, turn, joints, part) => {
    const g = ART.geo[name].g.clone().applyMatrix4(turn), a = g.attributes.position, si = new Uint16Array(a.count * 4), sw2 = new Float32Array(a.count * 4);
    for (let i = 0; i < a.count; i++) { const [j, w] = part(a.getX(i), a.getY(i), a.getZ(i)); si[i * 4] = j; si[i * 4 + 1] = 0; sw2[i * 4] = w; sw2[i * 4 + 1] = 1 - w; }
    if (name === 'trap') { const ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(k => !(sw2[ix[i + k] * 4] > .5))) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); } // its spring bar is made below, so that it can swing
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw2, 4));
    return to => { const bones = joints.map(([x, y, z]) => { const b = new THREE.Bone(); b.position.set(x, y, z); return b; }), m = new THREE.SkinnedMesh(g, artM[name]), o = new THREE.SkinnedMesh(g, inkM(name === 'cat' ? .022 : .014)); for (const b of bones) to.add(b); to.add(m, o); to.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); m.bind(sk); o.bind(sk); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = o.frustumCulled = false; return bones; };
  };
  // a black shell around a model, like the ink line of a comic
  const inks = {}, inkM = w => inks[w] ||= (() => { const m = new THREE.MeshBasicMaterial({ color: '#1d1726', side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); }; m.customProgramCacheKey = () => 'ink' + w; return m; })();
  const artM = {}; for (const n of ['cat', 'trap', 'house', 'tower']) artM[n] = mat('#ffffff', { map: ART.map(n) });
  const ramp01 = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const catK = 1.22, catBody = jointed('cat', new THREE.Matrix4().makeRotationY(Math.PI / 2).scale(new V(catK, catK, catK)).setPosition(0, .836 * catK, 0),
    [[0, 0, 0], [.35, .72, .42], [.35, .72, -.42], [-.52, .72, .42], [-.52, .72, -.42], [-.12, 1.45, 0], [-.72, 1.05, 0]],
    (x, y, z) => { if (y < .78 && Math.abs(z) > .1) return [1 + (x < -.1 ? 2 : 0) + (z < 0 ? 1 : 0), ramp01(y, .78, .5)]; if (y > 1.5 && Math.abs(x + .12) < .42 && Math.abs(z) < .5 && x < .2) return [5, ramp01(y, 1.48, 1.56)]; if (x < -.7 && y > .9) return [6, ramp01(x, -.7, -1)]; return [0, 0]; });
  const catNew = () => { const g = new THREE.Group(), b = catBody(g); return { g, legs: [b[1], b[2], b[3], b[4]], key: b[5], tail: b[6] }; };
  const barM = mat('#aab6c0'), blkM = new THREE.MeshBasicMaterial({ color: '#1d1726', side: THREE.BackSide });
  const trapK = 2.2, trapBody = jointed('trap', new THREE.Matrix4().makeScale(trapK, trapK, trapK * 1.5).setPosition(0, .1033 * trapK, 0), [[0, 0, 0], [.1, .3, 0]], (x, y) => [1, x < .02 && y > .232 ? 1 : 0]);
  const trapNew = () => { const g = new THREE.Group(), b = trapBody(g); let v = -.12;
    for (const [w, x, y, z, r] of [[.86, -.43, .02, .44, [0, 0, Math.PI / 2]], [.86, -.43, .02, -.44, [0, 0, Math.PI / 2]], [.95, -.86, .02, 0, [Math.PI / 2, 0, 0]]]) for (const [m, q] of [[barM, .045], [blkM, .06]]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(q, q, w, 10), m); e.position.set(x, y, z); e.rotation.set(...r); e.castShadow = m === barM; b[1].add(e); } return { g, bar: { rotation: { get x() { return v; }, set x(n) { v = n; b[1].rotation.z = Math.min(0, n + .12); } } } }; };
