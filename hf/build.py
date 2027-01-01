#!/usr/bin/env python3
"""Builds the Higgsfield edition into hf/out: the storm drain with generated art, sound and music.
The game's own source in src/ is not changed. Every difference is one of the replacements below, and each must match exactly once."""
import re, os, shutil, sys
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(ROOT, '..'))
s = open('src/game.js').read(); h = open('src/index.html').read(); part = lambda n: open(f'hf/src/{n}.js').read()
while re.search(r'^//@include ', s, flags=re.M): s = re.sub(r'^//@include (\S+)\n', lambda m: open('src/' + m.group(1)).read(), s, flags=re.M)
def sub(a, b, n=1):
    global s
    if s.count(a) != n: sys.exit(f'{s.count(a)} matches instead of {n}: {a[:90]}')
    s = s.replace(a, b)
def page(a, b):
    global h
    if h.count(a) != 1: sys.exit(f'{h.count(a)} matches in the page: {a[:90]}')
    h = h.replace(a, b)
# three.js and the art come from our own address
sub("'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'", "'./three.module.min.js'")
sub("try { THREE = await import(THREE_URL); }", "try { THREE = await import(THREE_URL); await loadArt(THREE); }")
sub("The 3D library did not load.", "The pictures and models did not load.")
sub("async function boot() {", part('load') + "async function boot() {")
# world
sub("\n  /* the drain */\n", "\n" + part('world') + "\n  /* the drain */\n")
sub("map: tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f9fb5');", "map: tex(4096, 2048, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f9fb5');")
sub("q.addColorStop(.52, '#f7c79a'); g.fillStyle = q; g.fillRect(0, 0, w, h); })", "q.addColorStop(.52, '#f7c79a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.drawImage(ART.img.sky, 0, 30, w, h / 2); const f = g.createLinearGradient(0, h * .47, 0, h * .516); f.addColorStop(0, 'rgba(247,199,154,0)'); f.addColorStop(1, '#f7c79a'); g.fillStyle = f; g.fillRect(0, h * .47, w, h * .05); })")
sub("mat('#ffffff', { map: conc, side: THREE.DoubleSide })", "mat('#eadfd6', { map: ART.map('concrete', 1, 1), side: THREE.DoubleSide })")
a = s.index("    const mural = tex(2048, 256"); b = s.index("    if (g < 0) mural.repeat.x = 4;")
s = s[:a] + """    const mural = tex(4096, 512, (c, w, h) => { // two lengths of wall picture, with our own words painted over the calm parts
      for (const i of [0, 1]) c.drawImage(ART.img[g > 0 ? 'teal' : 'coral'], i * w / 2, 0, w / 2, h);
      const word = (t, x, y, col, s, r) => { c.save(); c.translate(x, y); c.rotate(r); c.textAlign = 'center'; c.font = `900 ${s}px "Bowlby One","Arial Black",sans-serif`; c.lineJoin = 'round'; for (const [k, l] of [['#1d1726', 40], ['#fff6e4', 20]]) { c.lineWidth = l; c.strokeStyle = k; c.strokeText(t, 0, 0); } c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
      WORDSON[g > 0 ? 1 : 0].forEach(([t, x, col]) => t.forEach((q, i) => word(q, x, 215 + i * 150, col, 128, -.05)));
    }, 4, 1);
""" + s[b:]
sub("  for (const g of [-1, 1]) {\n    const cop = add(", "  const WORDSON = [[[['LAND', 'IT'], 530, '#ffc21a'], [['BEND', 'TIME'], 1535, '#6cc8f0'], [['RAT', 'PACK'], 2578, '#ffc21a'], [['NO', 'CATS'], 3583, '#6cc8f0']], [[['SKATE', 'RAT'], 520, '#ffc21a'], [['NO', 'CATS'], 1540, '#ff7f66'], [['REWIND', 'IT'], 2568, '#ffc21a'], [['BIG', 'CHEESE'], 3588, '#ff7f66']]];\n  const drainM = new THREE.MeshToonMaterial({ map: ART.map('drain', 1, 1), gradientMap: grad, transparent: true, alphaTest: .4 });\n  for (const g of [-1, 1]) {\n    const cop = add(")
sub("add(new THREE.CylinderGeometry(1.5, 1.5, .1, 24), dark, g * (XD - .02), R + 2.2, z, { r: [0, 0, Math.PI / 2], cast: false });", "add(new THREE.PlaneGeometry(4.2, 4.2), drainM, g * (XD - .05), R + 2.5, z, { r: [0, -g * Math.PI / 2, 0], cast: false });")
a = s.index("  for (let i = 0; i < 40; i++) { const g = i % 2 ? 1 : -1, h = 8 +"); b = s.index("\n", a)
s = s[:a] + """  { const HK = 30, houses = new THREE.InstancedMesh(ART.geo.house.g, artM.house, 40), towers = new THREE.InstancedMesh(ART.geo.tower.g, artM.tower, 12), q = new THREE.Quaternion(), m = new THREE.Matrix4(); let n = 0;
    for (let i = 0; i < 40; i++) { const g = i % 2 ? 1 : -1, h = 8 + (i * 7) % 15, x = g * (34 + (i * 11) % 13), y = R + 6 + h, a = [g > 0 ? Math.PI : 0, Math.PI / 2][(i >> 1) % 2], k = HK * (.9 + (i * 5) % 4 * .07); q.setFromAxisAngle(new V(0, 1, 0), a); houses.setMatrixAt(i, m.compose(new V(x, y - .476 * k, i * 7), q, new V(k, k, k))); houses.setColorAt(i, new THREE.Color(['#ffffff', '#ffe2c8', '#f3d3e0', '#dfe6ee'][(i >> 1) % 4])); if (i % 7 < 2 && n < 12) towers.setMatrixAt(n++, m.compose(new V(x, y + 2.7, i * 7), q, new V(8.5, 8.5, 8.5))); }
    towers.count = n; for (const e of [houses, towers]) { e.frustumCulled = false; world.add(e); } }""" + s[b:]
