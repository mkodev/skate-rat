  /* ---------- the storm drain's ramps, boxes, rails, coping and rooftops, poured into a few meshes and shown three times like the rest of the loop ---------- */
  {
    const own = { plain: mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }) }, kd = kit(95, 0, own), { pyr, pad, pb, geoIn, post, railTrim, rod2: rod, quad, flatQ, rim } = kd;
    for (const o of SOLIDS) { if (o.run) pyr(o, 'plain', '#e5a13a'); else if (o.runZ) pad(o, 'plain', '#c86a4c'); else if (o.wall) { for (const z of [o.z0 + .2, (o.z0 * 2 + o.z1) / 3, (o.z0 + o.z1 * 2) / 3, o.z1 - .2]) pb((o.x0 + o.x1) / 2, o.h / 2, z, .78, o.h - .1, .34, '#cdbdab'); } }
    for (const r of RAILS) {
      if (r.coping || r.jet || r.wire) continue; const a = r.pts[0], b = r.pts.at(-1), rad = r.pipe ? .42 : r.thin ? .1 : .13, dy = r.pipe ? -.4 : -.05, A = [a[0], a[1] + dy, a[2]], B = [b[0], b[1] + dy, b[2]], col = r.pipe ? '#0f8a8a' : '#8fa3ad', at = u => [0, 1, 2].map(i => lerp(a[i], b[i], u));
      rod(A, B, rad, col, 12); railTrim(A, B, rad, col, true, r.pipe ? 6.5 : 5.5); if (r.thin) continue;
      for (let i = 0; i <= 4; i++) { const q = at(.04 + i * .23); if (!r.pipe) { post(q[0], 0, q[1] - .15, q[2], .16); continue; } pb(q[0], q[1] + 3, q[2], .12, 7, .12, '#3b3644'); rod([q[0], q[1] + dy, q[2] - .14], [q[0], q[1] + dy, q[2] + .14], rad * 1.28, '#3b3644', 12); pb(q[0], q[1] + .22, q[2], .34, .2, .34, '#3b3644'); }
    }
    for (const g of [-1, 1]) {
      // the edge of the half pipe: sleeves and brackets; a plinth, a ledge and pilasters on the painted wall
      kd.tiny(() => { for (let z = 0; z < L; z += 7) { rod([g * XL, R, z - .16], [g * XL, R, z + .16], .195, '#b8351c', 8); pb(g * (XL + .34), R + .02, z, .5, .07, .5, '#8f9ba0'); }
      for (let z = 0; z < L; z += 35) { pb(g * (XD - .12), R + 4.5, z, .5, 9, .9, '#f0dfc0'); pb(g * (XD - .16), R + .35, z, .7, .7, 1.2, '#d6c3a2'); pb(g * (XD - .16), R + 8.7, z, .7, .4, 1.2, '#fff0d2'); }
      for (let z = 0; z < L; z += 35) pb(g * (XD - .08), R + .16, z + 17.5, .36, .32, 34.4, '#b7a48c');
      // the stream runs between two rows of stones
      for (let z = 0, i = 0; z < L; z += 2.5, i++) flatQ('plain', -9.2 + g * 1.1 - .17, -9.2 + g * 1.1 + .17, z + .03, z + 2.47, .045, ['#b9ab98', '#c9bba7', '#ada08e'][(i + (g > 0 ? 1 : 0)) % 3]); })();
    }
    // the city behind the walls: lit and dark windows on the sides that face the drain, a step round each roof, tanks and boxes on top
    for (let i = 0; i < 40; i++) {
      const g = i % 2 ? 1 : -1, h = 8 + (i * 7) % 17, w = 9 + (i * 5) % 6, x = g * (34 + (i * 11) % 14), y1 = R + 6 + h, z = i * 7, c = ['#c9796a', '#d79c78', '#b9727a', '#8f9ea0'][i % 4], f = x - g * (w / 2 + .03);
      pb(x, y1 + .2, z, w + .5, .6, 11.5, tone(c, .22)); for (let y = R + 9.6, j = 0; y < y1 - 1.4; y += 2.7, j++) for (let k = 0; k < 4; k++) { const q = z - 4 + k * 2.65, col = (i * 3 + j * 5 + k * 7) % 5 < 2 ? '#ffd98a' : tone(c, -.5), P = [[f, y, q + .7], [f, y, q - .7], [f, y + 1.5, q - .7], [f, y + 1.5, q + .7]]; quad('plain', ...(g > 0 ? [P[1], P[0], P[3], P[2]] : P), col); pb(f - g * .06, y - .1, q, .2, .16, 1.8, tone(c, .22)); }
      if (i % 3 === 0) { geoIn(cyl(1.3, 1.3, 2.1, 9), '#9b6a46', x, y1 + 2.5, z); geoIn(new THREE.ConeGeometry(1.5, 1, 9), '#4c4756', x, y1 + 4.05, z); for (const s of [-1, 1]) for (const t of [-1, 1]) pb(x + s * .8, y1 + .95, z + t * .8, .16, 1.1, .16, '#3b3644'); } else { pb(x - g * 1.5, y1 + 1, z + 2, 2.2, 1.1, 2.6, '#aeb0b2'); geoIn(cyl(.2, .2, 1.8, 7), '#8f979c', x, y1 + 1.3, z - 2.5); }
    }
    for (const [x, y, z] of [[-5, .3, 73], [3, .3, 167]]) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; geoIn(cyl(.08, .08, .14, 6), '#aab9c0', x + Math.cos(a) * 1.18, .1, z + Math.sin(a) * 1.18); geoIn(box(.12, .9, .1), '#565060', x + Math.cos(a) * 1.03, y + .02, z + Math.sin(a) * 1.03, [0, -a, 0]); }
    const g0 = new THREE.Group(); kd.flush(g0); for (const o of [-L, 0, L]) { const c = o ? g0.clone() : g0; c.position.z = o; drainG.add(c); }
  }
