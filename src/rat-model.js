  /* ---------- the rat as a model (v57) ----------
     Everything on the rat is built from flat faces. A limb, a head or a shoe is a stack of rings with a skin over it (`skin`); the ready-made round shapes are
     rebuilt with fewer, flat sides (`facet`); still parts are poured together by material (`pour`), so more shapes need fewer drawing steps than before. */
  // the material of the rats: the same three-step shading as the world, plus a thin warm light along the edge that turns away from the viewer
  const ratMat = (color, o = {}) => { const m = mat(color, o); m.onBeforeCompile = rimOn; return m; };
  const rimOn = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rimK = 1. - saturate( dot( normalize( vViewPosition ), normal ) ); outgoingLight += ( diffuseColor.rgb * .55 + vec3( .12, .1, .07 ) ) * .8 * smoothstep( .66, .9, rimK ) * ( .35 + .65 * saturate( normal.y * .5 + .5 ) );\n#include <opaque_fragment>'); };
  const glintB = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const flatG = (P, U) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U || P.slice(0, P.length / 3 * 2).fill(0), 2)); g.computeVertexNormals(); return g; };
  // a skin over rings of points. Every ring has the same number of points; faces are turned outwards by themselves. o.uv(i, r) places the picture, o.open leaves ends open: 1 the first, 2 the last, 3 both
  const skin = (R, o = {}) => {
    const P = [], U = [], n = R[0].length, mid = R.map(r => r.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n, a[2] + q[2] / n], [0, 0, 0])), uv = o.uv || (() => [0, 0]);
    const tri = (a, b, c, from, ua, ub, uc) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (Math.hypot(...N) < 1e-7) return; const out = N[0] * ((a[0] + b[0] + c[0]) / 3 - from[0]) + N[1] * ((a[1] + b[1] + c[1]) / 3 - from[1]) + N[2] * ((a[2] + b[2] + c[2]) / 3 - from[2]); if (out >= 0) { P.push(...a, ...b, ...c); U.push(...ua, ...ub, ...uc); } else { P.push(...a, ...c, ...b); U.push(...ua, ...uc, ...ub); } };
    for (let r = 0; r < R.length - 1; r++) { const m = mid[r].map((v, k) => (v + mid[r + 1][k]) / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = R[r][i], b = R[r][j], c = R[r + 1][j], d = R[r + 1][i], q = [uv(i, r), uv(i + 1, r), uv(i + 1, r + 1), uv(i, r + 1)]; if (i % 2) { tri(a, b, c, m, q[0], q[1], q[2]); tri(a, c, d, m, q[0], q[2], q[3]); } else { tri(a, b, d, m, q[0], q[1], q[3]); tri(b, c, d, m, q[1], q[2], q[3]); } } }
    for (const [r, s, bit] of [[0, 1, 1], [R.length - 1, R.length - 2, 2]]) if (!((o.open || 0) & bit)) for (let i = 0; i < n; i++) tri(mid[r], R[r][i], R[r][(i + 1) % n], mid[s], uv(i, r), uv(i, r), uv(i + 1, r));
    return flatG(P, U);
  };
  // rings: lying flat at height y, or standing up across the z axis. The first ring point looks to -x, the quarter mark to +z (front), so a shirt picture sits where it always sat
  const hoop = (y, rx, rz = rx, n = 8, cx = 0, cz = 0, t = 0) => Array.from({ length: n }, (_, i) => { const a = (i + t) / n * TAU; return [cx - Math.cos(a) * rx, y, cz + Math.sin(a) * rz]; });
  const slice = (z, cy, hw, up, dn, n = 12, cheek = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); return [s * hw * (1 + cheek * Math.max(0, -c) * Math.abs(s)), cy + c * (c > 0 ? up : dn), z]; });
  // ready-made round shapes again, with fewer and flat sides
  const facet = g => {
    if (g.userData.raw) { const q = g.toNonIndexed(); q.computeVertexNormals(); return q; } const p = g.parameters || {}, T = THREE, c = (v, m) => Math.min(v, m); let q = g;
    if (g.type === 'SphereGeometry') { const r = p.radius, [w, h] = r < .035 ? [5, 3] : r < .07 ? [6, 4] : r < .16 ? [8, 6] : [11, 8]; q = new T.SphereGeometry(r * (r > .16 ? 1.015 : 1.04), c(p.widthSegments, w), Math.max(2, Math.round(c(p.heightSegments, h) * (p.thetaLength < 2 ? .6 : 1))), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength); }
    else if (g.type === 'CylinderGeometry') { const r = Math.max(p.radiusTop, p.radiusBottom), k = 1.02; q = new T.CylinderGeometry(p.radiusTop * k, p.radiusBottom * k, p.height, p.openEnded ? c(p.radialSegments, 16) : c(p.radialSegments, r < .05 ? 5 : r < .2 ? 9 : 12), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength); }
    else if (g.type === 'ConeGeometry') q = new T.ConeGeometry(p.radius, p.height, c(p.radialSegments, p.radius < .12 ? 5 : 9), 1);
    else if (g.type === 'TorusGeometry') q = new T.TorusGeometry(p.radius, p.tube * 1.04, p.tube < .03 ? 4 : 5, Math.max(3, Math.round(c(p.tubularSegments, p.radius < .1 ? 8 : 14) * (p.arc > 6 ? 1 : Math.max(.5, p.arc / TAU)))), p.arc);
    else if (g.type === 'CapsuleGeometry') q = new T.CapsuleGeometry(p.radius, p.length ?? p.height, 2, c(p.radialSegments, 7));
    if (q.index) q = q.toNonIndexed(); else if (q === g) q = g.clone(); q.computeVertexNormals(); return q;
  };
  const facetAll = g => { g.traverse(e => { if (e.isMesh && !e.userData.done && !e.material.transparent) { e.geometry = facet(e.geometry); e.userData.done = true; } }); return g; };
  // pour everything under a group into one mesh for each material. Groups in `live` move by themselves and are poured on their own
  const pour = (root, live = []) => {
    const sets = new Map(), at = (o, m) => { for (const e of o.children) { if (live.includes(e)) continue; e.updateMatrix(); const w = m.clone().multiply(e.matrix); if (e.isMesh) { const k = `${e.material.uuid}|${e.castShadow}`; if (!sets.has(k)) sets.set(k, []); sets.get(k).push([e, w]); } at(e, w); } }; at(root, new THREE.Matrix4());
    const keep = root.children.filter(e => live.includes(e)); root.clear(); for (const e of keep) root.add(e);
    for (const l of sets.values()) { const P = [], U = []; for (const [e, w] of l) { const q = (e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone()).applyMatrix4(w); for (const v of q.attributes.position.array) P.push(v); if (q.attributes.uv) for (const v of q.attributes.uv.array) U.push(v); else for (let i = 0; i < q.attributes.position.count; i++) U.push(0, 0); }
      const m = new THREE.Mesh(flatG(P, U), l[0][0].material); m.castShadow = l[0][0].castShadow; root.add(m); }
    for (const e of live) if (keep.includes(e)) pour(e, live); return root;
  };
  /* the parts. All sizes are in the same units as before, so hats, glasses, packs and chains keep their places */
  // the skull ends where the muzzle starts; the muzzle has its own color for "Light snout"
  const skullG = () => skin([slice(-.352, .05, .045, .045, .045), slice(-.325, .05, .14, .14, .135), slice(-.25, .05, .245, .245, .22), slice(-.11, .05, .33, .325, .29, 12, .06), slice(.05, .05, .345, .33, .31, 12, .14), slice(.18, .035, .325, .275, .29, 12, .2), slice(.285, .005, .255, .2, .225, 12, .16)]);
  const muzzleG = () => skin([slice(.27, .0, .258, .2, .225, 12, .16), slice(.37, -.02, .2, .155, .175, 12, .1), slice(.5, -.035, .142, .11, .115, 12), slice(.62, -.035, .108, .088, .075, 12), slice(.7, -.025, .07, .065, .05, 12)]);
  const jawG = () => skin([slice(.3, -.2, .1, .05, .03, 8), slice(.42, -.178, .088, .05, .045, 8), slice(.53, -.145, .06, .03, .035, 8), slice(.585, -.13, .03, .015, .018, 8)]);
  // an ear: a cupped shell with a rim, a pink dish sunk into it, and a small fold at the bottom. s: which side
  const earRing = (k, z, s) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, x = Math.sin(a), y = Math.cos(a), w = 1 + .05 * y - (y < -.8 ? .1 : 0); return [x * .275 * k * w + s * .012 * (1 - k), y * .285 * k * w, z]; });
  const earShell = s => skin([earRing(.34, -.085, s), earRing(.78, -.06, s), earRing(1, -.005, s), earRing(.98, .03, s), earRing(.8, .036, s), earRing(.745, -.02, s)], { open: 2 });
  const earDish = s => { const a = earRing(.81, .031, s), b = earRing(.42, -.028, s), c = earRing(.1, -.03, s), P = []; const q = (r, t) => { for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; P.push(...r[i], ...t[i], ...r[j], ...t[i], ...t[j], ...r[j]); } }; q(a, b); q(b, c); for (let i = 0; i < 12; i++) P.push(0, 0, -.03, ...c[(i + 1) % 12], ...c[i]); const g = flatG(P), N = g.attributes.normal; if (N.getZ(0) < 0) { const Q = []; for (let i = 0; i < P.length; i += 9) Q.push(...P.slice(i, i + 3), ...P.slice(i + 6, i + 9), ...P.slice(i + 3, i + 6)); return flatG(Q); } return g; };
  // the body. The picture on the shirt is laid on as if on the old egg shape
  const TORSO = [[-.07, .17, .17, 0], [0, .285, .285, 0], [.13, .376, .378, .008], [.32, .414, .418, .014], [.56, .392, .376, .0], [.7, .352, .322, -.005], [.79, .285, .255, -.005], [.88, .19, .18, 0], [.93, .1, .1, 0]];
  const torsoG = (k = 1, a = 0, b = TORSO.length, n = 14) => { const T = TORSO.slice(a, b); return skin(T.map(([y, x, z, c]) => hoop(y, x * k, z * k, n, 0, c)), { open: b < TORSO.length || a ? 3 : 0, uv: (i, r) => [i / n, 1 - Math.acos(clamp((T[r][0] - .42) / .5, -1, 1)) / Math.PI] }); };
  // limbs hang down from 0
  const tube = (l, n = 7, o) => skin(l.map(([y, r, z = 0, rz = r]) => hoop(y, r, rz, n, 0, z)), o);
  // a hand: palm, three fingers and a thumb in front, a little curled towards the body. s: which side
  const palmG = s => skin([hoop(.09, .068, .074, 7), hoop(.04, .1, .112, 7), hoop(-.035, .098, .132, 7, -s * .012), hoop(-.08, .066, .115, 7, -s * .022)]);
  const fingersG = s => { const P = [], one = (x, y, z, rz, rx, l, r) => { const g = skin([hoop(.02, r, r, 5), hoop(-l * .5, r * 1.08, r * 1.08, 5), hoop(-l, r * .62, r * .62, 5)]); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); P.push(...g.attributes.position.array); }; for (const [z, l] of [[.076, .085], [0, .1], [-.076, .08]]) one(-s * .02, -.07, z, -s * .5, z * -1, l, .046); one(-s * .01, .01, .115, -s * .25, -.95, .085, .044); return flatG(P); };
  // a shoe stands on -.13 under the ankle, toes forward. An outline seen from above, pulled up in rings
  const sole = (y, k = 1, dz = 0, toe = 1) => [[-.075, -.19], [-.118, -.12], [-.112, .02], [-.135, .15], [-.105, .27], [-.04, .325], [.04, .325], [.105, .27], [.135, .15], [.112, .02], [.118, -.12], [.075, -.19]].map(([x, z]) => [x * k, y, (z > .1 ? .1 + (z - .1) * toe : z) * (.5 + k / 2) + dz]);
  const sneaker = (to, m, trim, lace) => { const g = new THREE.Group(); to.add(g);
    mk(g, skin([sole(-.13, .97), sole(-.1, 1.06), sole(-.065, 1.03)]), trim, 0, 0, 0); mk(g, skin([sole(-.07, .99), sole(-.02, .97, 0, .97), sole(.035, .86, -.01, .62), sole(.085, .8, -.02, .12), sole(.13, .78, -.022, -.1)]), m, 0, 0, 0);
    mk(g, skin([sole(-.068, 1.02).map(v => [v[0], v[1], Math.max(v[2], .17)]), sole(-.01, .93, .0, .95).map(v => [v[0], v[1], Math.max(v[2], .185)]), sole(.01, .7, -.02, .9).map(v => [v[0], v[1], Math.max(v[2], .2)])]), trim, 0, 0, 0);
    mk(g, box(.1, .11, .03), trim, 0, .075, .1, [-.5, 0, 0]); for (let i = 0; i < 3; i++) mk(g, box(.135, .018, .026), lace, 0, .03 + i * .033, .185 - i * .042, [-.62, 0, 0]); mk(g, box(.07, .1, .02), trim, 0, .06, -.178); for (const s of [-1, 1]) mk(g, box(.012, .035, .13), trim, s * .108, -.01, .03, [.5, 0, 0]); return pour(g); };
  // the board: a curved deck with ply layers, drawn from stations along its length
  const DZ = [-.975, -.945, -.88, -.79, -.68, -.57, -.34, 0, .34, .57, .68, .79, .88, .945, .975], dW = z => { const a = Math.abs(z); return a < .7 ? .25 : Math.max(.09, .25 * Math.sqrt(Math.max(0, 1 - ((a - .7) / .295) ** 2))); }, dY = z => { const a = Math.max(0, Math.abs(z) - .56); return a * .1 + a * a * .62; };
  const deckAt = (u, z, h) => [u * dW(z), .25 + h + dY(z) + .02 * u ** 4 * (Math.abs(z) < .8 ? 1 : .3), z];
  const deckTop = (h, k, flip) => { const P = [], U = [], X = [-1, -.6, 0, .6, 1]; for (let j = 0; j < DZ.length - 1; j++) for (let i = 0; i < 4; i++) { const q = [[X[i], DZ[j]], [X[i + 1], DZ[j]], [X[i + 1], DZ[j + 1]], [X[i], DZ[j + 1]]], v = q.map(([u, z]) => deckAt(u * k, z * (k < 1 ? .985 : 1), h)), t = q.map(([u, z]) => [.5 + u * dW(z) * 2, .5 + z / 1.95]); for (const n of flip ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(...v[n]); U.push(...t[n]); } } return flatG(P, U); };
  const deckEdge = (a, b) => { const P = [], e = DZ.at(-1), L = [...DZ.map(z => [1, z]), [.6, e], [0, e], [-.6, e], ...DZ.slice().reverse().map(z => [-1, z]), [-.6, -e], [0, -e], [.6, -e]]; L.forEach(([u, z], i) => { const [w, y] = L[(i + 1) % L.length], p = deckAt(u, z, a), q = deckAt(w, y, a), r = deckAt(w, y, b), s = deckAt(u, z, b); P.push(...p, ...q, ...r, ...p, ...r, ...s); }); return flatG(P); };