a = s.index("  const wtex = tex(128, 256,"); b = s.index("\n", a); s = s[:a] + "  const wtex = ART.map('water', 1, L / 2.6);" + s[b:]
sub("const M = [mat('#b7a898').clone(), red.clone()]", "const M = [mat('#e6d8c6', { map: ART.map('concrete', 6, 1) }), red.clone()]")
sub("add(box(w, o.h, d), mat('#b7a898'), xm, o.h / 2, zm);", "add(box(w, o.h, d), mat('#ffffff', { map: ART.map('concrete', 1, 1) }), xm, o.h / 2, zm);")
sub("pg.setIndex(id); pg.computeVertexNormals();", "pg.setIndex(id); pg.computeVertexNormals(); { const n = pg.attributes.normal, u = []; for (let i = 0; i < pv.length / 3; i++) { const x = pv[i * 3], y = pv[i * 3 + 1], z = pv[i * 3 + 2]; Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? u.push(z / 6, (x + y) / 6) : u.push(x / 6, (z + y) / 6); } pg.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); }")
sub("add(pg, mat('#e5a13a', { side: THREE.DoubleSide })", "add(pg, mat('#ffffff', { side: THREE.DoubleSide, map: ART.map('ply', 1, 1) })")
sub("{ depth: w, bevelEnabled: false }), mat('#c86a4c')", "{ depth: w, bevelEnabled: false }), mat('#f0a08c', { map: ART.map('ply', .25, .25) })")
a = s.index("tx = tex(256, 64, (g, w, h) => { g.fillStyle = '#58c9cf'"); b = s.index("}, 6, 2);", a) + 9; s = s[:a] + "tx = ART.map('water', 5, 1.5);" + s[b:]
sub("  const trapOf = k => {\n", "  const trapOf = k => {\n    { const t = trapNew(); t.g.position.x = k.x; put(t.g, k.z); return t; }\n")
sub("  const catOf = (c, i, cop) => {\n", "  const catOf = (c, i, cop) => {\n    if (!cop) { const t = catNew(); put(t.g, c.z); return t; }\n")
sub("c.key.rotation.y = t * 5; });", "c.key.rotation.y = t * 5; if (c.tail) c.tail.rotation.x = Math.sin(t * 4 + i) * .25; });")
# the rat
sub("const pick = {}, part = (key, name, to = head) => { const g = new THREE.Group(); to.add(g);", "const [hatG, specG, neckG, backG] = [head, head, torso, torso].map(o => { const g = new THREE.Group(); o.add(g); return g; }), onto = (k, to) => to === head ? k === 'specs' ? specG : hatG : to === torso && k === 'neck' ? neckG : to === torso && k === 'back' ? backG : to;\n  const pick = {}, part = (key, name, to = head) => { const g = new THREE.Group(); onto(key, to).add(g);")
sub("extra = (key, name, to, f) => { const g = new THREE.Group(); to.add(g);", "extra = (key, name, to, f) => { const g = new THREE.Group(); onto(key, to).add(g);")
sub("  return { rat, wear, pose, at, five,", part('skin') + "  return { rat, wear: q => { wear(q); tint(q); }, pose: (dt, p) => { pose(dt, p); skinOn(dt); }, bonesN, at, five,")
sub("window.__game = { beginPlace,", "window.__game = { clips: () => Object.keys(CLIP), beginPlace,")
# sound
sub("\n/* ---------- gem shapes:", "\n" + part('sound') + "\n/* ---------- gem shapes:")
sub("    tape = makeTape();\n", "    tape = makeTape(); loadSound();\n")
sub("roll.gain.value = phase === 'play' && sound && !still ? v : 0;", "roll.gain.value = phase === 'play' && sound && !still && (!loops?.roll || p0().st === 'wall' || blades()) ? v : 0; soundFrame(still);")
sub("async function loadSound() {", "const p0 = () => S.p;\nasync function loadSound() {")
# one level only: the places that still have the old art are left out
sub("  const TABS", "  const TABS", 0)
for f in ["['mark', 'Markings: pick as many as you like', ['None', 'Light snout', 'Eye patch', 'Rosy cheeks', 'Stripe', 'Freckles', 'Buck teeth', 'Whisker tuft'], 'many'], "]: sub(f, "")
sub("const marksOf = v => {", "const marksOf = () => []; const marksOf0 = v => {")
a = s.index("  ['Shirt', [["); b = s.index("  ['Hat', [["); s = s[:a] + "  ['Clothes', [['shirtC', 'Hoodie', COLS], ['pantsC', 'Jeans', COLS]]],\n" + s[b:]
a = s.index("['glove', 'Paws', ["); b = s.index("['tail', 'Tail', [", a); s = s[:a] + s[b:]
sub("$('storyb').hidden = $('bossb').hidden = $('ctlb').hidden = !home;", "$('ctlb').hidden = !home;")
sub("$(shown[2] === HOME && !tut ? 'storyb' : 'play').focus();", "$('play').focus();")
sub("$('play').textContent = HOME; $('storyb').focus();", "$('play').textContent = HOME; $('play').focus();")
sub("$('snd').onclick = () => {", "$('mus').onclick = () => { music = !music; $('mus').textContent = music ? 'Music on' : 'Music off'; };\n$('snd').onclick = () => {")
page('<button id="snd" class="alt">Sound on</button>', '<button id="snd" class="alt">Sound on</button><button id="mus" class="alt">Music on</button>')
sub("Win New Rat City one turf at a time, skate three real places in Cleveland, or outrun a giant robot cat.", "One storm drain, two minutes, five robot cats. Grab gems while you trick and bend time.")
sub("['city', CITY], ...REAL.map(id => [id, MAPS[id].name])]", "]")
sub("for (let z = 10; z < L; z += 35) { add(new THREE.PlaneGeometry(4.2, 4.2), drainM, g * (XD - .05), R + 2.5, z,", "for (let z = 10; z < L; z += 35) { add(new THREE.PlaneGeometry(4.2, 4.2), drainM, g * (XD - .05), R + 2.5, z + 7.6,")
page('</style>', '#storyb,#locb,#bossb{display:none!important}</style>')
page('<title>Skate Rat prototype</title>', '<title>Skate Rat</title><meta property="og:title" content="Skate Rat"><meta property="og:description" content="Skate a storm drain as a rat who bends time. Grind, flip, rewind."><meta property="og:image" content="/cover.jpg">')
h = re.sub(r'<meta name="claude:search"[^>]*>\n', '', h)
t = '<script type="module" src="game.js"></script>'; assert h.count(t) == 1
out = 'hf/out'; os.makedirs(out, exist_ok=True); open(f'{out}/game.js', 'w').write(s); open(f'{out}/index.html', 'w').write(h)
shutil.copy('node_modules/three/build/three.module.min.js', out)
for d in ('art', 'snd'):
    if os.path.isdir(f'hf/{d}'): shutil.copytree(f'hf/{d}', f'{out}/{d}', dirs_exist_ok=True)
print('built', len(s))
