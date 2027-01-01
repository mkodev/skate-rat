/* ---------- Higgsfield edition: generated art, loaded once before the world is built ----------
   Models are small files of our own (see hf/tools/conv.py): a JSON header, then positions, texture positions, normals, bone weights and triangles. */
const ART = { tex: {}, geo: {}, img: {} };
async function loadArt(THREE) {
  const img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { ART.img[n.split('.')[0]] = i; ok(i); }; i.onerror = () => no(new Error('picture ' + n)); i.src = 'art/' + n; });
  const geo = async n => {
    const r = await fetch(`art/${n}.bin`); if (!r.ok) throw new Error('model ' + n); const b = await r.arrayBuffer(), hl = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))); let o = 4 + hl;
    const g = new THREE.BufferGeometry(), N = h.n, at = (k, A, c, norm) => { const a = new A(b.slice(o, o + N * c * A.BYTES_PER_ELEMENT)); o += a.byteLength; if (k) g.setAttribute(k, new THREE.BufferAttribute(a, c, norm)); return a; };
    at('position', Float32Array, 3); at('uv', Float32Array, 2); at('normal', Int8Array, 3, true); o += (-3 * N % 4 + 4) % 4; if (h.skin) { h.J = at(null, Uint8Array, 4); h.W = at(null, Uint8Array, 4); }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o, o + h.i * 2)), 1)); ART.geo[n] = { g, h };
  };
  await Promise.all([document.fonts.load('40px "Bowlby One"', 'SKATE RAT').catch(() => {}), ...['rat', 'cat', 'tower', 'house', 'trap', 'concrete', 'ply', 'water', 'teal', 'coral', 'sky'].map(n => img(n + '.jpg')), img('drain.png'), ...['rat', 'cat', 'tower', 'house', 'trap'].map(geo)]);
  // a texture from a picture: for models the picture is upside down compared with three's habit
  ART.map = (n, rx = 0, ry = 1) => { const t = new THREE.Texture(ART.img[n]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } else t.flipY = false; t.needsUpdate = true; return t; };
}
