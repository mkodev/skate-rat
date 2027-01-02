let pane = null; // with two players: the half of the screen being filled in
const $ = id => pane && (pane.m[id] || pane.el.querySelector('#' + id)) || document.getElementById(id);
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

/* ---------- tuning ---------- */
const T = {
  run: 120, runMax: 240, gemTime: 5, cruise: 13.5, accel: 10, coast: 1.5, push: 5.5, pushMax: 31.3, pushCd: .38, steer: 2.3, ffSpeed: 1.5, ffMin: 21, ffKick: 8, ffPush: 36, // Fast Forward: times this, at least this fast, at least this much more, and how hard it keeps pushing
 
  tuck: 6, tuckIn: .5, pipeUp: 1.6, // crouching with the jump button held: how hard it speeds the rat up, and how long it takes to get down into it. Off the top of the half pipe: this much faster
  gAir: 25.5, gRamp: 10.8, jumpMin: 5.6, jumpMax: 13.5, chargeTime: .8, fingerWind: .1, chord: .2, pair: .1, rushFull: .9, turnTime: .54, airTop: 46.7, hopR: 5.75, fingerHop: 6.8, popMin: 1.6, popMax: 8.6, spin: 7.1,
  skid: 1.1, grindSwitch: .28, grindKick: .4, slowDur: 7, pauseDur: 6, forwardDur: 7, slowScale: .28, rewindBack: 3, rewindMax: 7, rewindRate: 2.4, bailWindow: 1.5, maxCharges: 10, soloWait: .11, cheeseDur: 10, cheeseBack: 40, smashBack: 25,
  repeat: [1, .9, .75, .5, .25],
};
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const POWERS = ['slow', 'pause', 'forward'], PNAME = { slow: 'Slow', pause: 'Pause', forward: 'Fast Forward' };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* ---------- the drain: one cross-section, extruded along z, looping every L ---------- */
let W = 11, R = 5, XL = W + R, SL = W + R * Math.PI / 2, SD = SL + 8, XD = XL + 8, L = 280;
const wrap = z => ((z % L) + L) % L;
const dz = (a, b) => wrap(a - b + L / 2) - L / 2;

// Things standing on the flat. Every side with a run slopes up over that distance, so it can be hit from there.
// run: slope length on all sides. runZ: slope length on the two ends only, with straight sides.
let SOLIDS = [
  { x0: 1, x1: 10, z0: 65, z1: 80, h: 1.9, run: 4.4 },
  { x0: 4, x1: 7, z0: 88, z1: 114, h: 1.1, runZ: 3.5 },
  { x0: -10, x1: -1, z0: 149, z1: 162, h: 1.7, run: 4.2 },
  { x0: -4, x1: 4, z0: 193, z1: 204, h: 1.1, run: 3.4 },
  { x0: 1, x1: 10, z0: 229, z1: 243, h: 2, run: 4.4 },
  { x0: -8, x1: -7.4, z0: 120, z1: 145, h: 4.4, wall: 1 }, // stands free: a wall to ride on, from both sides
];
function arcPts(p0, p1, peak, n = 28) {
  const a = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    a.push([lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t) + 4 * peak * t * (1 - t), lerp(p0[2], p1[2], t)]);
  }
  return a;
}
// two light posts with a live wire slung between them. The rail runs up the first post, along the wire and down the other:
// the foot curves out along the ground so you can ride straight in, and out again at the far end.
const PR = 1.6;
let LINES = [
  { x: -5.5, z0: 21, z1: 60, y: 0, h: 8.5, sag: 1.1 },
  { x: 7.6, z0: 178, z1: 219, y: 0, h: 9, sag: 1.2 },
  { x: 20, z0: 62, z1: 100, y: R, h: 7, sag: 1 },
];
// the end of a wire: where the post stands and which way the wire runs there. And the way it runs right where the rat is
const wireEnd = (o, d) => o.posts ? { p: d > 0 ? o.posts[0] : o.posts.at(-1), u: d > 0 ? o.u : o.ue } : { p: [o.x, d > 0 ? o.z0 : o.z1], u: [0, 1] };
const wireDir = (r, p) => { const t = p.tan || [0, 0, 1], h = Math.hypot(t[0], t[2]); return h > .3 ? [t[0] / h * p.rdir, t[2] / h * p.rdir] : wireEnd(r.wire, p.rd < r.len / 2 ? 1 : -1).u; };
function linePts(o) {
  const half = (zp, d) => { // foot, post and bend for one end, heading up
    const a = []; for (let i = 0; i <= 8; i++) { const k = i / 8 * Math.PI / 2; a.push([o.x, o.y + .12 + PR * (1 - Math.cos(k)), zp + d * PR * (Math.sin(k) - 1)]); }
    a.push([o.x, o.y + o.h - PR, zp]); for (let i = 1; i <= 8; i++) { const k = i / 8 * Math.PI / 2; a.push([o.x, o.y + o.h - PR + PR * Math.sin(k), zp + d * PR * (1 - Math.cos(k))]); } return a; };
  const A = half(o.z0, 1), B = half(o.z1, -1).reverse(), w = []; for (let i = 1; i < 24; i++) { const u = i / 24; w.push([o.x, o.y + o.h - 4 * o.sag * u * (1 - u), lerp(o.z0 + PR, o.z1 - PR, u)]); }
  return [...A, ...w, ...B];
}
const wireY = (o, z) => { const u = (z - o.z0 - PR) / (o.z1 - o.z0 - 2 * PR); return o.y + o.h - 4 * o.sag * u * (1 - u); };
let RAILS = [
  { name: 'flat bar', pts: [[0, 1, 16], [0, 1, 52]] },
  { name: 'ledge', pts: [[4, 1.15, 92], [4, 1.15, 110]], thin: 1 },
  { name: 'ledge', pts: [[7, 1.15, 92], [7, 1.15, 110]], thin: 1 },
  { name: 'high pipe', pts: [[-5, 10, 110], [-5, 10, 150]], pipe: 1 },
  { name: 'flat bar', pts: [[-5.5, 1.7, 165], [-5.5, 1.1, 188]] },
  { name: 'long rail', pts: [[4, 2.4, 246], [4, 1.1, 268]] },
  { name: 'flat bar', pts: [[4, 1, 120], [4, 1, 140]] },
  { name: 'flat bar', pts: [[0, 1, 260], [0, 1, 277]] },
  { name: 'water jet', jet: 1, pts: arcPts([-5, .7, 74], [-5, 10, 110], 1.5) },
  { name: 'water jet', jet: 1, pts: arcPts([3, .7, 168], [3, 1.5, 198], 4.5) },
  ...LINES.map(o => ({ name: 'light post', wire: o, pts: linePts(o) })),
].map(measure);
function measure(r) {
  r.cum = [0];
  for (let i = 1; i < r.pts.length; i++) r.cum.push(r.cum[i - 1] + Math.hypot(...r.pts[i].map((v, k) => v - r.pts[i - 1][k])));
  r.len = r.cum.at(-1);
  return r;
}
RAILS.push({ name: 'coping', coping: 1, sg: 1 }, { name: 'coping', coping: -1, sg: -1 });
const FAN = { z: 215, y: 3, r: 3.2, rim: 4 };
let GEMS = [
  // first rail: hop the Fast Forward in the middle and the four Pauses pay double
  ['pause', 0, 2, 19], ['pause', 0, 2, 25], ['forward', 0, 2, 33], ['pause', 0, 2, 41], ['pause', 0, 2, 47],
  ['forward', 5.5, 4.6, 72.5],
  ['slow', 4, 2.2, 95], ['pause', 4, 2.2, 101], ['slow', 4, 2.2, 107], ['forward', 7, 2.2, 95], ['slow', 7, 2.2, 101], ['forward', 7, 2.2, 107],
  ...[118, 126, 134].map(z => ['slow', 15.8, 6.4, z]), ['slow', 15.8, 9.5, 126],
  ...[118, 126, 134].map(z => ['pause', -15.8, 6.4, z]), ['pause', -15.8, 9.5, 126],
  ...[123, 130, 137].map(z => ['forward', 4, 2, z]),
  ['slow', -5.5, 2.6, 168], ['slow', -5.5, 2.5, 173], ['pause', -5.5, 2.3, 179], ['slow', -5.5, 2.2, 185],
  ['forward', 4, 3.2, 248], ['pause', 4, 2.9, 254], ['forward', 4, 2.5, 260], ['forward', 4, 2.2, 266],
  ['pause', 0, 2, 263], ['slow', 0, 2, 268.5], ['pause', 0, 2, 274],
  ...[30, 37, 44].map(z => ['forward', 20, 6.2, z]), ...[222, 229, 236].map(z => ['slow', -20, 6.2, z]),
  ...[[0, 'pause', [28, 34, 48, 54]], [1, 'forward', [185, 191, 206, 212]], [2, 'slow', [68, 74, 88, 94]]].flatMap(([n, k, zs]) => zs.map(z => [k, LINES[n].x, wireY(LINES[n], z) + 1, z])),
].map(([type, x, y, z]) => ({ type, x, y, z }));
// the special cheese waits halfway along each wire
let CHEESE = LINES.map(o => ({ x: o.x, y: wireY(o, (o.z0 + o.z1) / 2) + 1.1, z: (o.z0 + o.z1) / 2 }));
let CATS = [
  { x0: -10, x1: -1, z: 84, sp: 3 }, { x0: -9, x1: -1, z: 120, sp: 3.5 }, { x0: 1, x1: 9, z: 143, sp: 4 },
  { x0: -8, x1: 8, z: 190, sp: 4.5 }, { x0: -8, x1: 2, z: 256, sp: 3.5 },
];
// rat traps lie flat on the ground: jump them, or smash them with the cheese or Fast Forward
let TRAPS = [[6.5, 34], [-2.5, 97], [8.6, 124], [1, 142], [0, 181], [-7, 224], [-4, 263]].map(([x, z]) => ({ x, z }));
const WATCH = { x: -5, y: 11.6, z: 143 };
const GOALS = [
  ['s1', 'Score 15,000'], ['s2', 'Score 60,000'], ['water', 'Grind the frozen water'],
  ['fan', 'Slip through the slowed fan'], ['cats', 'Bop 3 robot cats in one run'], ['watch', 'Find the pocket watch'],
];

/* ---------- the city: New Rat City, a flat island between two rivers ----------
   +x is west, +z is north. Both river walls are long quarter pipes, so everything that works in the drain works there too.
   The storm drain and the city share all the skating code; setMap swaps the numbers and lists it reads. */
const CZ0 = 20, CZ1 = 420;
const BLD = []; // buildings: [x0, x1, z0, z1, height, look, tint]
const bld = (x0, x1, z0, z1, h, look, tint) => BLD.push({ x0, x1, z0, z1, h, look, tint });
{ const row = (x0, x1, z0, z1, n, seed, looks) => { const d = (z1 - z0) / n; for (let i = 0; i < n; i++) { const k = (seed * 7 + i * 5) % 11; bld(x0, x1, z0 + i * d, z0 + (i + 1) * d, 13 + k * 2.4, looks[(seed + i) % looks.length], (seed + i * 3) % 5); } };
  row(44, 64, 40, 100, 4, 1, ['brown']); row(-16, 16, 40, 100, 3, 9, ['stone', 'glass', 'brick']);
  row(42, 64, 118, 178, 3, 2, ['brick', 'stone', 'brick']); row(-64, -42, 118, 178, 3, 5, ['brick', 'brick', 'glass']);
  row(42, 64, 196, 256, 3, 4, ['glass', 'brick', 'stone']); row(-64, -42, 222, 256, 2, 6, ['brick', 'stone']);
  bld(-13, 13, 200, 252, 26, 'stone', 1); bld(-9, 9, 206, 246, 48, 'stone', 1); bld(-5.5, 5.5, 212, 240, 66, 'stone', 1);
  row(42, 64, 274, 334, 3, 7, ['glass', 'stone', 'glass']); row(-64, -42, 274, 334, 3, 3, ['stone', 'glass', 'brick']); bld(-8, 8, 292, 318, 34, 'glass', 2);
  row(42, 64, 352, 402, 3, 8, ['stone', 'brick', 'stone']); row(-64, -42, 352, 402, 3, 10, ['brick', 'stone', 'brick']); }
// parked cars: taxis mostly. The two ends slope, so you can ride up one and pop off the other
const CARS = [[38.6, 92, 0], [19.2, 62, 0], [19.2, 74, 1], [-19.4, 128, 0], [-38.8, 146, 1], [19.4, 214, 0], [38.8, 236, 0], [-19.4, 226, 1], [-38.8, 242, 0], [38.8, 284, 0], [38.8, 291, 0], [-38.8, 322, 0], [-38.8, 310, 1], [68, 366, 0], [-68, 384, 0], [67, 140, 1], [-67, 300, 0]].map(([x, z, c]) => ({ x, z, c }));
const TREES = [[-14, 121], [14, 121], [-18, 136], [18, 152], [-18, 166], [18, 170], [-28, 362], [-22, 372], [-32, 388], [30, 360], [24, 394], [34, 378], [-6, 396], [9, 361]];
// tow trucks: the tilted bed is a ramp that throws you over the cab. [x, z] is the foot of the bed, d the way it points
const TOWS = [[34, 107, 'z+'], [-25, 197, 'z-'], [-34, 26.5, 'x+'], [70, 268, 'z+'], [40, 341, 'x-']].map(([x, z, d]) => ({ x, z, d })), TL = 6.4, TH = 2.2;
const towBox = (t, a0, a1, o) => { const s = t.d[1] === '+' ? 1 : -1, w = 1.3, [p, q] = [a0 * s, a1 * s].sort((a, b) => a - b); return t.d[0] === 'z' ? { x0: t.x - w, x1: t.x + w, z0: t.z + p, z1: t.z + q, ...o } : { x0: t.x + p, x1: t.x + q, z0: t.z - w, z1: t.z + w, ...o }; };
const CSOLIDS = [
  ...TOWS.flatMap(t => [towBox(t, 0, TL, { h: TH, up: t.d, c: 'tow' }), towBox(t, TL, TL + 2.7, { h: 2, c: 'tow' })]),
  ...BLD.map(b => ({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, h: b.h })),
  ...CARS.map(c => ({ x0: c.x - 1.15, x1: c.x + 1.15, z0: c.z - 2.6, z1: c.z + 2.6, h: 1.45, runZ: 1.7, car: 1 })),
  ...TREES.map(([x, z]) => ({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35, h: 7, tree: 1 })),
  // Stoop Street: brownstone steps, a kicker and a manual pad
  ...[47.5, 62.5, 77.5, 92.5].map(z => ({ x0: 40.4, x1: 44, z0: z - 1.7, z1: z + 1.7, h: 1.5, up: 'x+', c: 'step' })),
  { x0: 26, x1: 30, z0: 80, z1: 85, h: 1.3, up: 'z+', c: 'wood' }, { x0: 22, x1: 26, z0: 52, z1: 61, h: .55, runZ: 1.2, c: 'pad' },
  // the Brick Banks, under the bridge
  { x0: -62, x1: -55, z0: 40, z1: 62, h: 2.6, up: 'x-', c: 'brick' }, { x0: -62, x1: -55, z0: 80, z1: 102, h: 2.6, up: 'x-', c: 'brick' }, { x0: -64, x1: -62, z0: 38, z1: 104, h: 3.6, c: 'wall' },
  { x0: -45, x1: -33, z0: 44, z1: 58, h: 2, run: 4.6, c: 'brick' }, { x0: -42, x1: -34, z0: 84, z1: 96, h: 1.5, run: 3.6, c: 'brick' }, { x0: -26, x1: -22, z0: 82, z1: 100, h: 1, runZ: 3, c: 'pad' },
  ...[-50, -28].map(x => ({ x0: x - 1.3, x1: x + 1.3, z0: 66, z1: 76, h: 16, c: 'pier' })),
  // Washington Squeak Park: a fountain, four low walls and the arch
  { x0: -7, x1: 7, z0: 139, z1: 153, h: .9, run: 2.6, c: 'fount' },
  ...[10, -10].flatMap(x => [{ x0: x - .5, x1: x + .5, z0: 124, z1: 142, h: .8, c: 'ledge' }, { x0: x + (x > 0 ? 3.5 : -4.5), x1: x + (x > 0 ? 4.5 : -3.5), z0: 124, z1: 142, h: .8, c: 'ledge' }]),
  { x0: 3.4, x1: 6.8, z0: 172, z1: 176, h: 13, c: 'arch' }, { x0: -6.8, x1: -3.4, z0: 172, z1: 176, h: 13, c: 'arch' },
  // the parking garage: a ramp up to a low roof
  { x0: -64, x1: -44, z0: 206, z1: 222, h: 4.2, c: 'garage' }, { x0: -60, x1: -52, z0: 192, z1: 206, h: 4.2, up: 'z+', c: 'garage' },
  // Crumbs Square: the red steps
  { x0: -8, x1: 8, z0: 268, z1: 284, h: 4, up: 'z+', c: 'red' }, { x0: -8, x1: 8, z0: 284, z1: 292, h: 4, c: 'red' },
  { x0: 22, x1: 31, z0: 324, z1: 334, h: 1.8, run: 3.4, c: 'wood' }, { x0: -31, x1: -22, z0: 262, z1: 272, h: 1.8, run: 3.4, c: 'wood' },
  // Central Parm: rocks
  { x0: -14, x1: 0, z0: 362, z1: 376, h: 2.4, run: 5, c: 'rock' }, { x0: 8, x1: 20, z0: 378, z1: 390, h: 1.9, run: 4.6, c: 'rock' },
  // harbor front
  { x0: -8, x1: 2, z0: 25, z1: 34, h: 1.4, run: 3.4, c: 'wood' },
];
// Overhead lines. Every run is a list of lamp posts on the sidewalk, near the curb; the wire goes from post to post, mostly along
// one side of the street and once over to the other side. You ride up the first post or the last one.
const CLINES = [
  [[39.7, 276], [39.7, 297], [18.4, 319], [18.4, 334], [18.4, 352], [18.4, 368]],                 // Crumbs Square to Central Parm
  [[-39.7, 290], [-39.7, 303], [-18.4, 320], [-18.4, 334], [-18.4, 352], [-18.4, 370]],
  [[66.2, 50], [66.2, 72], [66.2, 94], [81.2, 114], [81.2, 134]],                                 // the river roads
  [[-66.2, 118], [-66.2, 138], [-66.2, 158], [-81.2, 178], [-81.2, 198]],
  [[66.2, 272], [66.2, 292], [66.2, 312], [81.2, 332], [81.2, 352]],
  [[39.7, 43], [39.7, 64], [39.7, 84], [18.4, 101], [18.4, 117], [18.4, 139], [18.4, 158]],       // Stoop Street to the park
  [[39.7, 136], [39.7, 156], [39.7, 177], [39.7, 197], [18.4, 219], [18.4, 234], [18.4, 249]],
  [[-18.4, 44], [-18.4, 64], [-18.4, 84], [-18.4, 101], [-39.7, 118], [-39.7, 138], [-39.7, 157], [-39.7, 176]],
  [[-18.4, 144], [-18.4, 160], [-18.4, 177], [-39.7, 197], [-39.7, 217], [-39.7, 236], [-39.7, 253]],
  [[62, 38.3], [44, 38.3], [19, 23.4], [0, 23.4], [-20, 23.4]],                                   // the harbor street
].map((posts, i) => { const n = posts.length, dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }; return { posts, y: 0, h: 8 + (i % 3) * .3, sag: .85, u: dir(posts[0], posts[1]), ue: dir(posts[n - 2], posts[n - 1]) }; });
// a spot on the wire: k says between which two posts, u how far along
const wireSpot = (o, k, u) => { const [a, b] = [o.posts[k], o.posts[k + 1]]; return [lerp(a[0], b[0], u), o.h - 4 * o.sag * u * (1 - u), lerp(a[1], b[1], u)]; };
function runPts(o) {
  const n = o.posts.length, half = (P, d) => { const a = [], at = (f, y) => a.push([P[0] + d[0] * f, y, P[1] + d[1] * f]); for (let i = 0; i <= 8; i++) { const k = i / 8 * Math.PI / 2; at(PR * (Math.sin(k) - 1), .12 + PR * (1 - Math.cos(k))); } at(0, o.h - PR); for (let i = 1; i <= 8; i++) { const k = i / 8 * Math.PI / 2; at(PR * (1 - Math.cos(k)), o.h - PR + PR * Math.sin(k)); } return a; };
  const w = [], C = 3; // how far from a post a bend starts
  for (let k = 0; k < n - 1; k++) {
    const l = Math.hypot(o.posts[k + 1][0] - o.posts[k][0], o.posts[k + 1][1] - o.posts[k][1]), u0 = (k ? C : PR) / l, u1 = 1 - (k < n - 2 ? C : PR) / l;
    for (let i = k ? 0 : 1; i <= (k < n - 2 ? 12 : 11); i++) { const u = lerp(u0, u1, i / 12), q = wireSpot(o, k, u); if (!k) q[1] = lerp(o.h, q[1], Math.min(1, i / 3)); if (k === n - 2) q[1] = lerp(o.h, q[1], Math.min(1, (12 - i) / 3)); w.push(q); }
    if (k < n - 2) { const A = wireSpot(o, k, u1), l2 = Math.hypot(o.posts[k + 2][0] - o.posts[k + 1][0], o.posts[k + 2][1] - o.posts[k + 1][1]), B = [o.posts[k + 1][0], o.h + .1, o.posts[k + 1][1]], D = wireSpot(o, k + 1, C / l2); for (let i = 1; i < 8; i++) { const t = i / 8; w.push(A.map((v, j) => (1 - t) ** 2 * v + 2 * t * (1 - t) * B[j] + t * t * D[j])); } }
  }
  return [...half(o.posts[0], o.u), ...w, ...half(o.posts[n - 1], o.ue.map(v => -v)).reverse()];
}
// a closed rail: a rectangle with round corners (a circle when the corners are as big as it gets)
const loop = (x0, x1, z0, z1, r, y, n = 9) => { const pts = []; for (const [cx, cz, a0] of [[x1 - r, z1 - r, 0], [x1 - r, z0 + r, 1], [x0 + r, z0 + r, 2], [x0 + r, z1 - r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2, p = [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r], q = pts.at(-1); if (!q || Math.hypot(p[0] - q[0], p[2] - q[2]) > .05) pts.push(p); } if (Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][2] - pts.at(-1)[2]) > .05) pts.push([...pts[0]]); else pts[pts.length - 1] = [...pts[0]]; return { name: 'loop rail', loop: 1, pts }; };
const bar = (x, z0, z1, y = 1, o = {}) => ({ name: 'flat bar', pts: [[x, y, z0], [x, o.y1 ?? y, z1]], ...o });
const CRAILS = [
  bar(33, 50, 68), bar(29, 90, 104, 1.5, { y1: .9 }), bar(-30, 42, 60, 1), bar(-26, 104, 122, 1.4, { y1: .9 }),
  ...[10, -10].flatMap(x => [bar(x + (x > 0 ? -.5 : .5), 124, 142, .88, { thin: 1, name: 'ledge' }), bar(x + (x > 0 ? 3.5 : -3.5), 124, 142, .88, { thin: 1, name: 'ledge' })]), bar(0, 156, 170, 1),
  bar(-22, 156, 174, 1), bar(26, 120, 144, 1), bar(30, 152, 176, 1.1), bar(29, 200, 222, 1), bar(25, 218, 240, 1), bar(-29, 198, 220, 1), bar(-33, 216, 238, 1),
  bar(73, 194, 214, 1.1), bar(77, 208, 232, 1.1), bar(73, 226, 248, 1.1), bar(14, 276, 296, 1), bar(18, 292, 314, 1), bar(-14, 280, 300, 1), bar(-18, 296, 316, 1), bar(12, 320, 336, 1),
  bar(-72, 120, 146, 1), bar(-75, 262, 288, 1.1), bar(0, 340, 356, 1), bar(20, 358, 374, 1), bar(-18, 376, 394, 1), bar(12, 24, 38, 1),
  ...CLINES.map(o => ({ name: 'light post', wire: o, pts: runPts(o) })),
  loop(-10.6, 10.6, 266, 321, 4, 1), loop(-36.4, 36.4, 259.5, 336.8, 8, 1.1), // Crumbs Square, inner and outer
  loop(-16.5, 16.5, 118.7, 178.4, 5, 1), loop(-8.4, 8.4, 137.6, 154.4, 8.4, 1, 14), // the park, and the ring round its fountain
  loop(-16.2, 16.2, 196.8, 255.2, 3.2, 1), loop(-36.5, 36.5, 356, 399.5, 14, 1, 14), // the tower, Central Parm
].map(measure);
CRAILS.push({ name: 'coping', coping: 1, sg: 1 }, { name: 'coping', coping: -1, sg: -1 });
const CGEMS = [
  ...[['pause', 125], ['pause', 131], ['pause', 137]].map(([t, z]) => [t, 9.5, 1.9, z]), ...[128, 134, 140].map(z => ['slow', 13.5, 1.9, z]),
  ...[202, 209, 216].map(z => ['forward', 29, 2, z]), ...[221, 228, 235].map(z => ['forward', 25, 2, z]),
  ...[280, 286, 292].map(z => ['forward', 14, 2, z]), ...[284, 290, 296].map(z => ['slow', -14, 2, z]), ...[298, 304, 310].map(z => ['pause', 18, 2, z]), ...[300, 306, 312].map(z => ['pause', -18, 2, z]),
  ...[200, 208, 236, 244].map((z, i) => ['slow', 88, 7 + (i % 2) * 1.6, z]), ...[198, 204, 210].map(z => ['pause', 73, 2.1, z]),
  ...[124, 132, 140].map(z => ['forward', -72, 2, z]),
  ...[285, 291, 297].map(z => ['pause', 36.4, 2.1, z]), ...[285, 291, 297].map(z => ['slow', -36.4, 2.1, z]), ...[-6, 0, 6].map(x => ['forward', x, 2.1, 336.8]), ...[144, 150, 156].map(z => ['forward', 16.5, 2, z]), ...[140, 146, 152].map(z => ['pause', -16.5, 2, z]),
  ...[218, 224, 230].map(z => ['slow', 16.2, 2, z]), ...[218, 224, 230].map(z => ['pause', -16.2, 2, z]), ...[-6, 0, 6].map(x => ['slow', x, 2, 399.5]), ...[374, 380, 386].map(z => ['forward', 36.5, 2, z]), ...[344, 350].map(z => ['slow', 0, 2, z]), ['slow', 0, 2, 354],
].map(([type, x, y, z]) => ({ type, x, y, z }));
const CCHEESE = [wireSpot(CLINES[1], 1, .5), wireSpot(CLINES[2], 1, .5)].map(([x, y, z]) => ({ x, y: y + 1.1, z }));
const CCATS = [{ x0: -36, x1: -24, z: 79, sp: 3 }, { x0: 20, x1: 38, z: 148, sp: 3.5 }, { x0: -36, x1: -20, z: 190, sp: 3.5 }, { x0: 18, x1: 36, z: 262, sp: 4 }, { x0: -36, x1: -18, z: 344, sp: 4 }, { x0: -4, x1: 24, z: 400, sp: 3.5 }];
const CTRAPS = [[24, 108], [-32, 134], [32, 246], [-24, 250], [0, 262], [70, 180], [-70, 200], [26, 344]].map(([x, z]) => ({ x, z }));
// cat cops walk a beat between two points until they spot you
const COPS = [[-20, 110, -58, 110], [-2, 186, 36, 186], [22, 340, -22, 340], [36, 258, -36, 258], [-74, 170, -74, 250], [74, 280, 74, 350]].map(p => ({ p }));
// the eight slices of the level's pizza
const SLICES = [[33, 2.1, 60], [-39, 5.4, 51], [0, 3.4, 174], [0, 5.3, 288], wireSpot(CLINES[0], 0, .5).map((v, i) => v + (i === 1 ? 1.1 : 0)), [92, 6.2, 212], [-54, 5.4, 214], [-7, 5.4, 369]].map(([x, y, z]) => ({ x, y, z }));
const CITY = 'New Rat City';
/* ---------- five turfs, each with a warm-up that teaches a few moves and a score to beat ---------- */
const TURFS = [
  { id: 'stoop', name: 'Stoop Street', x0: 16, x1: 44, z0: 38, z1: 106, goal: 1000, at: [37, 57, -1.9], sign: [16.3, 7, 84, Math.PI / 2] },
  { id: 'banks', name: 'The Brick Banks', x0: -64, x1: -16, z0: 38, z1: 106, goal: 3000, at: [-31, 78, 0], sign: [-16.3, 7, 50, -Math.PI / 2] },
  { id: 'park', name: 'Washington Squeak Park', x0: -22, x1: 22, z0: 118, z1: 180, goal: 5000, at: [0, 134, Math.PI], sign: [0, 10.6, 171.4, Math.PI] },
  { id: 'river', name: 'The River Wall', x0: 64, x1: 97, z0: 190, z1: 262, goal: 6000, at: [68, 218, 1.6], sign: [64.3, 7, 226, Math.PI / 2] },
  { id: 'crumbs', name: 'Crumbs Square', x0: -42, x1: 42, z0: 256, z1: 338, goal: 12000, at: [0, 264, Math.PI], sign: [0, 13, 291.6, Math.PI] },
];
// the wizard rat, and his three practice rows of gems on the harbor street
const WIZ = { id: 'wiz', name: 'Gouda the Timewise', at: [25, 25.5, .6] }, WG0 = CGEMS.length;
[['slow', 36], ['pause', 30], ['forward', 24]].forEach(([type, z]) => [35, 41, 47].forEach(x => CGEMS.push({ type, x, y: 1.15, z })));
const spotOf = i => i === 'wiz' ? WIZ : TURFS[i];
/* ---------- the boss hill: a long street that drops away downhill ----------
   The rat always rolls towards +z, towards a camera that looks back up the hill, with the giant robot cat behind.
   The street itself is flat to the rules; the slope is only added to the picture. Five lanes, and every row leaves a way through. */
const BFIN = 2660, BSTART = 62, BX = 9.2, BLN = [-8, -4, 0, 4, 8], BSLOPE = .24;
const BK = { car: { w: 1.15, d: 2.5, h: 1.45 }, bar: { w: 1.72, d: .3, h: .8 }, cone: { w: .3, d: .3, h: .8 }, crate: { w: .75, d: .75, h: 1.2 }, hole: { w: .8, d: .8, h: 0 } };
const BOBS = [], BSOLIDS = [], BRAILS = [], BGEMS = [], BTRAPS = [], BCHEESE = [], BWARN = [], BFLOCKS = [];
{
  let n = 90210; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647, int = k => Math.floor(rnd() * k), mix = () => { const a = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ob = (k, l, z, dx = 0) => BOBS.push({ k, x: BLN[l] + dx, z }), gem = (type, l, z, y = 1.15) => BGEMS.push({ type, x: BLN[l], y, z });
  let g = 0; const next = () => ['slow', 'pause', 'forward'][g++ % 3];
  // each row puts its things on the road and says how much street it used
  const ROW = {
    cones: z => { const a = mix(); ob('cone', a[0], z); ob('cone', a[1], z + 2); ob('cone', a[2], z + 4); return 4; },
    car: z => { const a = mix(); ob('car', a[0], z); ob('cone', a[1], z); return 3; },
    cars2: z => { const a = mix(); ob('car', a[0], z); ob('car', a[1], z + 1); return 4; },
    cars3: z => { const f = int(4); for (let l = 0; l < 5; l++) if (l !== f && l !== f + 1) ob('car', l, z + (l % 2)); return 5; }, // two lanes side by side stay open
    bars2: z => { const a = int(4); ob('bar', a, z); ob('bar', a + 1, z); return 2; },
    bars3: z => { const a = int(3); for (let i = 0; i < 3; i++) ob('bar', a + i, z); return 2; },
    fence: z => { for (let l = 0; l < 5; l++) ob('bar', l, z); return 2; }, // all the way across: this one has to be jumped
    holes: z => { const a = mix(); ob('hole', a[0], z); ob('hole', a[1], z + 3); ob('hole', a[2], z + 1); return 4; },
    crates: z => { const a = mix(); for (let i = 0; i < 3; i++) ob('crate', a[i], z + i); return 4; },
    mix: z => { const a = mix(); ob('car', a[0], z); ob('car', a[1], z); ob('bar', a[2], z); ob('bar', a[3], z); return 4; },
    traps: z => { const a = mix(); for (let i = 0; i < 3; i++) BTRAPS.push({ x: BLN[a[i]], z: z + i * 2 }); return 5; },
    ramp: z => { const l = 1 + int(3), x = BLN[l]; BSOLIDS.push({ x0: x - 1.7, x1: x + 1.7, z0: z, z1: z + 7, h: 2, up: 'z+' }); for (const d of [-1, 0, 1]) ob('car', l + d, z + 12.5); gem(next(), l, z + 14, 4.4); return 18; },
    rail: z => { const l = 1 + int(3), len = 30 + int(3) * 6, x = BLN[l]; BRAILS.push({ name: 'hill rail', pts: [[x, .95, z], [x, .95, z + len]] }); ob('car', l - 1, z + 12); ob('car', l + 1, z + 24); if (l > 1) ob('hole', l - 2, z + 22); if (l < 3) ob('hole', l + 2, z + 12); gem(next(), l, z + len * .7, 1.95); return len; },
  };
  const script = ['cones', 'bars2', 'car', 'rail', 'bars3', 'cars2', 'ramp', 'holes', 'fence', 'crates', 'traps', 'mix', 'rail', 'cars3', 'fence', 'ramp'], pool = ['cars2', 'bars3', 'mix', 'rail', 'holes', 'fence', 'ramp', 'cars3', 'traps', 'crates', 'mix', 'fence', 'rail', 'cars3', 'bars2', 'ramp'];
  let z = 178, i = 0, last = 118; gem(next(), 2, 118); 
  while (z < BFIN - 55) {
    const k = script[i] || pool[(i * 7 + 3) % pool.length], used = ROW[k](z), gap = lerp(38, 29, (z - 178) / (BFIN - 233)); i++; z += used + gap;
    if (z - last > 118 && z < BFIN - 90) { last = z; gem(next(), int(5), z - gap * .45); }
    if (i % 5 === 2) BFLOCKS.push([BLN[int(5)] * .8, z - gap * .45, 6 + int(3) * 6]);
  }
  for (const t of [.42, .78]) { const q = lerp(BSTART, BFIN, t); let best = 0, bd = 0; for (let e = -40; e < 40; e += 2) { const d = Math.min(...BOBS.map(o => Math.abs(o.z - q - e)), ...BSOLIDS.map(o => Math.min(Math.abs(o.z0 - q - e), Math.abs(o.z1 - q - e))), ...BRAILS.map(r => q + e > r.pts[0][2] - 4 && q + e < r.pts[1][2] + 4 ? 0 : 99)); if (d > bd) { bd = d; best = e; } } BCHEESE.push({ x: BLN[int(5)], y: 1.5, z: q + best }); }
  BOBS.sort((a, b) => a.z - b.z); BRAILS.forEach(measure);
  // what the icons at the bottom of the screen say about each thing on the way
  for (const o of BOBS) BWARN.push({ k: o.k === 'car' ? 'block' : 'jump', x: o.x, z: o.z - BK[o.k].d }); for (const o of BTRAPS) BWARN.push({ k: 'jump', x: o.x, z: o.z, trap: 1 }); for (const o of BSOLIDS) BWARN.push({ k: 'ramp', x: (o.x0 + o.x1) / 2, z: o.z0 }); for (const r of BRAILS) BWARN.push({ k: 'rail', x: r.pts[0][0], z: r.pts[0][2] }); for (const o of BGEMS) if (o.y < 2) BWARN.push({ k: o.type, x: o.x, z: o.z, gem: BGEMS.indexOf(o) }); for (const o of BCHEESE) BWARN.push({ k: 'cheese', x: o.x, z: o.z, chz: BCHEESE.indexOf(o) });
  BWARN.sort((a, b) => a.z - b.z);
}

const MAPS = {
  boss: { W: 60, L: 3000, SOLIDS: BSOLIDS, RAILS: BRAILS, LINES: [], GEMS: BGEMS, CHEESE: BCHEESE, CATS: [], TRAPS: BTRAPS },
  drain: { W: 11, L: 280, SOLIDS, RAILS, LINES, GEMS, CHEESE, CATS, TRAPS },
  city: { W: 84, L: 1000, SOLIDS: CSOLIDS, RAILS: CRAILS, LINES: CLINES, GEMS: CGEMS, CHEESE: CCHEESE, CATS: CCATS, TRAPS: CTRAPS },
};
let MAP = 'drain'; const inCity = () => MAP === 'city', inBoss = () => MAP === 'boss', inDrain = () => MAP === 'drain', inPlace = () => !!MAPS[MAP].place, inTown = () => inCity() || inPlace(); // town: an open map with buildings and two ends
let EZ0 = CZ0, EZ1 = CZ1, CELLS = null, WET = null; // where the open map ends, which solids stand in each 8 m square of it, and where its water is
function setMap(m) {
  const o = MAPS[m]; MAP = m; ({ W, L, SOLIDS, RAILS, LINES, GEMS, CHEESE, CATS, TRAPS } = o); EZ0 = o.z0 ?? CZ0; EZ1 = o.z1 ?? CZ1; CELLS = o.cells || null; WET = o.wet || null; XL = W + R; SL = W + R * Math.PI / 2; SD = SL + 8; XD = XL + 8;
}

/* ---------- surface maths ---------- */
function surf(s) {
  const a = Math.abs(s), g = s < 0 ? -1 : 1;
  if (a <= W) return { x: s, y: 0, th: 0, g };
  if (a <= SL) { const th = (a - W) / R; return { x: g * (W + R * Math.sin(th)), y: R * (1 - Math.cos(th)), th, g }; }
  return { x: g * (XL + a - SL), y: R, th: 0, g };
}
const zone = s => { const a = Math.abs(s); return a <= W ? 'flat' : a <= SL ? 'ramp' : 'deck'; };
// the height of one solid at a point inside its box. f: a shape of its own (0 where it does not reach)
const topOf = (o, x, z, ex, ez) => o.f ? o.f(x, z) : o.h * Math.min(1, o.run ? Math.min(ex, ez) / o.run : o.runZ ? ez / o.runZ : o.up ? (o.up === 'x+' ? x - o.x0 : o.up === 'x-' ? o.x1 - x : o.up === 'z+' ? z - o.z0 : o.z1 - z) / (o.up[0] === 'x' ? o.x1 - o.x0 : o.z1 - o.z0) : 1);
const CELL = 8, cellAt = (x, z) => (Math.floor(z / CELL) + 20) * 64 + Math.floor(x / CELL) + 32, NONE = [];
function cellsOf(list) { const c = {}; for (const o of list) for (let i = Math.floor(o.z0 / CELL); i * CELL <= o.z1; i++) for (let j = Math.floor(o.x0 / CELL); j * CELL <= o.x1; j++) (c[(i + 20) * 64 + j + 32] ||= []).push(o); return c; }
const nearBy = (x, z) => CELLS ? CELLS[cellAt(x, z)] || NONE : SOLIDS, HEAD = 1.35; // HEAD: how much room the rat needs under a roof
function solidH(x, z) {
  let h = 0;
  for (const o of nearBy(x, z)) {
    const ex = Math.min(x - o.x0, o.x1 - x), ez = Math.min(z - o.z0, o.z1 - z);
    if (ex < 0 || ez < 0 || (o.lo !== undefined && ((S && S.p.y) || 0) + HEAD - .05 < o.lo)) continue; // lo: the underside of a roof or a bridge. Below it, it is not in the way
    h = Math.max(h, topOf(o, x, z, ex, ez));
  }
  return h;
}
// the lowest underside above a point, and whether a point is inside something: for jumps under a roof, and for the camera
function roofAt(x, z, y) { let c = 1e9; if (CELLS) for (const o of nearBy(x, z)) if (o.lo !== undefined && o.lo >= y && o.lo < c) { const ex = Math.min(x - o.x0, o.x1 - x), ez = Math.min(z - o.z0, o.z1 - z); if (ex >= 0 && ez >= 0 && topOf(o, x, z, ex, ez) > 0) c = o.lo; } return c; }
function inSolid(x, y, z, m = 0) { for (const o of nearBy(x, z)) { const ex = Math.min(x - o.x0, o.x1 - x) + m, ez = Math.min(z - o.z0, o.z1 - z) + m; if (ex < 0 || ez < 0 || (o.lo !== undefined && y < o.lo - m)) continue; const t = topOf(o, x, z, ex, ez); if (t > 0 && y < t + m) return true; } return false; }
function groundY(x, z) {
  const a = Math.abs(x);
  if (a <= W) return solidH(x, z);
  if (a < XL) return R * (1 - Math.sqrt(1 - ((a - W) / R) ** 2));
  return R;
}
function sFromX(x) {
  const a = Math.abs(x), g = x < 0 ? -1 : 1;
  if (a <= W) return x;
  if (a < XL) return g * (W + R * Math.asin((a - W) / R));
  return g * (SL + a - XL);
}
const wrapL = (d, l) => ((d % l) + l) % l;
function railAt(r, d) {
  d = r.loop ? wrapL(d, r.len) : clamp(d, 0, r.len);
  let i = 1; while (i < r.cum.length - 1 && r.cum[i] < d) i++;
  const a = r.pts[i - 1], b = r.pts[i], l = r.cum[i] - r.cum[i - 1], t = (d - r.cum[i - 1]) / l;
  return { p: a.map((v, k) => lerp(v, b[k], t)), t: a.map((v, k) => (b[k] - v) / l) };
}

/* ---------- game state ---------- */
let S, hist = [], phase = 'menu', best = 0, done = {};
let rec = null, film = null, bus = null;   // the recording being made, the one being watched, and where all sound goes through
try { best = +localStorage.getItem('skaterat.best') || 0; done = JSON.parse(localStorage.getItem('skaterat.goals') || '{}'); } catch {}
/* ---------- the player's rat: name, clothes and board ---------- */
const COLS = [['Cheese', '#ffc21a'], ['Orange', '#ff8a1f'], ['Red', '#ee4b2b'], ['Pink', '#ff7fb0'], ['Purple', '#7b4fc9'], ['Denim', '#2e6f9e'], ['Blue', '#1f6fe0'], ['Sky', '#6cc8f0'], ['Teal', '#0f8a8a'], ['Green', '#3fa34d'], ['Lime', '#b7dc3a'], ['White', '#fff6e4'], ['Gray', '#8b8f98'], ['Black', '#2b2833'], ['Gold', '#d9a520'], ['Coral', '#ff7f66'], ['Mint', '#a8e6c4'], ['Lavender', '#c3aef0'], ['Navy', '#23386b'], ['Brown', '#7a4a2b']];
const SKINS = [['Pink', '#f39a9d'], ['Peach', '#f7c09a'], ['Rose', '#d9607a'], ['Brown', '#8d5a4a'], ['Charcoal', '#4a4450'], ['Blue', '#7fb2e6'], ['Purple', '#a884dd'], ['Green', '#86c98a'], ['Gold', '#eebb3c'], ['Cream', '#f5e3c8']];
const FURS = [['Gray', '#8b7f86'], ['White', '#f1ebe2'], ['Black', '#46404c'], ['Brown', '#8a5f42'], ['Cinnamon', '#c47a45'], ['Cream', '#e8cfa4'], ['Blue gray', '#6f8499'], ['Pink', '#f7a6c4'], ['Purple', '#9a7bd0'], ['Teal', '#4fb3a9'], ['Green', '#7cc47f'], ['Gold', '#eebb3c'], ['Red', '#c9483a'], ['Orange', '#e8893b'], ['Mint', '#a8dcc4'], ['Lavender', '#c3b2e6']];
// each field: [key, label, choices]. A choice is a style name, or [name, color].
const TABS = [
  ['Characters', []],
  ['Fur', [['fur', 'Color', FURS], ['mark', 'Markings: pick as many as you like', ['None', 'Light snout', 'Eye patch', 'Rosy cheeks', 'Stripe', 'Freckles', 'Buck teeth', 'Whisker tuft'], 'many'], ['skin', 'Ears, nose, paws and tail', SKINS]]],
  ['Shirt', [['shirt', 'Style', ['Hoodie', 'T-shirt', 'Jersey', 'Tank top', 'Overalls', 'Varsity jacket', 'Puffer vest', 'No shirt']], ['shirtC', 'Color', COLS], ['print', 'Print', ['No print', 'Stripes', 'Plaid', 'Cheese', 'Bolt', 'Rat skull', 'Star', 'Heart', 'Paw', 'Rewind', 'Dots', 'Camo', 'Pizza', 'Flowers', 'Flames', 'Checkers', 'Name']], ['printC', 'Print and trim color', COLS]]],
  ['Pants', [['legs', 'Style', ['Long pants', 'Shorts', 'Track pants', 'Ripped jeans', 'Kilt']], ['pantsC', 'Pants', COLS], ['shoes', 'Shoe style', ['Sneakers', 'High tops', 'Rain boots', 'Bunny slippers', 'Wheat boots']], ['shoeC', 'Shoes', COLS]]],
  ['Hat', [['hat', 'Style', ['Backwards cap', 'Cap', 'Beanie', 'Bucket hat', 'Helmet', 'Propeller cap', 'Top hat', 'Crown', 'Cheese wedge', 'Cowboy hat', 'Wizard hat', 'Viking helmet', 'Pirate hat', 'Party hat', 'Chef hat', 'Headphones', 'Mohawk', 'Halo', 'Pizza hat', 'Liberty crown', 'Sombrero', 'Space helmet', 'Frog hat', 'Traffic cone', 'Beret', 'Santa hat', 'Flower crown', 'Ninja headband', 'Cat ears', 'Police cap', 'No hat']], ['hatC', 'Color', COLS]]],
  ['Glasses', [['specs', 'Style', ['No glasses', 'Shades', 'Round', '3D glasses', 'Goggles', 'Star shades', 'Heart shades', 'Pixel shades', 'Visor', 'Monocle', 'Pirate patch', 'Aviators', 'Ski goggles', 'Swirl specs']], ['specsC', 'Frame color', COLS]]],
  ['Extras', [['back', 'On your back', ['Nothing', 'Cape', 'Backpack', 'Wings', 'Rocket pack', 'Pizza box', 'Guitar', 'Turtle shell', 'Boombox', 'Shark fin']], ['backC', 'Back color', COLS], ['neck', 'Around your neck', ['Nothing', 'Bandana', 'Scarf', 'Chain', 'Bow tie', 'Medal', 'Gold rope', 'Hourglass', 'Flower lei', 'Bell collar', 'Cheese pendant']], ['neckC', 'Neck color', COLS], ['glove', 'Paws', ['Bare paws', 'Gloves', 'Fingerless gloves', 'Boxing gloves', 'Wristbands']], ['gloveC', 'Glove color', COLS], ['tail', 'Tail', ['Plain', 'Gold rings', 'Bow', 'Stripes', 'Fluffy']], ['tailC', 'Tail color', COLS]]],
  ['Board', [['ride', 'What your rat rides', ['Skateboard', 'Rollerblades']], ['bootC', 'Boots', COLS], ['cuffC', 'Liner and straps', COLS], ['frameC', 'Frames', [['Steel', '#8d9aa0'], ...COLS]], ['art', 'Graphic', ['Plain', 'Cheese', 'Flames', 'Checkers', 'Bolt', 'Rat skull', 'Sunburst', 'Stars', 'Hearts', 'Paws', 'Time gems', 'Waves', 'Dots', 'Camo', 'Rainbow', 'Galaxy', 'Taxi', 'Subway', 'Pizza', 'Racing stripes', 'Cat eyes', 'Skyline', 'Flowers', 'Name']], ['artC', 'Graphic color', COLS], ['deckC', 'Deck', COLS]]],
  ['Wheels', [['wheelC', 'Wheels', COLS], ['truckC', 'Trucks', [['Steel', '#8d9aa0'], ...COLS]], ['gripC', 'Grip tape', COLS]]],
];
const RAT0 = { ride: 'Skateboard', name: '', fur: '#8b7f86', mark: [], shirt: 'Hoodie', shirtC: '#ffc21a', print: 'No print', printC: '#ee4b2b', pantsC: '#2e6f9e', shoes: 'Sneakers', shoeC: '#fff6e4', hat: 'Backwards cap', hatC: '#ee4b2b', specs: 'No glasses', specsC: '#2b2833', art: 'Cheese', artC: '#ffc21a', deckC: '#ee4b2b', wheelC: '#fff6e4', gripC: '#2b2833', skin: '#f39a9d', legs: 'Long pants', back: 'Nothing', backC: '#ee4b2b', neck: 'Nothing', neckC: '#ee4b2b', glove: 'Bare paws', gloveC: '#fff6e4', truckC: '#8d9aa0', tail: 'Plain', tailC: '#ee4b2b', bootC: '#fff6e4', cuffC: '#ff7fb0', frameC: '#2b2833' };
// two rats live in this game: one starts on a skateboard, the other on rollerblades. Each keeps its own name and look.
const RAT02 = { ...RAT0, ride: 'Rollerblades', fur: '#c47a45', skin: '#f7c09a', mark: ['Light snout'], shirt: 'T-shirt', shirtC: '#0f8a8a', print: 'Bolt', printC: '#ffc21a', legs: 'Shorts', pantsC: '#7b4fc9', hat: 'Helmet', hatC: '#ff7fb0', specs: 'Shades', specsC: '#2b2833', glove: 'Wristbands', gloveC: '#ffc21a', wheelC: '#b7dc3a', cuffC: '#ff7fb0', frameC: '#0f8a8a' }, STOCK = [RAT0, RAT02];
const boardOnly = ['art', 'artC', 'deckC', 'truckC', 'gripC', 'shoes', 'shoeC'], bladeOnly = ['bootC', 'cuffC', 'frameC'];
const NAMEMAX = 12, cleanName = v => [...String(v).replace(/[^\p{L}\p{N} .'!-]/gu, '').replace(/ +/g, ' ').trimStart()].slice(0, NAMEMAX).join('');
const valOf = c => Array.isArray(c) ? c[1] : c;
// markings are a list, because a rat can have several. Rats saved with a single marking still load.
const marksOf = v => { const l = Array.isArray(v) ? v : [v]; return TABS[1][1][1][2].slice(1).filter(n => l.includes(n)); };
// the characters: the two rats the game comes with, then the ones the player made. Each keeps its own name and look, and is saved in the browser.
// A made character carries a number (`no`), which names it until the player does.
const RATKEY = ['skaterat.rat', 'skaterat.rat2'], CHARKEY = 'skaterat.chars', RATMAX = 30, RATS = STOCK.map(r => ({ ...r, mark: [...r.mark] })); let who = 0;
// a saved look is never trusted: only names and choices that exist in the closet are taken over
const wearSaved = (r, v) => { r.name = cleanName(v.name || ''); for (const [, fs] of TABS) for (const [k, , opts, many] of fs) if (many) r[k] = marksOf(v[k]); else if (opts.some(c => valOf(c) === v[k])) r[k] = v[k]; return r; };
const madeNo = n => { const used = RATS.map(r => r.no); if (Number.isInteger(n) && n > 2 && n < 1e6 && !used.includes(n)) return n; for (n = 3; used.includes(n);) n++; return n; };
RATS.forEach((r, i) => { try { const v = JSON.parse(localStorage.getItem(RATKEY[i]) || 'null'); if (v) wearSaved(r, v); } catch {} });
try { const l = JSON.parse(localStorage.getItem(CHARKEY) || '[]'); if (Array.isArray(l)) for (const v of l) if (v && typeof v === 'object' && RATS.length < RATMAX) RATS.push({ ...wearSaved({ ...RAT0, mark: [] }, v), no: madeNo(v.no) }); } catch {}
try { const n = +localStorage.getItem('skaterat.who'); if (RATS[n]) who = n; } catch {}
let RAT = RATS[who], ratsKept = true; // ratsKept: false when the browser refuses to store anything
const saveRat = (r = RAT) => { const i = RATS.indexOf(r); try { if (i === 0 || i === 1) localStorage.setItem(RATKEY[i], JSON.stringify(r)); else localStorage.setItem(CHARKEY, JSON.stringify(RATS.slice(2))); localStorage.setItem('skaterat.who', String(who)); ratsKept = true; } catch { ratsKept = false; } };
const blades = () => RAT.ride === 'Rollerblades', ratName = r => r.name.trim() || (r.no ? `Rat ${r.no}` : r.ride === 'Rollerblades' ? 'Rollerblader' : 'Skateboarder');
// obstacles the player can switch off. Lessons always have them, because some lessons are about them.
const OBST = [['cats', 'Robot cats and cops'], ['traps', 'Rat traps'], ['fan', 'The fan']], obst = { cats: 1, traps: 1, fan: 1 };
try { const v = JSON.parse(localStorage.getItem('skaterat.obst') || 'null'); if (v) for (const [k] of OBST) if (v[k] === 0) obst[k] = 0; } catch {}
// how much moves and flashes on the screen, and how hard the computer has to work. Nobody has to skate with a shaking camera: someone whose computer asks for less motion starts without
const GFX = [['shake', 'Camera shake', 'The camera shakes after a hard hit and at top speed', ['On', 'Off']], ['flash', 'Flashes', 'Flashes round the screen, blinking and flickering', ['On', 'Off']], ['low', 'Quality', 'Low is for slower computers: half the sparks and dust, fewer small details, a softer picture', ['Low', 'High']]], gfx = { shake: 1, flash: 1, low: 0 };
if (matchMedia('(prefers-reduced-motion: reduce)').matches) gfx.shake = gfx.flash = 0;
try { const v = JSON.parse(localStorage.getItem('skaterat.gfx') || 'null'); if (v) for (const k in gfx) if (v[k] === 0 || v[k] === 1) gfx[k] = v[k]; } catch {}
function setGfx(k, v) { gfx[k] = v ? 1 : 0; try { localStorage.setItem('skaterat.gfx', JSON.stringify(gfx)); } catch {} document.body.classList.toggle('calm', !gfx.flash); R3?.finer(); }
const has = k => film ? !!film.has[k] : k === 'fan' && !inDrain() ? false : !!tut || !!obst[k];
function setObst(k, on) {
  obst[k] = on ? 1 : 0; try { localStorage.setItem('skaterat.obst', JSON.stringify(obst)); } catch {}
  if (!on) return; // coming back in the middle of a run: a moment's grace, so nothing appears on top of the rat
  if (k === 'cats') S.cat.forEach(c => { if (!(c.down > 1.5)) { c.down = 1.5; c.broke = 1; } });
  if (k === 'traps') S.trap.forEach(c => { if (!(c.t > 1.5)) { c.t = 1.5; c.how = 'broken'; } });
  if (k === 'fan') S.fanDown = Math.max(S.fanDown, 1.5);
}
const goalsOn = () => GOALS.filter(g => done[g[0]] || !((g[0] === 'cats' || g[0] === 'fan') && !has(g[0])));
const store = () => { try { localStorage.setItem('skaterat.best', best); localStorage.setItem('skaterat.goals', JSON.stringify(done)); } catch {} };
/* ---------- pigeons ----------
   Small and large flocks stand about pecking. Skate into one and it bursts into the air, nearest birds first, and flies off; it comes back once
   you are far away. They never slow you down. A flock is only a clock and a direction in S, so Pause, Slow and Rewind work on it by themselves. */
//@include cleveland.js
const PIGEONS = {
  boss: BFLOCKS,
  drain: [[6, 34, 6], [-6, 100, 5], [0, 132, 26], [-6, 182, 6], [-2, 256, 22]],
  city: [[29, 66, 6], [8, 109, 28], [-24, 70, 5], [-38, 68, 14], [36, 31, 6], [-24, 31, 24], [0, 126, 26], [14, 146, 6], [-15, 160, 5], [28, 186, 6], [-30, 187, 20], [71, 150, 6], [72, 236, 7], [28, 262, 7], [-10, 262, 24], [2, 329, 30], [-26, 300, 6], [30, 342, 5], [4, 374, 8], [-3, 387, 26], [-22, 362, 6], [-70, 240, 6], [70, 320, 5], [32, 224, 5]],
};
const PCOL = [[1, 1, 1], [1, 1, 1], [.68, .7, .8], [3, 2.9, 2.7], [1.3, .95, .75], [1.12, 1.12, 1.15]], PTALL = .75, PGONE = 4.6, PBACK = 2.6;
const flockCache = {};
function flocks() { // where every bird stands: scattered round the middle, never in or right beside something solid
  if (flockCache[MAP]) return flockCache[MAP];
  return flockCache[MAP] = [...(PIGEONS[MAP] || MAPS[MAP].birds).map(([x, z, n], fi) => {
    let k = 0; const rnd = () => { k++; const v = Math.sin((fi + 1) * 127.1 + k * 311.7 + n * 7.3) * 43758.5453; return v - Math.floor(v); };
    const r = .75 * Math.sqrt(n) + .5, birds = [], clear = (a, b) => { for (const [e, f] of [[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6]]) if (solidH(a + e, wrap(b + f)) > 0 || (WET && WET(a + e, b + f))) return false; return true; };
    for (let t = 0; t < 900 && birds.length < n; t++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, sd = rnd(), h = rnd() * TAU, c = Math.floor(rnd() * PCOL.length); if (clear(bx, bz) && birds.every(q => Math.hypot(q.x - bx, q.z - bz) > .62)) birds.push({ x: bx, z: wrap(bz), sd, h, c, ox: bx - x, oz: bz - z }); }
    return { x, z, y: 0, r, birds };
  }), ...perches()];
}
// the ones that sit in a row up on a wire or a rail, away from the light posts and never on the jets of water
function perches() {
  const out = [], rnd = k => { const v = Math.sin(k * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); }; let nb = 0;
  RAILS.forEach((r, i) => {
    if (r.coping || r.jet || r.thin || r.len < 9) return; const o = r.wire, posts = o ? o.posts || [[o.x, o.z0], [o.x, o.z1]] : [];
    const at = o ? (r.len > 90 ? [.27, .5, .74] : [.42, .62]) : r.loop ? [.12, .45, .78] : nb++ % 3 === 1 ? [] : [.62];
    at.forEach((f, j) => {
      const k = i * 7 + j * 3 + 1, n = o ? [5, 13, 7, 3][(i + j) % 4] : 3 + (i + j) % 4, birds = []; let d = f * r.len - n * .45;
      for (let m = 0; m < n * 2 && birds.length < n; m++) { d += .58 + rnd(k + m * 1.7) ** 3 * 1.5; if (d < 1.2 || d > r.len - 1.2) continue; const { p, t } = railAt(r, d); if (Math.abs(t[1]) > .3 || posts.some(q => Math.hypot(q[0] - p[0], q[1] - p[2]) < 2.6)) continue;
        const sd = rnd(k * 3 + m), side = rnd(k * 5 + m) < .75 ? 1 : -1; birds.push({ x: p[0], z: wrap(p[2]), py: p[1] + (o ? .09 : .1), sd, h: Math.atan2(t[0], t[2]) + side * Math.PI / 2 + (sd - .5) * .7, c: Math.floor(rnd(k + m * 11) * PCOL.length), p }); }
      if (birds.length < 2) return; const mid = birds[birds.length >> 1], x = mid.x, z = mid.z, y = mid.py; let w = 0; for (const b of birds) { b.ox = b.x - x; b.oz = dz(b.z, z); w = Math.max(w, Math.hypot(b.ox, b.oz)); }
      out.push({ x, z, y, r: w, birds, rail: i });
    });
  });
  return out;
}
const flyAt = t => [t < .3 ? 27 * t * t : 2.43 + (t - .3) * 16.2, t < .25 ? 14 * t * t + 2 * t : 1.375 + (t - .25) * 9]; // how far and how high, t seconds after take-off
function fleeWay(f, a) { // the way out closest to where they want to go that has no wall in it
  const few = f.birds.filter((q, i) => i % Math.ceil(f.birds.length / 13) === 0 || i === f.birds.length - 1); let best = a, low = 1e9;
  for (let j = 0; j < 25; j++) { const o = (j % 2 ? 1 : -1) * Math.ceil(j / 2) * Math.PI / 12, cost = Math.abs(o) * .4; let bad = cost;
    for (const q of few) for (let t = .35; t < PGONE - .5 && bad < low; t += .11) { const w = birdPose(f, { t, a: a + o, x: q.x, z: q.z, b: 0, v: 20 }, q, 0); if (w && (solidH(w.x - .7, wrap(w.z)) > w.y || solidH(w.x + .7, wrap(w.z)) > w.y)) bad += 1; }
    if (bad < low) { low = bad; best = a + o; } if (low === cost) break; }
  return best;
}
function stepPigeons(wd, go = wd > 0) {
  if (!go || !S.flk) return; const p = S.p, F = S.flk.length ? flocks() : [], sp = p.st === 'grind' ? p.rv : Math.hypot(p.vz, p.st === 'ground' ? p.vs : p.vx);
  S.flk.forEach((o, i) => { const f = F[i], dx = p.x - f.x, zz = dz(p.z, f.z), d = Math.hypot(dx, zz);
    if (o.b > 0) { o.b = Math.max(0, o.b - wd); return; }
    if (o.t >= 0) { o.t += wd; if (o.t > 18 && d > 45 && !(duo && Math.hypot(duo.ps[1 - duo.i].S.p.x - f.x, dz(duo.ps[1 - duo.i].S.p.z, f.z)) < 45)) { o.t = -1; o.b = PBACK; } return; }
    const up = f.rail !== undefined, reach = up ? 3.2 + sp * .34 : 1.7 + sp * .15; if (d > f.r + reach + 1 || (!up && p.y > 3.2) || !f.birds.some(q => Math.hypot(p.x - q.x, up ? p.y - q.py : 0, dz(p.z, q.z)) < reach)) return;
    const g = p.st === 'grind' && p.tan, vx = g ? g[0] : p.st === 'ground' ? p.vs : p.vx, go = sp > 2 ? Math.atan2(vx, g ? g[2] : p.vz) : Math.atan2(-dx, -zz); // off ahead of you, a little to the side you are not on
    o.t = 0; o.v = sp; o.x = p.x; o.z = p.z; o.a = fleeWay(f, go + (i % 2 ? 1 : -1) * (up ? 1.1 : .3)); emit('pigeons', { n: f.birds.length, x: f.x, z: f.z });
  });
}
// one bird right now: x, y, z, heading, pitch, bank, wing angle (null when folded), head bob, size. Null when it is out of sight
function birdPose(f, o, q, wt) {
  const y0 = q.py || 0, up = f.rail !== undefined;
  if (o.b > 0) { const u = 1 - o.b / PBACK, k = 1 - u, dir = o.a + (q.sd - .5) * .5, d = k * 20, y = y0 + Math.pow(k, 1.5) * 13; return { x: q.x + Math.sin(dir) * d, y, z: q.z + Math.cos(dir) * d, h: dir + Math.PI, pt: u > .8 ? -.5 : .2, bk: 0, w: Math.sin(wt * 30 + q.sd * 20) * .9 + .2, hd: 0, s: Math.min(1, u * 5) }; }
  const late = o.t >= 0 ? Math.hypot(q.x - o.x, dz(q.z, o.z)) * (up ? .2 / Math.max(o.v || 0, 10) : .02) + q.sd * (up ? .04 : .09) : 0, t = o.t - late;
  if (o.t < 0 || t < 0) { // pecking, looking up, and a short walk now and then
    const c = wt * (.5 + q.sd * .35) + q.sd * 40, ph = c % 1, n = Math.floor(c), k = (Math.sin(n * 12.9 + q.sd * 78) * 43758.5) % 1, peck = Math.abs(k) < .6 && o.t < 0 ? Math.max(0, Math.sin(ph * TAU * 2)) : 0, st = Math.sin(wt * .35 + q.sd * 30), wk = up ? 0 : .22 * st;
    return { x: q.x + Math.sin(q.h) * wk, y: y0, z: q.z + Math.cos(q.h) * wk, h: q.h + Math.sin(wt * .4 + q.sd * 50) * (up ? .15 : .5), pt: peck * (up ? .2 : .45), bk: 0, w: null, hd: peck, s: 1 };
  }
  if (t > PGONE) return null;
  const a = o.a + (q.sd - .5) * .35, [d, y] = flyAt(up && t < .3 ? t + t * (.3 - t) * 4 : t), k = 1 + t * .26, e = Math.min(1, t * 8), sp = 1 + (q.sd - .5) * .22;
  return { x: f.x + q.ox * k + Math.sin(a) * d * sp, y: y0 + y * (1 + ((q.sd * 7) % 1 - .5) * .3), z: f.z + q.oz * k + Math.cos(a) * d * sp, h: q.h + angDiff(a, q.h) * e, pt: -.75 + Math.min(.5, t * .35), bk: Math.sin(t * 2 + q.sd * 9) * .25, w: Math.sin((t + q.sd) * (t < 1.2 ? 58 : 40)) * (t < 1.2 ? 1.15 : .8) + .2, hd: 0, s: Math.min(1, (PGONE - t) / 1.2) };
}
let tut = null;               // the lesson being played, if any
/* ---------- two players ----------
   Every rule below is written for one rat. With two players each has an own copy of the names in `mine`, and sw(i) swaps them in:
   whatever runs until the next swap happens to that player. The things in WORLD are one and the same for both. */
let duo = null, own = true;    // own: this step also moves the level on (only the first player's step does)
const WORLD = ['gem', 'cat', 'loose', 'chz', 'trap', 'fanDown', 'cops', 'flk', 'fan', 'wt'], worldOf = s => Object.fromEntries(WORLD.map(k => [k, s[k]])), storyOn = () => inCity() && !tut && !duo;
const lasts = k => duo ? Math.max(S.pw[k], duo.ps[1 - duo.i].S.pw[k]) : S.pw[k], flow = () => lasts('pause') > 0 ? 0 : lasts('slow') > 0 ? T.slowScale : 1; // Pause and Slow work on the level, so they count for both
const fresh = () => ({
  p: { st: 'ground', s: 0, z: 2, x: 0, y: 0, vs: 0, vz: 9, vx: 0, vy: 0, vert: 0, vy0: 0, spin: 0, charge: 0, pop: 0, air: 0,
       flip: 0, flipKind: 0, grab: 0, grabKind: 0, manual: 0, ff: 0, fd: 0, b: 0, bv: 0, rail: -1, rd: 0, rdir: 1, rv: 0, railCd: 0, link: 0, needRevert: 0, revT: 0, safe: 0, up: 0, push: 0, slide: 0, latch: 0, lx: 0, ly: 0, gt: 0, tc: 0 },
  combo: null, tray: [], ch: { slow: 0, pause: 0, forward: 0 }, pw: { slow: 0, pause: 0, forward: 0 }, clock: T.run, left: T.runMax - T.run, score: 0, rush: 0,
  reps: {}, gem: GEMS.map(() => 0), cat: CATS.map((c, i) => ({ x: lerp(c.x0, c.x1, (i * .37) % 1), d: 1, down: 0 })), loose: [], big: 0, chz: CHEESE.map(() => 0), trap: TRAPS.map(() => ({ t: 0, how: '' })), fanDown: 0, cops: inCity() ? freshCops() : [], bs: inBoss() ? freshBoss() : null, bt: null, won: null, flk: tut ? [] : flocks().map(() => ({ t: -1, a: 0, x: 0, z: 0, b: 0 })), fan: 0, wt: 0, cats: 0, t: 0,
});
S = fresh();

let view = { a: 0, free: 0 };     // camera heading; the stick steers relative to it
let events = [];              // consumed by the renderer and sound each frame
const emit = (type, data) => { events.push({ type, ...data }); if (rec) recNote(type, data); };

/* ---------- input ---------- */
let down = {}, hit = {}, rel = {};
// Bindings: KEYS is action -> key code, PAD (below) is action -> controller button. Each key or button belongs to one action only.
// Fixed, and never offered for an action: arrows (move), Esc and P (pause), N (skip lesson), Enter (choose in menus).
const KEYS0 = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', jump: 'Space', flip: 'KeyJ', grab: 'KeyL', grind: 'KeyI', manual: 'KeyK', shift: 'ShiftLeft', rewind: 'KeyR', power: 'KeyT', slow: 'KeyQ', pause: 'KeyE', forward: 'KeyF' };
const PAD0 = { jump: 0, grab: 1, flip: 2, grind: 3, power: 4, manual: 7, shift: 6, rewind: 5, start: 9 };
const ACTS = { up: 'Skate up', left: 'Skate left', down: 'Skate down', right: 'Skate right', jump: 'Ollie', flip: 'Push and flip (with jump: Pop Shove-it)', grab: 'Fingerflip and grab (with revert: Varial Fingerflip)', grind: 'Ground revert, lip tricks, wall rides, grind and jump between rails', manual: 'Manual', shift: 'Revert and upper deck', rewind: 'Rewind', slow: 'Slow', pause: 'Pause time', forward: 'Fast Forward', power: 'Stop time and pick a power', start: 'Pause menu' };
const ARROWS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
const canon = c => c === 'ShiftRight' ? 'ShiftLeft' : c, keyOk = c => /^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal)|Space|ShiftLeft|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Comma|Period|Slash|Backslash|Backquote|IntlBackslash)$/.test(c) && c !== 'KeyP' && c !== 'KeyN';
const inOk = v => Number.isInteger(v) ? v >= 0 && v < 40 : !!v && [v.a, v.base, v.s].every(Number.isFinite), stdOk = v => Number.isInteger(v) && v >= 0 && v < 17 && ![8, 9, 12, 13, 14, 15].includes(v);
// a saved set counts only if every action has its own button; otherwise the defaults come back
const sane = (v, def, ok) => { const ks = Object.keys(def); return v && ks.every(k => ok(v[k], k)) && new Set(ks.map(k => JSON.stringify(v[k]))).size === ks.length ? Object.fromEntries(ks.map(k => [k, v[k]])) : { ...def }; };
let BINDS = {}; try { BINDS = JSON.parse(localStorage.getItem('skaterat.controls') || '{}') || {}; localStorage.removeItem('skaterat.pad'); } catch {}
// keys saved before the power picker existed keep working: the new action takes T, or the first free key
if (BINDS.keys && typeof BINDS.keys === 'object' && !BINDS.keys.power) BINDS.keys.power = ['T', 'G', 'C', 'V', 'B', 'X', 'Z', 'H', 'Y', 'U', 'M', 'O', 'Q', 'E', 'F', 'R'].map(c => 'Key' + c).find(c => !Object.values(BINDS.keys).includes(c));
let KEYS = sane(BINDS.keys, KEYS0, c => typeof c === 'string' && keyOk(c)), KL = BINDS.labels && typeof BINDS.labels === 'object' ? BINDS.labels : {};
// Manual moved from LT to RT, and revert / upper deck from RT to LT. Sets saved before that follow, unless the player had moved either one.
if (!(BINDS.v >= 2)) { for (const s of [BINDS.std, BINDS.other]) if (s && s.manual === 6 && s.shift === 7) { s.manual = 7; s.shift = 6; } BINDS.v = 2; }
// controllers with the standard layout and the others keep separate sets, because their button numbers differ
const PADSET = { std: sane(BINDS.std, PAD0, (v, k) => k === 'start' ? v === 9 : stdOk(v)), other: sane(BINDS.other, PAD0, inOk) };
const saveBinds = () => { try { localStorage.setItem('skaterat.controls', JSON.stringify({ v: 2, keys: KEYS, labels: KL, std: PADSET.std, other: PADSET.other })); } catch {} };
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const kname = c => c === 'Space' ? 'Space' : c === 'ShiftLeft' ? 'Shift' : typeof KL[c] === 'string' && KL[c] ? KL[c].slice(0, 6) : c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ');
let KMAP = {}; const remapKeys = () => { KMAP = { ...ARROWS }; for (const a in KEYS) KMAP[KEYS[a]] = a; }; remapKeys();
const actOf = c => KMAP[canon(c)];
let frozen = false, picked = {}; // time stands still while the power button is held
let stickX = 0, stickY = 0, lookX = 0, lookY = 0, look3 = 0;      // controller stick, right and up positive
const press = k => {
  if (k === 'jump' && down.power) k = 'rec'; // with the power button held, jump starts and stops a recording
  if (!down[k]) {
    if (down.power && !frozen && OTHERS.includes(k)) solo = false;
    hit[k] = S.t; // only the manual button starts a manual, never the stick
  }
  down[k] = true;
}, release = k => { if (k === 'jump' && down.rec) k = 'rec'; if (down[k]) rel[k] = S.t; down[k] = false; };
addEventListener('keydown', e => {
  if (bind) { e.preventDefault(); if (e.code === 'Escape') endBind('Nothing changed.'); else if (bind.d === 'keys' && !e.repeat) bindKey(e); return; }
  if (film) return filmKey(e, true); if (!bind && camKey(e, true)) return;
  if (duo && phase !== 'menu') return keyDuo(e);
  if (card === 'two' && phase === 'menu' && e.code === 'Space' && !e.repeat && takeSeat('keys')) return void e.preventDefault();
  const typing = e.target?.tagName === 'INPUT'; const k = typing ? null : actOf(e.code); if (k || typing) device('keys');
  if (phase === 'menu') {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
    if (a && !(typing && a[0])) { e.preventDefault(); moveFocus(...a); }
    if (typing && e.code === 'Enter') { e.preventDefault(); $('tabs').querySelector('.on').focus(); }
    if (e.code === 'Escape' && card && (atHome() || ['custom', 'tapes', 'moves', 'places'].includes(card))) closeCard();
  }
  if (phase === 'talk') { if (e.code === 'Enter' || e.code === 'Escape' || k === 'jump' || k === 'flip' || k === 'grind') { e.preventDefault(); if (!e.repeat) nextTalk(e.code === 'Escape'); } return; }
  if (phase === 'play' || phase === 'rewind') { if (k) { e.preventDefault(); if (!e.repeat) press(k); } if (e.code === 'KeyN' && tut && !e.repeat) skipLesson(); if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) openMenu('Paused', 'Take a breath. Your run is waiting.', 'Keep skating'); }
});
addEventListener('keyup', e => { if (film) return filmKey(e, false); camKey(e, false); const k = actOf(e.code), i = duo ? duo.dev.indexOf('keys') : -1; if (k) { if (i >= 0) as(i, () => release(k)); else if (!duo) release(k); } });
addEventListener('visibilitychange', () => { if (document.hidden) tape?.(''); });
addEventListener('blur', () => { camHeld.Minus = camHeld.Equal = 0; if (duo) { if (phase !== 'menu' && duo.dev.includes('keys')) openMenu('Paused', 'Take a breath, both of you.', 'Keep skating'); return; } for (const k in down) down[k] = false; if (phase === 'play' && using === 'keys') openMenu('Paused', 'Take a breath. Your run is waiting.', 'Keep skating'); });
const took = (k, buf = .14) => { if (hit[k] !== undefined && S.t - hit[k] <= buf) { delete hit[k]; return true; } return false; };
// analog when the stick is in use, digital otherwise: + is left / + is up
const flipIn = () => S.bs ? -1 : 1, turnIn = () => (stickX ? -stickX : (down.left ? 1 : 0) - (down.right ? 1 : 0)) * flipIn();
const pitchIn = () => (stickY ? stickY : (down.up ? 1 : 0) - (down.down ? 1 : 0)) * flipIn();
const dirIdx = () => down.up ? 1 : down.down ? 2 : down.left ? 3 : down.right ? 4 : 0;

/* ---------- controller ----------
   Actions are bound to controller inputs in PAD. An input is a button number, or {a, base, s} for an axis.
   Default is the standard layout: 0 bottom, 1 right, 2 left, 3 top, 4 LB, 5 RB, 6 LT, 7 RT, 9 Start, 12-15 d-pad. */
let PAD = PADSET.std, padWas = {}, padId = null, padBlocked = false, using = 'keys', bind = null;
const BTN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start'], isStd = () => PAD === PADSET.std, bname = v => typeof v !== 'number' ? `Axis ${v.a + 1}${v.s < 0 ? '-' : ''}` : (isStd() && (BTN[v] || ['L3', 'R3', 'Up', 'Down', 'Left', 'Right', 'Home'][v - 10])) || 'Button ' + (v + 1), btn = a => bname(PAD[a]);
const key = a => using === 'keys' ? kname(KEYS[a]) : a === 'slow' ? `${btn('power')} + ${btn('flip')}` : a === 'pause' ? `${btn('power')} + ${btn('grind')}` : a === 'forward' ? `${btn('power')} + ${btn('grab')}` : btn(a);
function device(d) { if (using !== d) { using = d; document.body.classList.toggle('pad', d === 'pad'); } }
function pads() { try { return [...navigator.getGamepads()].filter(g => g && g.connected); } catch { padBlocked = true; return []; } }
const readIn = (g, b) => typeof b === 'number' ? !!(g.buttons[b] && (g.buttons[b].pressed || g.buttons[b].value > .4)) : (g.axes[b.a] - b.base) * b.s > .6;
const dead = v => { const a = Math.abs(v); return a < .18 ? 0 : Math.sign(v) * Math.min(1, (a - .18) / .74); };
let padObj = null, padSkip = false, padOwn = {}; // 1: pressed as a trick, 2: pressed as a time power
// controller in the menus: step to the nearest button in that direction
function moveFocus(x, y) {
  if (y && card === 'moves' && $('mvtabs').contains(document.activeElement)) { const l = $('mvlist'), was = l.scrollTop; l.scrollTop += y * 130; if (y > 0 || l.scrollTop !== was) return; } // up and down read the move list first
  const all = [...$(!film ? 'menu' : film.ask ? 'fmask' : 'film').querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetParent && !(film && b.id === 'fmname')), cur = document.activeElement, from = all.includes(cur) ? cur.getBoundingClientRect() : null;
  if (!from) return void all[0]?.focus();
  if (x) { const b = all[all.indexOf(cur) + x]; if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); } return; } // sideways walks through them in reading order
  const cx = r => r.left + r.width / 2, cy = r => r.top + r.height / 2; let best2 = null, bd = 1e9;
  for (const b of all) { if (b === cur) continue; const r = b.getBoundingClientRect(), dx = cx(r) - cx(from), dy = cy(r) - cy(from), al = dx * x + dy * y, ac = Math.abs(dx * y) + Math.abs(dy * x); if (al < 6) continue; const d = al + ac * 2.5; if (d < bd) { bd = d; best2 = b; } }
  if (best2) { best2.focus(); best2.scrollIntoView({ block: 'nearest' }); }
}
function pollPad() {
  if (bind && performance.now() > bind.till) endBind('Nothing changed.');
  if (duo && phase !== 'menu') return pollDuo();
  const all = pads(); if (card === 'two') checkSeats(all); if (!all.length) { if (film) film.pad = null; if (padObj) { padObj = null; if (bind?.d === 'pad') endBind(); stickX = stickY = lookX = lookY = look3 = 0; for (const k in padWas) if (padWas[k]) release(k); padWas = {}; padUI(); if (phase === 'play' && using === 'pad') openMenu('Paused', 'Your controller disconnected.', 'Keep skating'); } return; }
  // the pad touched last wins, so a ghost device in slot 0 can't block the real one
  const live = all.find(g => g.buttons.some(b => b.pressed) || Math.abs(g.axes[0]) > .5 || Math.abs(g.axes[1]) > .5);
  const g = all.find(q => q.index === (live || padObj || all[0]).index) || all[0];
  if (!padObj || padObj.index !== g.index || padObj.mapping !== g.mapping) { if (bind) endBind(); padObj = g; PAD = g.mapping === 'standard' ? PADSET.std : PADSET.other; padUI(); drawControls(); } padObj = g;
  if (live) device('pad');
  if (duo && live && !duo.dev.includes(live.index)) { const i = duo.dev.findIndex(d => d !== 'keys' && !all.some(q => q.index === d)); if (i >= 0) duo.dev[i] = live.index; } // another controller steps in for one that is gone
  if (bind) return bindStep(g);
  readPad(g);
}
function readPad(g) {
  if (film) return filmPad(g);
  const now = {}; let x = g.axes[0] || 0, y = g.axes[1] || 0;
  if (g.mapping === 'standard') { const b = i => g.buttons[i]?.pressed ? 1 : 0; x = b(15) - b(14) || x; y = b(13) - b(12) || y; }
  else if (g.axes.length > 9 && Math.abs(g.axes[9]) <= 1.01) { const h = Math.round((g.axes[9] + 1) * 3.5); x = [0, 1, 1, 1, 0, -1, -1, -1][h] || x; y = [-1, -1, 0, 1, 1, 1, 0, -1][h] || y; }
  stickX = dead(x); stickY = -dead(y); { const std = g.mapping === 'standard'; lookX = std ? dead(g.axes[2] || 0) : 0; lookY = std ? -dead(g.axes[3] || 0) : 0; const c = std && !!g.buttons[11]?.pressed && !Object.values(PAD).includes(11); if (c && !look3) look3 = 1; else if (!c && look3) { if (look3 === 1 && phase === 'play') camHome(); look3 = 0; } }
  now.left = stickX < -.5; now.right = stickX > .5; now.up = stickY > .55; now.down = stickY < -.55;
  const mod = readIn(g, PAD.power), st = {}; for (const a of ['jump', 'flip', 'grab', 'grind', 'manual', 'shift', 'rewind', 'start']) st[a] = readIn(g, PAD[a]);
  for (const a of ['flip', 'grind', 'grab', 'jump']) padOwn[a] = !st[a] ? 0 : padOwn[a] || (mod ? 2 : 1);
  now.power = mod; now.slow = padOwn.flip === 2; now.pause = padOwn.grind === 2; now.forward = padOwn.grab === 2; now.start = st.start;
  now.jump = padOwn.jump === 1; now.rec = padOwn.jump === 2; now.flip = padOwn.flip === 1; now.grind = padOwn.grind === 1; now.grab = padOwn.grab === 1; now.manual = st.manual; now.shift = st.shift; now.rewind = st.rewind;
  // menus always answer to the same buttons, whatever the actions are set to: A picks, B goes back, LB and RB switch tabs
  const raw = i => !!g.buttons[i]?.pressed; now.m_ok = raw(0); now.m_back = raw(1); now.m_l = raw(4); now.m_r = raw(5);
  if (phase === 'menu') {
    if (card === 'custom') {
      if (Math.abs(lookX) > .1) turn += lookX * .045;
      if ((now.start && !padWas.start) || (now.m_back && !padWas.m_back)) { padWas = now; return closeCustom(); }
      if (now.m_r && !padWas.m_r) setTab(tab + 1); if (now.m_l && !padWas.m_l) setTab(tab - 1);
      const f = document.activeElement; if (now.m_ok && !padWas.m_ok && !(f.tagName === 'BUTTON' && $('custom').contains(f))) { padWas = now; return void ($('osk')?.querySelector('button') || $('tabs').querySelector('.on')).focus(); }
    }
    if (card === 'controls') showPressed(st, g);
    if (card === 'moves') { if (Math.abs(lookY) > .15) $('mvlist').scrollTop -= lookY * 14; if (now.m_r && !padWas.m_r) moveTab(1); if (now.m_l && !padWas.m_l) moveTab(-1); }
    if (card === 'two' && ((now.m_ok && !padWas.m_ok) || (now.start && !padWas.start))) { if (takeSeat(g.index)) { padWas = now; return; } if (now.start) { padWas = now; if (!$('dgo').disabled) $('dgo').click(); return; } }
    if (now.m_back && !padWas.m_back && (card === 'tapes' || card === 'moves' || card === 'places' || (atHome() && (card === 'lessons' || card === 'obst' || card === 'two')))) { padWas = now; return closeCard(); }
    if (now.start && !padWas.start) { padWas = now; if (!$('play').disabled) $('play').click(); return; }
    if (now.m_ok && !padWas.m_ok) { padWas = now; const f = document.activeElement; if (f && f.tagName === 'BUTTON' && $('menu').contains(f)) f.click(); else if (!$('play').disabled) $('play').click(); return; }
    for (const [k, x, y] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (now[k] && !padWas[k]) moveFocus(x, y);
  } else {
    if (phase === 'talk') { talkPad(now); padWas = now; return; }
    if (tut && g.mapping === 'standard' && g.buttons[8]?.pressed && !padSkip) skipLesson(); if (duo && g.mapping === 'standard' && g.buttons[8]?.pressed && !padSkip) reunite(); padSkip = !!g.buttons[8]?.pressed;
    if (now.start && !padWas.start) { openMenu('Paused', duo ? 'Take a breath, both of you.' : 'Take a breath. Your run is waiting.', 'Keep skating'); padWas = now; return; }
    for (const k in now) { if (k === 'start' || k.startsWith('m_')) continue; if (now[k] && !padWas[k]) press(k); if (!now[k] && padWas[k]) release(k); }
  }
  padWas = now;
}
function rumble(ms, strong, weak) { if (using === 'pad') padObj?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); }
// on the Controls card, name what the pressed buttons do, so a mixed-up controller is easy to spot
let pressedWas = '', hush = false; // hush: keep the last message up until every button is let go
function showPressed(st, g) {
  const on = Object.keys(PAD0).filter(a => a === 'power' ? readIn(g, PAD.power) : st[a]), t = on.length ? `${on.map(btn).join(' + ')}: ${on.map(a => act(a)).join(', ')}` : g.buttons.some((b, i) => b.pressed && (i < 12 || g.mapping !== 'standard')) ? 'That button does nothing yet.' : '';
  if (hush) { if (g.buttons.some(b => b.pressed)) return; hush = false; }
  if (t && t !== pressedWas) $('padst').textContent = t; pressedWas = t;
}
function padUI() {
  $('padst').textContent = padBlocked ? 'This page is not allowed to read controllers here.' : padObj ? `Connected: ${padObj.id.replace(/\(.*$/, '').trim() || 'controller'}. Press a button to see what it does.` : 'Press any button on your controller to connect it.';
}
/* the controls table: every button and key can be set on its own */
const ROWS = [[['jump'], ['jump'], 'Ollie: hold longer to jump higher, on rails too. On the ground you also gain speed while you crouch'], [['flip'], ['flip'], 'Push for speed; flip trick in the air; switch grinds on a rail. Together with jump, on the ground or in the air: a Pop Shove-it'], [['grab'], ['grab'], 'Fingerflip on flat ground. With ground revert: a Varial Fingerflip on flat ground, an upside-down stall on the half pipe. Grab in the air; 360 above the half pipe; flip the board on a rail'], [['grind'], ['grind'], 'Ground revert: smashes cats and the fan, swaps manuals. At the top of the half pipe: lip tricks, with a direction to pick one. In the air beside a wall: ride along it. While grinding: jump to a rail close by'], [['manual'], ['manual'], 'Manual; press again for a nose manual'], [['shift'], ['shift'], 'Revert as you land; hold it up the ramp to reach the upper deck. Pushing forward again in the air does that too'], [['rewind'], ['rewind'], 'Rewind: hold to go back up to 7 seconds'], [['power'], ['power', 'slow', 'pause', 'forward'], ''], [null, ['up', 'left', 'down', 'right'], 'Skate, spin and balance; the arrow keys work too'], [['start'], null, 'Pause menu (always)']];
function drawControls() {
  const f = document.activeElement?.dataset, cell = (d, a) => `<button class="bk${bind && bind.d === d && bind.a === a ? ' wait' : ''}" data-d="${d}" data-a="${a}" aria-label="${act(a)}, ${d === 'pad' ? 'controller' : 'keyboard'}: ${esc(d === 'pad' ? btn(a) : kname(KEYS[a]))}. Change">${bind && bind.d === d && bind.a === a ? '...' : esc(d === 'pad' ? btn(a) : kname(KEYS[a]))}</button>`;
  $('ctab').innerHTML = ROWS.map(([p, k, t]) => `<tr><td>${!p ? '<kbd>Stick</kbd>' : p[0] === 'start' && isStd() ? '<kbd>Start</kbd>' : p.map(a => cell('pad', a)).join('')}</td><td>${k ? k.map(a => cell('keys', a)).join('') : '<kbd>P</kbd> <kbd>Esc</kbd>'}</td><td>${t ? rt(t) : `Hold by itself to stop time and see your powers, or press it together with ${esc(btn('flip'))}, ${esc(btn('grind'))} or ${esc(btn('grab'))} to use Slow, Pause or Fast Forward without stopping. On the keyboard, hold ${esc(kname(KEYS.power))}, or press ${esc(kname(KEYS.slow))}, ${esc(kname(KEYS.pause))} or ${esc(kname(KEYS.forward))}`}</td></tr>${p?.[0] === 'power' ? `<tr><td><kbd>${esc(btn('power'))}</kbd> + <kbd>${esc(btn('jump'))}</kbd></td><td><kbd>${esc(kname(KEYS.power))}</kbd> + <kbd>${esc(kname(KEYS.jump))}</kbd></td><td>Start and stop a recording. Anything you rewind is left out of it. Watch it and make clips under Recordings</td></tr>` : ''}`).join('') + `<tr><td><kbd>Right stick</kbd></td><td><kbd>-</kbd> <kbd>=</kbd></td><td>Camera: left and right turn it, up and down zoom. Press the stick in and move it to tilt, click it to reset. Mouse: wheel zooms, drag turns and tilts. The 0 key resets</td></tr>`;
  $('ctab').querySelectorAll('button').forEach(b => b.onclick = () => startBind(b.dataset.d, b.dataset.a));
  if (f?.a) $('ctab').querySelector(`[data-d="${f.d}"][data-a="${f.a}"]`)?.focus();
}
function startBind(d, a) {
  if (bind && bind.d === d && bind.a === a) return endBind('Nothing changed.');
  bind = null; if (d === 'pad' && !padObj) { drawControls(); $('padst').textContent = 'Press any button on your controller first, then pick the one to change.'; return; }
  bind = { d, a, held: true, base: null, till: performance.now() + 10000 }; drawControls();
  $('padst').textContent = `Press the new ${d === 'pad' ? 'button' : 'key'} for ${act(a)}. ${d === 'pad' && a !== 'start' ? 'Start or Esc' : 'Esc'} cancels.`;
}
function endBind(msg) { if (!bind) return; bind = null; hush = true; padWas = { start: true, m_ok: true, m_back: true, m_l: true, m_r: true }; drawControls(); padUI(); if (msg) $('padst').textContent = msg; }
// the action that already had this button takes over the old one, so nothing is doubled and nothing is left without a button
function setBind(val, name) {
  const { d, a } = bind, set = d === 'pad' ? PAD : KEYS, same = v => JSON.stringify(v) === JSON.stringify(val), other = Object.keys(set).find(k => k !== a && same(set[k])), old = set[a];
  if (same(old)) return endBind(`${act(a)} is already on ${name}.`);
  set[a] = val; if (other) set[other] = old; remapKeys(); saveBinds();
  endBind(`${act(a)} is now on ${name}.${other ? ` ${act(other)} moved to ${d === 'pad' ? btn(other) : kname(KEYS[other])}.` : ''}`);
}
function bindKey(e) {
  const c = canon(e.code), lab = e.key && e.key.length === 1 && e.key !== ' ' ? e.key.toUpperCase() : '';
  if (!keyOk(c) || ['Minus', 'Equal', 'Digit0'].includes(c)) { $('padst').textContent = `${c === 'KeyP' ? 'P always pauses' : c === 'KeyN' ? 'N always skips a lesson' : c === 'Enter' ? 'Enter always picks things in menus' : ['Minus', 'Equal', 'Digit0'].includes(c) ? 'That key moves the camera' : ARROWS[c] ? 'The arrow keys always skate' : "That key can't be used"}. Try another key for ${act(bind.a)}.`; bind.till = performance.now() + 10000; return; }
  if (lab) KL[c] = lab; setBind(c, kname(c));
}
function bindStep(g) {
  const b = bind;
  b.base ||= [...g.axes]; const any = g.buttons.findIndex(q => q.pressed || q.value > .6), ax = isStd() ? -1 : g.axes.findIndex((v, i) => i > 1 && i !== 9 && Math.abs(v - b.base[i]) > .7);
  if (any < 0 && ax < 0) { b.held = false; return; } if (b.held) return; b.held = true;
  if (b.d === 'keys') { if (any === 1 || any === 9) endBind('Nothing changed.'); else $('padst').textContent = `Press a key on the keyboard for ${act(b.a)}. B cancels.`; return; }
  if (isStd() && any === 9) return endBind('Nothing changed.');
  if (isStd() && !stdOk(any)) { $('padst').textContent = `${any === 8 ? 'Back always skips a lesson' : 'The D-pad always skates'}. Try another button for ${act(b.a)}.`; b.till = performance.now() + 10000; return; }
  const val = any >= 0 ? any : { a: ax, base: b.base[ax], s: Math.sign(g.axes[ax] - b.base[ax]) }; setBind(val, bname(val));
}
function resetControls() {
  bind = null; hush = true; KEYS = { ...KEYS0 }; KL = {}; const std = isStd(); PADSET.std = { ...PAD0 }; PADSET.other = { ...PAD0 }; PAD = std ? PADSET.std : PADSET.other;
  remapKeys(); saveBinds(); drawControls(); if (card !== 'controls') showCard('controls'); $('padst').textContent = 'All controls are back to the defaults.';
}

/* ---------- combos, gems, powers ---------- */
const FLIPS = [['Kickflip', 100], ['Impossible', 180], ['Tail Shove-it', 140], ['Heelflip', 110], ['Whisker Flip', 160]];
const GRABS = [['Cheese Grab', 150], ['Nose Grab', 160], ['Tail Grab', 160], ['Melon', 170], ['Indy', 170]];
const GRINDS = [['50-50', 100], ['Nosegrind', 140], ['5-0', 130], ['Smith', 160], ['Feeble', 160], ['Boardslide', 150], ['Noseslide', 170], ['Tailslide', 170], ['Crooked', 190]];
// tricks at the edge of the half pipe, in the order the trick button steps through
const LIPS = [['Rock to Fakie', 200], ['Tail Stall', 250], ['Axle Stall', 250], ['Rock and Roll', 300], ['Nose Stall', 300], ['Disaster', 400], ['Frontside Smith', 400], ['Blunt', 500]];
// which one a held direction picks. Riding up with the stick forward counts as no direction, so eight directions reach all eight
const LDIR = { '0,0': 0, '1,0': 0, '-1,0': 1, '0,-1': 4, '0,1': 2, '1,-1': 3, '1,1': 5, '-1,-1': 6, '-1,1': 7 }, lipDir = () => LDIR[`${(down.up ? 1 : 0) - (down.down ? 1 : 0)},${(down.right ? 1 : 0) - (down.left ? 1 : 0)}`];
// upside down on the edge: grab and ground revert together on the way up. They follow the ordinary edge tricks in the list.
const NLIP = LIPS.length, INV = [['Headplant', 500], ['Handplant', 450], ['Sad Plant', 500], ['Eggplant', 550], ['Andrecht', 600]]; LIPS.push(...INV);
const gname = p => p.dark ? (p.gk === 5 ? 'Darkslide' : `Dark ${GRINDS[p.gk][0]}`) : GRINDS[p.gk][0];
const GNEXT = [2, 3, 1, 4, 5, 6, 7, 8, 0]; // order the trick button steps through
// The same buttons do the same kind of trick on rollerblades. Each skateboard trick has its rollerblade twin, worth the same.
const BLADE = {
  Wallride: 'Wall Roll', 'Wallie Jump': 'Wall Kick',
  Kickflip: 'Shifty', Impossible: 'Front Flip', 'Tail Shove-it': 'Backflip', Heelflip: 'Flatspin', 'Whisker Flip': 'Misty Flip',
  'Cheese Grab': 'Safety Grab', 'Nose Grab': 'Rocket Air', 'Tail Grab': 'Japan Air', Melon: 'Mute Grab', Indy: 'Liu Kang',
  Fingerflip: 'Cartwheel', 'Varial Fingerflip': 'Barani', 'Ground Revert': 'Cess Slide', 'Pop Shove-it': 'Heel Click', Manual: 'Heel Manual', 'Nose Manual': 'Toe Manual',
  '50-50': 'Frontside Grind', Nosegrind: 'Makio', '5-0': 'Soul Grind', Smith: 'Mizou', Feeble: 'Acid Soul', Boardslide: 'Royale', Noseslide: 'Unity', Tailslide: 'Torque Soul', Crooked: 'Backslide',
  'Dark 50-50': 'Backside Grind', 'Dark Nosegrind': 'Fishbrain', 'Dark 5-0': 'Topside Soul', 'Dark Smith': 'Sweatstance', 'Dark Feeble': 'Topside Acid', Darkslide: 'Backside Royale', 'Dark Noseslide': 'Savannah', 'Dark Tailslide': 'Soyale', 'Dark Crooked': 'Fastslide',
  'Rock to Fakie': 'Frontside Stall', 'Tail Stall': 'Soul Stall', 'Axle Stall': 'Acid Stall', 'Rock and Roll': 'Makio Stall', 'Nose Stall': 'Mizou Stall', Disaster: 'Royale Stall', 'Frontside Smith': 'Unity Stall', Blunt: 'Fishbrain Stall',
  Headplant: 'Invert', Handplant: 'Spider', Andrecht: 'Hand Spin',
};
const tn = (n, turning) => !blades() ? n : turning && n === 'Ground Revert' ? 'Manual Spin' : n.startsWith('Coping ') ? 'Coping ' + tn(n.slice(7)) : BLADE[n] || n.replace(/^(\d+) Ollie$/, '$1 Spin');
// the same sentences for a rat on rollerblades: jumps instead of ollies, pushes instead of kicks, and the names of its own tricks
const RW = [[/flip the board on a rail/, 'turn the grind over on a rail'], [/Varial Fingerflip/g, 'Barani'], [/Fingerflip/g, 'Cartwheel'], [/fingerflip/g, 'cartwheel'], [/Ground Revert/g, 'Cess Slide'], [/Ground revert/g, 'Cess slide'], [/ground revert/g, 'cess slide'], [/Pop Shove-it/g, 'Heel Click'], [/Nose Manual/g, 'Toe Manual'], [/nose manual/g, 'toe manual'],
  [/an ollie/g, 'a jump'], [/Ollie/g, 'Jump'], [/ollie/g, 'jump'], [/\bKick\b/g, 'Push'], [/\bkicks\b/g, 'pushes'], [/\bkick\b/g, 'push'], [/(on|off) your board/g, '$1 your feet']];
const rt = s => blades() ? RW.reduce((t, [a, b]) => t.replace(a, b), s) : s, act = a => rt(ACTS[a]);
const inCombo = () => S.combo || (S.combo = { pts: 0, mult: 0, names: [], t: 0, pow: {} });
function trick(name, pts, mult = 1) {
  const c = inCombo(), n = S.reps[name] || 0, f = T.repeat[Math.min(n, 4)];
  S.reps[name] = n + 1; c.pts += pts * f; c.mult += mult; c.names.push(tn(name, S.p.manual)); c.f = f;
  emit('trick', { name });
}
const goal = id => { if (!done[id] && !tut && !duo && inDrain()) { done[id] = 1; store(); emit('goal', { name: GOALS.find(g => g[0] === id)[1] }); } };
const chargeCount = () => POWERS.reduce((n, k) => n + S.ch[k], 0);
function addTime(sec) { const a = Math.min(sec, S.left); S.clock += a; S.left -= a; }
function bank() {
  const c = S.combo; if (!c) return; fives();
  const total = Math.round(c.pts * Math.max(1, c.mult)); S.combo = null; S.score += total; S.top = Math.max(S.top || 0, total); S.long = Math.max(S.long || 0, c.names.length);
  S.rush = Math.min(1, S.rush + total / 9000);
  let gained = inBoss() ? bossBank(total) : '';
  for (const type of POWERS) {
    const n = S.tray.filter(g => g === type).length;
    if (n >= 3) {
      const add = Math.min(n === 4 ? 2 : 1, T.maxCharges - chargeCount());
      S.ch[type] += add; S.tray = S.tray.filter(g => g !== type);
      gained = add ? `${PNAME[type]}${add > 1 ? ' x2' : ''} banked` : 'Powers full';
      if (add) addTime(T.gemTime * add);
      emit('charge', { power: type });
    }
  }
  if (S.tray.length === 4) { S.score += 1000; S.tray = []; gained = 'Mixed gems: +1,000'; }
  emit('bank', { total, gained, tg: c.tg || 0, tm: c.tm || 0, hi: c.hi || 0 }); if (storyOn()) storyBank(total);
  if (S.score >= 15000) goal('s1');
  if (S.score >= 60000) goal('s2');
}
// every time the multiplier passes another five, the combo bursts
function fives() { const c = S.combo; if (!c) return; const n = Math.floor(c.mult / 5 + .001); if (n > (c.five || 0)) { c.five = n; emit('five', { n: n * 5 }); if (S.bs && !S.bs.won) { S.bs.stun = Math.max(S.bs.stun, .8); } } }
function takeGem(type) {
  if (inBoss()) { if (chargeCount() < T.maxCharges) S.ch[type]++; S.score += 100; emit('gem', { power: type }); emit('ready', { power: type }); return; } S.tray.push(type); if (S.tray.length > 4) S.tray.shift(); emit('gem', { power: type }); }
const canUse = k => (S.ch[k] > 0 || S.big > 0) && !(S.pw[k] > 0);
// Pressed together with any other button, the power button only does its combo and time keeps running.
const OTHERS = ['jump', 'flip', 'grab', 'grind', 'manual', 'shift', 'rewind', 'slow', 'pause', 'forward', 'rec']; let holdT = -1, solo = true;
// Holding the power button by itself stops everything: the rat, the city, both clocks and running powers. Only the three powers answer.
function freeze(dt) {
  if (hit.rec !== undefined) { delete hit.rec; if (phase === 'play') recToggle(); }
  const held = phase === 'play' && !!down.power && S.p.st !== 'bail';
  if (!held) { holdT = -1; solo = true; } else if (!frozen) { holdT = holdT < 0 ? 0 : holdT + dt; if (OTHERS.some(k => down[k])) solo = false; }
  const on = held && (frozen || (solo && holdT >= T.soloWait));
  if (on && !frozen) { frozen = true; picked = {}; for (const k of POWERS) if (hit[k] !== undefined && S.t - hit[k] > .14) delete hit[k]; emit('freeze'); }
  if (!on && frozen) { // a button only tapped while time stood still does nothing afterwards
    frozen = false; for (const k in hit) if (!down[k] && hit[k] === S.t) { delete hit[k]; delete rel[k]; }
    if (phase === 'play') emit('unfreeze');
  }
  if (frozen) for (const k of POWERS) if (took(k)) { picked[k] = canUse(k) ? 1 : -1; usePower(k); }
  return frozen;
}
function usePower(k) {
  if (!canUse(k)) { emit('nope'); return; }
  if (!(S.big > 0)) S.ch[k]--; // free while the cheese lasts
  S.pw[k] = T[k + 'Dur'] * (S.rush >= 1 ? 2 : 1);
  if (S.combo && !S.combo.pow[k]) { S.combo.pow[k] = 1; S.combo.mult += 1; S.combo.names.push(PNAME[k]); }
  if (k === 'forward') shove();
  emit('power', { power: k });
}
// Fast Forward always shoves the rat forward, whatever it is doing: rolling, standing still, in the air, on a rail or balancing on the edge of the half pipe
const ffUp = v => Math.max(v * T.ffSpeed, v + T.ffKick, T.ffMin);
const openTo = (x, z, y, a) => { for (let d = .8; d < 8; d += .8) if (solidH(x + Math.sin(a) * d, wrap(z + Math.cos(a) * d)) > y + .5) return false; return true; };
function shove() {
  const p = S.p; p.skid = p.slide = 0;
  if (p.st === 'grind' || p.st === 'wall') { p.rv = ffUp(p.rv); return; }
  if (p.st === 'lip') { dropIn(p.lg); p.vs = -p.lg * T.ffMin; p.vz *= T.ffSpeed; return; }
  if (p.hop) { p.hop.v = ffUp(p.hop.v); return; }
  if (p.vert) { p.vz *= T.ffSpeed; if (p.vy > 0) p.vy = Math.min(T.airTop, Math.max(p.vy * 1.3, p.vy + 5)); return; } // above the half pipe: higher. The push goes on as soon as the wheels touch
  const v = p.st === 'air' ? 'vx' : 'vs', sp = Math.hypot(p[v], p.vz), mv = moveIn(); let a = Math.atan2(p[v], p.vz);
  if (sp < 4 && !S.bs) { if (mv.m > .3) a = mv.a; if (Math.abs(p.x) < W) for (const d of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) if (openTo(p.x, p.z, p.y, a + d)) { a += d; break; } } // from a standstill: where the stick points, or where the rat is facing, but never straight into a wall
  const n = ffUp(sp); p[v] = Math.sin(a) * n; p.vz = Math.cos(a) * n;
}

/* ---------- bails and rewind ---------- */
function bail(why) {
  const p = S.p; if (p.st === 'bail' || p.safe > 0 || S.big > 0) return false;
  if (p.st !== 'ground') { p.vs = p.vx; }
  view.free = 0; p.bump = 0; p.st = 'bail'; p.br = 1 + Math.floor(Math.random() * 1e6); p.bt = 0; p.vert = 0; p.manual = 0; p.why = why; delete hit.rewind;
  if (p.vy > 3) p.vy = 3;
  p.bf = Math.sign(p.vz || 1); if (/wall|housing|fan|cat/.test(why)) { p.vs *= -.35; p.vz *= -.35; p.vy = 0; } // knocked back off whatever was hit
  emit('bail', { why }); return true;
}
// Running straight into something that stands still: no fall. The rat bonks into it, is knocked back a step and stays on its feet.
// (kx, kz) is the way it is knocked, ba the way it keeps looking. For the first moment it can't steer.
const BUMPT = .95, BLOCK = .4, bumped = p => p.bump > BUMPT - BLOCK;
function bump(vx, vz, kx, kz, quiet) {
  const p = S.p, v = Math.hypot(vx, vz), a = v > .1 ? Math.atan2(vx, vz) : Math.atan2(-kx, -kz); if (p.st === 'bail' || bumped(p)) return;
  if (p.st === 'grind' || p.st === 'lip') Object.assign(p, { st: 'air', air: 0, vy: 0, vert: 0, dark: 0, railCd: .6, spin: 0 });
  Object.assign(p, { bump: BUMPT, bk: clamp((v - 2) / 18, .3, 1), ba: a, kx, kz, bat: S.t, manual: 0, gt: 0, ff: 0, vf: 0, skid: 0, slide: 0, push: 0, plan: 0, latch: 0, up: 0, hop: null });
  p.vx = p.vs = Math.sin(a) * .05; p.vz = Math.cos(a) * .05; if (p.st === 'ground') p.link = Math.max(p.link, .3); if (S.pw.forward > 0) S.pw.forward = .001;
  emit('bump', { k: p.bk, x: p.x - kx * .8, y: p.y, z: p.z - kz * .8 });
}
const direct = (v, sp) => v > (S.t - (S.p.bat ?? -9) < 2 ? 9 : 5) && v > sp * .55;
// one moment of being knocked back: quick at first, and never through or off anything
function knock(dt) {
  const p = S.p, t = BUMPT - p.bump, v = (2.5 + 5 * p.bk) * Math.exp(-t * 7) * dt, ns = (p.st === 'ground' ? p.s : p.x) + p.kx * v, nz = wrap(p.z + p.kz * v);
  if (p.st === 'air') { if (Math.abs(ns) < W && solidH(ns, nz) <= p.y + .1) { p.x = ns; p.z = nz; } return; }
  if (zone(ns) !== zone(p.s) || Math.abs(ns) > SD - .8) return; const q = surf(ns), y = zone(ns) === 'flat' ? solidH(q.x, nz) : q.y; if (Math.abs(y - p.y) > .3) return; p.s = ns; p.x = q.x; p.y = y; p.z = nz;
}
// Rewind restores saved moments, newest first. Everything goes back together: rat, clock, gems, powers and score.
// Only the last 7 seconds are kept, and rewinding uses them up until you skate on and record more.
let rw = null;
const SNAPS = 30, snap = () => { if (!duo) return structuredClone(S); const q = { ...S }; for (const k of WORLD) delete q[k]; return structuredClone(q); };
const back = s => duo ? { ...s, ...worldOf(S) } : s; // with two players only this rat goes back; the level they share stays as it is
function startRewind() {
  while (hist.length && S.t - hist[0].t > T.rewindMax) hist.shift(); // clock time, so a bail inside the window counts too
  if (hist.length < 2) { emit('nope'); return; }
  const last = hist.length - 1; let i;
  if (S.p.st === 'bail') {          // a tap after a bail goes back to a steady moment about 3 seconds earlier
    i = Math.max(0, last - T.rewindBack * SNAPS);
    while (i > 0 && !['ground', 'grind', 'lip', 'wall'].includes(hist[i].p.st)) i--;
  } else i = Math.max(0, last - Math.round(.5 * SNAPS));
  rw = { pos: last, must: i, score: S.score, t: S.t }; phase = 'rewind'; emit('rewind');
}
function stepRewind(dt) {
  rw.pos = Math.max(0, rw.pos - SNAPS * T.rewindRate * dt);
  if (rw.pos > rw.must || (down.rewind && rw.pos > 0)) S = back(hist[Math.floor(rw.pos)]); else endRewind();
}
function endRewind() {
  const i = Math.floor(rw.pos), lost = rw.score - hist[i].score, sec = rw.t - hist[i].t;
  S = back(structuredClone(hist[i])); hist.length = i + 1; rw = null; phase = 'play';
  if (duo) duo.took = duo.took.filter(q => { if (q.who !== duo.i || q.t <= S.t) return true; q.from[q.n] = 0; return false; }); // gems picked up in that time come back
  Object.assign(S.p, { b: 0, bv: 0, safe: .7, charge: 0 }); for (const o of [hit, rel]) for (const k in o) delete o[k];
  tick = 0; recCut(); emit('rewound', { lost, sec });
}
function giveUp() {
  const p = S.p, c = S.tray; if (S.bs?.caught) return bossEnd(false);
  S.loose = (duo ? S.loose.slice(-4) : []).concat(c.map((type, i) => ({ type, x: clamp(p.x, -W + 2, W - 2) + (i - 1.5) * 1.6, y: 1, z: wrap(p.z + 7 + (i % 2) * 2), t: 5 })));
  S.tray = []; S.combo = null; S.rush = 0;
  p.s = clamp(sFromX(p.x), -W + 1.5, W - 1.5);
  if (inBoss()) { p.s = clamp(p.x, -BX + 1, BX - 1); for (let i = 0; i < 60 && bossBlocked(p.s, p.z); i++) p.z += .5; } else clearSpot(p);
  Object.assign(p, { st: 'ground', x: p.s, y: 0, vs: 0, vz: S.bs ? 13 : (p.bf || 1) * 7, vx: 0, vy: 0, spin: 0, flip: 0, grab: 0, link: 0, needRevert: 0, safe: 1, charge: 0 });
  emit('up');
}
// the nearest place with nothing standing on it
function clearSpot(p) {
  if (inTown()) { find: for (let q = 0; q < 60; q += .75) for (let a = 0; a < 12; a++) { const x = p.s + Math.sin(a / 12 * TAU) * q, z = p.z + Math.cos(a / 12 * TAU) * q; if (Math.abs(x) < W - 1 && z > EZ0 + 1.5 && z < EZ1 - 1.5 && !(WET && WET(x, z)) && [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]].every(([i, j]) => solidH(x + i, z + j) <= 0)) { p.s = x; p.z = z; break find; } } }
  else while (solidH(p.s, p.z) > 0) p.z = wrap(p.z + 1);
}

/* ---------- movement ---------- */
// the longer jump is held, the higher it goes
const jumpV = c => lerp(S.bs ? 7.4 : T.jumpMin, T.jumpMax, clamp(c / T.chargeTime, 0, 1)), popV = c => lerp(T.popMin, T.popMax, clamp(c / T.chargeTime, 0, 1));
const ffK = () => S.pw.forward > 0 ? T.ffSpeed : 1;
// crouched down for a jump the rat gains speed, the deeper the crouch the more: less and less toward the top speed of the kicks, and hardly any from a standstill
const topV = () => (S.bs ? 25 : T.pushMax) * ffK(), tuckA = (v, top) => T.tuck * clamp(S.p.charge / T.tuckIn, 0, 1) * clamp(v / T.cruise, 0, 1) * clamp((top - v) / (top - T.cruise), 0, 1);
// where the stick points on the ground, relative to the camera
function moveIn() { const l = turnIn(), u = pitchIn(), m = Math.min(1, Math.hypot(l, u)); return { m, l, u, a: view.a + Math.atan2(l, u) }; }
/* the player's own camera: view.z is how far it is moved in or out (as a logarithm, one for each camera), view.t tilts it up or down.
   Right stick up and down zooms, pressed in it tilts, a click puts it back. Mouse wheel and drag, or - and =, do the same. */
const ZIN = Math.log(.4), ZIN2 = Math.log(.62), ZOUT = Math.log(2.4), camHeld = {}; let camDirty = false;
const zoomBy = d => { view.z[camV] = clamp(view.z[camV] + d, camV ? ZIN2 : ZIN, ZOUT); camDirty = true; }, tiltBy = d => { view.t = clamp(view.t + d, -.4, 1.05); camDirty = true; };
// an angle picked by hand stays for half a minute, or until a crash, a click on the right stick or an air off the half pipe
const HOLD = 30;
function camHome() { view.z[camV] = 0; view.t = 0; view.free = 0; view.home = 1; seen.camB = 9; camDirty = true; }
function camLook(dt) {
  const y = Math.abs(lookY) > .25 && Math.abs(lookY) > Math.abs(lookX) * .9 ? lookY : 0, k = using === 'keys' || !duo ? (camHeld.Equal ? 1 : 0) - (camHeld.Minus ? 1 : 0) : 0;
  if (y && look3) { look3 = 2; tiltBy(y * 1.3 * dt); } else if (y || k) zoomBy(-(y || k) * 1.5 * dt);
  else if (camDirty && !duo) { camDirty = false; seen.cam = 1; try { localStorage.setItem('skaterat.zoom', JSON.stringify([...view.z, view.t])); } catch {} }
}
const savedZoom = () => { try { const v = JSON.parse(localStorage.getItem('skaterat.zoom')); if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) return { z: [clamp(v[0], ZIN, ZOUT), clamp(v[1], ZIN2, ZOUT)], t: clamp(v[2], -.4, 1.05) }; } catch {} return { z: [0, 0], t: 0 }; };
// returns true when the key was a camera key; keys the player gave to an action stay with that action
function camKey(e, on) {
  if (!['Minus', 'Equal', 'Digit0'].includes(e.code) || actOf(e.code) || e.ctrlKey || e.metaKey) return false; if (!on) { camHeld[e.code] = 0; return false; }
  if (phase !== 'play' || (duo && !duo.dev.includes('keys'))) return false; e.preventDefault(); if (e.code === 'Digit0') { if (!e.repeat) duo ? as(duo.dev.indexOf('keys'), camHome) : camHome(); } else camHeld[e.code] = 1; return true;
}
{ let drag = null; const mine2 = (x, f) => duo ? as(x > innerWidth / 2 ? 1 : 0, f) : f(), can = () => phase === 'play' && !film;
  addEventListener('wheel', e => { if (!can() || e.ctrlKey) return; e.preventDefault(); const d = clamp(e.deltaY * (e.deltaMode ? 33 : 1), -150, 150); mine2(e.clientX, () => zoomBy(d * .0016)); }, { passive: false });
  addEventListener('pointerdown', e => { if (can() && !e.target.closest?.('button,input,a')) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.clientX }; });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!can()) { drag = null; return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; mine2(drag.at, () => { if (!S.bs) { view.a += dx * .006; if (dx) { view.free = HOLD; view.home = 0; view.hand = 1; } } if (dy) tiltBy(dy * .005); }); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; }); }
function camTip(dt) { if (!duo && !tut && phase === 'play' && !S.bs && view.free > 0 && view.free < HOLD - 1.5 && (seen.camB || 0) < 4) { seen.camB = (seen.camB || 0) + dt; return using === 'pad' ? 'Click the right stick to put the camera behind your rat again' : 'Press 0 to put the camera behind your rat again'; } if (seen.cam || duo || tut || phase !== 'play' || S.combo || S.bs || S.t < 14 || S.p.st !== 'ground') return ''; if ((seen.camT = (seen.camT || 0) + dt) > 5) seen.cam = 1; return using === 'pad' ? 'Right stick up or down zooms the camera' : 'Mouse wheel zooms the camera, drag to look around'; }
Object.assign(view, savedZoom());
function stepView(dt) {
  const p = S.p, f = surf(p.s); view.free = Math.max(0, view.free - dt); if (S.bs) { view.a = view.free = 0; return; }
  if (lookX && !(Math.abs(lookY) > Math.abs(lookX) * 1.6)) { view.a -= lookX * 2.8 * dt; view.free = HOLD; view.home = 0; view.hand = 1; return; }
  // an air off the half pipe takes the camera along whatever angle was picked before; only turning it during that air keeps it
  const pipe = p.vert && p.st === 'air'; if (!pipe || p.air < .03) view.hand = 0;
  if (p.st === 'bail' || view.free > 0 && !(pipe && !view.hand && p.vy < .62 * (p.vy0 || 0))) { view.dr = 0; return; }
  // coming back down above the half pipe: swing round to the way the rat will roll in, in time for the landing, and stay with it down the ramp
  if (p.vert && p.st === 'air') {
    view.dr = p.vy < .62 * (p.vy0 || 0) ? 1 : 0; if (!view.dr) return; view.home = view.free = 0;
    const g = T.gAir * (S.pw.slow > 0 ? .5 : 1), v = Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - R))), left = (p.vy + v) / g, d = angDiff(Math.atan2(-p.vert * Math.max(v, 4), p.vz), view.a);
    view.a += clamp(d * dt / Math.max(left - .1 - .22 * (p.vy0 || 0) / g, .12), -5.5 * dt, 5.5 * dt); return;
  }
  if (view.dr) {
    if (p.st === 'ground' && zone(p.s) === 'ramp' && p.vs * f.g < 0 && p.y > R * .3) { view.a += angDiff(Math.atan2(p.vs, p.vz), view.a) * (1 - Math.exp(-dt * 6)); return; }
    view.dr = 0;
  }
  if (p.vert) return;
  if (view.home > 0) { view.home -= dt; const q = p.st === 'grind' && p.tan ? Math.atan2(p.tan[0] * p.rdir, p.tan[2] * p.rdir) : Math.atan2(p.st === 'ground' ? p.vs : p.vx, p.vz); view.a += angDiff(q, view.a) * (1 - Math.exp(-dt * 7)); return; }
  const t = p.tan || [0, 0, 1], vx = p.st === 'ground' ? p.vs * Math.cos(f.th) : p.st === 'grind' ? t[0] * p.rv : p.vx, vz = p.st === 'grind' ? t[2] * p.rv : p.vz, sp = Math.hypot(vx, vz);
  // skating towards the camera leaves it where it is, so holding the stick back keeps going that way
  const back = !p.manual && p.st === 'ground' && pitchIn() < -.35 ? 0 : 1;
  if (sp > 1.5) view.a += angDiff(Math.atan2(vx, vz), view.a) * (1 - Math.exp(-dt * (camV ? 3 : 2.1) * back * Math.min(1, sp / 8)));
}
// how far the stick is pushed toward the upper deck, seen the way the camera stood when the rat left the edge (it swings round during the air)
const toDeck = p => { const l = turnIn(), u = pitchIn(); return Math.min(1, Math.hypot(l, u)) * Math.cos(p.ta + Math.atan2(l, u) - p.vert * Math.PI / 2); };
// a new push forward above the half pipe: true once it is clearly meant, not part of a trick and not the stick still held from the way up
function offPipe(p, dt) {
  const to = toDeck(p), tap = p.ph > .03; if (p.flip > 0 || p.tw > 0 || down.flip || down.grab || down.grind) { p.ph = -1; return false; }
  if (to < .3) p.ph = 0; else if (p.ph >= 0 && to > .6) p.ph += dt;
  return p.vy > -.2 * (p.vy0 || 0) && (p.ph > .09 || tap && !p.ph);
}
function takeOff(vy, vert) {
  const p = S.p, f = surf(p.s);
  p.skid = 0; p.tw = 0; p.twn = 0; p.ff = 0; p.fd = 0; p.ap = 0; p.st = 'air'; p.air = 0; p.spin = 0; p.flip = 0; p.grab = 0; p.manual = 0; p.link = 0;
  if (vert) { vy = Math.min(vy + T.pipeUp, T.airTop); p.vert = f.g; p.x = f.g * (XL - .05); p.y = R + .02; p.vx = 0; p.vy = vy; p.vy0 = vy; p.ta = view.a; p.ph = toDeck(p) > .3 ? -1 : 0; }
  else p.vert = 0;
}
function land() {
  const p = S.p, odd = Math.abs(p.spin) % Math.PI, off = Math.min(odd, Math.PI - odd);
  const skid = off > 1.02 && !S.bs, half = skid ? Math.floor(Math.abs(p.spin) / Math.PI) : Math.round(Math.abs(p.spin) / Math.PI), wasVert = p.vert, side = Math.sign(p.spin) || 1;
  const fing = p.flipKind >= 5 && p.fd > 0 && !p.ap; p.fd = 0; p.ap = 0;
  p.flip = 0; p.grab = 0; p.tw = 0; p.grabLock = down.grab && !fing ? 1 : 0; // holding grab through a landing is fine; the next grab needs a new press
  if (half && S.combo) { S.combo.mult += half * .5; S.combo.names.push(`${half * 180}`); }
  else if (half) trick(`${half * 180} Ollie`, 60 * half, .5 * half);
  const f = Math.abs(p.x) < W ? 0 : null;
  if (wasVert) { p.s = wasVert * (SL - .05); p.vs = wasVert * Math.min(p.vy, -2); }
  else {
    p.s = sFromX(p.x); const q = surf(p.s);
    p.vs = q.g * (p.vx * q.g * Math.cos(q.th) + p.vy * Math.sin(q.th)); if (f === 0) p.vs = p.vx;
    // a fingerflip that comes down on the ramp keeps the speed it would have had rolling up it
    if (fing && f !== 0) p.vs = Math.sign(p.vx || 1) * Math.max(Math.abs(p.vs), Math.sqrt(Math.max(0, p.vx * p.vx - 2 * T.gRamp * p.y)));
  }
  p.st = 'ground'; p.vert = 0; p.vy = 0; p.gy = groundY(p.x, p.z); p.spin = 0; p.up = 0;
  if (wasVert) { p.latch = 2.5; p.lx = turnIn(); p.ly = pitchIn(); }
  p.link = wasVert ? .4 : .3; p.needRevert = wasVert ? 1 : 0;
  p.skid = skid ? T.skid : 0; p.skA = side * Math.PI / 2; if (skid) emit('skid'); // landing sideways scrapes to a halt
  emit('land', { hard: p.air });
}
function fingerflip() {
  const p = S.p, va = p.vf, lift = Math.max(0, p.up) * .6, y = p.y, c = inCombo(), again = va ? c.vfing : c.fing; p.vf = 0;
  takeOff(0, false); p.vx = p.vs; p.vy = T.fingerHop + lift; p.y = y + .05;
  p.flipKind = va ? 6 : 5; p.flip = p.fd = 2 * T.fingerHop / (T.gAir * (S.pw.slow > 0 ? .5 : 1)) * .88; p.grabLock = down.grab ? 1 : 0;
  if (va) { trick('Varial Fingerflip', 300, again ? 0 : 1); c.vfing = 1; delete hit.grind; } else { trick('Fingerflip', 150, again ? 0 : 1); c.fing = 1; } emit('ollie'); emit('flip'); // more in the same combo add points, not multiplier
}
// Jump and flip pressed together, in either order: a Pop Shove-it. The board pops and turns half way round under the rat, who keeps facing the way it goes.
// On rollerblades both heels are knocked together out to one side. Both buttons have to be down at once, so a quick ollie with a flip after it stays a kickflip.
// A push or a flip that the first button already started belongs to the press and is taken back.
const pair = t => down.jump && down.flip && hit.jump !== undefined && S.t - hit.jump < T.pair && (hit.flip !== undefined ? S.t - hit.flip < T.pair : t !== undefined && S.t - t < T.pair);
const unpush = p => { if (p.pf === undefined || S.t - p.pf >= T.pair) return; const v = Math.hypot(p.vs, p.vz), k = v > .1 ? Math.max(0, v - p.pa) / v : 1; p.vs *= k; p.vz *= k; p.push = 0; delete p.pf; };
function popShove() {
  const p = S.p, lift = Math.max(0, p.up) * .6, y = p.y, c = inCombo(), again = c.psh;
  takeOff(0, false); p.vx = p.vs; p.vy = T.fingerHop + lift; p.y = y + .05; p.nose = 0; p.fs = Math.abs(turnIn()) > .3 ? Math.sign(turnIn()) : 1; p.clk = 0;
  p.flipKind = 7; p.flip = p.fd = 2 * T.fingerHop / (T.gAir * (S.pw.slow > 0 ? .5 : 1)) * .88; delete hit.jump; delete hit.flip; delete rel.jump; p.charge = 0;
  trick('Pop Shove-it', 200, again ? 0 : 1); c.psh = 1; emit('ollie'); emit('flip');
}
// the same two buttons in the air, without a new hop
function airShove(g) {
  const p = S.p, u = p.fu, left = (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - (p.vert ? R : groundY(p.x, p.z)))))) / g;
  if (p.flip > 0 && u && S.combo) { const c = S.combo; c.pts = u.pts; c.mult = u.mult; c.names.length = u.n; S.reps = { ...u.reps }; S.rush = u.rush; } p.fu = null;
  p.flipKind = 7; p.flip = p.fd = clamp(left * .9, .26, .47); p.ap = 1; p.clk = 0; p.grab = 0; p.grabLock = down.grab ? 1 : 0; p.fs = Math.abs(turnIn()) > .3 ? Math.sign(turnIn()) : 1;
  delete hit.jump; delete hit.flip; delete rel.jump; p.charge = 0; trick('Pop Shove-it', 200); emit('flip');
}
// the revert was only the first half of a two-button press: take it back as if it had never started
// both buttons of the invert, in either order
const both = p => { const near = k => down[k] || (hit[k] !== undefined && S.t - hit[k] < T.chord), fresh = k => hit[k] !== undefined && S.t - hit[k] < T.chord; return near('grab') && near('grind') && (fresh('grab') || fresh('grind')) && !(down.grab && p.grabLock && !fresh('grab') && !(p.st === 'air' && p.flip > 0 && p.flipKind >= 5)); };
const plan = p => { p.plan = 1; p.ff = p.vf = 0; delete hit.grab; delete hit.grind; };
const rampAhead = p => { const air = p.st === 'air', x = air ? p.x : p.s, v = air ? p.vx : p.vs; return Math.abs(x) <= W && Math.abs(v) > 4 && (W - Math.sign(v) * x) / Math.abs(v) < .55; };
function undoRevert() {
  const p = S.p, c = S.combo, u = p.und; p.gt = 0; delete p.gs; if (!u || !c) return;
  c.pts = u.pts; c.mult = u.mult; c.names.length = u.n; c.gr = u.gr; c.nm = u.nm; Object.assign(p, u.p); S.reps = { ...u.reps }; p.und = null;
}
function groundRevert() {
  const p = S.p, c = inCombo(); p.und = { pts: c.pts, mult: c.mult, n: c.names.length, gr: c.gr, nm: c.nm, reps: { ...S.reps }, p: { vs: p.vs, vz: p.vz, manual: p.manual, nose: p.nose, bv: p.bv, link: p.link } }; const again = c.gr, fresh2 = c.names.at(-1) !== tn('Ground Revert'), side = Math.abs(turnIn()) > .3 ? Math.sign(turnIn()) : 1;
  p.gt = T.turnTime; p.tc = side; p.gs = S.t; p.gm = p.manual ? 1 : 0; // a kick pressed during the turn waits for the rat to face forward
  p.vs *= .96; p.vz *= .96; trick('Ground Revert', 120, again ? 0 : 1); c.gr = 1; emit('turn');
  // the raised end of the board swings round to the other side, so the manual becomes the other kind. The balance meter carries on where it was, with a small nudge.
  if (p.manual) { p.nose = p.nose ? 0 : 1; p.manual = 1; p.bv += (p.b < 0 ? -1 : 1) * T.grindKick * .4; if (p.nose) { trick('Nose Manual', 150, c.nm ? 0 : 1); c.nm = 1; } else trick('Manual', 100, 0); }
  else if (fresh2) p.link = .9; // spinning on the spot can't hold a combo open for ever
}
function startManual() {
  const p = S.p, c = inCombo(); p.ms = S.t; p.manual = 1; p.nose = 0; p.b = 0; p.bv = (Math.random() - .5) * .5; p.link = 0; p.needRevert = 0; trick('Manual', 100);
}
function balance(dt, neg, pos, use) {
  if (S.big > 0 || easy) { S.p.b *= 1 - 8 * dt; S.p.bv = 0; return false; }
  const p = S.p, c = S.combo, hard = 1 + (c ? c.t * .07 + c.mult * .03 : 0), sl = S.pw.slow > 0 ? .5 : 1;
  const inp = use !== undefined ? use : pos === 'left' ? turnIn() : pitchIn();
  p.bv += (p.b * 2.6 * hard + Math.sin(S.t * 2.3 + p.rd * .1) * .55 * hard + inp * 6.5) * dt * sl;
  p.bv *= 1 - 1.4 * dt; p.b += p.bv * dt * sl;
  if (p.safe > 0) p.b = clamp(p.b, -.6, .6);
  return Math.abs(p.b) >= 1;
}
// auto: fires by itself on the way down near a rail. Ramp edges are left out during ramp air,
// otherwise every air above a ramp would end in a grind; press grind for those.
function tryGrind(auto) {
  if (auto && S.p.flipKind >= 5 && S.p.flip > 0 && !(S.p.ap && S.p.clk)) return false; // let a fingerflip finish before a rail can catch it
  const p = S.p; let bestD = 9, pick = null;
  const vx = p.vert ? 0 : p.vx;
  RAILS.forEach((r, i) => {
    if (p.railCd > 0 && i === p.rail) return;
    if (r.jet && !(lasts('pause') > 0)) return;
    if (r.coping) {
      if (auto ? p.vert || Math.abs(p.vx) < 1 : p.vert && !alongEdge(p)) return; // straight up the ramp the same button is a lip trick
      const ex = Math.abs(p.x - r.sg * XL), ey = p.y - R;
      if (ex < 1.3 && ey > -.7 && ey < 1.5 && p.vy < 5) { const d = ex + Math.abs(ey); if (d < bestD) { bestD = d; pick = { i, d: p.z, dir: p.vz < 0 ? -1 : 1 }; } }
      return;
    }
    for (let k = 0; k < r.pts.length - 1; k++) {
      const a = r.pts[k], b = r.pts[k + 1], dx = b[0] - a[0], dzz = b[2] - a[2], len2 = dx * dx + dzz * dzz; if (r.wire && Math.abs(b[1] - a[1]) > .8 * Math.sqrt(len2)) continue;
      const u = clamp(((p.x - a[0]) * dx + dz(p.z, a[2]) * dzz) / len2, 0, 1);
      const ex = p.x - (a[0] + dx * u), ez = dz(p.z, a[2]) - dzz * u, ey = p.y - lerp(a[1], b[1], u), h = Math.hypot(ex, ez);
      if (h < (r.jet ? 2.2 : 1.7) && ey > (r.jet ? -1.6 : -.6) && ey < (auto ? .4 : 1.7)) {
        const d = h + Math.abs(ey) * .5;
        if (d < bestD) { bestD = d; pick = { i, d: r.cum[k] + u * (r.cum[k + 1] - r.cum[k]), dir: vx * dx + p.vz * dzz < 0 ? -1 : 1 }; }
      }
    }
  });
  if (!pick) return false;
  const r = RAILS[pick.i];
  if (!r.coping && !r.loop && ((pick.dir > 0 && pick.d > r.len - .6) || (pick.dir < 0 && pick.d < .6))) return false;
  return mount(pick, vx);
}
// a light post catches you when you ride straight at its foot, or touch the post in the air, and always takes you up
function tryPost(ground) {
  const p = S.p; if (p.vert || p.y > 16) return false; const vx = ground ? p.vs : p.vx;
  for (let i = 0; i < RAILS.length; i++) {
    const r = RAILS[i], o = r.wire; if (!o || (p.railCd > 0 && i === p.rail)) continue;
    for (const d of [1, -1]) {
      const { p: e, u } = wireEnd(o, d), ex = p.x - e[0], ez = dz(p.z, e[1]), w = (ex * u[0] + ez * u[1]) * d, up = p.y - o.y, go = (vx * u[0] + p.vz * u[1]) * d, side = Math.abs(vx * u[1] - p.vz * u[0]); let at = 0; if (Math.abs(ex * u[1] - ez * u[0]) > 1.2) continue; // w: distance past the post, seen from outside
      if (ground) { if (w < -PR - .4 || w > -.2 || Math.abs(up) > .4 || go < 3 || go < side * 1.2) continue; }
      else if (Math.abs(w) > 1.1 || up < -.3 || up > o.h - PR) continue;
      at = ground ? .1 : PR * Math.PI / 2 + Math.max(0, up - PR); 
      return mount({ i, d: d > 0 ? at : r.len - at, dir: d }, vx, 1);
    }
  }
  return false;
}
// Where a hop would go: the nearest other rail, wire or ramp edge inside T.hopR of the rat, landing a little way ahead on it.
// Holding left or right keeps to that side when there is something there.
const hopAt = (h, u) => [lerp(h.x0, h.x1, u), lerp(h.y0, h.y1, u) + 4 * h.h * u * (1 - u), h.z0 + h.dz * u];
// how far the rat is from the closest point of a rail
function railGap(r, p) {
  let best = 1e9;
  for (let k = 0; k < r.pts.length - 1; k++) {
    const a = r.pts[k], b = r.pts[k + 1], v = b.map((q, n) => q - a[n]), w = [p.x - a[0], p.y - a[1], dz(p.z, a[2])], u = clamp((w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2), 0, 1);
    best = Math.min(best, Math.hypot(...w.map((q, n) => q - v[n] * u)));
  }
  return best;
}
function findHopCity() {
  const p = S.p, lip = p.st === 'lip', q0 = p.tan || [0, 0, 1], hl = Math.hypot(q0[0], q0[2]), t = lip ? [0, Math.sign(p.vz) || 1] : hl > .2 ? [q0[0] / hl, q0[2] / hl] : [0, 1], v = lip ? 11 : p.rv, here = lip ? RAILS.findIndex(r => r.coping === p.lg) : p.rail, side = Math.sign(turnIn());
  let best = null, bd = 1e9, bestS = null, bs = 1e9; if (!lip && hl <= .2) return null;
  const look = (i, d, q, dir) => {
    const dx = q[0] - p.x, dy = q[1] - p.y, dq = q[2] - p.z, zf = dx * t[0] + dq * t[1], la = dx * t[1] - dq * t[0], off = Math.hypot(la, dy), tm = zf / v; if (off > T.hopR || tm < .18 || tm > .8 || tm < off / 42) return;
    const cost = off + zf * .45 + (i === p.hopFrom ? 8 : 0), T0 = Math.min(tm, .23), h = { i, d, dir, x0: p.x, y0: p.y, z0: p.z, x1: q[0], y1: q[1] + .12, dz: dq, T: T0, v, vz: dq / T0, h: T.gAir * T0 ** 2 / 2 };
    if (cost >= bd && !(side && la * side > 1 && cost < bs)) return; for (let n = 1; n < 16; n++) if (solidH(lerp(p.x, q[0], n / 16), lerp(p.z, q[2], n / 16)) > Math.max(p.y, q[1]) + .6) return; // not through a wall or a tree
    if (cost < bd) { bd = cost; best = h; } if (side && la * side > 1 && cost < bs) { bs = cost; bestS = h; }
  };
  RAILS.forEach((r, i) => {
    if (i === here) return;
    if (r.coping) { if (Math.abs(t[1]) < .7) return; const x = r.sg * XL, m = Math.max(.21, Math.hypot(x - p.x, R - p.y) / 42); if (Math.hypot(x - p.x, R - p.y) <= T.hopR) look(i, 0, [x, R, p.z + Math.sign(t[1]) * v * m], Math.sign(t[1])); return; }
    if (railGap(r, p) > T.hopR) return;
    for (let k = 0; k < r.pts.length - 1; k++) {
      const a = r.pts[k], b = r.pts[k + 1], l = r.cum[k + 1] - r.cum[k], reach = l + T.hopR + v * .8; if (Math.hypot(a[0] - p.x, a[2] - p.z) > reach) continue;
      const g = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], along = g[0] * t[0] + g[1] * t[1]; if (Math.abs(along) < .35 || (r.wire && Math.abs(b[1] - a[1]) / l > .35)) continue; const dir = Math.sign(along);
      for (let e = 0; e < l; e += .25) { const d = r.cum[k] + e; if (!r.loop && (dir > 0 ? r.len - d : d) < Math.max(2.5, v * .3)) continue; look(i, d, [lerp(a[0], b[0], e / l), lerp(a[1], b[1], e / l), lerp(a[2], b[2], e / l)], dir); }
    }
  });
  return bestS || best;
}
function findHop() {
  if (!inDrain()) return findHopCity();
  const p = S.p, lip = p.st === 'lip', tz = lip ? p.vz : p.tan?.[2] || 0, dir = Math.abs(tz) > .2 ? Math.sign(tz) : lip ? 1 : p.rdir, v = lip ? 11 : p.rv, here = lip ? RAILS.findIndex(r => r.coping === p.lg) : p.rail, side = Math.sign(turnIn()) * dir;
  let best = null, bd = 1e9, bestS = null, bs = 1e9;
  const look = (i, d, x, y, zf, t) => { // zf: how far ahead
    if (Math.hypot(x - p.x, y - p.y) > T.hopR) return; // it has to be that close where the rat comes down as well
    const dx = x - p.x, h = { i, d, dir, x0: p.x, y0: p.y, z0: p.z, x1: x, y1: y + .12, dz: zf * dir, T: Math.min(t, .23), v, h: T.gAir * Math.min(t, .23) ** 2 / 2 };
    const cost = Math.hypot(dx, y - p.y) + zf * .45 + (i === p.hopFrom ? 8 : 0); if (cost >= bd && !(side && dx * side > 1 && cost < bs)) return;
    // never through the fan
    if (has('fan') && !(S.fanDown > 0)) { const f = dz(FAN.z, p.z) * dir; if (f > 0 && f < zf) { const q = hopAt(h, f / zf); if (Math.hypot(q[0], q[1] + .8 - FAN.y) < FAN.rim + .6) return; } }
    if (cost < bd) { bd = cost; best = h; } if (side && dx * side > 1 && cost < bs) { bs = cost; bestS = h; }
  };
  RAILS.forEach((r, i) => {
    if (i === here) return;
    if (r.coping) { const x = r.sg * XL, t = Math.max(.21, Math.hypot(x - p.x, R - p.y) / 42); if (t <= 1.6) look(i, 0, x, R, v * t, t); return; }
    if (r.jet && !(lasts('pause') > 2.2)) return;
    if (railGap(r, p) > T.hopR) return;
    for (let d = 0; d <= r.len; d += .25) {
      if ((dir > 0 ? r.len - d : d) < Math.max(2.5, v * .3)) continue; // leave something to ride
      const q = railAt(r, d); if (r.wire && Math.abs(q.t[1]) > .35) continue;
      const zf = dz(q.p[2], p.z) * dir, t = zf / v; if (t < .18 || t > .8 || t < Math.hypot(q.p[0] - p.x, q.p[1] - p.y) / 42) continue;
      look(i, d, q.p[0], q.p[1], zf, t);
    }
  });
  return bestS || best;
}
function startHop() { // out of reach: nothing happens, but a press just before a rail comes into reach still counts
  const p = S.p; if (hit.grind === undefined || S.t - hit.grind > .25) return false; const h = findHop(); if (!h) return false; delete hit.grind;
  const c = inCombo(), from = p.st === 'lip' ? RAILS.findIndex(r => r.coping === p.lg) : p.rail; trick('Grind Hop', 150, c.hop ? 0 : 1); c.hop = 1;
  Object.assign(p, { st: 'air', hop: h, hopT: 0, hopB: p.b, hopFrom: from, rail: from, railCd: .3, air: 0, spin: 0, flip: 0, grab: 0, vert: 0, dark: 0, charge: 0, tw: 0, twn: 0, fd: 0, vx: (h.x1 - h.x0) / h.T, vy: 4 * h.h / h.T, vz: h.vz ?? h.dir * h.v, grabLock: down.grab ? 1 : 0 });
  delete rel.jump; emit('ollie'); return true;
}
function stepHop(dt) {
  const p = S.p, h = p.hop; p.hopT += dt; const u = Math.min(1, p.hopT / h.T), q = hopAt(h, u); p.spin = 0;
  p.vx = (h.x1 - h.x0) / h.T; p.vy = (h.y1 - h.y0 + 4 * h.h * (1 - 2 * u)) / h.T; p.vz = h.vz ?? h.dir * h.v;
  p.x = q[0]; p.z = wrap(q[2]); { const gy = groundY(p.x, p.z) + .12; p.y = gy > q[1] + 1.5 ? q[1] : Math.max(q[1], gy); }
  if (u < 1) return;
  const r = RAILS[h.i], b = p.hopB; p.hop = null;
  if (r.jet && !(lasts('pause') > 0)) return; // the water thawed on the way: carry on falling
  mount({ i: h.i, d: r.coping ? p.z : h.d, dir: h.dir }, 0); p.rv = Math.max(p.rv, Math.min(h.v, T.pushMax * ffK())); p.b = b * .5; delete hit.grind; // part of the wobble comes along, so hopping is not a free reset
}
function mount(pick, vx, post) {
  const p = S.p, r = RAILS[pick.i]; p.gA = 0;
  if (p.st === 'ground') { p.manual = 0; p.link = 0; p.needRevert = 0; p.skid = 0; p.push = 0; p.slide = 0; p.charge = 0; }
  p.flip = 0; p.grab = 0; p.fd = 0; p.ff = 0; p.twn = 0; p.wired = 0; p.lap = 0;
  const g = GRINDS[dirIdx()];
  Object.assign(p, { st: 'grind', rail: pick.i, rd: pick.d, rdir: pick.dir, rv: clamp(Math.hypot(vx, p.vz), S.pw.forward > 0 ? T.ffMin : r.jet ? 14 : 9, T.pushMax * ffK()), b: 0, bv: (Math.random() - .5) * .5, vert: 0, spin: 0, gk: dirIdx() });
  if (r.wire) { p.wired = post ? 0 : 1; const c = inCombo(), id = post ? 'post' : 'wire'; trick(post ? 'Light Post' : 'Live Wire', post ? 400 : 500, c[id] ? 0 : 1); c[id] = 1; }
  else trick(r.jet ? 'Frozen Water Grind' : r.coping ? `Coping ${g[0]}` : g[0], r.jet ? 1000 : g[1]);
  S.combo.gk = { ...S.combo.gk, [p.gk]: 1 }; p.sw = 0; p.dark = 0; delete hit.grab;
  if (r.jet) goal('water');
  emit('grind', { jet: r.jet }); return true;
}
function stepGrind(dt) {
  const p = S.p, r = RAILS[p.rail]; let tan; p.gA = (p.gA || 0) + dt;
  if (down.jump) p.charge = Math.min(p.charge + dt, 1);
  if (S.bs) p.rv += clamp(20 * ffK() - p.rv, -2 * dt, 8 * dt);
  p.rd += p.rv * p.rdir * dt;
  if (r.coping) { p.rd = wrap(p.rd); p.x = r.sg * XL; p.y = R + .12; p.z = p.rd; tan = [0, 0, 1]; }
  else { const q = railAt(r, p.rd); [p.x, p.y] = q.p; p.y += .12; p.z = wrap(q.p[2]); tan = q.t; }
  p.tan = tan.map(v => v * p.rdir);
  if (r.wire) { // stay on the outside of the post on the way up and down, and on top of the wire between
    const o = r.wire, u = wireDir(r, p), c = (p.tan[0] * u[0] + p.tan[2] * u[1]) * p.rdir, s = p.tan[1]; p.y += .15 * c - .12; p.x -= .2 * s * p.rdir * u[0]; p.z = wrap(p.z - .2 * s * p.rdir * u[1]);
    if (!p.wired && Math.abs(s) < .4 && p.y > o.y + o.h * .6) { p.wired = 1; const k = inCombo(); trick('Live Wire', 500, k.wire ? 0 : 1); k.wire = 1; emit('zap'); }
  }
  const v = p.tan.map(c => c * p.rv);
  S.combo && (S.combo.pts += (p.dark ? 320 : 220) * dt * (S.combo.f || 1));
  if (balance(dt, 'right', 'left')) { [p.vx, p.vy, p.vz] = v; p.vx += p.b * 4; return bail('Lost your balance'); }
  // grind button: jump across to the nearest other rail. A press left over from getting on this one doesn't count.
  if (p.gA < .12) delete hit.grind; else if (startHop()) return;
  // trick button: hop to the next grind. A grind new to this combo raises the multiplier; repeats only pay (shrinking) points,
  // and every switch rocks the balance, so mashing the button is a gamble rather than free score.
  p.sw = Math.max(0, p.sw - dt);
  // grab button: flip the board over and grind on its top side, and again to flip it back
  const turnOver = p.sw <= 0 && took('grab', .25);
  if (turnOver || (p.sw <= 0 && took('flip', .25))) {
    if (turnOver) p.dark = p.dark ? 0 : 1; else p.gk = GNEXT[p.gk];
    p.sw = T.grindSwitch; const c = inCombo(), id = (p.dark ? 'd' : '') + p.gk, seen = c.gk && c.gk[id]; c.gk = { ...c.gk, [id]: 1 };
    trick((r.coping ? 'Coping ' : '') + gname(p), GRINDS[p.gk][1] + (p.dark ? 100 : 0), seen ? 0 : 1);
    p.bv += (Math.random() < .5 ? -1 : 1) * T.grindKick; emit('switch');
  }
  const off = () => { p.railCd = .3; p.st = 'air'; p.air = 0; p.spin = 0; p.vert = 0; p.dark = 0; p.grabLock = down.grab ? 1 : 0; };
  if (r.jet && !(lasts('pause') > 0)) { [p.vx, p.vy, p.vz] = v; off(); emit('splash'); return; }
  if (rel.jump !== undefined) {
    if (r.wire && Math.abs(p.tan[1]) > .6) { // jump off a post: away from it, and up
      delete rel.jump; const s = Math.sign(p.tan[1]), u = wireDir(r, p), sd = turnIn() * p.rdir * -3, al = -s * p.rdir * 5; p.vx = sd * u[1] + al * u[0]; p.vz = al * u[1] - sd * u[0]; p.vy = 2 + jumpV(p.charge); p.charge = 0; off(); p.railCd = .9; emit('ollie'); return;
    }
    delete rel.jump; [p.vx, p.vy, p.vz] = v; p.vy = Math.max(0, p.vy) * .5 + jumpV(p.charge); p.charge = 0;
    if (!r.coping) { const t = turnIn() * 4; p.vx += t * p.tan[2]; p.vz -= t * p.tan[0]; }
    else p.vx = -r.sg * (down[r.sg > 0 ? 'left' : 'right'] ? -3.5 : 3.5);
    off(); emit('ollie'); return;
  }
  if (r.loop) { p.rd = wrapL(p.rd, r.len); p.lap = (p.lap || 0) + p.rv * dt; if (p.lap >= r.len) { p.lap -= r.len; trick('Full Lap', Math.round(30 + r.len / 2) * 10); emit('lap'); } }
  if (!r.coping && !r.loop && (p.rd > r.len || p.rd < 0)) {
    // the water jet feeds straight into the high pipe
    const n = RAILS.findIndex((q, i) => i !== p.rail && q.pts && !q.jet && r.jet && Math.hypot(q.pts[0][0] - p.x, q.pts[0][1] - p.y, dz(q.pts[0][2], p.z)) < 1.5);
    if (n >= 0 && p.rdir > 0) { p.rail = n; p.rd = .1; trick('High Pipe Transfer', 600); return; }
    [p.vx, p.vy, p.vz] = v; p.vy = Math.max(p.vy, 0) + 2; p.charge = 0; off();
  }
}
function stepGround(dt) {
  if (S.p.bump > 0 && bumped(S.p)) { const p = S.p; p.bump -= dt; knock(dt); if (down.jump) p.charge = Math.min(p.charge + dt, 1); return; } S.p.bump = Math.max(0, (S.p.bump || 0) - dt);
  const p = S.p, z0 = zone(p.s), f = surf(p.s); let sp = Math.hypot(p.vs, p.vz), a = Math.atan2(p.vs, p.vz);
  const mv = moveIn(), k = ffK(), top = topV(), tk = !!down.jump && z0 !== 'ramp' && !(p.skid > 0) && !(p.wet > 0) && sp < top; // tk: crouched, so nothing is lost and some speed is won
  // after a ramp landing the stick still points up the ramp: ignore it until it moves or the camera has swung round
  if (p.latch > 0) { p.latch -= dt; if (mv.m < .3 || Math.abs(angDiff(Math.atan2(mv.l, mv.u), Math.atan2(p.lx, p.ly))) > .6 || Math.abs(angDiff(mv.a, a)) < 1) p.latch = 0; }
  p.slide = Math.max(0, p.slide - dt); p.push = Math.max(0, p.push - dt);
  if (!down.grab) p.grabLock = 0;
  if (z0 !== 'ramp' && !(p.skid > 0) && !(p.ff > 0) && !p.needRevert && !p.plan && pair(p.pf)) { unpush(p); return popShove(); }
  if (S.bs) { [sp, a] = bossRoll(dt, sp, a, k, tk); p.skid = 0; }
  else if (p.skid > 0) { p.skid -= dt; sp *= Math.exp(-(z0 === 'ramp' ? 1.5 : 4.5) * dt); if (sp < .4 && z0 !== 'ramp') p.skid = Math.min(p.skid, .15); }
  else if (p.manual) { a += turnIn() * T.steer * .5 * dt; sp = tk ? sp + tuckA(sp, top) * .5 * dt : Math.max(sp - .5 * dt, 4); }
  else if (mv.m > 0 && p.latch <= 0) {
    const d = angDiff(mv.a, a);
    if (z0 === 'ramp') { if (Math.abs(d) < 1.9) a += clamp(d, -1.9 * dt, 1.9 * dt); }
    else if (Math.abs(d) > 2.2 && sp > 4.5) { sp -= 30 * dt; p.slide = .12; }          // powerslide, then turn round
    else {
      const rate = lerp(10, 3.3, clamp(sp / 12, 0, 1)), want = T.cruise * mv.m * k; a += clamp(d, -rate * dt, rate * dt);
      sp = sp < want ? Math.min(want, sp + T.accel * k * dt) : Math.max(want, sp - (p.push > 0 || tk ? 0 : 2.2) * dt);
    }
  } else if (z0 !== 'ramp' && !(p.push > 0) && !tk) sp = Math.max(0, sp - T.coast * dt); // no slowing down in the middle of a kick, so steady kicks hold 70
  if (tk && !S.bs && !p.manual && !(p.slide > 0)) sp += tuckA(sp, top) * dt;
  if (S.pw.forward > 0 && !S.bs && !(p.slide > 0) && sp < T.ffMin && (z0 !== 'ramp' || p.vs * f.g < 0)) sp = Math.min(T.ffMin, sp + T.ffPush * dt); // Fast Forward keeps pushing until it runs out, with or without the stick
  if (z0 !== 'ramp' && !p.manual && !(p.skid > 0) && !down.jump && rel.jump === undefined && p.push <= 0 && !(p.gt > .08) && (p.pf = hit.flip, took('flip', p.gs !== undefined && hit.flip >= p.gs ? .6 : .2))) { const was = sp; sp = Math.max(sp, Math.min(sp + T.push, top)); p.pa = sp - was; p.push = T.pushCd; emit('push'); }
  if (z0 !== 'ramp') sp = Math.max(sp, .05);
  p.vs = Math.sin(a) * sp; p.vz = Math.cos(a) * sp;
  if (z0 === 'ramp') p.vs -= f.g * T.gRamp * Math.sin(f.th) * dt;
  if (p.plan && (z0 === 'ramp' ? p.vs * f.g <= 0 : z0 === 'deck' || !rampAhead(p))) p.plan = 0;
  if (!p.plan && z0 === 'ramp' && p.vs * f.g > 0 && both(p)) plan(p);
  if (p.plan && z0 === 'ramp') p.vs = f.g * Math.max(Math.abs(p.vs), Math.sqrt(2 * T.gRamp * Math.max(0, R - p.y) + 9)); // enough speed to reach the edge
  if (p.vs === 0 && p.vz === 0) p.vz = .1;
  const px = f.x, pz = p.z; let ns = p.s + p.vs * dt, nz = wrap(p.z + p.vz * dt);
  if (z0 !== 'ramp' && tryPost(true)) return;
  // near the edge: a lip trick from the ramp side, a drop in from the deck
  if (z0 === 'ramp' && Math.abs(p.s) > SL - 1.3 && Math.sign(p.vs) === f.g && !down.jump && !p.plan && hit.grind !== undefined && S.t - hit.grind < .12 && !alongEdge(p)) return startLip(f.g);
  if (Math.abs(p.s) >= SL && Math.abs(p.s) < SL + 2.2 && !p.manual && took('grab', .12)) { const g = Math.sign(p.s); trick('Drop In', 150); p.vz *= .6; return dropIn(g); }
  // riding up over the lip
  if (z0 === 'ramp' && Math.abs(ns) > SL && Math.sign(p.vs) === f.g) {
    if (!down.jump && rel.jump === undefined && (p.plan || wantsLip() && !alongEdge(p))) { p.z = nz; return startLip(f.g); }
    const up = Math.abs(p.vs); if (rel.jump !== undefined || down.jump) p.pop = popV(p.charge);
    p.s = f.g * SL; p.z = nz; takeOff(up + p.pop, true); if (p.pop) emit('ollie'); p.pop = 0; p.charge = 0; delete rel.jump; return;
  }
  if (Math.abs(ns) > SD - .8) { const v = Math.abs(p.vs), g = Math.sign(ns); ns = g * (SD - .8); if (direct(v, sp)) { p.s = ns; p.x = surf(ns).x; return bump(p.vs, p.vz, -g, 0); } p.vs *= -.4; }
  // straight into a wall: stopped with the nose of the board against it. The feelers look a little ahead for things too high to roll onto
  if (zone(ns) === 'flat' && !(S.big > 0 && inDrain())) {
    const hi = p.y + .95, lo = p.y + .5, ex = Math.sign(p.vs) * .75, ez = Math.sign(p.vz) * .75, wall = (x, z, x2, z2) => solidH(x, z) > lo || solidH(x2, z2) > hi;
    if (wall(ns, nz, ns + ex, nz + ez)) { const hx = wall(ns, p.z, ns + ex, p.z), hz = wall(p.s, nz, p.s, wrap(nz + ez)), X = hx && direct(Math.abs(p.vs), sp), Z = hz && direct(Math.abs(p.vz), sp);
      if (X || Z) return bump(p.vs, p.vz, X ? -Math.sign(p.vs) : 0, Z ? -Math.sign(p.vz) : 0); }
  }
  if (!inDrain() && zone(ns) === 'flat') {
    const top = p.y + .5, hit2 = solidH(ns, nz) > top; if (hit2) { const hx = solidH(ns, p.z) > top, hz = solidH(p.s, nz) > top, both = hx === hz, v = Math.max(hx || both ? Math.abs(p.vs) : 0, hz || both ? Math.abs(p.vz) : 0);
      if (S.pw.forward > 0 && v > 9) S.pw.forward = .001; if (hx || both) { ns = p.s; p.vs *= -.05; } if (hz || both) { nz = p.z; p.vz *= -.05; } if (v > 7 && !(p.thud > S.t)) { p.thud = S.t + .5; emit('thud'); } }
  }
  const q = surf(ns); let ny = q.y;
  if (zone(ns) === 'flat') {
    const oldY = p.y, h = solidH(q.x, nz);
    if (h > oldY + .5 && !(S.big > 0)) { const hx = solidH(q.x, p.z) > oldY + .5, hz = solidH(p.x, nz) > oldY + .5, c = hx === hz; if (hx || c) p.vs *= -.1; if (hz || c) p.vz *= -.1; if (S.pw.forward > 0 && sp > 9) S.pw.forward = .001; p.y = oldY; return; }
    // over an edge. Off the lip of a ramp a held jump button pops the board by itself, and a release right at an edge still counts
    if (h < oldY - .25) { p.s = ns; p.x = q.x; p.z = nz; const sl = p.up, jump = rel.jump !== undefined || (down.jump && sl > 1), c = !jump ? 0 : sl > 0 ? popV(p.charge) : jumpV(p.charge); if (jump) { delete rel.jump; p.charge = 0; emit('ollie'); } takeOff(0, false); p.y = oldY; p.vx = p.vs; p.vy = (sl > 0 ? sl * 1.15 + 1.5 : 0) + c; return; }
    const rise = (h - oldY) / dt;
    if (p.up > 2 && rise < p.up * .35) { const v = p.up; p.s = ns; p.x = q.x; p.z = nz; const c = down.jump || rel.jump !== undefined ? popV(p.charge) : 0; if (rel.jump !== undefined || down.jump) { delete rel.jump; p.charge = 0; emit('ollie'); } takeOff(0, false); p.y = Math.max(oldY, h) + .03; p.vx = p.vs; p.vy = v + 1 + c; return; }
    p.up = Math.min(rise, Math.hypot(p.vs, p.vz) * .55); ny = h; // stepping onto a box edge is not a launch ramp
  } else p.up = 0;
  p.s = ns; p.x = q.x; p.y = ny; p.z = nz;
  // ollie
  if (down.jump) p.charge = Math.min(p.charge + dt, 1);
  if (rel.jump !== undefined) {
    delete rel.jump; const c0 = p.charge, v = jumpV(c0); p.charge = 0;
    if (z0 === 'ramp' && q.th > .5 && Math.sign(p.vs) === q.g && Math.abs(p.vs) > 4) { p.pop = popV(c0); }
    else {
      const out = p.vs * q.g, c = Math.cos(q.th), s = Math.sin(q.th), vx = q.g * (out * c - v * s), vy = out * s + v * c + Math.max(0, p.up) * .6;
      takeOff(0, false); p.vx = vx; p.vy = vy; p.y += .05; p.pop = 0; emit('ollie'); return;
    }
  }
  // hold button on flat ground: a fingerflip. The front hand takes the nose, then the board snaps round under a small hop.
  // While the jump button is held the press is kept for a grab in the air instead.
  // Press the revert button with it, in either order, and the board turns end for end as it flips: a Varial Fingerflip.
  if (p.ff > 0) { p.ff -= dt; if (took('grind', .2)) p.vf = 1; if (p.vf && ((z0 === 'ramp' && p.vs * f.g > 0) || rampAhead(p))) plan(p); else if (z0 === 'ramp' || zone(p.s) === 'ramp') p.ff = p.vf = 0; else if (p.ff <= 0) return fingerflip(); }
  else if (z0 !== 'ramp' && zone(p.s) !== 'ramp' && !(p.skid > 0) && !down.jump && took('grab', .14)) { p.ff = T.fingerWind; p.vf = 0; if (p.gt > 0 && S.t - p.gs < T.chord) { undoRevert(); p.vf = 1; } }
  if (p.gt > 0) p.gt -= dt;
  else if (z0 !== 'ramp' && zone(p.s) !== 'ramp' && !(p.skid > 0) && !(p.ff > 0) && !p.needRevert && !down.jump && took('grind', .3)) groundRevert();
  if (z0 !== 'ramp') p.pop = 0;
  // linking tricks
  if (p.manual) {
    S.combo.pts += 160 * dt * (S.combo.f || 1); p.rd += sp * dt;
    if (balance(dt, 'down', 'up')) return void bail('Lost your balance');
    // second press: over to the front wheels. Third press: all four wheels down, and the combo banks
    if (p.manual > 1.15 && took('manual', .3)) {
      if (!p.nose) { const c = inCombo(); p.nose = 1; p.manual = 1; p.b *= -.5; p.bv = (Math.random() < .5 ? -1 : 1) * T.grindKick; trick('Nose Manual', 150, c.nm ? 0 : 1); c.nm = 1; emit('switch'); }
      else { p.manual = 0; p.nose = 0; p.link = .01; }
    } else p.manual += dt;
  } else if (p.link > 0) {
    if (p.needRevert) { if (took('shift', .3) || took('grind', .3)) { p.needRevert = 0; p.link = .9; p.revT = .35; trick('Revert', 100); } }
    else if (z0 !== 'x' && !(p.skid > 0) && took('manual', .5) && p.revT <= .2) startManual();
    if (!p.manual) { p.link -= dt; if (p.link <= 0) { p.needRevert = 0; bank(); } }
  } else if (!(p.skid > 0) && took('manual', .1)) startManual();
}
function stepAir(dt) {
  const p = S.p; p.air += dt;
  const g = T.gAir * (S.pw.slow > 0 ? .5 : 1), turn = turnIn();
  if (!down.grab) p.grabLock = 0;
  // grab button above the half pipe: a 360 around the upright axis, timed to finish before the ramp comes back.
  // Right on the edge, going up or coming down, the grind button does a lip trick.
  // both buttons for the upside-down stall count only on the way up: rolling at the ramp (a fingerflip hop may have started already),
  // or just leaving its edge. Never coming down from a trick.
  if (!p.plan && (p.vert ? p.air < .07 && p.vy > 0 : p.fd > 0 && p.flipKind >= 5 && !p.ap && rampAhead(p)) && both(p)) { plan(p); if (p.vert) return startLip(p.vert); }
  if (p.vert && !p.hop && hit.grind !== undefined && (down.grind || S.t - hit.grind < .25) && S.t - hit.grind < .8 && (p.air < .07 || (p.vy < 5 && p.y - R < 1.1)) && !alongEdge(p)) return startLip(p.vert);
  if (p.vert && hit.grab !== undefined && S.t - hit.grab < .2 && p.air >= .07 && !(p.tw > 0)) {
    let left = (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - R)))) / g;
    if (left >= .12) { delete hit.grab; if (left < .46) { left = .46; p.vy = .5 * g * left - (p.y - R) / left; } // a low jump gets a little lift so the spin always fits
      p.flip = 0; p.tw = p.twd = clamp(left * .92, .28, .8); p.twn = (p.twn || 0) + 1; p.twg = Math.sign(turn) || -p.vert; trick(`${p.twn * 360} Air`, 300 + 200 * p.twn); emit('flip'); }
  }
  if (p.tw > 0) { p.tw = Math.max(0, p.tw - dt); const n = Math.round(p.spin / Math.PI) * Math.PI; p.spin += clamp(n - p.spin, -9 * dt, 9 * dt); p.grab = .1; S.combo && (S.combo.pts += 420 * dt * (S.combo.f || 1)); }
  else p.spin += turn * T.spin * dt;
  if (!turn && Math.abs(p.spin) > .15) { const n = Math.round(p.spin / Math.PI) * Math.PI; if (Math.abs(p.spin - n) < .7) p.spin += clamp(n - p.spin, -4 * dt, 4 * dt); }
  // tricks
  if (p.tw > 0) { /* busy spinning */ }
  else if (!p.hop && !(p.bump > 0) && p.air > .04 && (p.flip > 0 ? p.fu && p.flipKind < 5 && pair(p.fu.t) : pair())) airShove(g);
  else if (p.flip > 0) { p.flip -= dt; if (p.flip <= 0) p.flip = 0; if (p.flipKind === 7 && !p.clk && p.flip < p.fd * .54) { p.clk = 1; emit('click'); } }
  else if ((p.grab <= 0 || (down.grab && S.rush >= T.rushFull)) && p.air > .04 && (p.fu = null, hit.flip !== undefined) && (p.fu = { t: hit.flip }, took('flip', .2))) {
    const c = inCombo(); Object.assign(p.fu, { pts: c.pts, mult: c.mult, n: c.names.length, reps: { ...S.reps }, rush: S.rush });
    p.flip = blades() ? clamp((p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - (p.vert ? R : groundY(p.x, p.z)))))) / g * .92, .3, .6) : .42; p.flipKind = dirIdx();
    if (down.grab && S.rush >= T.rushFull) { p.flip = .7; p.grab = 0; trick('Signature: Cheese Roll', 1500); S.rush = .5; } else trick(...FLIPS[p.flipKind]); p.fn = p.flip;
    emit('flip');
  } else if (p.flip <= 0 && down.grab && !p.grabLock && p.air > Math.max(.04, p.fd * 1.35)) { // mashing the button through a fingerflip hop is not a grab
    if (p.grab <= 0 && !p.vert) { p.grabKind = dirIdx(); trick(...GRABS[p.grabKind]); }
    p.grab = .1; S.combo && (S.combo.pts += 420 * dt * (S.combo.f || 1));
  } else if (p.grab > 0) p.grab = Math.max(0, p.grab - dt);
  if (p.hop) return stepHop(dt);
  if (down.jump) p.charge = Math.min(p.charge + dt, 1); else p.charge = 0;
  if (hit.grind !== undefined && (down.grind || S.t - hit.grind < .25) && S.t - hit.grind < .8 && tryGrind()) { delete hit.grind; return; }
  if (hit.grind !== undefined && S.t - hit.grind < (down.grind ? .8 : .45) && tryWall()) { delete hit.grind; return; } // a press just before the wall begins still counts
  if (p.air > .08 && tryPost(false)) { delete hit.grind; return; }
  if (p.vy < 2.5 && p.air > .08 && tryGrind(true)) { delete hit.grind; return; }
  if (p.vert) {
    // holding revert, or a new push forward, carries the rat over the edge onto the upper deck; a press right before landing is kept for the revert itself
    const left = (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * (p.y - R)))) / g;
    const fwd = offPipe(p, dt);
    if (p.air > .04 && left > .25 && (fwd || down.shift || took('shift', .3))) { delete hit.shift; p.rail = RAILS.findIndex(r => r.coping === p.vert); p.railCd = .7; p.vx = p.vert * 5; p.vz *= .8; p.vert = 0; p.vy = Math.max(p.vy, 1.5); trick('Deck Transfer', 200); }
    else { p.vy -= g * dt; p.y += p.vy * dt; p.z = wrap(p.z + p.vz * dt); if (p.y <= R && p.vy < 0) { p.y = R; p.plan = 0; land(); } return; }
  }
  if (S.bs) { const ax = (turn * p.vx < 0 ? 60 : 30) * dt; p.vx += clamp(turn * 9 - p.vx, -ax, ax); if (p.vz < 17) p.vz = Math.min(17, p.vz + 7 * dt); }
  if (!inDrain() && Math.abs(p.x) < W) { // buildings and boxes stop the rat in the air instead of knocking it down
    const top = p.y + .7, nx = p.x + p.vx * dt, nz = wrap(p.z + p.vz * dt); if (Math.abs(nx) < W && solidH(nx, nz) > top) { const hx = solidH(nx, p.z) > top, hz = solidH(p.x, nz) > top, both = hx === hz; if (!(p.bump > 0) && ((hx || both) && direct(Math.abs(p.vx), Math.hypot(p.vx, p.vz)) || (hz || both) && direct(Math.abs(p.vz), Math.hypot(p.vx, p.vz)))) bump(p.vx, p.vz, hx || both ? -Math.sign(p.vx) : 0, hz || both ? -Math.sign(p.vz) : 0); if (hx || both) p.vx *= -.25; if (hz || both) p.vz *= -.25; if (!(p.thud > S.t)) { p.thud = S.t + .5; emit('thud'); } }
  }
  if (p.bump > 0) { if (bumped(p)) { p.vx = Math.sin(p.ba) * .05; p.vz = Math.cos(p.ba) * .05; knock(dt); } p.bump = Math.max(0, p.bump - dt); }
  const oy = p.y, ox = p.x, oz = p.z; p.vy -= g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = wrap(p.z + p.vz * dt);
  if (CELLS && p.vy > 0) { const c = roofAt(p.x, p.z, oy + HEAD - .1); if (p.y + HEAD > c) { p.y = Math.max(oy, c - HEAD); p.vy = 0; } } // a head never goes through the ceiling
  if (Math.abs(p.x) > XD - .8) { p.x = Math.sign(p.x) * (XD - .8); p.vx *= -.4; }
  const gy = groundY(p.x, p.z);
  if (p.y <= gy) {
    if (Math.abs(p.x) < W && oy < gy - .7 && !(S.big > 0) && inDrain()) { const hx = groundY(p.x, oz) > oy + .7, hz = groundY(ox, p.z) > oy + .7, c = hx === hz; p.x = ox; p.z = oz; bump(p.vx, p.vz, hx || c ? -Math.sign(p.vx) : 0, hz || c ? -Math.sign(p.vz) : 0); p.vy = Math.min(p.vy, 0); return; }
    p.y = gy; if (p.vy < 2) land(); else p.y = gy + .01;
  }
}
// ---------- lip tricks: the grind button at the edge of the half pipe, and a direction to pick which one ----------
const wantsLip = () => down.grind || (hit.grind !== undefined && S.t - hit.grind < .45);
// riding along the ramp more than up it: there the same button grinds the edge
const alongEdge = p => { const v = p.st === 'air' ? p.vy0 : p.vs; return Math.abs(p.vz) > .75 * Math.sqrt(v * v + 2 * T.gRamp * Math.min(p.y, R)); };
function startLip(g) {
  const p = S.p, inv = p.plan, fell = p.st === 'air' && !(p.vy > 0); delete hit.grab; delete hit.grind; delete rel.jump; delete hit.flip; p.plan = 0; p.tw = 0;
  if (inv) p.lk = NLIP + (S.invN = dirIdx()); else p.lk = lipDir();
  Object.assign(p, { st: 'lip', lg: g, lt: 0, lo: 0, fell: fell ? 1 : 0, l0: turnIn(), x: g * XL, y: R + .12, s: g * SL, vs: 0, vx: 0, vy: 0, vert: 0, spin: 0, flip: 0, grab: 0, manual: 0, charge: 0, pop: 0, link: 0, needRevert: 0, sw: 0, b: 0, bv: (Math.random() - .5) * .4, skid: 0 });
  trick(...LIPS[p.lk]); S.combo.lip = { ...S.combo.lip, [p.lk]: 1 }; emit('grind', {});
}
function setLip(k) {
  const p = S.p, c = inCombo(), seen = c.lip && c.lip[k]; p.lk = k; if (k >= NLIP) S.invN = k - NLIP; p.sw = T.grindSwitch; p.l0 = turnIn();
  c.lip = { ...c.lip, [k]: 1 }; trick(...LIPS[k], seen ? 0 : 1); p.bv += (Math.random() < .5 ? -1 : 1) * T.grindKick; emit('switch');
}
function stepLip(dt) {
  const p = S.p, g = p.lg; p.lt += dt; p.vz *= Math.exp(-7 * dt); p.z = wrap(p.z + p.vz * dt); p.sw = Math.max(0, p.sw - dt);
  if (down.jump) p.charge = Math.min(p.charge + dt, 1);
  S.combo && (S.combo.pts += 260 * dt * (S.combo.f || 1));
  if (p.sw <= 0 && took('flip', .25)) setLip(p.lk >= NLIP ? NLIP + (p.lk - NLIP + 1) % INV.length : (p.lk + 1) % NLIP);
  // the stick is usually still pointing up the ramp: it only counts for balance once it moves
  if (p.l0 !== null && Math.abs(turnIn() - p.l0) > .35) p.l0 = null;
  if (balance(dt, 'right', 'left', p.l0 === null || Math.abs(p.l0) < .2 ? turnIn() : 0)) { p.vx = -g * 5; p.y = R; return void bail('Slipped off the edge'); }
  // the grab button on top of it: go upside down. Not after an air above the ramp.
  if (p.lk < NLIP && !p.fell && hit.grab !== undefined && S.t - hit.grab < .2 && (down.grind || p.lt < .3)) { delete hit.grab; delete hit.grind; setLip(NLIP + dirIdx()); }
  // the button again: with a new direction it changes the trick, otherwise it jumps to the spark if there is one
  if (hit.grind !== undefined && p.lt > .12 && p.sw <= 0) { const k = p.lk >= NLIP ? NLIP + dirIdx() : lipDir(); if (k !== p.lk && (down.up || down.down || down.left || down.right)) { delete hit.grind; setLip(k); } else if (startHop()) return; }
  if (rel.jump !== undefined) { const v = 4 + popV(p.charge); delete rel.jump; p.charge = 0; p.s = g * SL; takeOff(v, true); p.grabLock = down.grab ? 1 : 0; emit('ollie'); return; }
  p.lo = down.grind || (p.lk >= NLIP && down.grab) ? 0 : (p.lo || 0) + dt; // a moment to press again before the rat drops in
  if (p.lo > .2 && p.sw <= 0 && p.lt > (p.lk >= NLIP ? .9 : .5)) dropIn(g);
}
// ---------- walls: the grind button in the air next to one ----------
// Any straight side of a building, box or free wall that stands well above the rat, and the two long walls of the drain.
const WREACH = 1.6, WOFF = .1;
const wallTop = (x, z, nx, nz) => inDrain() && Math.abs(x) > XL ? R + 8.6 : solidH(x - nx * .3, wrap(z - nz * .3));
function findWall(reach, high = 1.2) {
  const p = S.p, vx = p.st === 'ground' ? p.vs : p.vx; let best = null, bd = reach;
  if (S.bs || p.vert) return null;
  if (inDrain() && Math.abs(p.x) > XL) { const g = Math.sign(p.x), d = XD - Math.abs(p.x); return d < reach && vx * g > -2 ? { x: g * XD, z: p.z, nx: -g, nz: 0, tx: 0, tz: 1, a: 1e6, b: 1e6, id: 'side' + g } : null; }
  const seen = new Set(), edge = (ax, az, bx, bz, o) => {
    let tx = bx - ax, tz = bz - az; const len = Math.hypot(tx, tz); if (len < 2) return; tx /= len; tz /= len; let nx = tz, nz = -tx;
    const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (o.pts ? inPoly(o.pts, mx + nx * .05, mz + nz * .05) : (o.x0 + o.x1) / 2 * nx + (o.z0 + o.z1) / 2 * nz > mx * nx + mz * nz) { nx = -nx; nz = -nz; }
    const rx = p.x - ax, rz = dz(p.z, az), d = rx * nx + rz * nz, u = rx * tx + rz * tz; if (d < -.05 || d >= bd || u < -.3 || u > len + .3 || vx * nx + p.vz * nz > 2) return;
    const x = p.x - nx * d, z = wrap(p.z - nz * d), k = clamp(u, .3, len - .3) - u; if (wallTop(x + tx * k, z + tz * k, nx, nz) < p.y + high || solidH(x + nx * .3, wrap(z + nz * .3)) > p.y + .5) return; // too low, or built against the next one
    bd = d; best = { x, z, nx, nz, tx, tz, a: u, b: len - u, id: `${nx.toFixed(2)} ${nz.toFixed(2)} ${(ax * nx + az * nz).toFixed(1)}` };
  };
  for (const ex of [-reach, reach]) for (const ez of [-reach, reach]) for (const o of nearBy(p.x + ex, wrap(p.z + ez))) {
    if (seen.has(o)) continue; seen.add(o); if (o.run || o.lo !== undefined && p.y < o.lo || o.h < p.y + high || (o.f && !o.pts)) continue;
    if (o.pts) o.pts.forEach((a, i) => { const b = o.pts[(i + 1) % o.pts.length]; edge(a[0], a[1], b[0], b[1], o); });
    else { edge(o.x0, o.z0, o.x0, o.z1, o); edge(o.x1, o.z0, o.x1, o.z1, o); edge(o.x0, o.z0, o.x1, o.z0, o); edge(o.x0, o.z1, o.x1, o.z1, o); }
  }
  return best;
}
function tryWall() {
  const p = S.p; if (p.hop || bumped(p) || p.air < .03) return false; const w = findWall(WREACH); if (!w || w.id === p.wid) return false; // one ride on each wall until the rat has touched something else
  const go = p.vx * w.tx + p.vz * w.tz, all = Math.hypot(p.vx, p.vz), look = Math.sin(view.a) * w.tx + Math.cos(view.a) * w.tz, d = Math.abs(go) > .8 ? Math.sign(go) : Math.abs(look) > .15 ? Math.sign(look) : w.b > w.a ? 1 : -1, in0 = clamp(w.a, .4, w.a + w.b - .4) - w.a; if ((d > 0 ? w.b : w.a) - in0 * d < 1) return false; // in0: caught at the very corner, start just past it
  Object.assign(p, { st: 'wall', wid: w.id, wx: w.nx, wz: w.nz, wtx: w.tx * d, wtz: w.tz * d, wl: (d > 0 ? w.b : w.a) - in0 * d, wt: 0, rv: clamp(Math.max(Math.abs(go), all * .8), 7, T.pushMax * ffK()), rdir: 1, x: w.x + w.nx * WOFF + w.tx * in0, z: wrap(w.z + w.nz * WOFF + w.tz * in0),
    vy: clamp(p.vy * .5 + 2.2, 3, 6), y: Math.max(p.y, groundY(p.x, p.z) + .35), flip: 0, grab: 0, fd: 0, ap: 0, ff: 0, tw: 0, twn: 0, spin: 0, dark: 0, plan: 0, bump: 0, charge: down.jump ? p.charge : 0 });
  delete hit.grab; delete hit.flip; delete rel.jump; const c = inCombo(); trick('Wallride', 250, c.wall ? .5 : 1); c.wall = 1; emit('wall'); return true;
}
function stepWall(dt) {
  const p = S.p, up = p.wt < 1.5 ? 5.5 : 14; p.wt += dt; if (down.jump) p.charge = Math.min(p.charge + dt, 1);
  S.combo && (S.combo.pts += 260 * dt * (S.combo.f || 1));
  p.rv = Math.max(6, p.rv - .8 * dt); p.vx = p.wtx * p.rv; p.vz = p.wtz * p.rv; p.vs = p.vx; p.vy -= up * (S.pw.slow > 0 ? .5 : 1) * dt; p.y += p.vy * dt;
  const x = p.x + p.vx * dt, z = wrap(p.z + p.vz * dt); p.wl -= p.rv * dt;
  const top = wallTop(p.x - p.wx * WOFF, wrap(p.z - p.wz * WOFF), p.wx, p.wz) - .35, ahead = solidH(x + p.wx * .35 + p.wtx * .7, wrap(z + p.wz * .35 + p.wtz * .7)) > p.y + .4, c = CELLS && p.vy > 0 ? roofAt(p.x + p.wx * .4, wrap(p.z + p.wz * .4), p.y) : 1e9;
  if (p.y > top) { p.y = Math.max(top, p.y - 6 * dt); p.vy = Math.min(p.vy, 0); } if (p.y + HEAD > c) { p.y = c - HEAD; p.vy = Math.min(p.vy, 0); }
  const end = p.wl <= 0 || ahead || top < p.y - .5, gy = groundY(p.x + p.wx * .3, wrap(p.z + p.wz * .3)), low = p.y <= gy + .02 && p.vy < 0; if (!ahead) { p.x = x; p.z = z; }
  if (rel.jump !== undefined || (down.jump && (end || low))) { // jump off: away from the wall, and higher than from the ground
    const v = jumpV(p.charge); delete rel.jump; p.charge = 0; offWall(6, v + 3 + Math.max(0, p.vy) * .5, ahead); trick('Wallie Jump', 300, 1); emit('ollie'); emit('walloff'); return;
  }
  if (low) { offWall(1.5, 0, ahead); p.y = groundY(p.x, p.z); return land(); }
  if (end || p.wt > 2.4) offWall(2.5, Math.max(p.vy, 1), ahead);
}
function offWall(push, vy, stop) {
  const p = S.p, k = stop ? 0 : 1; Object.assign(p, { st: 'air', air: 0, vert: 0, spin: 0, vy, vx: p.wtx * p.rv * k + p.wx * push, vz: p.wtz * p.rv * k + p.wz * push, x: p.x + p.wx * .5, z: wrap(p.z + p.wz * .5), grabLock: down.grab ? 1 : 0 }); if (inDrain()) p.x = clamp(p.x, -XD + .85, XD - .85);
}
function dropIn(g) {
  const p = S.p; delete hit.grind; Object.assign(p, { st: 'ground', s: g * (SL - .08), vs: -g * 6, spin: 0, latch: 2.5, lx: turnIn(), ly: pitchIn(), link: .6, needRevert: 1, grabLock: down.grab ? 1 : 0, manual: 0, up: 0, charge: 0 });
  const q = surf(p.s); p.x = q.x; p.y = q.y; emit('land', { hard: 0 });
}
function stepBail(dt) {
  const p = S.p; p.bt += dt;
  const g = groundY(p.x, p.z);
  if (p.y > g + .05) { p.vy -= T.gAir * dt; p.y += p.vy * dt; } else { p.y = g; p.vy = 0; p.vs *= 1 - 2.5 * dt; p.vz *= 1 - 2.5 * dt; }
  { const nx = clamp(p.x + p.vs * dt * .6, S.bs ? -BX : -XD + 1, S.bs ? BX : XD - 1), nz = wrap(p.z + p.vz * dt), city = inTown(); if (!city || groundY(nx, p.z) < p.y + .8) p.x = nx; else p.vs *= -.3; if (!city || (groundY(p.x, nz) < p.y + .8 && nz > EZ0 + .6 && nz < EZ1 - .6)) p.z = nz; else p.vz *= -.3; }
  p.y = Math.max(p.y, groundY(p.x, p.z));
  if (p.bt > T.bailWindow) giveUp();
}
const reverting = p => p.st === 'ground' && (p.gt > 0 || p.revT > 0 || (p.gs !== undefined && S.t >= p.gs && S.t - p.gs < T.turnTime + .12));
function smash(kind, name, pts, x, y, z) {
  const p = S.p; trick(name, pts); emit('smash', { kind, x, y, z, pts: Math.round(pts * S.combo.f) });
  if (p.st === 'ground' && !p.manual && p.link <= 0) p.link = .5;
}
const tookIt = (from, n) => { if (duo) { duo.took.push({ who: duo.i, from, n, t: S.t }); if (duo.took.length > 60) duo.took.shift(); } };
function stepWorld(dt) {
  const w = flow(), dq = own ? dt : 0, wd = dq * w, p = S.p; // dq moves what both players share, dt what is this rat's own
  S.wt += wd; stepPigeons(wd, w > 0); S.fan = (S.fan + 9 * wd) % TAU;
  for (const k of POWERS) if (S.pw[k] > 0) { S.pw[k] -= dt; if (S.pw[k] <= 0) { S.pw[k] = 0; emit('powerEnd', { power: k }); } }
  const alive = p.st !== 'bail', cy = p.y + .8;
  S.gem.forEach((c, i) => {
    if (c > 0) { S.gem[i] = c - dq; return; }
    const g = GEMS[i];
    if (alive && Math.hypot(p.x - g.x, cy - g.y, dz(p.z, g.z)) < 1.3) { S.gem[i] = 14; takeGem(g.type); tookIt(S.gem, i); }
  });
  if (S.big > 0 && (S.big -= dt) <= 0) { S.big = 0; p.b = p.bv = 0; p.safe = Math.max(p.safe, 1); emit('cheeseEnd'); }
  S.chz.forEach((c, i) => {
    if (c > 0) { S.chz[i] = c - dq; return; }
    const g = CHEESE[i]; if (!alive || Math.hypot(p.x - g.x, cy - g.y, dz(p.z, g.z)) > 1.5) return;
    S.chz[i] = T.cheeseBack; tookIt(S.chz, i); S.big = T.cheeseDur; if (S.combo) { S.combo.mult += 1; S.combo.names.push('Special Cheese'); } emit('cheese');
  });
  S.loose = S.loose.filter(g => { g.t -= dq; if (alive && Math.hypot(p.x - g.x, cy - g.y, dz(p.z, g.z)) < 1.3) { takeGem(g.type); return false; } return g.t > 0; });
  if (has('cats')) S.cat.forEach((c, i) => {
    const k = CATS[i];
    if (c.down > 0) { c.down -= dq; return; }
    c.x += k.sp * c.d * wd; if (c.x > k.x1) { c.x = k.x1; c.d = -1; } if (c.x < k.x0) { c.x = k.x0; c.d = 1; }
    if (!alive || Math.abs(dz(p.z, k.z)) > 1.25 || Math.abs(p.x - c.x) > 1.25 || p.y > 2) return;
    if (reverting(p)) { c.down = 10; c.broke = 1; S.cats++; smash('cat', 'Cat Smash', 500, c.x, .8, k.z); if (S.cats >= 3) goal('cats'); return; }
    if ((p.st === 'air' && p.y > .35) || p.st === 'grind' || S.pw.forward > 0 || S.big > 0) {
      c.down = 10; c.broke = 0; S.cats++; if (p.st === 'air') { p.vy = 8; p.air = 0; }
      trick('Cat Bop', 400); emit('bop', { x: c.x, z: k.z, pts: Math.round(400 * S.combo.f) }); if (S.cats >= 3) goal('cats');
      if (p.st === 'ground' && !p.manual && p.link <= 0) p.link = .5; // so a bop on the ground still banks
    } else bail('Clawed by a robot cat');
  });
  if (alive && inDrain() && !done.watch && !duo && Math.hypot(p.x - WATCH.x, cy - WATCH.y, dz(p.z, WATCH.z)) < 1.9) { goal('watch'); trick('Pocket Watch', 2000); }
  // rat traps
  if (has('traps')) S.trap.forEach((c, i) => {
    if (c.t > 0) { c.t -= dq; return; }
    const k = TRAPS[i]; if (!alive || p.y > .35 || (p.st !== 'ground' && p.st !== 'air') || Math.abs(p.x - k.x) > 1 || Math.abs(dz(p.z, k.z)) > .75) return;
    if (S.big > 0 || S.pw.forward > 0) { Object.assign(c, { t: T.smashBack, how: 'broken' }); smash('trap', 'Trap Smash', 400, k.x, .3, k.z); }
    else if (bail('Snapped by a rat trap')) { Object.assign(c, { t: 6, how: 'shut' }); p.vs *= .3; p.vz *= .3; emit('snap'); }
  });
  S.fanDown = Math.max(0, S.fanDown - dq);
  // the fan gate
  const now = dz(p.z, FAN.z);
  if (alive && has('fan') && !(S.fanDown > 0) && S.fz !== undefined && Math.abs(now) < 3 && Math.abs(S.fz) < 3 && Math.sign(now) !== Math.sign(S.fz)) {
    const rr = Math.hypot(p.x, cy - FAN.y);
    if (S.big > 0 || reverting(p)) { if (rr < FAN.rim + .4) { S.fanDown = T.smashBack; smash('fan', 'Fan Smash', 1500, 0, FAN.y, FAN.z); } }
    else if (rr < FAN.r) {
      const ang = Math.atan2(cy - FAN.y, p.x), blade = [0, 1, 2].some(i => { let d = ang - S.fan - i * TAU / 3; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < .3; });
      if (w === 1) bail('Shredded by the fan'); else if (blade) bail('Clipped a fan blade');
      else { trick('Fan Slip', 800); goal('fan'); if (p.st === 'ground' && !p.manual && p.link <= 0) p.link = .5; }
    } else if (rr < FAN.rim && Math.abs(p.x) < FAN.rim) { const g = Math.sign(S.fz) || -1, vz = p.st === 'grind' ? -g * p.rv : p.vz; p.z = wrap(FAN.z + g * .8); bump(p.st === 'ground' ? p.vs : p.st === 'grind' ? 0 : p.vx, vz, 0, g); S.fz = g * .8; return; }
  }
  S.fz = now;
}
/* ---------- the boss run ----------
   Everything about the chase lives in S.bs, so Rewind takes the robot, the cops and the smashed things back as well. */
const BOSS = 'Big Mittens', RAGE = [.2, .4, .6, .8, .93], COPX = [-6.6, 6.6, -4, 4], ATTACKS = ['laser', 'wave', 'yarn', 'laser', 'yarn', 'wave'];
let bossed = { wins: 0, best: 0, time: 0 }; try { const v = JSON.parse(localStorage.getItem('skaterat.boss') || 'null'); if (v) for (const k in bossed) bossed[k] = Math.max(0, +v[k] || 0); } catch {}
const saveBoss = () => { try { localStorage.setItem('skaterat.boss', JSON.stringify(bossed)); } catch {} };
function freshBoss() { return { z: BSTART - 31, x: 0, v: 0, t: 0, ph: 0, foot: 0, roar: 2.2, ob: BOBS.map(() => 0), back: 0, next: 6.5, atk: null, n: 0, rage: 0, ragen: 0, boost: 0, stun: 0, slow: 0, caught: 0, won: 0, crash: 0, time: 0, copT: 9, copN: 0, cops: COPX.map((x, i) => ({ x, z: BSTART - 25 + i, st: 'pack', t: 0, sd: 1, down: 0 })) }; }
const forwardV = p => p.st === 'grind' ? p.rv : p.vz, bossGap = () => S.p.z - S.bs.z - 6.5, tough = () => S.big > 0 || S.pw.forward > 0;
// rolling down the hill: the stick moves the rat straight across the road, towards the camera is faster and away from it slower
function bossRoll(dt, sp, a, k, tk) {
  const p = S.p, b = S.bs, f = pitchIn(), over = Math.abs(p.s) >= BX && Math.sign(p.s); let vx = Math.sin(a) * sp, vz = Math.max(0, Math.cos(a) * sp);
  const want = b.won ? 9 : b.slow > 0 ? 11 : (17 + (b.boost > 0 ? 7 : 0)) * (1 + f * (f > 0 ? .15 : .35)) * k;
  if (tk && f > -.3 && !(b.slow > 0) && !b.won) vz = Math.max(vz, vz < want ? Math.min(want, vz + 11 * k * dt) : vz + tuckA(vz, 25 * k) * dt);
  else vz = vz < want ? Math.min(want, vz + 11 * k * dt) : Math.max(want, vz - (p.push > 0 && f > -.3 ? 0 : f < -.3 || b.slow > 0 ? 13 : b.won ? 6 : 2.4) * dt);
  let lat = turnIn() * clamp(6 + vz * .28, 7, 14) * (p.manual ? .65 : 1); if (over && lat * over > 0) lat = 0;
  vx += clamp(lat - vx, -62 * dt, 62 * dt); if (over && vx * over > 0) vx = 0;
  return [Math.hypot(vx, vz), Math.atan2(vx, vz)];
}
// knocked off balance but still on the board: slow for a moment, and the combo is gone
function stumble(why) {
  const p = S.p, b = S.bs; if (S.big > 0 || p.safe > 0 || p.st === 'bail') return; p.vz *= .6; p.vs *= .3; p.vx *= .3; p.manual = 0; p.link = 0; p.push = 0; b.slow = .45; p.safe = .6; S.combo = null; emit('stumble', { why });
}
const bossBlocked = (x, z) => BOBS.some((o, i) => !S.bs.ob[i] && Math.abs(o.x - x) < BK[o.k].w + .6 && z > o.z - BK[o.k].d - 7 && z < o.z + BK[o.k].d + .6) || solidH(x, z) > 0;
const BSMASH = { car: ['Car Crunch', 800], bar: ['Barricade Smash', 300], crate: ['Crate Smash', 150], cone: ['Cone Punt', 50] };
function bossHits() {
  const p = S.p, b = S.bs; if (p.st === 'bail' || b.won) return;
  for (let i = 0; i < BOBS.length; i++) {
    const o = BOBS[i]; if (o.z < p.z - 4) continue; if (o.z > p.z + 4) break; const K = BK[o.k]; if (b.ob[i] || Math.abs(p.x - o.x) > K.w + .3 || Math.abs(p.z - o.z) > K.d + .3) continue;
    if (o.k === 'hole') { if (p.st === 'ground' && !tough()) bail('Fell down a manhole'); continue; }
    if (p.y > K.h - .1) { if (o.k === 'car' && p.st === 'air' && p.vy < 0 && p.y < K.h + .3) { p.vy = 9; p.air = 0; trick('Car Hop', 250); emit('ollie'); emit('thud'); } continue; }
    if (tough()) { b.ob[i] = 1; smash(o.k, ...BSMASH[o.k], o.x, .7, o.z); continue; }
    if (o.k === 'cone' || o.k === 'crate') { b.ob[i] = 1; p.vz *= o.k === 'cone' ? .85 : .55; emit('knock', { k: o.k, x: o.x, z: o.z }); continue; }
    if (p.safe > 0) return; const sx = Math.sign(p.x - o.x) || 1, side = Math.abs(p.x - o.x) - K.w > Math.abs(p.z - o.z) - K.d && p.z > o.z - K.d, vx = p.st === 'ground' ? p.vs : p.vx || 0; bump(vx, forwardV(p), side ? sx : 0, side ? 0 : -1); if (side) p.x = o.x + sx * (K.w + .35); else p.z = o.z - K.d - .35; if (p.st === 'ground') p.s = p.x;
    if (o.k === 'bar') { b.ob[i] = 1; emit('knock', { k: 'bar', x: o.x, z: o.z }); } return;
  }
}
function chaseCops(wd, fwd, prog) {
  const p = S.p, b = S.bs, on = p.st !== 'bail' && !b.won && !b.caught;
  b.cops.forEach((c, i) => {
    c.t += wd; if (c.down > 0) { if ((c.down -= wd) <= 0) { c.st = 'pack'; c.z = Math.min(c.z, b.z - 3); } return; }
    if (c.st === 'pack' || !on) { c.st = 'pack'; const tz = b.z + (i > 1 ? 9.5 : 5.5); c.z += (b.v + clamp((tz - c.z) * 2, -14, 14)) * wd; c.x += (COPX[i] - c.x) * Math.min(1, wd * 2); return; }
    const near = (p.z + .3 - c.z) * 5;
    if (c.st === 'chase') { c.z += (fwd + Math.min(11, near)) * wd; c.x += clamp(p.x + c.sd * 3.7 - c.x, -9 * wd, 9 * wd); if (p.z - c.z < .9) { c.st = 'side'; c.t = 0; } }
    else if (c.st === 'side') { c.z += (fwd + near) * wd; c.x += clamp(p.x + c.sd * 3.5 - c.x, -12 * wd, 12 * wd); if (c.t > .8) { c.st = 'lunge'; c.t = 0; emit('lunge'); } }
    else { c.z += (fwd + near) * wd; c.x -= c.sd * 8.6 * wd; if (c.t > .8) c.st = 'pack'; }
    if (c.st !== 'lunge' || Math.abs(p.x - c.x) > 1 || Math.abs(p.z - c.z) > 1.5 || p.y > 2.2) return;
    if (reverting(p)) { c.down = 6; c.broke = 1; S.cats++; smash('cat', 'Cat Smash', 500, c.x, .8, c.z); }
    else if ((p.st === 'air' && p.y > .3) || p.st === 'grind' || tough()) { c.down = 6; c.broke = 0; S.cats++; if (p.st === 'air') { p.vy = 8; p.air = 0; } trick('Cat Bop', 400); emit('bop', { x: c.x, z: c.z, pts: Math.round(400 * S.combo.f) }); if (p.st === 'ground' && !p.manual && p.link <= 0) p.link = .5; }
    else { c.down = 4; c.broke = 0; stumble('Tackled by a cop cat'); }
  });
  if (on && !b.atk && !(b.rage > 0) && prog < (RAGE[b.ragen] ?? 1) - .03 && (b.copT -= wd) <= 0) { const c = b.cops[b.copN++ % 4]; if (c.st === 'pack' && !(c.down > 0)) { c.st = 'chase'; c.sd = p.x > 3 ? -1 : p.x < -3 ? 1 : b.copN % 2 ? 1 : -1; c.z = Math.max(c.z, p.z - 26); b.copT = 9; emit('siren', { boss: 1 }); } }
}
function stepBoss(dt) {
  const p = S.p, b = S.bs, w = S.pw.pause > 0 ? 0 : S.pw.slow > 0 ? T.slowScale : 1, wd = dt * w, prog = clamp((p.z - BSTART) / (BFIN - BSTART), 0, 1), fwd = p.st === 'bail' ? 0 : forwardV(p);
  if (Math.abs(p.x) > BX + .15 && p.st !== 'grind') { p.x = Math.sign(p.x) * (BX + .15); if (p.st === 'ground') p.s = p.x; p.vx *= -.2; }
  b.t += wd; b.boost = Math.max(0, b.boost - dt); b.slow = Math.max(0, b.slow - dt); if (!b.won) b.time += dt;
  bossHits();
  // the robot: a little faster further down, never too far behind, and a sprint now and then
  let gap = bossGap(), v = lerp(18.3, 22, prog);
  if (gap > 60 && w === 1) b.rage = 0;
  if (gap > 90 && w === 1 && !b.won && !b.crash && !(S.pw.forward > 0)) { b.z = p.z - 96.5; b.v = Math.max(b.v, fwd); gap = 90; if (b.t > (b.lp || 0)) { b.lp = b.t + 4; emit('leap'); } } // he never drops out of the chase for long
  if (b.crash || b.caught) v = 0; else if (b.won) v = 36; else if (b.roar > 0) { if (b.roar > 1.9 && b.roar - wd <= 1.9) emit('roar'); b.roar -= wd; v = 4; }
  else if (p.st === 'bail') v *= .6; else if (b.rage > 0 && gap < 60) { b.rage -= wd; v = Math.max(v, fwd) + (gap < 9 ? 2 : 5.5); } else if (gap > 31) v = Math.max(v, fwd + Math.min(16, 1 + (gap - 31) * .35)); else if (gap < 12) v -= 2.4;
  if (b.stun > 0) { b.stun -= wd; v = 3; } if (b.atk?.k === 'wave' && b.atk.t < 1.1) v *= .75;
  b.v += (v - b.v) * Math.min(1, wd * (b.won ? 6 : 3)); if (b.crash) b.v = 0; b.z += b.v * wd; b.x += (clamp(p.x, -6, 6) * .55 - b.x) * Math.min(1, wd * 1.4);
  b.ph += b.v * wd * .36; if (Math.floor(b.ph / Math.PI) !== b.foot) { b.foot = Math.floor(b.ph / Math.PI); emit('stomp', { gap }); }
  while (b.back < BOBS.length && BOBS[b.back].z < b.z + 2.5) { const o = BOBS[b.back]; if (!b.ob[b.back] && o.k !== 'hole' && Math.abs(o.x - b.x) < 6) { b.ob[b.back] = 2; emit('crush', { k: o.k, x: o.x, z: o.z, gap }); } b.back++; }
  if (has("cats")) chaseCops(wd, fwd, prog);
  // the bottom of the hill: the rat fits under the bridge, the robot does not
  if (!b.won && p.st !== 'bail' && p.z >= BFIN) { b.won = .001; b.atk = null; b.rage = 0; S.pw = { slow: 0, pause: 0, forward: 0 }; if (S.combo) bank(); emit('escape'); }
  if (b.won) { b.won += dt; p.safe = 1; b.z = Math.max(b.z, BFIN - 62); if (!b.crash && b.z + 3.4 >= BFIN) { b.crash = .001; b.z = BFIN - 3.4; emit('robocrash'); } if (b.crash && (b.crash += dt) > 3.4) bossEnd(true); return; }
  if (S.big > 0 && gap < 1.5) { b.z -= 14; b.stun = 1.4; b.v = 0; emit('bonk'); gap = bossGap(); }
  if (!b.caught && gap <= 0 && (p.st === 'bail' || !(p.safe > 0))) { b.caught = 1; if (p.st === 'bail') p.why = `Caught by ${BOSS}`; else bail(`Caught by ${BOSS}`); p.bt = -1; p.vz *= .2; emit('caught'); }
  if (b.caught || p.st === 'bail') return;
  // sprints and attacks
  if (prog > (RAGE[b.ragen] ?? 9)) { b.ragen++; b.rage = 3.2; emit('rage'); }
  const a = b.atk; if (!a) { if (!(b.rage > 0) && !(b.roar > 0) && prog < .965 && gap < 75 && !b.cops.some(c => c.st !== 'pack' && !(c.down > 0) && has('cats')) && (b.next -= wd) <= 0) { b.atk = { k: ATTACKS[b.n++ % 6], t: 0, x: p.x, z: 0, hit: 0 }; emit('attack', { k: b.atk.k }); } return; }
  const t0 = a.t; a.t += wd; const done1 = () => { b.atk = null; b.next = lerp(4.4, 2.7, prog); };
  if (a.k === 'laser') { if (a.t < .6) a.x = p.x; if (t0 < 1.15 && a.t >= 1.15) emit('laser'); if (a.t >= 1.15 && a.t < 1.6 && !a.hit && Math.abs(p.x - a.x) < 1.1 && p.y < 2.5 && w > 0) { a.hit = 1; if (!tough()) bail('Zapped by laser eyes'); } if (a.t > 1.8) done1(); }
  else if (a.k === 'wave') { if (a.t < .75) return; if (t0 < .75) { a.z = b.z + 5; emit('slam', { gap }); } const z0 = a.z; a.z += Math.max(40, fwd + 17) * wd; if (!a.hit && a.z >= p.z - .4 && z0 < p.z + 1) { a.hit = 1; if (p.y < .5) { if (!tough()) stumble('Knocked by the shockwave'); } else emit('dodge'); } if (a.z > p.z + 26) done1(); }
  else { if (a.t < .55) return; if (t0 < .55) { a.z = b.z + 6; a.x = b.x; emit('yarn'); } const d = p.z - a.z; a.z += (Math.max(fwd, 15) + 15) * wd; if (d > 7) a.x += clamp(p.x - a.x, -6.5 * wd, 6.5 * wd); if (!a.hit && Math.abs(d) < 1.7 && Math.abs(p.x - a.x) < 1.5) { if (tough()) { smash('yarn', 'Yarn Smash', 400, a.x, 1.2, a.z); return done1(); } if (p.y < .7) { a.hit = 1; stumble('Tangled in yarn'); } } if (a.z > p.z + 26) done1(); }
}
function bossBank(total) { const b = S.bs; if (b.won || total < 200) return ''; b.boost = Math.min(5, b.boost + .8 + total / 1400); return 'Speed boost!'; }
const feet = m => Math.max(0, Math.round(m * 3.281)).toLocaleString('en-US'), mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function bossEnd(won) {
  const b = S.bs, first = won && !bossed.wins; if (S.combo) bank(); if (won) S.score += 5000; const top = S.score > bossed.best; if (top) bossed.best = S.score;
  if (won) { bossed.wins++; if (!bossed.time || b.time < bossed.time) bossed.time = b.time; } saveBoss();
  openMenu(won ? 'You got away!' : 'Caught!', won ? `${BOSS} did not fit under the bridge. ${S.score.toLocaleString('en-US')} points in ${mmss(b.time)}${top ? ', your best yet' : ''}.${first ? ' You won the Police cap: find it under Customize rat.' : ''}` : `${BOSS} got you ${feet(BFIN - S.p.z)} feet from the bottom, with ${S.score.toLocaleString('en-US')} points. Save a time power for when he sprints.`, won ? 'Run it again' : 'Try again');
}
function beginBoss() {
  if (inCity()) { warm = null; talk = null; } setMap('boss'); renew(); hist = []; rw = null; for (const o of [hit, rel, down]) for (const k in o) delete o[k];
  Object.assign(S.p, { x: 0, s: 0, z: BSTART, vs: 0, vz: 15 }); view.a = 0; view.free = 0; shown = ['Boss', '', 'Keep skating']; resume(); emit('bossstart');
}
/* what the chase puts on the screen */
const WICO = { jump: ['#ffc21a', 'M0-15L14 2H6V15H-6V2H-14Z', 'Jump'], block: ['#ee4b2b', 'M-10-14L0-4L10-14L14-10L4 0L14 10L10 14L0 4L-10 14L-14 10L-4 0L-14-10Z', 'Dodge'], ramp: ['#1f8fff', 'M-15 13L15-12V13Z', 'Ramp'], rail: ['#3fc48f', 'M-16-6H16V0H11V13H6V0H-6V13H-11V0H-16Z', 'Grind'] };
let warnEls = null;
function bossHud() {
  document.body.classList.toggle('boss', inBoss()); if (!inBoss()) return; const p = S.p, b = S.bs, span = BFIN - BSTART, at = z => clamp((z - BSTART) / span, 0, 1) * 100, gap = Math.max(0, bossGap());
  $('best').textContent = bossed.best.toLocaleString('en-US'); $('crat').style.left = at(p.z) + '%'; $('ccat').style.left = at(b.z + 6) + '%'; $('cfill').style.width = at(p.z) + '%';
  const w = S.pw.pause > 0 ? 'paused' : S.pw.slow > 0 ? 'slowed' : ''; $('cgap').textContent = b.won ? 'Under the bridge!' : `${BOSS} is ${feet(gap)} ft behind${w ? `, ${w}` : ''}`; $('chase').classList.toggle('hot', !b.won && gap < 14 && phase === 'play'); $('chase').classList.toggle('cold', !!w);
  if (!warnEls) { warnEls = Array.from({ length: 16 }, () => { const e = document.createElement('div'); e.className = 'wi'; $('warn').append(e); return e; }); }
  let n = 0; const v = Math.max(13, forwardV(p)), on = phase === 'play' && p.st !== 'bail' && !b.won && !frozen;
  if (on) for (const o of BWARN) { const d = o.z - p.z; if (d < 7) continue; const t = d / v; if (t > 2.3 || n >= 16) break; if ((o.gem !== undefined && S.gem[o.gem] > 0) || (o.chz !== undefined && S.chz[o.chz] > 0) || (o.trap && !has('traps'))) continue;
    const e = warnEls[n++], u = clamp((t - 7 / v) / (2.3 - 7 / v), 0, 1), q = R3?.at(o.x, 0, p.z + 6.5) || [.5, .9]; if (e.dataset.k !== o.k) { e.dataset.k = o.k; const c = WICO[o.k]; e.innerHTML = c ? `<svg viewBox="-30 -30 60 60"><circle r="25" fill="${c[0]}" stroke="#fff" stroke-width="9"/><circle r="25" fill="${c[0]}" stroke="#23202b" stroke-width="4"/><path d="${c[1]}" fill="#23202b"/></svg><span>${c[2]}</span>` : `${icon(o.k)}<span>${PNAME[o.k] || 'Cheese'}</span>`; }
    e.style.cssText = `display:block;left:${(clamp(q[0], .05, .95) * 100).toFixed(1)}%;bottom:${lerp(104, -8, u).toFixed(0)}px;opacity:${lerp(1, .55, u).toFixed(2)};transform:translateX(-50%) scale(${lerp(1.05, .55, u).toFixed(2)});z-index:${20 - n}`; }
  for (; n < 16; n++) warnEls[n].style.display = 'none';
}
function bossHint() {
  const p = S.p, b = S.bs, k = POWERS.find(q => S.ch[q] > 0); if (b.won) return ''; const st = using === 'pad' ? 'the stick' : `${kname(KEYS.left)} and ${kname(KEYS.right)}`;
  if (b.time < 4.5) return `Skate for your life! ${using === 'pad' ? 'Stick' : st} left and right to dodge, ${key('flip')} to push`;
  if (b.atk) return b.atk.k === 'laser' ? (b.atk.t < 1.6 ? 'Laser eyes: get out of the red lane!' : '') : b.atk.k === 'wave' ? (b.atk.hit ? '' : `Shockwave: jump it with ${key('jump')}!`) : b.atk.hit ? '' : 'Yarn ball: jump it or dodge it!';
  if (b.rage > 0) return k ? `He's sprinting! Use ${key(k)} for ${PNAME[k]}` : `He's sprinting! Keep pushing with ${key('flip')}`;
  if (b.cops.some(c => c.st === 'side' || c.st === 'lunge') && has('cats')) return `Cop cat beside you: jump on him with ${key('jump')}`;
  if (k && !seen.bossPow) return `Press ${key(k)}: ${k === 'pause' ? 'Pause stops the robot' : k === 'slow' ? 'Slow drags the robot down' : 'Fast Forward leaves him behind'}`;
  if (b.time < 14) return `Yellow stripes: jump with ${key('jump')}. Red stripes: go around`;
  if (b.time < 21) return 'Land tricks for a speed boost. Grab the floating signs for time powers';
  return '';
}
function bossReact(e) {
  const near = clamp(1 - (e.gap ?? 30) / 55, .1, 1);
  if (e.type === 'stomp') rumble(70, .5 * near * near, 0); else if (e.type === 'rage') { say(`${BOSS} is sprinting!`, '', 1.6); rumble(500, .9, .5); }
  else if (e.type === 'stumble') { comic(['WHOA!', 'OOF!', 'YIKES!'][wordN % 3], 0, e.why, .8, 'fall'); rumble(260, .9, .5); }
  else if (e.type === 'slam') rumble(260, 1, .3); else if (e.type === 'laser') rumble(300, .4, 1); else if (e.type === 'bonk') comic('BONK!', 0, 'Too cheesy to catch', 1, 'cat');
  else if (e.type === 'ready') say(`${PNAME[e.power]} ready`, `Press ${key(e.power)}`, 1.5); else if (e.type === 'caught') { comic('GOTCHA!', 0, '', 1, 'fall'); rumble(600, 1, 1); }
  else if (e.type === 'escape') say('You made it!', 'Watch this', 3); else if (e.type === 'robocrash') { comic('KRAKOOM!', 5000, 'Too big for the bridge', 1, 'cat'); rumble(700, 1, 1); }
  else if (e.type === 'bossstart') say('Run!', `${BOSS} wants his cheese back`, 2.2); else if (e.type === 'power') seen.bossPow = 1; else if (e.type === 'knock') rumble(100, .5, .4);
}

let tick = 0;
function step(dt) {
  S.t += dt; const p = S.p;
  p.railCd = Math.max(0, p.railCd - dt); p.safe = Math.max(0, p.safe - dt); p.revT = Math.max(0, p.revT - dt); if (p.st !== 'ground') p.gt = 0; if (p.st !== 'air') p.hop = null; if (p.st === 'ground') p.hopFrom = -1; if (p.st !== 'air' && p.st !== 'wall') p.wid = '';
  if (took('rewind', .3)) { startRewind(); if (phase !== 'play') return; }
  if (p.st !== 'bail') { for (const k of POWERS) if (took(k)) usePower(k); if (S.combo) { const c = S.combo; c.t += dt; if (p.st === 'grind') c.tg = (c.tg || 0) + dt; else if (p.manual && p.st === 'ground') c.tm = (c.tm || 0) + dt; else if (p.vert && p.st === 'air') c.hi = Math.max(c.hi || 0, p.y - R); } }
  if (storyOn() && tryTalk()) return;
  if (!down.jump && rel.jump === undefined && p.st !== 'air') p.charge = 0; // let go without a jump (a pause, a bump): stand up again
  const st0 = p.st, vy0 = p.vy, air0 = p.air, ev0 = events.length;
  ({ ground: stepGround, air: stepAir, grind: stepGrind, lip: stepLip, wall: stepWall, bail: stepBail })[p.st](dt);
  // only for the picture: how long ago the wheels touched and how hard, and whether the rat is up there because of a jump
  p.ld = Math.min(1, (p.ld ?? 1) + dt); if (st0 === 'air' && (p.st === 'ground' || p.st === 'grind')) { p.ld = 0; p.lh = Math.max(0, -vy0); } if (p.st === 'air' && (st0 !== 'air' || p.air < air0)) p.oj = events.slice(ev0).some(e => e.type === 'ollie') ? 1 : 0;
  if (phase !== 'play') return;
  stepView(dt); stepWorld(dt); if (inCity()) { stepStory(dt); if (phase !== 'play') return; } if (inPlace()) stepPlace(dt); if (S.bs) { stepBoss(dt); if (phase !== 'play') return; } fives();
  if (rel.jump !== undefined && S.t - rel.jump > .12) delete rel.jump;
  if (!(S.pw.pause > 0) && !tut && !duo && inDrain()) S.clock -= dt * (S.pw.forward > 0 ? 2 : 1);
  S.rush = Math.max(0, S.rush - dt * .012);
  if (++tick % 4 === 0) { if (S.p.st !== 'bail') { hist.push(snap()); if (hist.length > T.rewindMax * SNAPS) hist.shift(); } if (rec) recFrame(); }
  if (S.clock <= 0) { S.clock = 0; if (!S.combo && S.p.st !== 'bail') finish(); }
}

//@include duo.js
//@include film.js
/* ---------- menus ---------- */
let sound = true;
const HOME = 'Free Skate', homeText = () => `${RAT.name ? `Skating as ${RAT.name}. ` : ''}Win New Rat City one turf at a time, skate three real places in Cleveland, or outrun a giant robot cat.`;
let shown = ['Skate Rat', homeText(), HOME], card = '', tab = 0, turn = 0, storyUp = false; // storyUp: the story code further down has loaded
const atHome = () => !tut && shown[2] === HOME;
function openMenu(title, lead, btn) {
  if (duo) { for (const i of [1, 0]) { sw(i); if (phase === 'rewind') endRewind(); phase = 'menu'; } pane = null; document.body.classList.toggle('pad', using === 'pad'); }
  if (phase === 'rewind') endRewind(); if (talk) nextTalk(true);
  if (tut) [title, lead, btn] = ['Tutorial', `Lesson ${tut.i + 1} of ${LESSONS.length}: ${lt(LESSONS[tut.i])}.`, 'Keep practicing'];
  else { if (inCity() && !duo && title === 'Paused') { title = CITY; lead = pauseLead(); } if (inPlace() && !duo && title === 'Paused') { title = MAPS[MAP].name; lead = placeLead(); } if (inBoss() && title === 'Paused') lead = `${BOSS} is waiting. ${feet(BFIN - S.p.z)} feet to go.`; shown = [title, lead, btn]; }
  phase = 'menu'; $('mt').textContent = title; $('mt').className = /\S{9}/.test(title) || (inPlace() && !duo && title.length > 9) ? 'long' : ''; $('ml').textContent = lead; $('play').textContent = btn; $('menu').classList.remove('in'); document.body.classList.remove('playing');
  if (btn !== 'Keep skating' && !tut && recEnd()) $('ml').textContent += ' Your recording is saved under Recordings.'; endBind();
  $('again').hidden = btn !== 'Keep skating' || (inCity() && !duo); $('again').textContent = inPlace() && !duo ? 'Back to the start' : 'Restart run'; $('skip').hidden = $('leave').hidden = !tut; lessonList(false);
  $(shown[2] === HOME && !tut ? 'storyb' : 'play').focus();
}
// the card beside the menu: '' (just the rat), 'controls', 'lessons' or 'custom'
function showCard(c) {
  endBind(); const home = atHome(); card = c; if (c === 'controls') { drawControls(); padUI(); } $('rstc').hidden = $('camb').hidden = home; $('padreset').hidden = !home; $('lessons').hidden = c !== 'lessons'; $('controls').hidden = c !== 'controls'; $('obst').hidden = c !== 'obst'; $('gfx').hidden = c !== 'gfx'; $('gfxb').textContent = !home && c === 'gfx' ? 'Controls' : 'Graphics'; $('two').hidden = c !== 'two'; $('res').hidden = c !== 'res'; $('tapes').hidden = c !== 'tapes'; $('moves').hidden = c !== 'moves'; $('places').hidden = c !== 'places'; $('locb').hidden = !home && (!inPlace() || !!duo || !!tut); $('locb').textContent = !home && c === 'places' ? 'Controls' : 'Locations'; $('locb').className = home ? 'mb' : 'alt'; $('tapb').className = home ? 'mb r' : 'alt'; $('movb').hidden = home; $('movb').textContent = c === 'moves' ? 'Controls' : 'Move list'; $('tapb').textContent = !home && c === 'tapes' ? 'Controls' : 'Recordings'; $('duob').hidden = !home; $('tutb').hidden = $('who').hidden = !!duo; $('obsb').hidden = !!tut; $('obsb').textContent = !home && c === 'obst' ? 'Controls' : 'Obstacles'; if (c === 'obst') drawObst(); $('custom').hidden = c !== 'custom'; $('main').hidden = c === 'custom';
  $('menu').dataset.scr = c === 'custom' ? 'custom' : home ? 'home' : 'pause'; $('tutb').textContent = home ? 'Tutorial' : c === 'lessons' ? 'Controls' : tut ? 'All lessons' : 'Tutorial'; $('tutb').className = home ? 'mb r' : 'alt';
  $('storyb').hidden = $('bossb').hidden = $('ctlb').hidden = !home; if (storyUp) drawReplay(); $('custb').className = home ? 'mb' : 'alt'; $('homeb').hidden = home || !!tut; $('tag').textContent = RAT.name; $('tag').hidden = !RAT.name || !(c === 'custom' || (home && c === ''));
}
function goHome() {
  const kept = recEnd();
  if (duo) { quitDuo(); setMap('drain'); } else if (inBoss()) setMap('drain'); else if (inTown()) { setMap('drain'); warm = null; $('goals').firstElementChild.textContent = 'Storm drain goals'; } else if (S.score > best) { best = S.score; store(); }
  S = fresh(); hist = []; view.a = 0; view.free = 0; for (const o of [hit, rel, down]) for (const k in o) delete o[k];
  openMenu('Skate Rat', homeText() + (kept ? ' Your recording is saved under Recordings.' : ''), HOME); emit('place');
}
/* the customize screen */
const RNAMES = ['Gouda', 'Nibbles', 'Cheddar', 'Brie', 'Skidmark', 'Whiskers', 'Ratatat', 'Grindy', 'Squeak', 'Munster', 'Scurry', 'Kickrat', 'Ollie', 'Feta'];
//@include chars.js
let fit = null;
function openCustom() {
  audio(); turn = 0; asking = false; before.clear(); if (!atHome()) { fit = { S, hist, a: view.a, map: MAP, duo }; if (duo) { duo.ps[0] = mine(); quitDuo(); } setMap('drain'); S = fresh(); hist = []; view.a = 0; view.free = 0; emit('place'); }
  showCard('custom'); setTab(0);
}
function drawObst(keep) {
  $('olist').innerHTML = OBST.map(([k, n]) => `<div class="ob"><span id="o_${k}">${n}</span><button role="switch" data-k="${k}" aria-checked="${!!obst[k]}" aria-labelledby="o_${k}">${obst[k] ? 'On' : 'Off'}</button></div>`).join('');
  $('olist').querySelectorAll('button').forEach(b => b.onclick = () => { setObst(b.dataset.k, !obst[b.dataset.k]); drawObst(b.dataset.k); });
  if (keep) $('olist').querySelector(`[data-k="${keep}"]`).focus();
}
function drawGfx(keep) {
  $('glist').innerHTML = GFX.map(([k, n, how, w]) => { const on = k === 'low' ? !gfx.low : !!gfx[k]; return `<div class="ob"><span><span id="g_${k}">${n}</span><small>${how}</small></span>${k === 'low' ? `<button data-k="low" aria-labelledby="g_low">${gfx.low ? 'Low' : 'High'}</button>` : `<button role="switch" data-k="${k}" aria-checked="${on}" aria-labelledby="g_${k}">${on ? 'On' : 'Off'}</button>`}</div>`; }).join('');
  $('glist').querySelectorAll('button').forEach(b => b.onclick = () => { setGfx(b.dataset.k, !gfx[b.dataset.k]); drawGfx(b.dataset.k); });
  if (keep) $('glist').querySelector(`[data-k="${keep}"]`).focus();
}
function openGfx() { audio(); if (card === 'gfx') return void showCard(atHome() ? '' : 'controls'); drawGfx(); showCard('gfx'); $('glist').querySelector('button').focus(); }
// Easy: the rat keeps its own balance in manuals, grinds and edge tricks. Hard: you do it, with the meter
let easy = 0; try { easy = localStorage.getItem('skaterat.easy') === '1' ? 1 : 0; } catch {}
function setEasy(v) { easy = v; try { localStorage.setItem('skaterat.easy', String(v)); } catch {} $('difb').textContent = `Difficulty: ${v ? 'Easy' : 'Hard'}`; $('difb').title = v ? 'Easy: the rat balances by itself' : 'Hard: you balance manuals and grinds'; }
$('difb').onclick = () => { audio(); setEasy(easy ? 0 : 1); if (!easy) for (const { p } of duo ? [S, duo.ps[1].S] : [S]) { p.b = p.bv = 0; p.safe = Math.max(p.safe, 1); } }; setEasy(easy);
const CAMS = ['Third person', 'Close behind']; let camV = 0;
try { camV = localStorage.getItem('skaterat.cam') === '1' ? 1 : 0; } catch {}
function setCam(v) { camV = v; try { localStorage.setItem('skaterat.cam', String(v)); } catch {} $('camb').textContent = `Camera: ${CAMS[v]}`; }
$('camb').onclick = () => { audio(); setCam(camV ? 0 : 1); }; setCam(camV);
function openObst() { audio(); if (card === 'obst') return void showCard(atHome() ? '' : 'controls'); showCard('obst'); $('olist').querySelector('button').focus(); }
const closeCard = () => { if (card === 'custom') return closeCustom(); const b = $(card === 'lessons' ? 'tutb' : card === 'obst' ? 'obsb' : card === 'gfx' ? 'gfxb' : card === 'two' ? 'duob' : card === 'tapes' ? 'tapb' : card === 'moves' ? 'movb' : card === 'places' ? 'locb' : 'ctlb'); showCard(atHome() ? '' : 'controls'); b.focus(); };
function closeCustom() {
  if (asking) { asking = false; drawTab(); return void $('cdel').focus(); } // going back from "Delete?" only keeps the character
  RAT.name = RAT.name.trim(); setRat({}); if (fit?.duo) { setMap(fit.map); duo = fit.duo; fit = null; take(duo.ps[0]); duoOn(); for (const i of [1, 0]) as(i, () => emit('place')); showCard('controls'); return void $('custb').focus(); } if (fit) { S = fit.S; hist = fit.hist; view.a = fit.a; setMap(fit.map); fit = null; emit('place'); showCard('controls'); return void $('custb').focus(); }
  shown[1] = homeText(); $('ml').textContent = shown[1]; showCard(''); $('custb').focus();
}
function setTab(i) { tab = (i + TABS.length) % TABS.length; turn = 0; asking = false; drawTab(); $('tabs').children[tab].focus(); }
function drawTab(keep) {
  $('who2').hidden = tab === 0; // the list of characters is right there
  $('tabs').innerHTML = TABS.map(([n], i) => `<button class="${i === tab ? 'on' : ''}" aria-pressed="${i === tab}">${n === 'Board' && blades() ? 'Blades' : n}</button>`).join(''); [...$('tabs').children].forEach((b, i) => b.onclick = () => setTab(i));
  const hide = k => (blades() ? boardOnly : bladeOnly).includes(k) || (k === 'hatC' && ['No hat', 'Police cap'].includes(RAT.hat)) || (k === 'tailC' && !['Bow', 'Stripes'].includes(RAT.tail)) || (k === 'print' && RAT.shirt === 'Puffer vest') || (k === 'specsC' && RAT.specs === 'No glasses') || (k === 'artC' && ['Plain', 'Rainbow', 'Taxi', 'Subway', 'Pizza', 'Skyline'].includes(RAT.art)) || (k === 'backC' && RAT.back === 'Nothing') || (k === 'neckC' && ['Nothing', 'Gold rope', 'Hourglass'].includes(RAT.neck)) || (k === 'gloveC' && RAT.glove === 'Bare paws') || (k === 'shoeC' && RAT.shoes === 'Wheat boots') || (RAT.shirt === 'No shirt' && ['shirtC', 'print', 'printC'].includes(k)) || (k === 'printC' && RAT.print === 'No print' && !['Jersey', 'Varsity jacket', 'Puffer vest'].includes(RAT.shirt));
  const box = $('opts');
  if (tab === 0) {
    box.innerHTML = charsHtml() + `<label for="nmi">Name</label><div class="row"><input id="nmi" maxlength="${NAMEMAX}" autocomplete="off" spellcheck="false" placeholder="Type a name"><button id="rnm">Random name</button></div><div id="osk">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map(c => `<button data-c="${c}">${c}</button>`).join('')}<button data-c=" " class="w">Space</button><button data-c="del" class="w">Backspace</button></div>`;
    wireChars();
    const inp = $('nmi'), put = v => { inp.value = cleanName(v); setRat({ name: inp.value }); }; inp.value = RAT.name; inp.oninput = () => { const v = cleanName(inp.value); if (v !== inp.value) inp.value = v; setRat({ name: v }); };
    $('rnm').onclick = () => { let n; do n = RNAMES[Math.floor(Math.random() * RNAMES.length)]; while (n === RAT.name); put(n); };
    $('osk').querySelectorAll('button').forEach(b => b.onclick = () => { const c = b.dataset.c, v = [...inp.value]; put(c === 'del' ? v.slice(0, -1).join('') : inp.value + (v.length && v.at(-1) !== ' ' ? c.toLowerCase() : c)); });
    return;
  }
  box.innerHTML = TABS[tab][1].filter(f => !hide(f[0])).map(([k, label, opts, many]) => { const cur = opts.find(c => valOf(c) === RAT[k]); return `<div class="fl" id="l_${k}">${label}${Array.isArray(cur) ? `: ${cur[0]}` : ''}</div><div class="${Array.isArray(opts[0]) ? 'sw' : 'lg'}" role="group" aria-labelledby="l_${k}">${opts.map(c => { const v = valOf(c), on = many ? (v === 'None' ? !RAT[k].length : RAT[k].includes(v)) : RAT[k] === v; return Array.isArray(c) ? `<button data-k="${k}" data-v="${v}" style="background:${v}" title="${c[0]}" aria-label="${c[0]}" aria-pressed="${on}"></button>` : `<button data-k="${k}" data-v="${v}" aria-pressed="${on}"${lockOf(k, v) ? ` class="lk" data-l="${lockOf(k, v)}" aria-label="${v}, locked. ${lockOf(k, v)}"` : ''}>${v}</button>`; }).join('')}</div>`; }).join('') + '<div id="lkt" role="status"></div>';
  box.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.l) { $('lkt').textContent = `${b.dataset.v} is locked. ${b.dataset.l}.`; $('lkt').scrollIntoView({ block: 'nearest' }); return; } { const { k, v } = b.dataset, l = RAT[k]; setRat({ [k]: !Array.isArray(l) ? v : v === 'None' ? [] : l.includes(v) ? l.filter(n => n !== v) : [...l, v] }); } if (/^(back|tail)/.test(b.dataset.k)) turn = 2.5; else if (b.dataset.k.startsWith('neck')) turn = 0; drawTab(b.dataset); });
  if (keep) box.querySelector(`[data-k="${keep.k}"][data-v="${keep.v}"]`)?.focus();
}
function surprise() { const o = {}; for (const [, fs] of TABS) for (const [k, , all, many] of fs) { if (many) { o[k] = all.slice(1).filter(() => Math.random() < .28); continue; } const opts = all.filter(c => !lockOf(k, valOf(c))); o[k] = valOf(opts[Math.floor(Math.random() * opts.length)]); } delete o.ride; setRat(o); drawTab(); }
// the right-hand card shows the controls or the list of lessons
function lessonList(on) {
  showCard(on ? 'lessons' : atHome() ? '' : 'controls'); if (!on) return;
  const n = LESSONS.filter(l => learnt[l.id]).length; $('lcount').textContent = n ? `${n} of ${LESSONS.length} done` : 'Play them in order, or pick one';
  let h = '', ch = ''; LESSONS.forEach((l, i) => { if (l.ch !== ch) { h += `${ch ? '</div>' : ''}<h3>${l.ch}</h3><div class="lg">`; ch = l.ch; } h += `<button class="alt${learnt[l.id] ? ' ok' : ''}" data-i="${i}">${lt(l)}</button>`; });
  $('llist').innerHTML = h + '</div>'; $('llist').querySelectorAll('button').forEach(b => b.onclick = () => startLesson(+b.dataset.i));
  let first = tut ? tut.i : LESSONS.findIndex(l => !learnt[l.id]); if (first < 0) first = 0; $('llist').querySelector(`[data-i="${first}"]`).focus();
}
function begin() { renew(); hist = []; view.a = 0; view.free = 0; for (const o of [hit, rel, down]) for (const k in o) delete o[k]; resume(); emit('start'); }
function resume() { endBind(); if (duo) { for (const i of [1, 0]) { sw(i); phase = 'play'; for (const o of [down, hit]) for (const k in o) delete o[k]; delete rel.jump; padWas = { ...HELD }; padSkip = true; recLook(); } pane = null; } else recLook(); phase = 'play'; for (const k in down) delete down[k]; delete rel.jump; $('menu').classList.add('in'); document.body.classList.add('playing'); document.activeElement?.blur(); }
function finish() {
  const isBest = S.score > best; if (isBest) { best = S.score; store(); }
  const n = GOALS.filter(g => done[g[0]]).length;
  openMenu(S.score.toLocaleString('en-US'), `${isBest ? `New best score${RAT.name ? ', ' + RAT.name.trim() : ''}! ` : ''}${n} of ${GOALS.length} goals done.${goalsOn().some(g => !done[g[0]]) ? ' Next up: ' + goalsOn().find(g => !done[g[0]])[1].toLowerCase() + '.' : n < GOALS.length ? ' Switch the obstacles back on for the rest.' : ' You cleared the drain.'}${S.top ? ` Best combo: ${S.top.toLocaleString('en-US')}.` : ''}`, 'Skate again');
}
$('play').onclick = () => { audio(); if (tut || $('play').textContent === 'Keep skating') resume(); else if (duo) beginDuo(); else if (inBoss()) beginBoss(); else begin(); };
$('bossb').onclick = () => { audio(); beginBoss(); };
$('duob').onclick = openDuo; $('dgo').onclick = beginDuo; $('dswap').onclick = () => { audio(); duoSet.rats = duoRats().reverse(); drawDuo(); }; $('dseat').onclick = () => { audio(); seats = [null, null]; drawDuo(); };
$('storyb').onclick = () => { audio(); beginStory(); }; $('again').onclick = () => duo ? beginDuo() : inBoss() ? beginBoss() : inPlace() ? beginPlace(MAP) : begin(); $('homeb').onclick = goHome; $('custb').onclick = openCustom; $('obsb').onclick = openObst; $('gfxb').onclick = openGfx; $('ctlb').onclick = () => showCard(card === 'controls' ? '' : 'controls');
$('cdone').onclick = () => { asking = false; closeCustom(); }; $('cundo').onclick = undoRat; $('crand').onclick = surprise; $('creset').onclick = () => { setRat({ ...(STOCK[who] || { ...STOCK[+blades()] }), name: RAT.name }); drawTab(); }; $('cturn').onclick = () => { turn += Math.PI / 2; };
{ let px = null; $('menu').addEventListener('pointerdown', e => { if (card === 'custom' && !e.target.closest('#custom')) px = e.clientX; }); addEventListener('pointermove', e => { if (px !== null) { turn -= (e.clientX - px) * .01; px = e.clientX; } }); addEventListener('pointerup', () => { px = null; }); }
showCard(''); $('ml').textContent = shown[1]; $('tutb').onclick = () => { audio(); lessonList($('lessons').hidden); }; $('skip').onclick = () => { resume(); skipLesson(); }; $('leave').onclick = () => leaveTut();
$('padreset').onclick = $('rstc').onclick = resetControls;
$('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Sound on' : 'Sound off'; if (roll) roll.gain.value = 0; tape?.(''); };

/* ---------- tutorial: short playable lessons ----------
   Each lesson puts the rat somewhere useful and ticks off tasks. A task looks at game events, or at the state when e is null.
   The paused run is kept aside and comes back untouched when the tutorial is left. */
let learnt = {}; try { learnt = JSON.parse(localStorage.getItem('skaterat.lessons') || '{}'); } catch {}
/* ---------- the move list: every trick there is, with its buttons and points, for either rat ---------- */
// a move: name, buttons (d is 'pad' or 'keys'), points, and a note where the buttons alone don't say it
const MSEC = ['Ground', 'Air', 'Rails', 'Half pipe', 'Cats and smashes', 'Time'];
let msec = 0, mrat = 0;
const lapPts = l => Math.round(30 + l / 2) * 10;
function moveRows(i, bl) {
  const N = n => bl ? n.startsWith('Coping ') ? 'Coping ' + (BLADE[n.slice(7)] || n.slice(7)) : BLADE[n] || n : n, R = s => bl ? RW.reduce((t, [a, b]) => t.replace(a, b), s) : s;
  const k = a => d => `<kbd>${esc(d === 'keys' ? kname(KEYS[a]) : { up: 'Stick up', down: 'Stick down', left: 'Stick left', right: 'Stick right' }[a] || (a === 'slow' || a === 'pause' || a === 'forward' ? `${btn('power')} + ${btn({ slow: 'flip', pause: 'grind', forward: 'grab' }[a])}` : btn(a)))}</kbd>`;
  // 'hold grab + flip': action names become buttons, the rest stays as words
  const B = s => d => s.split(' ').map(w => ACTS[w] ? k(w)(d) : w === 'spin' ? `${k('left')(d)} or ${k('right')(d)}` : w === 'rec' ? `${k('power')(d)} + ${k('jump')(d)}` : w).join(' ');
  const DIR = ['', 'up + ', 'down + ', 'left + ', 'right + '], none = () => '';
  const loops = CRAILS.filter(r => r.loop).map(r => lapPts(r.len)), laps = loops.length ? `${Math.min(...loops)} to ${Math.max(...loops).toLocaleString('en-US')}` : '300+';
  return [
    () => [['', [
      [R('Ollie'), B('jump'), '', 'Hold it to crouch and gain speed, let go to jump. Longer is higher.'], [R('Push'), B('flip'), '', 'Speeds you up, to 70 mph.'],
      [N('Pop Shove-it'), B('jump + flip'), 200, 'Press both together. Also gets you out of a manual.'], [N('Ground Revert'), B('grind'), 120], [N('Fingerflip'), B('grab'), 150], [N('Varial Fingerflip'), B('grab + grind'), 300, 'Press both together.'],
      [N('Manual'), B('manual'), 100, 'Press it as you land to keep a combo going.'], [N('Nose Manual'), B('manual then manual'), 150, R('A Ground Revert in a manual swaps between the two.')]]]],
    () => [[bl ? 'Air tricks' : 'Flip tricks', FLIPS.map(([n, p], j) => [N(n), B(DIR[j] + 'flip'), p])], ['Grabs: hold the button for more points', GRABS.map(([n, p], j) => [N(n), B(DIR[j] + 'grab'), p])],
      ['More in the air', [[N('Pop Shove-it'), B('jump + flip'), 200, 'Press both together.'], ['180, 360, 540 and up', B('hold spin'), '60 per half turn', bl ? 'Jump high first. In a combo it raises the multiplier instead.' : 'Ollie high first. In a combo it raises the multiplier instead.'], ['Cheese Roll', B('hold grab + flip'), 1500, 'Only while the red line under your time powers is full. Big combos fill it.']]]],
    () => [['grinds'], ['On and between rails', [
      ['Get on a rail', B('jump'), '', 'Come down near it and the rat locks on. Held directions pick the first grind.'], ['Next grind', B('flip'), '', 'Steps down the list above.'], ['Turn it over', B('grab'), '', 'Switches to the upside-down one, and back.'], ['Hop on the rail', B('jump'), '', 'Hop over a gem and land back on the rail.'],
      ['Grind Hop', B('grind'), 150, 'When a spark shows on a rail close by.'], ['Light Post', none, 400, 'Ride straight into a light post.'], ['Live Wire', none, 500, 'Follow the post up, or land on the wire.'], ['Full Lap', none, laps, 'In the city and in the Locations: grind all the way round a closed rail.'],
      ['Frozen Water Grind', B('pause then jump'), 1000, 'In the storm drain: freeze the water jet and land on it.'], ['High Pipe Transfer', none, 600, 'Ride the frozen water to its end.']]],
      ['On walls', [[N('Wallride'), B('jump then grind'), 250, 'Jump next to a wall, building or tall box, then press it in the air. You keep earning points for as long as you ride.'], [N('Wallie Jump'), B('hold jump'), 300, 'While you ride the wall: hold and let go to jump off it, higher than from the ground. Another wall close by can catch you again.']]]],
    () => [['Above the edge', [['Higher air', B('hold jump'), '', 'Crouch on the way up. The rat pops off the top by itself.'], ['360 Air', B('grab'), 500, 'After you fly off the top.'], ['720 Air', B('grab then grab'), 700, 'Every further turn is worth 200 more: 1080, 1440 and so on.'], ['Revert', B('shift'), 100, R('Just as you land. It keeps the combo going. The ground revert button works too.')], ['Deck Transfer', B('hold shift'), 200, 'Up the ramp and onto the upper deck. Or let go of forward and push it again just after you leave the edge.'], ['Drop In', B('grab'), 150, 'On the upper deck, next to the edge.']]],
      ['Lip tricks: hold the button at the top edge, with a direction to pick one. Press it again with another direction to change, or step through them with the push and flip button', LIPS.slice(0, NLIP).map(([n, p], j) => [N(n), B(['grind', 'down + grind', 'right + grind', 'up + left + grind', 'left + grind', 'up + right + grind', 'down + left + grind', 'down + right + grind'][j]), p, j ? '' : 'Also with up held. That is how you usually come up the ramp.'])],
      ['Upside-down stalls: press both on the way up, with a direction to pick one', INV.map(([n, p], j) => [N(n), B(DIR[j] + 'grab + grind'), p])],
      ['Along the edge', [['Coping grinds', B('hold grind'), '100 to 190', 'Ride up the ramp mostly sideways, along the edge, and hold it. Straight up does a lip trick. All nine grinds work here, upside down too, each with "Coping" in front.']]]],
    () => [['Robot cats and cop cats', [['Cat Bop', B('jump'), 400, 'Land on a robot cat, or hit it while grinding or in Fast Forward.'], ['Cat Smash', B('grind'), 500, R('Ground Revert into a robot cat.')], ['Cop Bop', B('jump'), 500, 'Story: land on a cop cat.'], ['Cop Smash', B('grind'), 600, R('Story: Ground Revert into a cop cat.')]]],
      ['Storm drain', [['Fan Slip', none, 800, 'Slow or pause time and ride between the blades.'], ['Fan Smash', B('grind'), 1500, R('Ground Revert into the fan, or ride through it with the special cheese.')], ['Trap Smash', none, 400, 'Hit a rat trap in Fast Forward or with the special cheese.'], ['Pocket Watch', none, 2000, 'Hidden somewhere up high. It counts once.']]],
      ['Boss mode', [['Car Hop', B('jump'), 250, 'Bounce off the roof of a car.'], ...[['car', 'a car'], ['bar', 'a barricade'], ['crate', 'a crate'], ['cone', 'a cone']].map(([q, w]) => [BSMASH[q][0], none, BSMASH[q][1], `Hit ${w} in Fast Forward or with the special cheese.`]), ['Yarn Smash', none, 400, 'Meet the robot\'s yarn ball in Fast Forward or with the special cheese.']]]],
    () => [['Time powers and recording', [['Rewind', B('hold rewind'), '', 'Goes back up to 7 seconds.'], ['Pick a power', B('hold power'), '', 'Time stops while you choose.'], ['Slow', B('slow'), ''], ['Pause', B('pause'), ''], ['Fast Forward', B('forward'), '', 'Also shoves you forward from a standstill.'], ['Record', B('rec'), '', 'The same buttons stop it.']]]],
  ][i]();
}
function drawMoves(focus) {
  const bl = mrat === 1, N = n => bl ? BLADE[n] || n : n, pts = p => typeof p === 'number' ? p.toLocaleString('en-US') : p || '', sk = (a, d) => d === 'keys' ? `<kbd>${esc(kname(KEYS[a]))}</kbd>` : `<kbd>Stick ${a}</kbd>`;
  $('mvrat').innerHTML = ['Skateboard', 'Rollerblades'].map((n, i) => `<button data-i="${i}" aria-pressed="${i === mrat}">${n}</button>`).join('');
  $('mvtabs').innerHTML = MSEC.map((n, i) => `<button data-i="${i}" aria-pressed="${i === msec}">${n}</button>`).join('');
  const grinds = () => `<h3>Grinds, in the order the next-grind button steps through them</h3><table class="gr"><thead><tr><th>Grind</th><th>Points</th><th>Upside down</th><th>Points</th><th>Hold as you land on it</th></tr></thead><tbody>${[0, ...Array(8)].reduce(l => { l.push(l.length ? GNEXT[l.at(-1)] : 0); return l; }, []).map(i => { const a = ['', 'up', 'down', 'left', 'right'][i]; return `<tr><td>${N(GRINDS[i][0])}</td><td>${GRINDS[i][1]}</td><td>${N(gname({ gk: i, dark: 1 }))}</td><td>${GRINDS[i][1] + 100}</td><td>${i === 0 ? 'Nothing' : a ? `${sk(a, 'pad')} <kbd>${esc(kname(KEYS[a]))}</kbd>` : ''}</td></tr>`; }).join('')}</tbody></table>`;
  $('mvlist').innerHTML = moveRows(msec, bl).map(([t, rows], j) => t === 'grinds' ? grinds() : `${t ? `<h3>${t}</h3>` : ''}<table class="mv"><colgroup><col style="width:38%"><col style="width:27%"><col style="width:20%"><col></colgroup>${msec !== 2 && j ? '' : '<thead><tr><th>Move</th><th>Controller</th><th>Keyboard</th><th>Points</th></tr></thead>'}<tbody>${rows.map(([n, b, p, note]) => { const c = b('pad'); return `<tr><td><b>${n}</b>${note ? `<small>${note}</small>` : ''}</td>${c ? `<td>${c}</td><td>${b('keys')}</td>` : '<td colspan="2" class="nb">No button</td>'}<td>${pts(p)}</td></tr>`; }).join('')}</tbody></table>`).join('');
  for (const [id, f] of [['mvrat', i => { mrat = i; }], ['mvtabs', i => { msec = i; $('mvlist').scrollTop = 0; }]]) $(id).querySelectorAll('button').forEach(b => b.onclick = () => { audio(); f(+b.dataset.i); drawMoves(id); });
  if (focus) $(focus).children[focus === 'mvrat' ? mrat : msec].focus();
}
const moveTab = d => { msec = (msec + d + MSEC.length) % MSEC.length; $('mvlist').scrollTop = 0; drawMoves('mvtabs'); };
function openMoves() { audio(); if (card === 'moves') return void showCard('controls'); mrat = blades() ? 1 : 0; showCard('moves'); drawMoves('mvtabs'); $('moves').scrollIntoView({ block: 'nearest' }); }
$('movb').onclick = openMoves;

const kb = a => key(a).split(' + ').map(x => `<kbd>${esc(x)}</kbd>`).join(' + '), dk = a => `<kbd>${esc(kname(KEYS[a]))}</kbd>`, stickN = () => using === 'pad' ? 'the stick' : ['up', 'left', 'down', 'right'].map(dk).join(' ');
const did = (...names) => e => e && e.type === 'trick' && names.includes(e.name), ev = t => e => e && e.type === t, oneOf = list => { const n = list.map(l => l[0]); return e => e && e.type === 'trick' && n.includes(e.name); };
const twoOf = list => { const f = oneOf(list); return (e, m) => { if (f(e)) m[e.name] = 1; return Object.keys(m).length > 1; }; };
// a second trick, this time with a direction held
const withDir = list => { const any = oneOf(list), dir = oneOf(list.slice(1)); return (e, m) => { if (!any(e)) return false; if (m.n && dir(e)) return true; m.n = 1; return false; }; };
const FLAT = { z: 4, x: 6, vz: 8 }, RAMP = { z: 28, x: 2, vs: 15.5, vz: 1, a: Math.PI / 2 }, offRamp = p => Math.abs(dz(p.z, 28)) > 27;
const LESSONS = [
  { id: 'steer', ch: 'Basics', t: 'Skate around', at: FLAT, d: () => `Point ${stickN()} where you want to go. You can skate in any direction.`, tasks: [['Skate around for a few seconds', (e, m, dt) => { if (!e && moveIn().m > .5) m.t = (m.t || 0) + dt; return m.t > 2.5; }]] },
  { id: 'push', ch: 'Basics', t: 'Push for speed', at: FLAT, d: () => `Press ${kb('flip')} on the ground to kick. Four kicks take you from 30 mph to 70 mph.`, tasks: [['Kick once', ev('push')], ['Go faster than 60 mph', () => speedNow(S.p) > 26.85]] },
  { id: 'ollie', ch: 'Basics', t: 'Ollie', at: FLAT, d: () => `Hold ${kb('jump')} to crouch and let go to jump. The longer you hold it, the higher you go. You also gain speed while you crouch.`, tasks: [['Tap for a small ollie', e => ev('ollie')(e) && S.p.st === 'air' && !S.p.vert && S.p.vy < 8.5], ['Hold, then let go for a high ollie', e => ev('ollie')(e) && S.p.st === 'air' && !S.p.vert && S.p.vy > 10], ['Stay in the crouch until you pass 40 mph', () => tucked(S.p) > .5 && speedNow(S.p) > 17.9]] },
  { id: 'flip', ch: 'Basics', t: 'Flip tricks', at: FLAT, d: () => `Ollie, then press ${kb('flip')} in the air. ${using === 'pad' ? 'Hold the stick up, down, left or right' : `Hold ${dk('up')}, ${dk('left')}, ${dk('down')} or ${dk('right')}`} as you press it to add to the trick: each direction is its own flip.`, tasks: [['Do a flip trick', oneOf(FLIPS)], ['Add a directional input to your trick', withDir(FLIPS)]] },
  { id: 'grab', ch: 'Basics', t: 'Grab tricks', at: FLAT, d: () => `Ollie high, then hold ${kb('grab')} in the air. Holding longer scores more. ${using === 'pad' ? 'Hold the stick up, down, left or right' : `Hold ${dk('up')}, ${dk('left')}, ${dk('down')} or ${dk('right')}`} as you press it to add to the trick: each direction is its own grab.`, tasks: [['Do a grab', oneOf(GRABS)], ['Add a directional input to your trick', withDir(GRABS)]] },
  { id: 'spin', ch: 'Basics', t: 'Spins', at: FLAT, d: () => `Ollie high and hold ${using === 'pad' ? 'the stick left or right' : `${dk('left')} or ${dk('right')}`} to spin. Landing sideways skids you to a stop.`, tasks: [['Land a 180 or more', e => ev('land')(e) && !!S.combo?.names.some(n => /^(180|360|540|720)/.test(n))]] },
  { id: 'finger', ch: 'Basics', t: 'Fingerflip', at: FLAT, d: () => `Press ${kb('grab')} while rolling on flat ground.`, tasks: [['Do a Fingerflip', did('Fingerflip')]] },
  { id: 'turn', ch: 'Basics', t: 'Ground revert', at: FLAT, d: () => `Press ${kb('grind')} while rolling on flat ground to slide the board around. The rat then steps around to face forward. It links into manuals and other tricks. In a manual, a ground revert swaps between Manual and Nose Manual.`, tasks: [['Do a Ground Revert', did('Ground Revert')], ['Link one into a manual', () => !!S.p.manual && !!S.combo?.gr], ['Ground Revert during a manual', e => did('Ground Revert')(e) && !!S.p.manual]] },
  { id: 'varial', ch: 'Basics', t: 'Varial Fingerflip', at: FLAT, d: () => `Press ${kb('grind')} and ${kb('grab')} together while rolling on flat ground. It mixes a shove-it with a kickflip: the board turns end for end while it flips over once.`, tasks: [['Do a Varial Fingerflip', did('Varial Fingerflip')]] },
  { id: 'popshove', ch: 'Basics', t: 'Pop Shove-it', at: FLAT, d: () => `Press ${kb('jump')} and ${kb('flip')} together while rolling on flat ground. The board pops up and turns half way round under the rat, who keeps facing forward. It also gets you out of a manual without ending the combo, and it works in the air after an ollie: press both again.`, tasks: [['Do a Pop Shove-it', did('Pop Shove-it')], ['Do one in the air, after an ollie', e => did('Pop Shove-it')(e) && S.p.ap], ['Pop out of a manual with one', (e, m) => { if (!e) { if (S.p.manual > 0 && S.p.st === 'ground' && S.t - S.p.ms > .3) m.t = S.t; return false; } return did('Pop Shove-it')(e) && S.t - (m.t ?? -9) < .2; }]] },
  { id: 'manual', ch: 'Combos', t: 'Manuals', at: FLAT, d: () => `Press ${kb('manual')} to ride on the back wheels${easy ? '. On Easy the rat balances by itself' : `, and push ${using === 'pad' ? 'the stick up or down' : `${dk('up')} or ${dk('down')}`} to balance`}. Press again for the front wheels, and a third time to put all four down.`, tasks: [['Manual', did('Manual')], ['Nose Manual', did('Nose Manual')], ['Put all four wheels down', (e, m) => { if (did('Nose Manual')(e)) m.n = 1; return m.n && ev('bank')(e); }]] },
  { id: 'combo', ch: 'Combos', t: 'Combos', at: FLAT, d: () => `Every trick you link raises the multiplier. Do a trick in the air, press ${kb('manual')} as you land to keep the combo alive, then ollie into another.`, tasks: [['Link three tricks', () => S.combo?.names.length > 2], ['Land and bank a combo of three', (e, m) => { if (!e && S.combo) m.n = S.combo.names.length; const ok = ev('bank')(e) && m.n > 2; if (ev('bank')(e) || ev('bail')(e)) m.n = 0; return ok; }]] },
  { id: 'rewind', ch: 'Combos', t: 'Rewind', at: FLAT, d: () => `Hold ${kb('rewind')} at any time to run back up to 7 seconds. You lose the points from that time. After a fall, a quick tap puts you back on your board.`, tasks: [['Rewind at least 2 seconds', e => ev('rewound')(e) && e.sec > 1.9]] },
  { id: 'rail', ch: 'Rails', t: 'Grind a rail', at: { z: 3, x: 0, vz: 10 }, end: p => dz(p.z, 54) > 0 && p.st === 'ground', d: () => `Ollie at the rail ahead. The rat locks on by itself. ${easy ? 'Press' : `Balance with ${using === 'pad' ? 'the stick left and right' : `${dk('left')} and ${dk('right')}`}, and press`} ${kb('flip')} to switch grinds.`, tasks: [['Get on the rail', ev('grind')], ['Switch to another grind', (e, m) => ev('switch')(e) && !S.p.dark]] },
  { id: 'dark', ch: 'Rails', t: 'More on a rail', at: { z: 3, x: 0, vz: 10 }, end: p => dz(p.z, 54) > 0 && p.st === 'ground', d: () => `On the rail, press ${kb('grab')} to flip the board upside down. Hold ${kb('jump')} and let go to hop, and come down on the rail again.`, tasks: [['Grind upside down', () => S.p.st === 'grind' && !!S.p.dark], ['Hop and land back on the rail', (e, m) => { if (ev('ollie')(e) && S.p.railCd > 0) m.h = 1; if (ev('land')(e)) m.h = 0; return m.h && ev('grind')(e); }]] },
  { id: 'hop', ch: 'Rails', t: 'Jump between grinds', at: { z: 82, x: 4.3, vz: 9 }, end: p => dz(p.z, 114) > 0 && p.st === 'ground', d: () => `Ollie onto the edge of the ledge to grind it. A spark shows when another rail is close enough: press ${kb('grind')} to jump across to it.`, tasks: [['Jump across to the other ledge', (e, m) => { if (did('Grind Hop')(e)) m.h = 1; return m.h && ev('grind')(e); }]] },
  { id: 'post', ch: 'Rails', t: 'Light posts and wires', at: { z: 6, x: -5.5, vz: 11 }, end: p => dz(p.z, 26) > 0 && p.st === 'ground', d: () => 'Ride straight into the light post. No button needed: the rat grinds up it and along the wire.', tasks: [['Grind up the post', did('Light Post')], ['Ride the live wire', did('Live Wire')]] },
  { id: 'air', ch: 'Half pipe', t: 'Ramp airs', at: RAMP, end: offRamp, d: () => `Ride up the ramp and off the top. Hold ${kb('jump')} on the way up to fly higher. Press ${kb('grab')} in the air for a 360, then ${kb('shift')} just as you land for a Revert. A Revert keeps the combo going.`, tasks: [['Fly off the top', () => S.p.st === 'air' && !!S.p.vert], ['360 Air', e => e && e.type === 'trick' && / Air$/.test(e.name)], ['Revert as you land', did('Revert')]] },
  { id: 'wall', ch: 'Rails', t: 'Ride a wall', at: { z: 100, x: -6, vz: 11 }, end: p => dz(p.z, 149) > 0 && p.st === 'ground', d: () => `Ollie next to the wall and press ${kb('grind')} in the air to ride along it. Then hold ${kb('jump')} and let go to jump off, higher than from the ground.`, tasks: [['Ride the wall', did('Wallride')], ['Jump off the wall', did('Wallie Jump')]] },
  { id: 'over', ch: 'Half pipe', t: 'Over the ramp', at: RAMP, end: offRamp, d: () => `Ride up the ramp. Just after you leave the edge, let go of ${using === 'pad' ? 'the stick' : dk('up')} and push ${using === 'pad' ? 'it forward' : 'it'} again, or hold ${kb('shift')}. You land on the upper deck. To get back, press ${kb('grab')} beside the edge to drop in.`, tasks: [['Get onto the upper deck', did('Deck Transfer')], ['Drop in from the deck', did('Drop In')]] },
  { id: 'lip', ch: 'Half pipe', t: 'Lip tricks', at: { ...RAMP, vs: 13 }, end: offRamp, d: () => `Press and hold ${kb('grind')} just before the top edge to do a lip trick. Hold a direction as you press to pick which one. While you are up there, press ${kb('grind')} again with another direction to change it, and let go to drop back in.`, tasks: [['Do a lip trick', oneOf(LIPS)], ['Change to another one', twoOf(LIPS)]] },
  { id: 'invert', ch: 'Half pipe', t: 'Inverted stalls', at: { ...RAMP, vs: 13 }, end: offRamp, d: () => `Press ${kb('grab')} and ${kb('grind')} together while you ride up the ramp to stall upside down on the edge. It only works on the way up. Hold them to stay up, press ${kb('flip')}, or ${kb('grind')} with a direction, to change the stall, and let go to drop back in.`, tasks: [['Do an inverted stall', oneOf(INV)], ['Change to another one', twoOf(INV)]] },
  { id: 'coping', ch: 'Half pipe', t: 'Grind the edge', at: { ...RAMP, vs: 13, vz: 13 }, end: p => Math.abs(dz(p.z, 28)) > 60, d: () => `Ride up the ramp mostly sideways, along the edge, and hold ${kb('grind')} at the top to grind along it. Straight up the ramp the same button does a lip trick.`, tasks: [['Grind the ramp edge', e => ev('grind')(e) && S.p.st === 'grind' && !!RAILS[S.p.rail].coping]] },
  { id: 'gems', ch: 'Time powers', t: 'Gems', at: { z: 3, x: 0, vz: 10 }, end: p => dz(p.z, 54) > 0 && p.st === 'ground' && !S.combo, set: () => GEMS.forEach((g, i) => { if (i < 5) S.gem[i] = 0; }), d: () => `Grind the rail through the gems. Three of one kind become a time power when you land the combo. Four of a kind give two. You can store ${T.maxCharges}.`, tasks: [['Collect three matching gems', () => POWERS.some(k => S.tray.filter(g => g === k).length > 2)], ['Land to bank the power', ev('charge')]] },
  { id: 'slow', ch: 'Time powers', t: 'Slow', at: { z: 172, x: 0, vz: 13.5 }, end: p => dz(p.z, FAN.z) > 8, set: () => { S.ch.slow = 1; }, d: () => `Hold ${kb('power')} by itself to stop time and see your powers. ${kb('slow')} slows the world for 7 seconds. You float longer and balance more easily. Use it on the box ahead, then ride between the fan blades.`, tasks: [['Use Slow', e => ev('power')(e) && e.power === 'slow'], ['Slip through the fan', did('Fan Slip')]] },
  { id: 'pause', ch: 'Time powers', t: 'Pause', at: { z: 63, x: -5, vz: 5 }, end: p => dz(p.z, 82) > 0 && p.st === 'ground', set: () => { S.ch.pause = 1; }, d: () => `${kb('pause')} freezes the world and the run clock for 6 seconds. Frozen water is a rail: pause, then ollie at the jet ahead.`, tasks: [['Use Pause', e => ev('power')(e) && e.power === 'pause'], ['Grind the frozen water', did('Frozen Water Grind')]] },
  { id: 'forward', ch: 'Time powers', t: 'Fast Forward', at: FLAT, set: () => { S.ch.forward = 1; }, end: () => !(S.pw.forward > 0) && !S.ch.forward, d: () => `${kb('forward')} shoots you forward and keeps pushing for 7 seconds, even from a standstill. You are half again as fast, so jumps go further. In a run the clock also burns twice as fast. Kick while it lasts.`, tasks: [['Use Fast Forward', e => ev('power')(e) && e.power === 'forward'], ['Go faster than 65 mph', () => S.pw.forward > 0 && speedNow(S.p) > 29.1]] },
  { id: 'cheese', ch: 'Time powers', t: 'Special cheese', at: { z: 6, x: -5.5, vz: 11 }, set: () => { S.chz[0] = 0; }, end: p => (S.chz[0] > 0 ? !(S.big > 0) : dz(p.z, 26) > 0 && p.st === 'ground'), d: () => `Ride up the light post to the cheese on the wire. For 10 seconds you can't fall, the balance meter is gone, and ${kb('slow')}, ${kb('pause')} and ${kb('forward')} are free.`, tasks: [['Grab the cheese', ev('cheese')], ['Use a power for free', e => ev('power')(e) && S.big > 0]] },
  { id: 'cats', ch: 'Obstacles', t: 'Robot cats', at: { z: 100, x: -5, vz: 9 }, end: p => dz(p.z, 126) > 0 && p.st === 'ground', set: () => { S.cat[1].down = 0; }, d: () => 'Rolling into a robot cat knocks you off your board. Ollie and come down on it instead.', tasks: [['Land on the cat', ev('bop')]] },
  { id: 'traps', ch: 'Obstacles', t: 'Rat traps', at: { z: 12, x: 6.5, vz: 9 }, end: p => dz(p.z, 40) > 0 && p.st === 'ground', set: () => { S.trap[0].t = 0; }, d: () => `Rolling over a rat trap snaps it shut on you. Ollie over it with ${kb('jump')}.`, tasks: [['Jump over the trap', () => S.p.st === 'air' && Math.abs(dz(S.p.z, TRAPS[0].z)) < .6 && Math.abs(S.p.x - TRAPS[0].x) < 1.3]] },
  { id: 'revsmash', ch: 'Obstacles', t: 'Revert smash', at: { z: 100, x: -5, vz: 9 }, end: p => dz(p.z, 126) > 0 && p.st === 'ground', set: () => { S.cat[1].down = 0; }, d: () => `A Ground Revert smashes robot cats and the big fan. Ride at the cat and press ${kb('grind')} just before you hit it.`, tasks: [['Smash the cat with a Ground Revert', e => ev('smash')(e) && e.kind === 'cat']] },
  { id: 'smash', ch: 'Obstacles', t: 'Smash through', at: { z: 164, x: 0, vz: 13.5 }, end: p => dz(p.z, FAN.z) > 8, set: () => { S.big = T.cheeseDur; S.trap[4].t = 0; }, d: () => 'With the special cheese, nothing stops you. Ride straight through the rat trap, then keep going through the fan.', tasks: [['Smash the rat trap', e => ev('smash')(e) && e.kind === 'trap'], ['Smash the fan', e => ev('smash')(e) && e.kind === 'fan']] },
];
// lessons that read differently for a rat on rollerblades: title, text, task names
const LBL = {
  flip: { t: 'Air tricks', d: () => `Jump, then press ${kb('flip')} in the air. ${using === 'pad' ? 'Hold the stick up, down, left or right' : `Hold ${dk('up')}, ${dk('left')}, ${dk('down')} or ${dk('right')}`} as you press it to add to the trick: up is a Front Flip, down is a Backflip, and the sides have their own.`, n: ['Do an air trick'] },
  finger: { t: 'Cartwheel', n: ['Do a Cartwheel'] },
  turn: { t: 'Cess slide', d: () => `Press ${kb('grind')} while rolling on flat ground to throw both skates sideways and slide. It links into manuals and other tricks. In a manual it spins the rat around once, from heels to toes or back.`, n: ['Do a Cess Slide', 'Link one into a manual', 'Spin around during a manual'] },
  varial: { t: 'Barani', d: () => `Press ${kb('grind')} and ${kb('grab')} together while rolling on flat ground. It is a front flip with half a turn in it: the rat comes down backwards and turns out of it.`, n: ['Do a Barani'] },
  popshove: { d: () => `Press ${kb('jump')} and ${kb('flip')} together while rolling on flat ground. The rat hops, kicks both legs out to one side and knocks the heels together. It also gets you out of a manual without ending the combo, and it works in the air after a jump: press both again.`, n: ['Do a Heel Click', 'Do one in the air, after a jump', 'Hop out of a manual with one'] },
  manual: { d: () => `Press ${kb('manual')} to roll on your heels${easy ? '. On Easy the rat balances by itself' : `, and push ${using === 'pad' ? 'the stick up or down' : `${dk('up')} or ${dk('down')}`} to balance`}. Press again for your toes, and a third time to put all the wheels down.`, n: ['Heel Manual', 'Toe Manual', 'Put all the wheels down'] },
  dark: { d: () => `On the rail, press ${kb('grab')} to turn the grind over. Every grind has a second one that comes at the rail from the other side. Hold ${kb('jump')} and let go to hop, and come down on the rail again.`, n: ['Turn the grind over', 'Hop and land back on the rail'] },
};
const lt = l => blades() && LBL[l.id]?.t || rt(l.t);
function startLesson(i) {
  recEnd(); if (!tut) { tut = { keep: { S, hist, a: view.a, shown, map: MAP } }; setMap('drain'); document.body.classList.add('tut'); }
  Object.assign(tut, { i, done: LESSONS[i].tasks.map(() => 0), mem: LESSONS[i].tasks.map(() => ({})), wait: 0 }); audio(); placeRat(); resume();
}
function placeRat() {
  const l = LESSONS[tut.i], a = l.at; S = fresh(); hist = []; S.t = .01; S.gem = S.gem.map(() => 1e9); S.chz = S.chz.map(() => 1e9); S.cat.forEach(c => { c.down = 1e9; }); S.trap.forEach(c => { c.t = 1e9; c.how = 'none'; });
  Object.assign(S.p, { z: a.z, x: a.x, s: a.x, vz: a.vz || 0, vs: a.vs || 0 }); view.a = a.a || 0; view.free = 0; l.set?.();
  for (const o of [hit, rel]) for (const k in o) delete o[k]; tut.again = false; emit('place');
}
// called for every event, and once a frame with e = null
function lessonSees(e, dt = 0) {
  const l = LESSONS[tut.i]; if (tut.wait > 0) return;
  l.tasks.forEach(([, f], n) => { if (!tut.done[n] && f(e, tut.mem[n], dt)) { tut.done[n] = 1; emit('tick'); } });
  if (e?.type === 'up') tut.again = true;
  if (tut.done.every(Boolean)) { tut.wait = 1.7; tut.again = false; learnt[l.id] = 1; try { localStorage.setItem('skaterat.lessons', JSON.stringify(learnt)); } catch {} comic(['NICE!', 'GOT IT!', 'RAT ON!', 'SMOOTH!'][tut.i % 4], 0, '', .95); }
}
function tutStep(dt) {
  if (tut.wait > 0) { if ((tut.wait -= dt) <= 0) nextLesson(); return; }
  lessonSees(null, dt); if (tut.wait > 0) return;
  if (tut.again || (S.p.st !== 'bail' && LESSONS[tut.i].end?.(S.p))) { placeRat(); say('Once more', '', .9); }
}
function nextLesson() { if (tut.i + 1 < LESSONS.length) startLesson(tut.i + 1); else leaveTut(true); }
function skipLesson() { if (tut) nextLesson(); }
function leaveTut(all) {
  if (!tut) return; recEnd();
  const k = tut.keep; if (phase === 'rewind') { rw = null; } tut = null; setMap(k.map); document.body.classList.remove('tut'); S = k.S; hist = k.hist; view.a = k.a; phase = 'menu';
  for (const o of [hit, rel, down]) for (const q in o) delete o[q];
  openMenu(k.shown[0], all ? `That's the whole tutorial. ${k.shown[2] === 'Keep skating' ? 'Your run is waiting.' : 'Time to skate for real.'}` : k.shown[1], k.shown[2]); if (all) shown = k.shown; emit('place');
}
let tutHtml = '';
function tutHud() {
  $('tut').style.display = tut ? 'block' : 'none'; if (!tut) return; const l = LESSONS[tut.i];
  const h = `<div class="ln">Lesson ${tut.i + 1} of ${LESSONS.length} · ${l.ch}</div><strong>${lt(l)}</strong><p>${blades() && LBL[l.id]?.d ? LBL[l.id].d() : rt(l.d())}</p><ul>${l.tasks.map(([n], i) => `<li class="${tut.done[i] ? 'done' : ''}">${blades() && LBL[l.id]?.n?.[i] || rt(n)}</li>`).join('')}</ul><div class="ln">${using === 'pad' ? (padObj?.mapping === 'standard' ? '<kbd>Back</kbd> skips' : 'Skip from the break menu') : '<kbd>N</kbd> skips'}, ${using === 'pad' ? '<kbd>Start</kbd>' : '<kbd>P</kbd>'} opens the menu</div>`;
  if (h !== tutHtml) $('tut').innerHTML = tutHtml = h;
}

/* ---------- story mode ----------
   Big Wheat, the rat in the big wheat-colored boots, holds five turfs. Warm up with him on a turf, then beat his score there in
   one minute and the turf is yours. Reputation grows with every landed combo; pizza slices unlock looks. */
const WHEAT = 'Big Wheat', BATTLE = 60, NEAR = 4.2;
const UNLOCKS = [['print', 'Pizza', 'Pizza shirt print'], ['art', 'Taxi', 'Taxi board'], ['hat', 'Pizza hat', 'Pizza hat'], ['back', 'Pizza box', 'Pizza box backpack'], ['art', 'Subway', 'Subway board'], ['neck', 'Gold rope', 'Gold rope chain'], ['art', 'Pizza', 'Pizza board'], ['hat', 'Liberty crown', 'Liberty crown']];
const RANKS = [[0, 'New kid'], [400, 'Stoop rat'], [1200, 'Street rat'], [2600, 'Block boss'], [5000, 'City legend'], [9000, 'King Rat']];
const STORY0 = () => ({ met: 0, wiz: 0, warm: {}, own: {}, slices: [], rep: 0, won: 0 });
let story = STORY0();
try { const v = JSON.parse(localStorage.getItem('skaterat.story') || 'null'); if (v && typeof v === 'object') { story.met = v.met ? 1 : 0; story.won = v.won ? 1 : 0; story.wiz = v.wiz ? 1 : 0; story.rep = Math.max(0, +v.rep || 0); for (const t of TURFS) { if (v.warm?.[t.id]) story.warm[t.id] = 1; if (+v.own?.[t.id] > 0) story.own[t.id] = Math.round(+v.own[t.id]); } if (Array.isArray(v.slices)) story.slices = [...new Set(v.slices)].filter(i => Number.isInteger(i) && i >= 0 && i < SLICES.length); } } catch {}
const saveStory = () => { try { localStorage.setItem('skaterat.story', JSON.stringify(story)); } catch {} };
// looks earned so far, kept apart so that starting the story over doesn't take them away
let earned = { slices: 0, wiz: 0, boots: 0 };
try { const v = JSON.parse(localStorage.getItem('skaterat.earned') || 'null'); if (v) earned = { slices: clamp(Math.floor(+v.slices || 0), 0, SLICES.length), wiz: v.wiz ? 1 : 0, boots: v.boots ? 1 : 0 }; } catch {}
const owned = () => TURFS.filter(t => story.own[t.id]).length, rankOf = r => RANKS.filter(q => r >= q[0]).at(-1)[1];
// looks that have to be earned: '' when open, otherwise what opens it
function lockOf(k, v) {
  const i = UNLOCKS.findIndex(u => u[0] === k && u[1] === v);
  if (i >= 0) return Math.max(story.slices.length, earned.slices) > i ? '' : `Find ${i + 1} pizza slice${i ? 's' : ''} in the Story`;
  if (k === 'neck' && v === 'Hourglass') return story.wiz || earned.wiz ? '' : `Finish ${WIZ.name}'s lesson in the Story`;
  if (k === 'hat' && v === 'Police cap') return bossed.wins ? '' : 'Escape in Boss mode';
  return k === 'shoes' && v === 'Wheat boots' && !earned.boots && owned() < TURFS.length ? 'Own all five turfs in the Story' : '';
}
function addRep(n) { if (duo) return; const was = rankOf(story.rep); story.rep = Math.max(0, Math.round(story.rep + n)); saveStory(); const now = rankOf(story.rep); if (n > 0 && now !== was) { say(`Rank up: ${now}`, 'Word gets around.', 2.2); emit('goal', { quiet: 1 }); } }
const stickTip = () => using === 'pad' ? 'the stick' : 'the arrow keys';
// what each turf teaches: [task, test, how]
const WARM = {
  stoop: () => [
    ['Kick for speed', ev('push'), `Press ${kb('flip')} on the ground to kick.`],
    ['Ollie', e => ev('ollie')(e) && S.p.st === 'air', `Hold ${kb('jump')} and let go to jump. Longer is higher, and you gain speed in the crouch.`],
    ['Land a flip trick', (e, m) => { if (oneOf(FLIPS)(e)) m.f = 1; if (ev('bail')(e)) m.f = 0; return m.f && ev('bank')(e); }, `Ollie, then press ${kb('flip')} in the air.`],
    ['Rewind time', e => ev('rewound')(e), `Hold ${kb('rewind')} to run time back. It also undoes a fall.`]],
  banks: () => [
    ['Grab in the air', oneOf(GRABS), `Ride up a bank or ollie, then hold ${kb('grab')} in the air.`],
    ['Ride a manual', did('Manual', 'Nose Manual'), `Press ${kb('manual')}${easy ? '' : ` and balance with ${stickTip()}, up and down`}.`],
    ['Land three tricks in one combo', (e, m) => { if (!e && S.combo) m.n = S.combo.names.length; const ok = ev('bank')(e) && m.n > 2; if (ev('bank')(e) || ev('bail')(e)) m.n = 0; return ok; }, `Do a trick, press ${kb('manual')} as you land, then ollie into another.`]],
  park: () => [
    ['Grind a rail or ledge', ev('grind'), 'Ollie at one of the low walls. The rat locks on by itself.'],
    ['Switch to another grind', e => ev('switch')(e) && S.p.st === 'grind', `Press ${kb('flip')} while you grind.`],
    ['Jump across to the next grind', did('Grind Hop'), `Press ${kb('grind')} when the spark shows.`]],
  river: () => [
    ['Fly off the top of the river wall', () => S.p.st === 'air' && !!S.p.vert, `Skate straight up the curved wall by the water. Hold ${kb('jump')} on the way up to go higher.`],
    ['Do a 360 Air', e => e && e.type === 'trick' && / Air$/.test(e.name), `Press ${kb('grab')} while you are above the edge.`],
    ['Revert as you land', did('Revert'), `Press ${kb('shift')} just as you touch down.`]],
  crumbs: () => [
    ['Ride a light post up to the wire', did('Live Wire'), 'Skate straight into the foot of a light post. No button needed.'],
    ['Bank a time power', ev('charge'), 'Land one combo that picks up three matching gems.'],
    ['Use a time power', ev('power'), `Press ${kb('slow')} for Slow, ${kb('pause')} for Pause or ${kb('forward')} for Fast Forward, whichever you banked.`]],
};
const useOf = k => e => ev('power')(e) && e.power === k, bankOf = k => e => ev('charge')(e) && e.power === k;
WARM.wiz = () => [
  ['Bank a Slow', bankOf('slow'), `Roll through the three yellow gems, then land any trick, like an ollie and ${kb('flip')}.`],
  ['Use Slow', useOf('slow'), `Hold ${kb('power')} by itself to stop time and see your powers. ${kb('slow')} is Slow: the world crawls, and you float longer when you jump.`],
  ['Bank a Pause', bankOf('pause'), 'Roll through the three blue gems, then land any trick.'],
  ['Use Pause', useOf('pause'), `Press ${kb('pause')}. Cats, cops and the battle clock all stop.`],
  ['Bank a Fast Forward', bankOf('forward'), 'Roll through the three orange gems, then land any trick.'],
  ['Use Fast Forward', useOf('forward'), `Press ${kb('forward')}. You go half again as fast and jump much further.`]];
const WIZ1 = ['Ah. A rat on wheels. I saw you coming yesterday. Or was it tomorrow?', `I am ${WIZ.name}. Those shapes floating around the city are time gems. Each one is a button for time itself.`, 'Collect three of the same shape, then land a trick. That banks one use of its power. Fall before you land, and the gems scatter.', 'I laid out three rows on this street. Yellow is Slow, blue is Pause and orange is Fast Forward. Bank each one, then use it.'],
  WIZ2 = ['Marvelous. Time likes you.', 'Three secrets before you go. Four gems of one shape bank two uses. A power used in the middle of a combo raises your multiplier.', () => `And turning time back costs no gems at all. Hold ${kb('rewind')} whenever you like. You only lose the points you earned in that time.`, 'Take this hourglass. It is in the closet when you customize your rat. Now go and win some turf.'];
function meetWiz() {
  if (warm?.i === 'wiz') return openTalk(WIZ.name, ['Patience. Three gems of one shape, land a trick, then use the power. Your list is at the top right.']);
  if (story.wiz) return openTalk(WIZ.name, ['Back again? Or is this the first time? Do you want to practice with the time gems once more?'], () => startWarm('wiz'), ['Practice', 'Not now']);
  openTalk(WIZ.name, WIZ1, () => startWarm('wiz'));
}
const nearWiz = () => Math.hypot(S.p.x - WIZ.at[0], S.p.z - WIZ.at[1]) < NEAR;
const LINES1 = {
  stoop: ['Yo. New whiskers on my block. You lost, little rat?', `This is ${CITY}. Five turfs, and every one of them is mine. See the boots? Everybody knows the boots.`, 'You want a turf, you put up a bigger score on it than me. That is the only rule out here.', 'You look like you just climbed out of a drain, so I will show you the basics first. Fair is fair.'],
  banks: ['You made it to the Brick Banks. Rats have been skating these bricks since before the bridge was cool.', 'Out here one trick is nothing. You link them. Show me grabs, manuals and a real combo.', 'And watch the cats in blue. Cops. They see you, they chase you. Outrun them, or drop on their heads.'],
  park: ['Washington Squeak Park. Fountain, arch, chess tables, and the best ledges downtown.', 'This turf is all about grinds. Get on, switch it up, and jump across without touching the ground.'],
  river: ['The River Wall. It is basically a half pipe with a view of Jersey.', 'Get some air, spin it, and revert when you land so the combo stays alive.'],
  crumbs: ['Crumbs Square. The big lights. This is the last one you want, and the one I like most.', 'Up here you need time on your side. Grind a live wire, then grab three matching gems in one combo and bend some time.'],
};
const WINS = {
  stoop: ['Hm. Okay. Okay! Stoop Street is yours. Your name goes on the sign.', 'Do not get comfortable. I still have four more.', 'You want a real edge? There is an old rat in a pointy hat down by the harbor, where the gems float. He says he can bend time. Go see him.'],
  banks: ['No way. On the bricks? In front of my crew?', 'Fine. The Brick Banks are yours.'],
  park: ['You put my own fountain in your combo. That is cold.', 'Squeak Park is yours. The pigeons too, if you want them.'],
  river: ['I felt that breeze when you went by. The River Wall is yours.'],
  crumbs: ['Your name up there in lights. I have to admit it looks good.'],
};
const turfAt = p => TURFS.findIndex(t => p.x >= t.x0 && p.x <= t.x1 && p.z >= t.z0 && p.z <= t.z1);
let talk = null, place = -1, warm = null, warm0 = null;
// a conversation stops the world. A or Enter goes on; at the end there can be a choice
function openTalk(who, lines, then, opts) { talk = { who, lines, i: 0, then, opts }; phase = 'talk'; for (const o of [hit, rel, down]) for (const k in o) delete o[k]; drawTalk(); emit('tick'); }
function nextTalk(no) {
  const t = talk; if (!t) return; if (!no && t.i < t.lines.length - 1) { t.i++; drawTalk(); emit('tick'); return; }
  talk = null; phase = 'play'; for (const o of [hit, rel, down]) for (const k in o) delete o[k]; drawTalk(); if (!no || !t.opts) t.then?.();
}
function drawTalk() {
  $('talk').style.display = talk ? 'block' : 'none'; if (!talk) return; const last = talk.i === talk.lines.length - 1, o = last && talk.opts, a = using === 'pad' ? 'A' : 'Enter', b = using === 'pad' ? 'B' : 'Esc';
  $('talk').innerHTML = `<strong>${talk.who}</strong><p>${typeof talk.lines[talk.i] === 'function' ? talk.lines[talk.i]() : talk.lines[talk.i]}</p><div class="tb"><button id="tky">${o ? o[0] : last ? 'Got it' : 'Next'} <kbd>${a}</kbd></button>${o ? `<button id="tkn" class="alt">${o[1]} <kbd>${b}</kbd></button>` : ''}</div>`;
  $('tky').onclick = () => nextTalk(); if (o) $('tkn').onclick = () => nextTalk(true);
}
function talkPad(now) { if (now.m_ok && !padWas.m_ok) nextTalk(); else if (now.m_back && !padWas.m_back) nextTalk(true); }
const wheatAt = () => { let b = -1, d = 1e9; TURFS.forEach((t, i) => { if (story.own[t.id]) return; const e = Math.hypot(S.p.x - t.at[0], S.p.z - t.at[1]); if (e < d) { d = e; b = i; } }); return b; };
const spotNear = () => TURFS.findIndex(t => Math.hypot(S.p.x - t.at[0], S.p.z - t.at[1]) < NEAR);
function meet(i) {
  const t = TURFS[i];
  if (story.own[t.id]) return openTalk(t.name, [`This is your turf. Your best score here is ${fmt(story.own[t.id])}. Want to raise it?`], () => startBattle(i), ['Skate for a new best', 'Not now']);
  if (!story.warm[t.id]) return openTalk(WHEAT, warm?.i === i ? ['Finish the warm-up first. It is on your list, top right.'] : LINES1[t.id], () => { story.met = 1; saveStory(); if (warm?.i !== i) startWarm(i); });
  dare(i);
}
const fmt = n => Math.round(n).toLocaleString('en-US');
const dare = i => openTalk(WHEAT, [`${fmt(TURFS[i].goal)} points. That is my score on ${TURFS[i].name}. You get ${BATTLE} seconds, and only what you land inside the painted lines counts.`], () => startBattle(i), ['Battle for the turf', 'Not yet']);
function startWarm(i) { if (i === 'wiz') { warm0 = warm && !(warm.wait > 0) ? warm : null; S.tray = []; for (let g = WG0; g < GEMS.length; g++) S.gem[g] = 0; } const n = WARM[spotOf(i).id]().length; warm = { i, done: Array(n).fill(0), mem: Array.from({ length: n }, () => ({})), wait: 0 }; if (i === 'wiz') say('Time lesson', 'Yellow row first', 1.8); else say('Warm-up', TURFS[i].name, 1.6); }
function startBattle(i) { S.bt = { i, t: BATTLE, score: 0 }; S.reps = {}; S.combo = null; hist = []; warm = null; say('Go!', `${fmt(story.own[TURFS[i].id] || TURFS[i].goal)} to beat`, 1.4); emit('goal', { quiet: 1 }); }
function storyBank(total) { // called when a combo lands
  addRep(total / 25); const b = S.bt; if (!b) return; const at = turfAt(S.p) === b.i; if (at) b.score += total; else { say('Off the turf', 'Only tricks inside the painted lines count', 1.4); return; }
  if (!story.own[TURFS[b.i].id] && b.score > TURFS[b.i].goal) claim(b);
}
function claim(b) {
  const t = TURFS[b.i], first = !story.own[t.id]; story.own[t.id] = Math.max(b.score, story.own[t.id] || 0); S.bt = null; hist = []; saveStory(); emit('goal', { quiet: 1 }); emit('claim', { i: b.i });
  comic(first ? 'BODEGA BOSS!' : 'NEW BEST!', b.score, first ? `${t.name} is your turf` : t.name, 1, 'city'); if (first) { S.won = { i: b.i, t: 2.4 }; addRep(300); }
}
function endBattle() {
  const b = S.bt, t = TURFS[b.i], own = story.own[t.id]; S.bt = null; hist = [];
  if (b.score > (own || t.goal)) { S.bt = b; claim(b); }
  else say(own ? 'Your best still stands' : 'Big Wheat keeps it', `${fmt(b.score)} of ${fmt(own || t.goal)}. ${own ? '' : 'Talk to him to try again.'}`, 3);
}
function storySees(e, dt = 0) {
  if (!warm || warm.wait > 0) return; const l = WARM[spotOf(warm.i).id](), wz = warm.i === 'wiz'; if (wz) for (let g = WG0; g < GEMS.length; g++) S.gem[g] = Math.min(S.gem[g], 3);
  l.forEach(([, f], n) => { if (!warm.done[n] && f(e, warm.mem[n], dt)) { warm.done[n] = 1; emit('tick'); } });
  if (warm.done.every(Boolean)) { warm.wait = 1.2; if (wz) { const first = !story.wiz; story.wiz = 1; addRep(first ? 200 : 0); saveStory(); comic('TIME LORD!', 0, first && !earned.wiz ? 'Unlocked: Hourglass' : 'Lesson done', 1, 'rewind'); return; } story.warm[TURFS[warm.i].id] = 1; addRep(50); comic(['NICE!', 'GOT IT!', 'RAT ON!'][warm.i % 3], 0, 'Warm-up done', .95); }
}
/* the cat cops: they walk a beat, chase what they see, and give up when they lose sight of it */
const freshCops = () => COPS.map(k => ({ x: k.p[0], z: k.p[1], y: 0, a: 0, st: 'walk', w: 1, t: 0, cool: 0, down: 0, stuck: 0 }));
const clearView = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5); for (let i = 1; i < n; i++) if (solidH(lerp(x0, x1, i / n), lerp(z0, z1, i / n)) > 2.2) return false; return true; };
function stepCops(dt, w) {
  const p = S.p, me = duo ? duo.i : 0, dq = own ? dt : 0, alive = p.st !== 'bail'; if (!has('cats')) return;
  S.cops.forEach((c, i) => {
    const k = COPS[i].p; if (c.down > 0) { c.down -= dq; if (c.down <= 0) Object.assign(c, { x: k[0], z: k[1], y: 0, st: 'walk', w: 1, cool: 2, down: 0 }); return; }
    c.cool = Math.max(0, c.cool - dq); const d = Math.hypot(p.x - c.x, p.z - c.z);
    if (c.st !== 'chase' && alive && !warm && !(p.safe > 0) && !c.cool && d < 17 && p.y < 3 && Math.abs(p.x) < W && clearView(c.x, c.z, p.x, p.z)) { c.st = 'chase'; c.t = 0; c.who = me; emit('siren', { x: c.x, z: c.z }); }
    const his = c.st === 'chase' && (c.who || 0) === me; // with two players it runs after the one it saw
    if (his) { c.t += dt; if (!alive || warm || d > 32 || c.t > 14) { c.st = 'walk'; c.cool = 5; if (alive && !warm) { addRep(40); say('Lost the cops!', duo ? '' : '+40 rep', 1.2); } } }
    const ch = c.st === 'chase'; if (ch ? his : his || own) { const wd = dt * w, gx = ch ? p.x : c.w ? k[2] : k[0], gz = ch ? p.z : c.w ? k[3] : k[1], ga = Math.atan2(gx - c.x, gz - c.z), sp = ch ? (c.t < .7 ? 0 : 11.6) : 2.6;
    c.a += clamp(angDiff(ga, c.a), -(ch ? 3.4 : 5) * wd, (ch ? 3.4 : 5) * wd); const nx = clamp(c.x + Math.sin(c.a) * sp * wd, -W + .5, W - .5), nz = clamp(c.z + Math.cos(c.a) * sp * wd, CZ0 + 1, CZ1 - 1);
    const free = (x, z) => solidH(x, z) < c.y + .45; let moved = 0; if (free(nx, c.z)) { c.x = nx; moved = 1; } if (free(c.x, nz)) { c.z = nz; moved = 1; } c.y = solidH(c.x, c.z);
    c.stuck = !ch && !moved && w ? c.stuck + dt : 0; if (c.stuck > 2 && d > 45) Object.assign(c, { x: k[0], z: k[1], y: 0, stuck: 0 });
    if (!ch && Math.hypot(gx - c.x, gz - c.z) < 1) c.w = c.w ? 0 : 1; }
    if (!alive || d > 1.35 || p.y - c.y > 2 || p.y < c.y - 1) return;
    if (reverting(p)) { c.down = 14; c.broke = 1; S.cats++; smash('cat', 'Cop Smash', 600, c.x, .8, c.z); return; }
    if ((p.st === 'air' && p.y > c.y + .35) || p.st === 'grind' || S.pw.forward > 0 || S.big > 0) {
      c.down = 14; c.broke = 0; S.cats++; if (p.st === 'air') { p.vy = 8; p.air = 0; } trick('Cop Bop', 500); emit('bop', { x: c.x, z: c.z, pts: Math.round(500 * S.combo.f) }); if (p.st === 'ground' && !p.manual && p.link <= 0) p.link = .5;
    } else if (!warm && bail('Busted by a cop cat')) { c.st = 'walk'; c.cool = 6; addRep(-25); }
  });
}
function stepStory(dt) {
  const p = S.p, alive = p.st !== 'bail', cy = p.y + .8; stepCops(dt, flow()); if (duo) return cityEnds(p);
  if (alive) SLICES.forEach((s, i) => { if (story.slices.includes(i) || Math.hypot(p.x - s.x, cy - s.y, p.z - s.z) > 1.7) return; story.slices.push(i); saveStory(); emit('slice', { x: s.x, y: s.y, z: s.z }); const n = story.slices.length; comic('PIZZA THE ACTION!', 0, `Slice ${n} of ${SLICES.length}${n > earned.slices ? `. Unlocked: ${UNLOCKS[n - 1][2]}` : ''}`, 1, 'city'); addRep(100); });
  const at = turfAt(p); if (at !== place) { place = at; if (at >= 0 && !S.bt && !(msgT > .5)) { const t = TURFS[at]; say(t.name, story.own[t.id] ? 'Your turf' : `${WHEAT}'s turf`, 1.8); } }
  if (S.won && p.st === 'ground' && !S.combo && (S.won.t -= dt) <= 0) {
    const t = TURFS[S.won.i], all = owned() === TURFS.length; S.won = null;
    openTalk(WHEAT, all ? [...WINS[t.id], `That is all five. ${CITY} is yours, ${RAT.name.trim() ? esc(RAT.name.trim()) : 'little rat'}.`, 'Here. A pair of my boots. You earned them. They are in the closet when you customize your rat.'] : WINS[t.id], () => { if (all && !story.won) { story.won = 1; saveStory(); comic('KING RAT!', 0, earned.boots ? 'The whole city is yours' : 'Unlocked: Wheat boots', 1.3); emit('goal', { quiet: 1 }); } }); return;
  }
  if (warm?.wait > 0 && (warm.wait -= dt) <= 0) warm.wait = .001;
  if (warm?.wait > 0 && warm.wait < .01 && p.st === 'ground' && !S.combo) { const i = warm.i; warm = null; if (i === 'wiz') { warm = warm0; warm0 = null; openTalk(WIZ.name, WIZ2); } else dare(i); return; }
  const b = S.bt; if (b) { if (!(S.pw.pause > 0)) b.t -= dt; if (b.t <= 0) { b.t = 0; if (!S.combo && alive) endBattle(); } }
  cityEnds(p);
}
function cityEnds(p) { // the ends of the island
  if (p.z < EZ0 + .8 || p.z > EZ1 - .8) { if (p.st === 'grind' || p.st === 'wall') { const v = p.st === 'wall' ? p.vz : p.tan ? p.tan[2] * p.rv : 0; Object.assign(p, { st: 'air', air: 0, spin: 0, vert: 0, dark: 0, railCd: .6, vx: 0, vy: 3, vz: v }); } const g = p.z < EZ0 + .8 ? -1 : 1, v = Math.abs(p.vz); p.z = clamp(p.z, EZ0 + .8, EZ1 - .8); if (!(p.bump > 0) && (p.st === 'ground' || p.st === 'air' && !p.vert) && p.vz * g > 0 && direct(v, Math.hypot(p.st === 'ground' ? p.vs : p.vx, v))) bump(p.st === 'ground' ? p.vs : p.vx, p.vz, 0, -g); else p.vz *= -.4; }
}
function tryTalk() { if (S.bt || S.won || S.combo || S.p.st !== 'ground') return false; const face = q => { view.a = Math.atan2(q.at[0] - S.p.x, q.at[1] - S.p.z); view.free = 0; }; if (nearWiz()) { if (!took('grind', .25)) return false; face(WIZ); meetWiz(); return true; } const i = spotNear(); if (i < 0 || !took('grind', .25)) return false; face(TURFS[i]); meet(i); return true; }
function beginStory() {
  setMap('city'); warm = warm0 = null; talk = null; place = 0; renew(); hist = []; for (const o of [hit, rel, down]) for (const k in o) delete o[k];
  Object.assign(S.p, { x: 30, s: 30, z: 45, vs: .4, vz: 7 }); view.a = .1; view.free = 0; $('goals').firstElementChild.textContent = CITY; shown = [CITY, '', 'Keep skating']; resume(); emit('place'); seen.v = seen.v || 0;
  if (!story.met) meet(0); else say(CITY, owned() === TURFS.length ? 'Your city' : `${owned()} of ${TURFS.length} turfs are yours`, 2);
}
const drawStoryBtn = () => { $('storyb').textContent = 'Story'; };
function pauseLead() { return `${owned()} of ${TURFS.length} turfs, ${story.slices.length} of ${SLICES.length} pizza slices. Progress is saved as you go.`; }
const storyStarted = () => !!(story.met || story.wiz || story.rep || story.slices.length || owned() || Object.keys(story.warm).length);
// start over: turfs, reputation, slices and lessons go back to the beginning. Looks that were unlocked stay.
//@include places.js
function replayStory() {
  earned = { slices: Math.max(earned.slices, story.slices.length), wiz: earned.wiz || story.wiz ? 1 : 0, boots: earned.boots || owned() === TURFS.length || story.won ? 1 : 0 };
  try { localStorage.setItem('skaterat.earned', JSON.stringify(earned)); } catch {}
  story = STORY0(); saveStory(); beginStory();
}
let sureT = 0; // the button asks once more before it clears anything
function askReplay(b) {
  if (b.dataset.sure) { drawReplay(); return replayStory(); }
  b.dataset.sure = '1'; b.textContent = 'Yes, start over'; $('ml').textContent = `Start the story over? Your ${owned()} of ${TURFS.length} turfs, reputation and pizza slices go back to zero. Looks you unlocked stay yours.`;
  clearTimeout(sureT); sureT = setTimeout(drawReplay, 9000);
}
function drawReplay() { const b = $('replay'); clearTimeout(sureT); if (b.dataset.sure && phase === 'menu') $('ml').textContent = inCity() ? pauseLead() : shown[1]; delete b.dataset.sure; b.textContent = 'Start story over'; b.hidden = !storyStarted() || !!tut || !!duo || !(atHome() || inCity()); }
$('replay').onclick = () => { audio(); askReplay($('replay')); }; storyUp = true; drawReplay();
function resetStory() { earned = { slices: 0, wiz: 0, boots: 0 }; try { localStorage.removeItem('skaterat.earned'); } catch {} story = STORY0(); saveStory(); for (const u of [...UNLOCKS, ['shoes', 'Wheat boots'], ['neck', 'Hourglass']]) for (const r of RATS) if (r[u[0]] === u[1]) r[u[0]] = RAT0[u[0]]; for (const r of RATS.slice(0, 3)) saveRat(r); }
/* what the story puts on the screen */
let mapBase = null, mapKey = ''; const MW = 104, MH = 214, mpx = x => (97 - x) / 194 * MW, mpz = z => (CZ1 - z) / (CZ1 - CZ0) * MH;
const targetNow = () => warm ? warm.i : S.bt ? S.bt.i : owned() && !story.wiz ? 'wiz' : TURFS.findIndex(t => !story.own[t.id]);
function drawMap() {
  const cv = $('map'); if (cv.height !== 428) cv.height = 428; const c = cv.getContext('2d'), key = JSON.stringify(story.own), k = cv.width / MW;
  if (mapKey !== key || !mapBase) {
    mapKey = key; mapBase = document.createElement('canvas'); mapBase.width = cv.width; mapBase.height = cv.height; const g = mapBase.getContext('2d'); g.scale(k, k); const R1 = (x0, x1, z0, z1, f) => { g.fillStyle = f; g.fillRect(mpx(x1), mpz(z1), mpx(x0) - mpx(x1), mpz(z0) - mpz(z1)); };
    R1(-97, 97, CZ0, CZ1, '#8fd0dc'); R1(-89, 89, CZ0, CZ1, '#d9cdbb'); R1(-84, 84, CZ0, CZ1, '#8c8794'); R1(-42, 42, 352, 402, '#8cc47a');
    TURFS.forEach(t => { R1(t.x0, t.x1, t.z0, t.z1, story.own[t.id] ? '#ffc21a' : '#e9a76a'); }); BLD.forEach(b => R1(b.x0, b.x1, b.z0, b.z1, '#5d5767'));
    g.lineJoin = 'round'; CRAILS.forEach(q => { if (!q.loop && !q.wire) return; g.beginPath(); q.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mpx(p[0]), mpz(p[2]))); g.lineWidth = q.loop ? 1.1 : .8; g.strokeStyle = q.loop ? '#ffe27a' : '#bff3ff'; g.stroke(); });
    g.lineWidth = 1.5; TURFS.forEach(t => { g.strokeStyle = story.own[t.id] ? '#0f8a8a' : '#a4551c'; g.strokeRect(mpx(t.x1), mpz(t.z1), mpx(t.x0) - mpx(t.x1), mpz(t.z0) - mpz(t.z1)); });
  }
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mapBase, 0, 0); c.scale(k, k); const dot = (x, z, r, f) => { c.beginPath(); c.arc(mpx(x), mpz(z), r, 0, TAU); c.fillStyle = f; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#23202b'; c.stroke(); };
  if (has('cats')) S.cops.forEach(o => { if (!(o.down > 0)) dot(o.x, o.z, 2.6, o.st === 'chase' && Math.floor(S.t * 6) % 2 ? '#ff3b30' : '#1f6fe0'); });
  dot(WIZ.at[0], WIZ.at[1], 2.8, '#7b4fc9'); const w = targetNow(); if (w === 'wiz') dot(WIZ.at[0], WIZ.at[1], 3.8 + Math.sin(S.t * 5) * .7, '#a06bff'); else if (w >= 0) dot(TURFS[w].at[0], TURFS[w].at[1], 3.6 + Math.sin(S.t * 5) * .7, '#ff8a1f');
  const p = S.p; c.save(); c.translate(mpx(p.x), mpz(p.z)); const vx = p.st === 'ground' ? p.vs : p.vx; c.rotate(-Math.atan2(vx, p.vz)); c.beginPath(); c.moveTo(0, -5.5); c.lineTo(4, 4.5); c.lineTo(0, 2.4); c.lineTo(-4, 4.5); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#23202b'; c.stroke(); c.restore();
}
let stHtml = '';
function storyHud() {
  document.body.classList.toggle('city', inCity()); if (!inCity()) return; const b = S.bt, w = targetNow(), t = w === 'wiz' ? WIZ : TURFS[w];
  $('clock').style.display = b ? '' : 'none'; if (b) { const s = Math.ceil(b.t); $('ck').textContent = `0:${String(Math.min(s, 59)).padStart(2, '0')}`; if (s > 59) $('ck').textContent = '1:00'; $('clock').classList.toggle('low', s <= 10); $('bts').textContent = `${fmt(b.score)} / ${fmt(story.own[TURFS[b.i].id] || TURFS[b.i].goal)}`; }
  drawMap(); let h = `<div class="rk">${rankOf(story.rep)}</div><div>${fmt(story.rep)} rep</div><div>Turfs ${owned()} of ${TURFS.length}</div><div>Pizza ${story.slices.length} of ${SLICES.length}</div>`; let q = '';
  if (warm) { const l = WARM[spotOf(warm.i).id](), n = warm.done.findIndex(d => !d); q = `<strong>${warm.i === 'wiz' ? 'Time lesson' : `Warm-up: ${TURFS[warm.i].name}`}</strong><ul>${l.map(([a], i) => `<li class="${warm.done[i] ? 'done' : ''}">${rt(a)}</li>`).join('')}</ul>${n >= 0 ? `<p>${rt(l[n][2])}</p>` : ''}`; }
  else if (b) q = `<strong>${TURFS[b.i].name}</strong><p>${turfAt(S.p) === b.i ? 'Land combos inside the painted lines.' : 'Get back inside the lines. Tricks out here do not count.'}</p>`;
  else if (w === 'wiz') q = `<strong>Next: the wizard rat</strong><p>Find ${WIZ.name} by the harbor, ${Math.round(Math.hypot(S.p.x - t.at[0], S.p.z - t.at[1]) * 3.281 / 10) * 10} ft away. He is the purple dot.</p>`;
  else if (t) q = `<strong>Next: ${t.name}</strong><p>Find ${WHEAT}, ${Math.round(Math.hypot(S.p.x - t.at[0], S.p.z - t.at[1]) * 3.281 / 10) * 10} ft away. He is the orange dot.</p>`;
  else q = `<strong>${CITY} is yours</strong><p>${story.slices.length < SLICES.length ? 'Find the rest of the pizza, or raise your turf scores.' : 'Raise your turf scores, or just skate.'}</p>`;
  h += '\n' + q; if (h !== stHtml) { stHtml = h; const [a, c] = h.split('\n'); $('st1').innerHTML = a; $('st2').innerHTML = c; }
}
function storyHint() {
  const p = S.p; if (S.bt || S.won) return ''; if (p.st === 'ground' && !S.combo) { if (nearWiz()) return `Press ${key('grind')} to talk to the wizard rat`; const i = spotNear(); if (i >= 0) return story.own[TURFS[i].id] ? `Press ${key('grind')} to raise your score here` : `Press ${key('grind')} to talk to ${WHEAT}`; }
  if (S.cops.some(c => c.st === 'chase' && !(c.down > 0))) return `Cop cat! Kick with ${key('flip')} to outrun it, or land on it`;
  return '';
}

/* ---------- sound: small synthesised effects ---------- */
let ac, roll, noiseBuf, tape = null;
function audio() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new AudioContext(); bus = ac.createGain(); bus.connect(ac.destination); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noiseBuf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 420; g.gain.value = 0; src.connect(f).connect(g).connect(bus); src.start(); roll = g.gain && { gain: g.gain, freq: f.frequency };
    tape = makeTape();
  } catch { ac = bus = null; }
}
/* the sound of time itself, for as long as it is bent: a tape machine. One voice that keeps sliding in pitch, some hiss, and a chopper that cuts both into pieces.
   voice pitch, slide (up or down), slides a second, chops a second, chop depth, lowpass, hiss pitch, voice volume, hiss volume */
const TAPE = { rewind: [900, 650, 11, 22, .5, 3200, 4200, .1, .22], forward: [1500, -500, 15, 30, .5, 3600, 5200, .012, .03], slow: [92, -16, .9, 1.8, .42, 340, 420, .065, .05] };
function makeTape() {
  const N = (k, o) => Object.assign(ac[k](), o), out = N('createGain'), chop = N('createGain'), v = N('createOscillator', { type: 'sawtooth' }), lp = N('createBiquadFilter', { type: 'lowpass' }), vg = N('createGain'), sl = N('createOscillator', { type: 'sawtooth' }), sd = N('createGain'), cl = N('createOscillator', { type: 'triangle' }), cd = N('createGain'), hs = N('createBufferSource', { buffer: noiseBuf, loop: true }), hf = N('createBiquadFilter', { type: 'bandpass' }), hg = N('createGain');
  out.gain.value = 0; sl.connect(sd).connect(v.frequency); cl.connect(cd).connect(chop.gain); v.connect(lp).connect(vg).connect(chop); hs.connect(hf).connect(hg).connect(chop); chop.connect(out).connect(bus); for (const q of [v, sl, cl, hs]) q.start(); let now = '';
  return k => {
    if (k === now) return; now = k; const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(k ? 1 : 0, t, k ? .05 : .03); if (!k) return;
    const c = TAPE[k]; [[v.frequency, c[0]], [sd.gain, c[1]], [sl.frequency, c[2]], [cl.frequency, c[3]], [cd.gain, c[4]], [chop.gain, 1 - c[4]], [lp.frequency, c[5]], [hf.frequency, c[6]], [vg.gain, c[7]], [hg.gain, c[8]]].forEach(([q, x]) => q.setTargetAtTime(x, t, .02));
  };
}
const bent = () => phase === 'rewind' ? 'rewind' : phase !== 'play' || lasts('pause') > 0 ? '' : lasts('slow') > 0 ? 'slow' : S.pw.forward > 0 ? 'forward' : '', PITCH = { slow: .5, forward: 1.5 };
// a machine winding up or down, in steps like a tape reel
function reel(f0, f1, dur, n, vol = .05) { for (let i = 0, t = 0; i < n; i++) { const q = i / (n - 1), f = f0 * (f1 / f0) ** q, d = dur / n * (f1 > f0 ? 1.6 - 1.2 * q : .4 + 1.2 * q); tone(f, f * (f1 > f0 ? 1.25 : .8), d * .8, 'square', vol, t); t += d; } }
function tone(f0, f1, dur, type = 'square', vol = .07, at = 0) {
  if (!ac || !sound) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(bus); o.start(t); o.stop(t + dur);
}
function burst(freq, dur, vol = .2) {
  if (!ac || !sound) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + dur);
}
// combo steps: a drum hit, a quick run up the scale and a held chord, each step higher than the last, with a cheer on top
function fiveSound(n) {
  const k = Math.min(7, n / 5 - 1), base = 330 * 2 ** (k * 2 / 12), run = [1, 1.25, 1.5, 2, 2.5, 3]; burst(120, .22, .7); tone(150, 48, .26, 'sine', .22);
  run.slice(0, 4 + Math.min(2, k >> 1)).forEach((q, i) => tone(base * q, base * q * 1.005, .13, 'square', .055, i * .045)); const at = .045 * (4 + Math.min(2, k >> 1));
  [2, 2.5, 3, 4].forEach(q => tone(base * q, base * q, .5, 'triangle', .07, at)); tone(base * 4, base * 8, .35, 'sine', .04, at + .04); for (let i = 0; i < 3 + k; i++) tone(2600 + i * 380, 3400 + i * 420, .07, 'sine', .035, at + .06 + i * .05);
  if (n >= 10) setTimeout(() => burst(1500, .55, .16 + k * .03), 90); if (n >= 15) { tone(base / 2, base / 2, .6, 'sawtooth', .06, at); setTimeout(() => burst(3200, .4, .2), 60); }
}
const SFX = {
  recOn: () => { tone(740, 744, .09, 'square', .05); tone(1110, 1116, .15, 'square', .05, .1); }, recOff: () => { tone(1110, 1104, .09, 'square', .05); tone(740, 736, .17, 'square', .05, .1); },
  five: e => fiveSound(e.n),
  leap: () => { tone(90, 60, .9, 'sawtooth', .07); burst(220, .7, .22); }, roar: () => { tone(170, 90, 1.1, 'sawtooth', .12); tone(260, 120, .9, 'square', .06, .05); tone(520, 210, .5, 'sawtooth', .04, .1); burst(300, .9, .4); }, rage: () => { tone(120, 260, .5, 'sawtooth', .12); tone(260, 100, .9, 'sawtooth', .12, .45); burst(260, 1, .4); for (let i = 0; i < 4; i++) tone(i % 2 ? 950 : 640, i % 2 ? 640 : 950, .2, 'triangle', .07, .3 + i * .2); },
  stomp: e => { const v = clamp(1 - (e.gap ?? 30) / 60, .12, 1); burst(70, .22, .5 * v + .06); tone(70, 34, .2, 'sine', .3 * v); }, slam: () => { burst(90, .5, .9); tone(90, 28, .5, 'sine', .35); }, crush: e => { const v = clamp(1 - (e.gap ?? 30) / 70, .1, .7); burst(700, .25, .5 * v); tone(300, 80, .2, 'square', .06 * v); },
  attack: e => { if (e.k === 'laser') for (let i = 0; i < 5; i++) tone(880 + i * 60, 880 + i * 60, .08, 'square', .05, i * .2); else if (e.k === 'wave') tone(140, 420, .7, 'triangle', .1); else tone(300, 700, .4, 'triangle', .08); }, laser: () => { tone(2200, 300, .45, 'sawtooth', .09); tone(1500, 180, .45, 'square', .05); burst(4200, .4, .25); },
  yarn: () => { tone(200, 520, .16, 'sine', .14); tone(520, 180, .2, 'sine', .12, .16); }, lunge: () => { tone(700, 1300, .12, 'square', .06); tone(1300, 500, .16, 'square', .06, .12); }, stumble: () => { burst(380, .22, .6); tone(340, 120, .22, 'square', .07); }, knock: e => { burst(e.k === 'cone' ? 1500 : 650, .14, .5); tone(420, 160, .12, 'square', .05); }, dodge: () => tone(600, 1200, .1, 'triangle', .07),
  bonk: () => { burst(200, .3, .7); tone(500, 90, .35, 'square', .1); }, caught: () => { burst(160, .5, .8); [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .24, 'square', .08, .15 + i * .2)); }, escape: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .18, 'square', .06, i * .08)),
  robocrash: () => { burst(90, 1, 1); burst(900, .6, .7); tone(220, 30, 1, 'sawtooth', .16); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, f, .32, 'square', .06, .7 + i * .11)); }, bossstart: () => { tone(110, 110, .3, 'sawtooth', .1); tone(110, 110, .3, 'sawtooth', .1, .36); tone(165, 165, .6, 'sawtooth', .1, .72); }, ready: () => [784, 1175].forEach((f, i) => tone(f, f, .16, 'square', .05, .08 + i * .08)),
  ollie: () => burst(1500, .09, .35), land: () => burst(500, .14, .4), flip: () => tone(300, 620, .1, 'triangle', .08), click: () => { if (blades()) { burst(3600, .04, .6); tone(1500, 900, .05, 'square', .07); burst(2600, .05, .45); } else burst(900, .07, .3); }, skid: () => burst(1100, .55, .4), switch: () => { tone(420, 760, .08, 'triangle', .08); burst(3200, .08, .3); }, grind: () => burst(2600, .2, .3), wall: () => { burst(700, .22, .5); burst(1900, .3, .18); tone(180, 330, .2, 'triangle', .1); }, walloff: () => { burst(420, .14, .5); tone(330, 880, .22, 'triangle', .09); },
  smash: () => { burst(900, .3, .7); burst(2600, .18, .5); tone(260, 60, .3, 'square', .08); }, snap: () => { burst(3400, .05, .7); tone(1200, 300, .06, 'square', .08); },
  zap: () => { tone(1800, 200, .16, 'sawtooth', .05); burst(5200, .14, .25); }, cheese: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f * 1.01, .22, 'square', .06, i * .07)), cheeseEnd: () => tone(900, 260, .4, 'triangle', .1),
  thud: () => burst(180, .16, .6), bump: e => { burst(150, .16, .5 + .5 * (e?.k || 0)); tone(190, 95, .16, 'triangle', .14); tone(300, 520, .22, 'sine', .07, .1); }, siren: () => { for (let i = 0; i < 4; i++) tone(i % 2 ? 950 : 640, i % 2 ? 640 : 950, .24, 'triangle', .07, i * .24); }, slice: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, f, .16, 'square', .06, i * .07)), claim: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, 'square', .07, i * .11)),
  pigeons: v => { const big = (v?.n || 6) > 12, sl = lasts('slow') > 0; for (let i = 0; i < (big ? 16 : 9); i++) setTimeout(() => burst((620 + Math.random() * 500) * (sl ? .5 : 1), sl ? .15 : .05, (big ? .34 : .22) * (1 - i / 20)), i * (sl ? 150 : 36) + Math.random() * 20); SFX.coo(.05); },
  coo: (v = .035) => { tone(330, 300, .16, 'sine', v); tone(300, 390, .22, 'sine', v * 1.4, .17); tone(380, 290, .3, 'sine', v * 1.2, .4); },
  buzz: () => { for (const f of [196, 247]) tone(f, f * .985, .9, 'sawtooth', .09); }, lap: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .14, 'triangle', .08, i * .06)),
  tick: () => { tone(988, 990, .07, 'square', .05); tone(1480, 1482, .12, 'square', .05, .07); },
  push: () => burst(700, .16, .35), turn: () => burst(1300, .24, .4), rewound: () => { burst(2400, .05, .5); burst(300, .12, .5); tone(1500, 420, .16, 'square', .05); tone(330, 440, .16, 'triangle', .09, .14); },
  gem: () => { tone(880, 890, .08, 'triangle', .14); tone(1320, 1330, .14, 'triangle', .14, .07); }, bank: () => { [523, 659, 784].forEach((f, i) => tone(f, f, .14, 'triangle', .1, i * .06)); },
  charge: () => [659, 880, 1175].forEach((f, i) => tone(f, f, .18, 'square', .05, .15 + i * .07)), power: e => {
    if (e?.power === 'slow') { tone(620, 46, 1.1, 'sawtooth', .09); tone(930, 69, 1.1, 'triangle', .1, .02); burst(260, .9, .35); }
    else if (e?.power === 'forward') { reel(240, 1900, .5, 9); burst(700, .5, .55); tone(130, 900, .45, 'sawtooth', .07); }
    else tone(900, 110, .5, 'sawtooth', .08);
  },
  powerEnd: e => { if (e?.power === 'slow') { tone(60, 640, .55, 'sawtooth', .07); tone(90, 960, .55, 'triangle', .08); } else if (e?.power === 'forward') reel(1500, 220, .4, 7, .04); else tone(140, 700, .25, 'sawtooth', .05); },
  bail: () => { burst(260, .35, .6); tone(420, 90, .4, 'square', .06); }, rewind: () => { burst(2400, .06, .6); burst(300, .1, .5); tone(260, 2100, .3, 'sawtooth', .06); }, bop: () => { tone(700, 180, .18, 'square', .09); burst(900, .12, .3); },
  goal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'square', .06, i * .09)), freeze: () => { tone(900, 220, .22, 'triangle', .09); burst(1800, .12, .15); }, unfreeze: () => tone(260, 820, .16, 'triangle', .07), nope: () => tone(160, 120, .12, 'square', .05), splash: () => burst(800, .5, .4), splosh: e => { burst(520, .45, .5 * e.k); burst(1700, .3, .28 * e.k); },
};

/* ---------- gem shapes: one outline per power, used for the 3D gems and the HUD ----------
   Units are -1..1. Slow is the slow-motion sign (bar and arrow), record is a dot. */
const SHAPES = {
  rewind: [[[0, .8], [0, -.8], [-1, 0]], [[1, .8], [1, -.8], [0, 0]]],
  forward: [[[0, .8], [0, -.8], [1, 0]], [[-1, .8], [-1, -.8], [0, 0]]],
  pause: [[[-.8, .85], [-.2, .85], [-.2, -.85], [-.8, -.85]], [[.2, .85], [.8, .85], [.8, -.85], [.2, -.85]]],
  slow: [[[-.95, .85], [-.5, .85], [-.5, -.85], [-.95, -.85]], [[-.25, .85], [-.25, -.85], [.95, 0]]],
  cheese: [[[-1, -.62], [-1, -.3], [.95, .72], [.95, -.62]]],
  record: [Array.from({ length: 28 }, (_, i) => [Math.cos(i / 28 * TAU) * .85, Math.sin(i / 28 * TAU) * .85])],
};
const COLORS = { slow: '#ffc21a', pause: '#2f9bff', rewind: '#a05be0', record: '#ff4b3e', forward: '#ff8a1f', cheese: '#ffcb1f' };
const icon = k => { const d = SHAPES[k].map(q => `M${q.map(v => `${v[0].toFixed(2)} ${(-v[1]).toFixed(2)}`).join('L')}Z`).join(''); return `<svg viewBox="-1.35 -1.35 2.7 2.7" stroke-linejoin="round" aria-label="${PNAME[k]}"><path d="${d}" fill="#fff" stroke="#fff" stroke-width=".75"/><path d="${d}" fill="${COLORS[k]}" stroke="#23202b" stroke-width=".34" paint-order="stroke"/></svg>`; };
$('icSlow').innerHTML = icon('slow'); $('icPause').innerHTML = icon('pause'); $('icForward').innerHTML = icon('forward'); for (const k of POWERS) $('pk_' + k).querySelector('b').innerHTML = icon(k); $('icCheese').innerHTML = icon('cheese').replace(' aria-label="undefined"', ' aria-hidden="true"').replace('</svg>', '<g fill="#c98a00"><circle cx=".55" cy="-.05" r=".17"/><circle cx="-.1" cy=".3" r=".15"/><circle cx=".45" cy=".4" r=".1"/></g></svg>');

/* ---------- HUD ---------- */
// 0 to 1: how far the rat is down in a crouch while it rolls. Loudness and pitch of the wheels: in a crouch there is rushing air on top
const tucked = p => p.st === 'ground' && !p.manual && !(p.skid > 0) ? clamp(p.charge / T.chargeTime, 0, 1) * clamp(Math.hypot(p.vs, p.vz) / T.cruise, 0, 1) : 0;
const rollOf = p => { if (p.st === 'grind') return [.1, 2400]; if (p.st === 'wall') return [.07, 760]; if (p.st !== 'ground') return [0, 420]; const v = Math.hypot(p.vs, p.vz), k = tucked(p); return [.04 * Math.min(1, v / 12) * (1 + .8 * k), 420 * (1 + k * clamp(v / 20, .5, 1.5))]; };
const speedNow = p => p.st === 'grind' || p.st === 'wall' ? p.rv : p.st === 'air' ? Math.hypot(p.vert ? p.vy : p.vx, p.vz) : Math.hypot(p.vs, p.vz);
let msgT = 0, hintT = 0, dial = 0, popv = null;
// Comic pop-ups. They stand at the left edge, clear of the combo meter, the points and the balance meter. Each kind of moment has its own words and color.
const WORDS = {
  quick: ['BAM!', 'RAT ON!', 'POW!', 'SCURRY UP!', 'ZIP!', 'WHISKER FLICK!'],
  small: ['SQUEAKY CLEAN!', 'WOW!', 'NICE & CHEESY!', 'KAPOW!', 'GNAW-TY!', 'CHEESY!', 'WHISKER FLICK!'],
  big: ['UN-BRIE-LIEVABLE!', 'AWESOME!', 'GOUDA-MIGHTY!', 'RAD-ENT!', 'RAT-ICAL!', 'SQUEAK-TACULAR!'],
  bigger: ['FUR-OCIOUS!', 'RATASTIC!', 'THE BIG CHEESE!', 'GNAWESOME!', 'RODENT RAGE!', 'WHISKER-LICIOUS!', 'RAT-DICULOUS!'],
  air: ['HOLY SWISS!', 'HIGH STEAKS, HIGHER CHEESE!', 'RAT-MOSPHERE!', 'CHEDDAR IN THE CLOUDS!'],
  grind: ['GRATED!', 'PARMA-SHRED!', 'RAIL RAT!', 'TAIL ON THE RAIL!'],
  manual: ['TIPPY-CLAWS!', 'TAIL HEAVY!', 'CHEESE WHEELIE!'],
  cat: ['CAT-ASTROPHE!', 'HISS-TORY!', 'PAWS OFF!', 'LITTER-ALLY WRECKED!', 'CAT GOT SERVED!', 'SCRAM, CAT!'],
  smash: ['SMASH!', 'BUSTED!', 'KRAK!'],
  fall: ['RAT-SPLAT!', 'AW, RATS!', 'SWISS CHEESED!', "THAT'S GONNA LEAVE A MOUSE!"],
  bump: ['CRUMBS!', 'BONK!', 'DOINK!'],
};
// from here up a combo gets one fixed sign, a bigger one at each step
const HUGE = [[100000, 'ALL HAIL THE RAT KING!'], [60000, 'RAT-SURRECTION!'], [35000, 'RATMAGEDDON!'], [20000, 'SEWER-IOUSLY?!'], [12000, 'RAT-TASTROPHIC!']];
const POWERW = { slow: 'SLOW-ZARELLA!', pause: 'PAWS!', forward: 'FAST FUR-WARD!' };
const POPC = { quick: '#0f8a8a', small: '#0f8a8a', big: '#ee4b2b', bigger: '#ee4b2b', huge: '#a05be0', air: '#1f8fff', grind: '#ff8a1f', manual: '#2f9e55', cat: '#ee4b2b', smash: '#ee4b2b', fall: '#6b6472', bump: '#6b6472', city: '#ffb400', cheese: '#ffb400', slow: '#ffb400', pause: '#2f9bff', forward: '#ff8a1f', rewind: '#a05be0' };
let wordN = 0;
const wordAt = {}, word = kind => { const w = WORDS[kind], i = wordAt[kind] ?? Math.floor(Math.random() * w.length); wordAt[kind] = (i + 1) % w.length; return w[i]; }; // goes round the list, so nothing comes twice in a row
// what a landed combo is called: huge ones by their points, others by what they were mostly made of
function comboWord(e) {
  const huge = HUGE.find(q => e.total >= q[0]); if (huge) return [huge[1], 'huge', 1];
  if (e.total < 150) return null;
  const size = e.total >= 5000 ? .95 : e.total >= 2000 ? .88 : e.total >= 700 ? .8 : .72, tier = e.total >= 5000 ? 'bigger' : e.total >= 2000 ? 'big' : e.total >= 700 ? 'small' : 'quick';
  const own = [['air', e.hi / 4], ['grind', e.tg / 1.6], ['manual', e.tm / 1.5]].filter(q => q[1] >= 1).sort((a, b) => b[1] - a[1])[0]?.[0], turn = wordAt.turn = (wordAt.turn || 0) + 1;
  if (inCity() && turn % 3 === 0) { if (own === 'grind') return ['SUBWAY SURFUR!', 'city', size]; if (e.total >= 2000) return ['FUHGEDD-ABOUD-CHEESE!', 'city', size]; }
  const kind = own && (e.total < 2000 || turn % 2) ? own : tier; return [word(kind), kind, size];
}
const burst2 = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? r2 : r1 * (.95 + .05 * Math.sin(i * 2.7)); return `${(150 + Math.cos(a) * r * 1.5).toFixed(1)},${(75 + Math.sin(a) * r * .78).toFixed(1)}`; }).join(' ');
const BURST = burst2(12, 98, 78);
// long words go on two or three lines, whichever lets the letters be biggest
function wordLines(text) {
  const bits = text.split(/ |(?<=-)/), n = bits.length; let best = null;
  for (let m = 0; m < 1 << (n - 1); m++) {
    const L = [bits[0]]; for (let i = 1; i < n; i++) if (m >> (i - 1) & 1) L.push(bits[i]); else L[L.length - 1] += (L.at(-1).endsWith('-') ? '' : ' ') + bits[i];
    if (L.length > 3) continue; const f = Math.min(56, 262 / (Math.max(...L.map(q => q.length)) * .8), 122 / L.length / .98); if (!best || f > best.f + .5) best = { f, L };
  }
  return best;
}
const sign = (text, color) => { const { f, L } = wordLines(text), y = 77 - (L.length - 1) * f * .49; return `<svg viewBox="0 0 300 150" aria-hidden="true"><polygon points="${BURST}" fill="${color}" stroke="#23202b" stroke-width="5" stroke-linejoin="round"/><text text-anchor="middle" dominant-baseline="middle" fill="#fff" stroke="#23202b" stroke-width="${(f * .2).toFixed(1)}" paint-order="stroke" stroke-linejoin="round" font-size="${f.toFixed(1)}">${L.map((q, i) => `<tspan x="150" y="${(y + i * f * .98).toFixed(1)}">${q.replace(/&/g, '&amp;')}${q.endsWith('-') ? '' : ' '}</tspan>`).join('')}</text></svg>`; };
function comic(text, pts, note = '', size = 1, kind = 'big') {
  if (popv && popv.t < .45 && size < popv.size && !['fall', 'rewind'].includes(kind)) return; // a small word doesn't push a big one away at once
  const el = $('pop'); wordN++;
  el.innerHTML = `<div class="b">${sign(text, POPC[kind])}</div><div class="num" id="pp"></div><p id="pn"></p>`;
  el.style.setProperty('--s', Math.min(1, size)); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  $('pn').textContent = note; popv = { pts, t: 0, size };
}
const say = (a, b = '', t = 1.4) => { $('m1').textContent = a; $('m2').textContent = b; msgT = t; };
const seen = {};
// the burst for every fifth combo step: its own sign, a flash round the screen, and a number that keeps glowing until the combo ends
const FIVEC = ['#ffc21a', '#ff8a1f', '#ff3b4e', '#c04bff', '#1fb8ff', '#3fdc8a'], FIVEW = ['ON FIRE!', 'BLAZING!', 'UNREAL!', 'RAT-POCALYPSE!', 'LEGENDARY!', 'INFINITE CHEESE!'], fiveK = n => n <= 30 ? n / 5 - 1 : (n / 5 - 1) % 6; let fiveT = 0;
const comboLevel = c => c >= 4 ? 3 : c >= 2 ? 2 : c ? 1 : 0; // the steps: 1 from five tricks on, 2 from ten, 3 from twenty
function fiveShow(n) {
  const k = fiveK(n), c = FIVEC[k], el = $('five'), w = FIVEW[Math.min(5, n / 5 - 1)]; fiveT = 1.5;
  el.innerHTML = `${sign('×' + n, c)}<p>${w}</p>`;
  el.style.setProperty('--c', c); el.classList.remove('go'); $('flash').classList.remove('go'); void el.offsetWidth; $('flash').style.setProperty('--c', c); el.classList.add('go'); $('flash').classList.add('go'); const s = $('cs'); s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit');
}
function fiveHud(dt) { if (fiveT > 0 && (fiveT -= dt) <= 0) { $('five').classList.remove('go'); $('flash').classList.remove('go'); } const n = S.combo?.five || 0, el = $('combo'); if (el.dataset.f !== String(n)) { el.dataset.f = n; el.classList.toggle('lit', n > 0); el.dataset.step = comboLevel(n); if (n) el.style.setProperty('--c', FIVEC[fiveK(n * 5)]); } }
// the best combo since you started playing. It sits in the saved moments, so a rewound combo doesn't count, and it outlives a restart
function topHud() {
  const el = $('tc'), v = S.top || 0, was = +(el.dataset.v || 0); if (v === was && el.dataset.v) return;
  el.dataset.v = v; el.textContent = v.toLocaleString('en-US'); const w = $('topw'); w.classList.remove('new'); if (v > was && phase === 'play') { void w.offsetWidth; w.classList.add('new'); }
}
// the longest combo: the most tricks landed in one, kept the same way
function longHud() {
  const el = $('lc'), v = S.long || 0, was = +(el.dataset.v || 0); if (v === was && el.dataset.v) return;
  el.dataset.v = v; el.textContent = `${v} trick${v === 1 ? '' : 's'}`; const w = $('lng'); w.classList.remove('new'); if (v > was && phase === 'play') { void w.offsetWidth; w.classList.add('new'); }
}
const renew = () => { recEnd(); const { top = 0, long = 0 } = S; S = fresh(); S.top = top; S.long = long; };
function hud(dt) {
  const p = S.p, c = S.combo;
  $('sc').textContent = Math.round(S.score).toLocaleString('en-US'); $('best').textContent = Math.max(best, 0).toLocaleString('en-US');
  const t = Math.ceil(duo ? duo.clock : S.clock); $('ck').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; $('clock').classList.toggle('low', t <= 10);
  [...$('tray').children].forEach((el, i) => { const v = S.tray[i] || ''; if (el.dataset.v !== v) { el.dataset.v = v; el.className = v; el.innerHTML = v ? icon(v) : ''; } });
  for (const [k, id] of [['slow', 'Slow'], ['pause', 'Pause'], ['forward', 'Forward']]) { const run = S.pw[k] > 0; $('n' + id).textContent = run ? S.pw[k].toFixed(1) : S.big > 0 ? '∞' : S.ch[k]; $('p' + id).classList.toggle('off', !run && !S.ch[k] && !(S.big > 0)); $('p' + id).classList.toggle('run', run); }
  topHud(); longHud(); recHud(dt); (pane ? pane.el : document.body).classList.toggle('still', frozen);
  if (frozen) {
    for (const k of POWERS) {
      const el = $('pk_' + k), run = S.pw[k] > 0, set = (q, v) => { const e = el.querySelector(q); if (e.textContent !== v) e.textContent = v; };
      el.classList.toggle('off', !canUse(k)); el.classList.toggle('used', picked[k] === 1); if (picked[k] === -1) { picked[k] = 0; el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); }
      set('kbd', using === 'keys' ? key(k) : btn({ slow: 'flip', pause: 'grind', forward: 'grab' }[k])); set('em', run ? `Running, ${S.pw[k].toFixed(1)}s left` : S.big > 0 ? 'Free' : S.ch[k] ? `${S.ch[k]} stored` : 'None stored');
    }
    $('pkh').textContent = `${chargeCount()} of ${T.maxCharges} powers stored. Let go of ${key('power')} to skate on.`;
  }
  $('cheese').style.display = S.big > 0 ? 'flex' : 'none'; $('chi').style.width = S.big / T.cheeseDur * 100 + '%'; $('chn').textContent = S.big.toFixed(1) + 's'; $('cheese').classList.toggle('low', S.big < 2.5);
  $('nm').textContent = duo ? duoName(duo.i) : RAT.name; $('nm').hidden = !duo && !RAT.name;
  $('ri').style.width = S.rush * 100 + '%';
  $('cs').textContent = c ? `${Math.round(c.pts).toLocaleString('en-US')} × ${+c.mult.toFixed(1)}` : ''; $('ct').textContent = c ? c.names.slice(-5).join(' + ') : '';
  // speed meter: miles per hour, with the marks for cruising, full push and Fast Forward
  dial = lerp(dial, speedNow(p), 1 - Math.exp(-dt * 12)); const f = clamp(dial / 49, 0, 1), ff = S.pw.forward > 0;
  $('spd').textContent = Math.round(dial * 2.237); $('spf').setAttribute('stroke-dasharray', `${(f * 100).toFixed(1)} 200`); $('spf').setAttribute('stroke', ff ? '#ff8a1f' : dial > T.cruise + .6 ? '#ffc21a' : '#0f8a8a');
  $('spn').setAttribute('transform', `rotate(${(f * 180).toFixed(1)} 60 60)`); $('speed').classList.toggle('ff', ff);
  if (popv) { popv.t += dt; const k = clamp((popv.t - .12) / .55, 0, 1); $('pp').textContent = popv.pts ? '+' + Math.round(popv.pts * (1 - (1 - k) ** 3)).toLocaleString('en-US') : ''; if (popv.t > 1.7) { popv = null; $('pop').classList.remove('go'); } }
  const bal = p.st === 'grind' || p.st === 'lip' || (p.st === 'ground' && p.manual); const met = bal && !(S.big > 0) && !easy; $('bal').style.display = met ? 'block' : 'none'; $('bal').classList.toggle('v', !!p.manual && p.st === 'ground');
  $('bi').style.left = 50 - p.b * 48 * flipIn() + '%';
  fiveHud(dt); if (duo) duoHud(); else { bossHud(); storyHud(); placeHud(); } if (!inCity() || duo) $('clock').style.display = ''; if (inDrain() && !duo) $('gl').innerHTML = goalsOn().map(g => `<li class="${done[g[0]] ? 'done' : ''}">${g[1]}</li>`).join('');
  const pw = S.pw.pause > 0 ? '#1f8fff' : S.pw.slow > 0 ? '#ffc21a' : S.pw.forward > 0 ? '#ff8a1f' : S.big > 0 ? '#ffe45c' : null; $('power').style.opacity = phase === 'rewind' ? 1 : pw ? 1 : 0;
  if (phase === 'rewind') $('power').style.boxShadow = 'inset 0 0 110px 12px #ee4b2b'; else if (pw) $('power').style.boxShadow = `inset 0 0 100px 4px ${pw}`;
  if (p.st === 'bail' && phase === 'play') { $('m1').textContent = p.why; $('m2').textContent = `Press ${key('rewind')} to rewind, or hold for more`; msgT = .1; }
  else if (phase === 'rewind') { $('m1').textContent = 'Rewinding'; $('m2').textContent = `${(rw.t - S.t).toFixed(1)} s`; msgT = .1; }
  else if ((msgT -= dt) <= 0) { $('m1').textContent = ''; $('m2').textContent = ''; }
  if (msgT <= 0 || phase !== 'play') $('msg').classList.remove('up'); else if (met) $('msg').classList.add('up'); // words never cover the balance meter
  $('jump').style.display = down.jump && p.st !== 'bail' && phase === 'play' ? 'block' : 'none'; $('ji').style.width = clamp(p.charge / T.chargeTime, 0, 1) * 100 + '%';
  let h = '';
  const near = (z, a, b) => { const d = dz(z, p.z); return d > a && d < b && Math.cos(view.a) > 0; };
  tutHud(); if (duo && phase === 'play' && p.st !== 'bail') h = duoHint();
  if (inCity() && !duo && phase === 'play' && p.st !== 'bail') h = storyHint(); if (inPlace() && !duo && phase === 'play' && p.st !== 'bail') h = placeHint(); if (inBoss() && phase === 'play' && p.st !== 'bail') h = bossHint();
  if (phase === 'play' && p.st !== 'bail' && !tut && !duo && inDrain()) {
    if (S.big > T.cheeseDur - 5) h = `Smash through anything! ${key('slow')}, ${key('pause')} and ${key('forward')} are free until the cheese runs out`;
    else if (S.pw.pause > 0 && !done.water) h = `Water is frozen: ollie at it to grind it`;
    else if (S.ch.pause && !done.water && (near(74, 0, 32) || near(166, 0, 28))) h = `Press ${key('pause')} to pause the water jet, then ollie onto it`;
    else if (S.ch.slow && !done.fan && has('fan') && near(FAN.z, 0, 30)) h = `Press ${key('slow')} to slow the fan, then ride between the blades`;
    else if (S.score === 0 && p.st === 'ground' && Math.hypot(p.vs, p.vz) < 4) h = `${using === 'pad' ? 'Point the stick' : `Use ${['up', 'left', 'down', 'right'].map(a => kname(KEYS[a])).join(' ')}`} to skate any way you like, and press ${key('flip')} to push`;
    else if (S.combo && p.st === 'grind' && S.score === 0 && S.combo.names.length < 3 && (seen.hop || !findHop())) h = `Press ${key('flip')} to switch grinds, or hold ${key('jump')} and let go to hop over a gem`;
    else if (S.score === 0 && !S.combo && near(16, 0, 16)) h = `Hold ${key('jump')}, let go to ollie, and drop onto the rail to grind it`;
    else if (!seen.hop && p.st === 'grind' && findHop()) h = `Press ${key('grind')} to jump across to the spark`;
    else if (!seen.trap && has('traps') && p.st === 'ground' && !(S.big > 0) && TRAPS.some((k, i) => !(S.trap[i].t > 0) && Math.abs(p.x - k.x) < 2.5 && near(k.z, 0, 24))) h = `Rat trap ahead: press ${key('jump')} to jump over it`;
    else if (!seen.post && !S.combo && p.st === 'ground' && LINES.some(o => Math.abs(p.x - o.x) < 7 && Math.abs(p.y - o.y) < 1 && near(o.z0, 0, 26))) h = 'Ride straight into the light post to grind up it and along the wire';
    else if (S.score === 0 && S.t > 9) h = `Ollie, press ${key('flip')} to flip, then ${key('manual')} as you land to keep the combo going`;
    else if (!seen.lip && !S.combo && p.st === 'ground' && zone(p.s) === 'ramp') h = `Press ${key('grind')} at the top edge to do a lip trick, and hold a direction to pick another one`;
    else if (p.vert && !seen.v) h = `Press ${key('grab')} in the air for a 360, and press ${key('shift')} as you land to revert`;
  }
  if (!h && phase === 'play' && !tut && !duo && !seen.wall && !S.combo && (p.st === 'ground' && !p.manual && Math.hypot(p.vs, p.vz) > 5) && findWall(3.5, 2.2)) h = `Jump, then press ${key('grind')} next to the wall to ride along it`;
  if (!h) h = recTip(dt) || camTip(dt); $('hint').textContent = rt(h); $('hint').style.display = h && !(msgT > 0 && innerHeight < 640) ? 'block' : 'none'; $('hint').style.top = S.big > 0 && !S.bs ? '146px' : '';
}

/* ---------- picture ---------- */
let R3;
async function boot() {
  let THREE;
  try { THREE = await import(THREE_URL); } catch (e) { $('play').textContent = 'Could not load'; $('ml').textContent = 'The 3D library did not load. Check your connection and refresh the page.'; return; }
  try { R3 = build(THREE); } catch (e) { console.error(e); $('play').textContent = 'No 3D available'; $('ml').textContent = 'This browser could not start 3D graphics. Try a recent Chrome or Edge with hardware acceleration on.'; return; }
  $('play').disabled = false; $('play').textContent = HOME; $('storyb').focus();
  let last = performance.now(), acc = 0;
  const frame = now => {
    if (!window.__manual) requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0, .05); last = now; advance(dt);
  };
  const advance = dt => {
    pollPad(); if (film) return filmFrame(dt); if (duo) return void (acc = duoFrame(dt, acc)); const still = freeze(dt);
    acc += dt;
    while (acc >= 1 / 120) { acc -= 1 / 120; if (still) continue; if (phase === 'play') step(1 / 120); else if (phase === 'rewind') stepRewind(1 / 120); }
    for (let i = 0; i < events.length; i++) { const e = events[i]; SFX[e.type]?.(e); react(e); R3.react(e); if (tut) lessonSees(e); else if (inCity()) { storySees(e); if (e.type === 'rewound' && e.lost > 0) addRep(-e.lost / 25); } else if (inPlace()) placeSees(e); } events.length = 0;
    if (still) ; else if (tut && phase === 'play') tutStep(dt); else if (inCity() && phase === 'play') storySees(null, dt);
    if (roll) { const [v, f] = rollOf(S.p); roll.gain.value = phase === 'play' && sound && !still ? v : 0; const k = bent(); roll.freq.value = f * (PITCH[k] || 1); tape?.(sound && !still ? k : ''); }
    if (!window.__quiet) { hud(dt); R3.draw(still ? 0 : dt); recPic(); }
  };
  window.__game = { beginPlace, REAL, MAPS, inSolid, roofAt, moveNames: () => [...FLIPS, ...GRABS, ...GRINDS, ...LIPS].map(q => q[0]).concat(GRINDS.map((_, i) => gname({ gk: i, dark: 1 }))), bladeName: n => BLADE[n] || n, words: { WORDS, HUGE, POWERW, comic, five: fiveShow, comboWord, get pop() { return popv; } }, get film() { return film; }, get rec() { return rec; }, shelf, openTapes, openFilm, closeFilm, recToggle, filmGo, filmPut, setMode, setAngle, addShot, lookOf, lineX, bodyOf, filmOut, get R3() { return R3; }, get frozen() { return frozen; }, get down() { return down; }, canUse, chargeCount, sparkOn: () => R3?.hopRing.visible, stepPigeons, birdPose, flocks, findHop, obst, setObst, gfx, setGfx, setFx: o => { for (const k in o) setGfx(k, o[k]); }, setEasy, get view() { return view; }, get duo() { return duo; }, as, sw, beginDuo, get seats() { return seats; }, takeSeat, duoSet, reunite, stick(x, y) { stickX = x; stickY = y; }, get S() { return S; }, get phase() { return phase; }, step, press, release, advance, begin, done, get RAILS() { return RAILS; }, get SOLIDS() { return SOLIDS; }, solidH, groundY, get story() { return story; }, WIZ, meetWiz, get talk() { return talk; }, nextTalk, get warm() { return warm; }, set warm(v) { warm = v; }, startBattle, startWarm, meet, beginStory, replayStory, get earned() { return earned; }, goHome, SLICES, TURFS, COPS, CLINES, get MAP() { return MAP; }, resetStory, saveStory, lockOf, get wheat() { return R3?.wheat; }, info: () => R3.info(), get hist() { return hist; }, get LINES() { return LINES; }, get CHEESE() { return CHEESE; }, get GEMS() { return GEMS; }, get tut() { return tut; }, LESSONS, startLesson, setRat, setCam, get camV() { return camV; }, get camPos() { return R3.camPos; }, get TRAPS() { return TRAPS; }, get RAT() { return RAT; }, RATS, get who() { return who; }, pickRat, newRat, dropRat, TABS, get card() { return card; }, get PAD() { return PAD; }, get KEYS() { return KEYS; }, get bind() { return bind; }, get fx() { return R3?.fx; }, beginBoss, BOBS, BWARN, BFIN, BK, bossGap, get bossed() { return bossed; }, set bossed(v) { bossed = v; }, turnIn, pitchIn, get rag() { return R3?.rag; }, comic };
  requestAnimationFrame(frame);
}
function react(e) {
  if (e.type === 'five') { fiveShow(e.n); rumble(140 + Math.min(260, e.n * 8), .5, 1); }
  if (S.bs) bossReact(e); if (e.type === 'siren' && e.boss) { say('Cop cat!', 'He is coming up beside you', 1.1); rumble(160, .3, .7); return; }
  if (e.type === 'land' && e.hard > .5) rumble(90, .35, .3); else if (e.type === 'bail') rumble(320, 1, .7); else if (e.type === 'bop') rumble(150, .7, .6);
  else if (e.type === 'grind') rumble(110, .15, .6); else if (e.type === 'wall') { seen.wall = 1; rumble(140, .3, .5); } else if (e.type === 'walloff') rumble(110, .5, .3); else if (e.type === 'switch') rumble(60, .1, .4); else if (e.type === 'turn') rumble(160, .35, .3); else if (e.type === 'skid') rumble(400, .5, .4); else if (e.type === 'power') { comic(POWERW[e.power], 0, '', .85, e.power); rumble(220, .25, .8); } else if (e.type === 'charge') rumble(120, 0, .7);
  if (e.type === 'bank') { const w = comboWord(e); if (w) comic(w[0], e.total, e.gained, w[2], w[1]); else if (e.gained) say(e.gained); }
  else if (e.type === 'bop') comic(word('cat'), e.pts || 0, '', .85, 'cat');
  else if (e.type === 'bail') comic(word('fall'), 0, '', .85, 'fall');
  else if (e.type === 'trick' && LIPS.some(l => l[0] === e.name)) seen.lip = 1;
  else if (e.type === 'trick' && e.name === 'Light Post') seen.post = 1;
  else if (e.type === 'trick' && e.name === 'Grind Hop') seen.hop = 1;
  else if (e.type === 'cheese') { comic('SPECIAL CHEESE!', 0, '', 1, 'cheese'); rumble(400, .4, .9); }
  else if (e.type === 'cheeseEnd') comic("THYME'S UP, CHEESE!", 0, 'Special Cheese is gone', .85, 'cheese');
  else if (e.type === 'pigeons') rumble(e.n > 12 ? 160 : 90, .2, .35);
  else if (e.type === 'smash') { comic(e.kind === 'fan' ? 'KRAKOOM!' : word(e.kind === 'cat' ? 'cat' : 'smash'), e.pts, '', e.kind === 'fan' ? 1 : .85, 'smash'); rumble(e.kind === 'fan' ? 380 : 180, 1, .8); seen.trap = 1; }
  else if (e.type === 'snap') { seen.trap = 1; rumble(200, 1, .3); }
  else if (e.type === 'zap') rumble(90, .1, .7);
  else if (e.type === 'push') { const d = $('speed'); d.classList.remove('kick'); void d.offsetWidth; d.classList.add('kick'); }
  else if (e.type === 'rewind') { popv = null; comic('SQUEAK-WIND!', 0, '', .85, 'rewind'); }
  else if (e.type === 'rewound') say(`Back ${e.sec.toFixed(1)} s`, e.lost > 0 ? `-${e.lost.toLocaleString('en-US')} points` : '', 1.2);
  else if (e.type === 'goal') { if (!e.quiet) say('Goal done', e.name, 2.2); }
  else if (e.type === 'siren') { say('Cop cat!', 'Outrun it', 1.1); rumble(200, .3, .8); }
  else if (e.type === 'claim') rumble(500, .8, .9); else if (e.type === 'thud') rumble(90, .5, .3); else if (e.type === 'bump') { rumble(180, .5 + .5 * e.k, .5); if (e.k > .45) comic(inCity() && wordN % 2 ? "I'M SKATIN' HERE!" : word('bump'), 0, '', .75, 'bump'); }
  else if (e.type === 'start') say('Go!', '', 1);
  else if (e.type === 'land') seen.v = seen.v || S.p.needRevert;
}

function build(THREE) {
  const V = THREE.Vector3, cv = document.createElement('canvas'); document.body.prepend(cv);
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 1.75)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), views = [], newCam = () => { const c = new THREE.PerspectiveCamera(68, 1, .1, 400); scene.add(c); return c; }; let cam = newCam(), two = false; scene.fog = new THREE.Fog('#f7c79a', 60, 165);
  const grad = new THREE.DataTexture(new Uint8Array([110, 180, 255]), 3, 1, THREE.RedFormat); grad.needsUpdate = true;
  const mat = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
  const tex = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  let px = Math.min(devicePixelRatio, 1.75); const size = () => {
    if (film) filmBox(); const b = film?.box, o = film?.out, w = b ? b.w : innerWidth, h = b ? b.h : innerHeight, q = n => b ? `${n}px` : ''; Object.assign(cv.style, { left: q(b?.x), top: q(b?.y), width: q(w), height: q(h), right: b ? 'auto' : '', bottom: b ? 'auto' : '' }); ren.setPixelRatio(o ? 1 : px); ren.setSize(o ? VW : w, o ? VH : h, false);
    for (const c of views.length ? views.map(v => v.cam) : [cam]) { c.aspect = w / (two ? 2 : 1) / h; c.updateProjectionMatrix(); } }; addEventListener('resize', size); size();
  // sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f9fb5'); q.addColorStop(.3, '#8fd0c4'); q.addColorStop(.47, '#fde3b0'); q.addColorStop(.52, '#f7c79a'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); scene.add(sky);
  scene.add(new THREE.HemisphereLight('#fff1d6', '#9c7f86', 1.5));
  const sun = new THREE.DirectionalLight('#ffe2b0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);

  /* the drain */
  const conc = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#d9cdbb'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = ['#cbbca7', '#e4dac9', '#c3b5a4'][i % 3]; g.globalAlpha = .5; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 1 + Math.random() * 3); }
    g.globalAlpha = 1; g.strokeStyle = '#a5968a'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.strokeStyle = '#efe6d6'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8);
  });
  const section = []; for (let i = 0; i <= 4; i++) section.push(-SD + i * 2); for (let i = 1; i <= 14; i++) section.push(-SL + i * (SL - W) / 14); for (let i = 1; i < 6; i++) section.push(-W + i * 2 * W / 6); for (const s of section.slice(0, 19).reverse()) section.push(-s);
  const pos = [], uv = [], idx = [], N = section.length, Z = 28;
  for (let j = 0; j <= Z; j++) section.forEach(s => { const q = surf(s); pos.push(q.x, q.y, j * L / Z); uv.push(s / 7.3, j * L / Z / 7); });
  for (let j = 0; j < Z; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; idx.push(a, c, b, b, c, d); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); dg.setIndex(idx); dg.computeVertexNormals();
  const drainG = new THREE.Group(); scene.add(drainG); let grp = drainG, world = new THREE.Group(); const world0 = world, add = (geo, m, x, y, z, o = {}) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.castShadow = o.cast !== false; e.receiveShadow = true; if (o.r) e.rotation.set(...o.r); (o.to || world).add(e); return e; };
//@include polish.js
  add(dg, mat('#ffffff', { map: conc, side: THREE.DoubleSide }), 0, 0, 0, { cast: false });
  const red = mat('#ee4b2b'), dark = mat('#3b3644'), steel = mat('#8fa3ad'), teal = mat('#0f8a8a'), cream = mat('#fff0d2'), bulb0 = new THREE.MeshBasicMaterial({ color: '#fff3b0' });
  for (const g of [-1, 1]) {
    const cop = add(new THREE.CylinderGeometry(.16, .16, L, 8), red, g * XL, R, L / 2, { r: [Math.PI / 2, 0, 0] }); cop.receiveShadow = false;
    // mural walls behind the decks
    const mural = tex(2048, 256, (c, w, h) => {
      c.fillStyle = g > 0 ? '#0f8a8a' : '#e9674a'; c.fillRect(0, 0, w, h);
      const cols = g > 0 ? ['#ffc21a', '#ee4b2b', '#fff0d2', '#0b6a72'] : ['#0f8a8a', '#ffc21a', '#fff0d2', '#b83a25'];
      for (let i = 0; i < 26; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); const x = (i * 397) % w, r = 26 + (i * 53) % 74; if (i % 3) c.arc(x, h - 10 - (i * 31) % 150, r, 0, 7); else c.rect(x, 0, r, h); c.fill(); }
      const word = (t, x, col, s) => { c.save(); c.translate(x, h * .68); c.rotate(-.05); c.font = `900 ${s}px "Bowlby One","Arial Black",sans-serif`; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = '#23202b'; c.strokeText(t, 0, 0); c.lineWidth = 12; c.strokeStyle = '#fff6e4'; c.strokeText(t, 0, 0); c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
      word(g > 0 ? 'SKATE RAT' : 'LAND IT', 90, '#ffc21a', 130); word(g > 0 ? 'NO CATS' : 'BEND TIME', 1130, g > 0 ? '#ee4b2b' : '#1f8fff', 120);
    }, 4, 1);
    if (g < 0) mural.repeat.x = 4; const wall = add(new THREE.PlaneGeometry(L, 9), mat('#ffffff', { map: mural }), g * XD, R + 4.5, L / 2, { r: [0, -g * Math.PI / 2, 0], cast: false }); wall.receiveShadow = true;
    add(box(.8, .5, L), cream, g * (XD + .1), R + 9.2, L / 2, { cast: false });
    for (let z = 10; z < L; z += 35) { add(new THREE.CylinderGeometry(1.5, 1.5, .1, 24), dark, g * (XD - .02), R + 2.2, z, { r: [0, 0, Math.PI / 2], cast: false }); add(new THREE.TorusGeometry(1.55, .16, 5, 18), steel, g * (XD - .08), R + 2.2, z, { r: [0, Math.PI / 2, 0], cast: false }); for (const q of [-.75, 0, .75]) add(box(.12, 2 * Math.sqrt(2.2 - q * q), .12), steel, g * (XD - .12), R + 2.2, z + q, { cast: false }); add(box(.3, 6, .3), dark, g * (XD - 1), R + 12, z + 12); add(box(2.4, .3, .5), cream, g * (XD - 2), R + 15, z + 12); add(box(1, .16, .36), bulb0, g * (XD - 2.6), R + 14.82, z + 12, { cast: false }); add(box(.8, .5, .8), steel, g * (XD - 1), R + 9.5, z + 12); add(box(.44, .6, .44), steel, g * (XD - 1), R + 14.9, z + 12); }
  }
  // rooftops beyond the walls
  for (let i = 0; i < 40; i++) { const g = i % 2 ? 1 : -1, h = 8 + (i * 7) % 17; add(box(9 + (i * 5) % 6, h, 11), mat(['#c9796a', '#d79c78', '#b9727a', '#8f9ea0'][i % 4]), g * (34 + (i * 11) % 14), R + 6 + h / 2, i * 7, { cast: false }); }
  // bridges
  const spans = [140, 272].map(z => { const M = [mat('#b7a898').clone(), red.clone()]; add(box(2 * XD, 1.6, 5), M[0], 0, 17, z); add(box(2 * XD, .7, .4), M[1], 0, 18.1, z - 2.4); add(box(2 * XD, .7, .4), M[1], 0, 18.1, z + 2.4); for (let x = -18; x <= 18; x += 6) { add(box(.5, .9, 5.3), M[0], x, 15.9, z); for (const q of [-2.4, 2.4]) add(box(.24, 1.1, .5), M[1], x, 18.5, z + q); } for (const q of [-2.55, 2.55]) { add(box(2 * XD, .22, .2), M[0], 0, 17.5, z + q); add(box(2 * XD, .16, .16), M[1], 0, 19.05, z + q * .94); } return { z, M, k: 1 }; });
  // stream down the middle
  const wtex = tex(128, 256, (g, w, h) => { g.fillStyle = '#4fc0bd'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d5f7ee'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); const x = 8 + i * 14; g.moveTo(x, (i * 47) % h); g.lineTo(x, (i * 47) % h + 60); g.stroke(); } }, 1, 24);
  add(new THREE.PlaneGeometry(2.2, L), new THREE.MeshBasicMaterial({ map: wtex }), -9.2, .03, L / 2, { r: [-Math.PI / 2, 0, 0], cast: false });
  // ramps and boxes
  for (const o of SOLIDS) {
    const w = o.x1 - o.x0, d = o.z1 - o.z0;
    if (o.wall) { // painted on both sides, with a cream edge
      const xm = (o.x0 + o.x1) / 2, zm = (o.z0 + o.z1) / 2; add(box(w, o.h, d), mat('#b7a898'), xm, o.h / 2, zm);
      for (const q of [-1, 1]) add(new THREE.PlaneGeometry(d - .2, o.h - .3), mat('#ffffff', { map: tex(1024, 176, (c, tw, th) => {
        c.fillStyle = q > 0 ? '#0f8a8a' : '#e9674a'; c.fillRect(0, 0, tw, th); const cols = q > 0 ? ['#ffc21a', '#ee4b2b', '#fff0d2'] : ['#0f8a8a', '#ffc21a', '#fff0d2'];
        for (let i = 0; i < 9; i++) { c.strokeStyle = cols[i % 3]; c.lineWidth = 16; c.beginPath(); c.arc(60 + i * 118, th + 30, 60 + (i * 37) % 90, Math.PI, TAU); c.stroke(); }
        c.save(); c.translate(tw / 2, th * .66); c.rotate(-.03); c.textAlign = 'center'; c.font = '900 96px "Bowlby One","Arial Black",sans-serif'; c.lineJoin = 'round'; for (const [s, l] of [['#23202b', 24], ['#fff6e4', 11]]) { c.strokeStyle = s; c.lineWidth = l; c.strokeText('RIDE THE WALL', 0, 0); } c.fillStyle = '#ffc21a'; c.fillText('RIDE THE WALL', 0, 0); c.restore();
      }) }), xm + q * (w / 2 + .012), o.h / 2 + .05, zm, { r: [0, q * Math.PI / 2, 0], cast: false });
      add(box(w + .16, .16, d + .16), cream, xm, o.h - .02, zm); add(box(w + .1, .14, d + .1), cream, xm, .07, zm); continue;
    }
  } // ramps, boxes and rails are drawn by dressDrain, with everything else that has trims
  add(box(12, .5, .8), dark, -5, 16.6, 114); add(box(12, .5, .8), dark, -5, 16.6, 140);
  // light posts: the post itself bends over into the wire, with a lamp out to each side
  const wireM = new THREE.MeshBasicMaterial({ color: '#23202b' }), glowM = new THREE.MeshBasicMaterial({ color: '#7fe9ff', transparent: true, opacity: .35, depthWrite: false }), bulb = new THREE.MeshBasicMaterial({ color: '#fff3b0' });
  const postOf = r => {
    const o = r.wire, n = r.pts.length, path = q => { const c = new THREE.CurvePath(); for (let i = 1; i < q.length; i++) c.add(new THREE.LineCurve3(new V(...q[i - 1]), new V(...q[i]))); return c; }, tube = (q, rad, m, seg) => add(new THREE.TubeGeometry(path(q), seg, rad, 8), m, 0, 0, 0);
    tube(r.pts.slice(0, 18), .15, dark, 60); tube(r.pts.slice(n - 18), .15, dark, 60); const mid = r.pts.slice(17, n - 17); tube(mid, .055, wireM, 60); tube(mid, .13, glowM, 60).castShadow = false;
    for (const z of [o.z0, o.z1]) {
      add(new THREE.CylinderGeometry(.34, .5, .5, 10), red, o.x, o.y + .25, z); add(new THREE.CylinderGeometry(.62, .66, .12, 10), dark, o.x, o.y + .06, z); add(new THREE.CylinderGeometry(.22, .3, .22, 10), cream, o.x, o.y + .6, z); for (const a of [0, 1, 2, 3]) add(new THREE.CylinderGeometry(.05, .05, .1, 6), steel, o.x + Math.cos(a * 1.571 + .78) * .55, o.y + .15, z + Math.sin(a * 1.571 + .78) * .55); const ly = o.y + o.h - PR - .7;
      add(box(3.4, .14, .14), dark, o.x, ly, z); 
      for (const g of [-1, 1]) { add(new THREE.CylinderGeometry(.16, .46, .4, 12), red, o.x + g * 1.7, ly - .15, z); add(new THREE.SphereGeometry(.27, 12, 8), bulb, o.x + g * 1.7, ly - .4, z, { cast: false }); add(new THREE.CylinderGeometry(.13, .13, .3, 8), cream, o.x + g * .45, ly + .2, z); }
    }
  }
  for (const r of RAILS) if (r.wire) postOf(r);
  // jet nozzles
  for (const [x, y, z] of [[-5, .3, 73], [3, .3, 167]]) { add(new THREE.CylinderGeometry(.9, 1.1, 1.2, 14), dark, x, y, z); add(new THREE.TorusGeometry(.9, .16, 8, 18), red, x, y + .6, z, { r: [Math.PI / 2, 0, 0] }); }
  // fan housing
  const ring = new THREE.Group(); add(new THREE.TorusGeometry(FAN.r + .4, .42, 12, 36), red, 0, FAN.y, 0, { to: ring }); for (const g of [-1, 1]) { add(box(.6, 4, .8), dark, g * 4.1, 2, 0, { to: ring }); add(box(.7, .22, .9), steel, g * 4.1, 3.3, 0, { to: ring }); for (const q of [-1, 1]) add(box(.22, 1.9, .22), dark, g * 4.1, .85, q * .62, { r: [q * -.42, 0, 0], to: ring }); } for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, e = add(box(1, .16, .9), i % 2 ? cream : dark, Math.cos(a) * (FAN.r + .4) * 1, FAN.y + Math.sin(a) * (FAN.r + .4), 0, { r: [0, 0, a + Math.PI / 2], to: ring }); e.scale.set(.34, 5.6, 1); }
  melt(world, 95); melt(ring); for (const o of [-L, 0, L]) { const c = o ? world.clone() : world; c.position.z = o; drainG.add(c); }

  /* moving things: drawn at the copy nearest the camera */
  let live = []; const put = (o, z) => { grp.add(o); live.push([o, z]); return o; };
  // gems are chunky blocks: bright face, darker sides, black lines on every edge, then a black and a white shell around the outside
  const gemGeo = {}, gemMat = new THREE.MeshBasicMaterial({ vertexColors: true }), edgeMat = new THREE.MeshBasicMaterial({ color: '#17141d', side: THREE.BackSide }), haloMat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide, fog: false });
  const GD = .62, ext = (shapes, depth, grow, z = 0) => { const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: .001, bevelSize: grow, bevelSegments: 1, steps: 1 }); g.translate(0, 0, z - depth / 2); return g; };
  const paint = parts => { const pos = [], col = []; for (const [g, c, side] of parts) { const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position, n = q.attributes.normal, k = new THREE.Color(c), d = new THREE.Color(side || c); for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), a.getZ(i)); const w = Math.abs(n.getZ(i)) > .5 ? k : d, l = side && w === d ? .85 + n.getY(i) * .25 : 1; col.push(w.r * l, w.g * l, w.b * l); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o; };
  for (const k in SHAPES) {
    const shapes = SHAPES[k].map(q => new THREE.Shape(q.map(v => new THREE.Vector2(v[0] * .8, v[1] * .8)))), deep = '#' + new THREE.Color(COLORS[k]).lerp(new THREE.Color('#23202b'), .42).getHexString(), parts = [[ext(shapes, GD, 0), '#17141d', deep]];
    for (const s of [-1, 1]) parts.push([ext(shapes, .05, .03, s * GD / 2), '#17141d'], [ext(shapes, .07, -.075, s * (GD / 2 + .012)), COLORS[k]]);
    for (const q of SHAPES[k]) for (const v of q) { const c = new THREE.CylinderGeometry(.05, .05, GD, 6); c.rotateX(Math.PI / 2); c.translate(v[0] * .8, v[1] * .8, 0); parts.push([c, '#17141d']); }
    gemGeo[k] = paint(parts); gemGeo[k + '-edge'] = ext(shapes, GD + .16, .1); gemGeo[k + '-halo'] = ext(shapes, GD + .3, .19);
  }
  const GEMSIZE = .68; // smaller than the reach of a pickup (1.3 m), so rows stay apart on screen and the way ahead stays visible
  const makeGem = k => { const m = new THREE.Mesh(gemGeo[k], gemMat); m.castShadow = true; m.add(new THREE.Mesh(gemGeo[k + '-edge'], edgeMat), new THREE.Mesh(gemGeo[k + '-halo'], haloMat)); m.scale.setScalar(GEMSIZE); return m; };
  // gems face the camera with a small sway, so the sign always reads the right way round
  const faceCam = (m, i) => { m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z) + Math.sin(vis * 1.8 + i) * .62; };
  const gemOf = g => { const m = makeGem(g.type); m.position.set(g.x, g.y, 0); return put(m, g.z); }; let gemM = GEMS.map(gemOf);
  const looseM = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const m = new THREE.Group(); for (const k of POWERS) { const q = makeGem(k); q.name = k; m.add(q); } scene.add(m); return m; });
  const cheeseOf = c => { const m = makeGem('cheese'), hole = mat('#c98a00'); for (const [x, y, q] of [[.45, -.05, .15], [-.1, -.27, .12], [.35, .3, .1], [.62, -.33, .09]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(q, q, GD + .12, 14), hole); h.rotation.x = Math.PI / 2; h.position.set(x, y, 0); m.add(h); } m.scale.setScalar(1.45); m.position.set(c.x, c.y, 0); return put(m, c.z); }; let cheeseM = CHEESE.map(cheeseOf);
  const watch = new THREE.Group(); { const gold = mat('#ffcf4a'); const a = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .25, 24), gold); a.rotation.x = Math.PI / 2; const f = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .27, 24), cream); f.rotation.x = Math.PI / 2; const k = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 8, 14), gold); k.position.y = .95; watch.add(a, f, k); for (const [r, l] of [[.6, .4], [2.4, .28]]) { const h = new THREE.Mesh(box(.07, l, .3), dark); h.position.set(Math.sin(r) * l / 2, Math.cos(r) * l / 2, 0); h.rotation.z = -r; watch.add(h); } watch.position.set(WATCH.x, WATCH.y, 0); put(watch, WATCH.z); }
  const fan = new THREE.Group(); { const hub = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10), dark), cap = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.16, 8), red); cap.rotation.x = Math.PI / 2; fan.add(hub, cap); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[.35, -.24], [1.1, -.42], [2.75, -.52], [3, -.3], [3, .3], [2.6, .5], [1.1, .34], [.35, .24]].map(v => new THREE.Vector2(...v))), { depth: .08, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }), mat('#ffc21a')); b.geometry.translate(0, 0, -.04); for (const x of [.62, .95]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .24, 6), steel); e.rotation.x = Math.PI / 2; e.position.set(x, 0, 0); b.add(e); } b.rotation.z = i * TAU / 3; b.castShadow = true; fan.add(b); } fan.position.y = FAN.y; put(fan, FAN.z); put(ring, FAN.z); }
  const sparkT = [0, 1].map(f => tex(512, 512, (g, w) => {
    const star = (r1, r2, n, turn, jag) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI + turn, r = i % 2 ? r2 * (1 + jag * Math.sin(i * 2.7 + f * 2)) : r1 * (1 - jag * (.5 + .5 * Math.sin(i * 4.1 + f * 3))); g.lineTo(w / 2 + Math.sin(a) * r, w / 2 - Math.cos(a) * r); } g.closePath(); };
    const ink = (path, fill, black, white) => { g.lineJoin = 'miter'; g.miterLimit = 3; path(); if (white) { g.strokeStyle = '#ffffff'; g.lineWidth = black + white * 2; g.stroke(); } g.strokeStyle = '#14101c'; g.lineWidth = black; g.stroke(); g.fillStyle = fill; g.fill(); };
    const t = f * .2, bolts = [0, 1, 2, 3, 4].map(i => () => { const a = t + .32 + i * TAU / 5, c = Math.cos(a), q = Math.sin(a), P = (u, v) => g.lineTo(w / 2 + q * u + c * v, w / 2 - c * u + q * v); g.beginPath(); P(176, -13); P(204, 8); P(207, -7); P(238, 5); P(212, 17); P(209, 5); P(184, 16); g.closePath(); });
    bolts.forEach((b, i) => ink(b, i % 2 ? '#ff3b1f' : '#ff8a1f', 9, 9));
    ink(() => star(196, 104, 10, t, .22), '#f0321c', 20, 15); ink(() => star(138, 72, 10, t + .12, .2), '#ff8a1f', 11, 0); ink(() => star(76, 38, 8, t - .1, .15), '#ffd23a', 8, 0);
  }));
  const sparkM = sparkT.map(map => new THREE.SpriteMaterial({ map, transparent: true, fog: false, toneMapped: false })), hopRing = new THREE.Sprite(sparkM[0]); hopRing.visible = false; scene.add(hopRing);
  const fanBase = new THREE.Group(); add(box(9.2, .5, 1), dark, 0, .1, 0, { to: fanBase }); for (const g of [-1, 1]) for (const q of [-.3, .3]) add(box(.9, .12, .5), steel, g * 4.1, .36, q, { to: fanBase }); for (let i = 0; i < 9; i++) for (const q of [-1, 1]) add(box(.5, .22, .03), i % 2 ? dark : new THREE.MeshToonMaterial({ color: '#ffc21a', gradientMap: grad }), -3.2 + i * .8, .18, q * .5, { to: fanBase, cast: false }); melt(fanBase); put(fanBase, FAN.z);
  // rat traps: a wooden board, a spring bar that flips over when it goes off, and a bit of bait
  const trapOf = k => {
    const g = new THREE.Group(), wood = mat('#d9a05b'), wire = mat('#c9d3d8'), P = (geo, m, x, y, z, to = g, r) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); if (r) e.rotation.set(...r); e.castShadow = true; to.add(e); return e; };
    P(box(2.1, .14, 1.5), dark, 0, .07, 0); P(box(1.96, .16, 1.36), wood, 0, .1, 0); P(new THREE.CylinderGeometry(.09, .09, 1.7, 8), wire, 0, .24, 0, g, [0, 0, Math.PI / 2]);
    P(box(.5, .05, .34), red, 0, .21, -.36); P(new THREE.ConeGeometry(.16, .22, 3), mat('#ffcb1f'), 0, .34, -.36);
    const bar = new THREE.Group(); bar.position.y = .24; g.add(bar); for (const s of [-1, 1]) P(box(.09, .09, .62), wire, s * .76, 0, .31, bar); P(box(1.62, .1, .1), wire, 0, 0, .62, bar);
    g.position.x = k.x; put(g, k.z); return { g, bar };
  }; let traps = TRAPS.map(trapOf);
//@include effects.js
  // water jets
  const jets = RAILS.filter(r => r.jet).map(r => {
    const curve = new THREE.CatmullRomCurve3(r.pts.map(p => new V(p[0], p[1] - .5, p[2] - r.pts[0][2])));
    const t = wtex.clone(); t.repeat.set(1, 1); t.needsUpdate = true; const tx = tex(256, 64, (g, w, h) => { g.fillStyle = '#58c9cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4fffb'; for (let i = 0; i < 12; i++) g.fillRect((i * 67) % w, (i * 17) % h, 70, 4); }, 6, 2);
    const m = new THREE.MeshStandardMaterial({ map: tx, transparent: true, opacity: .8, roughness: .1, emissive: '#1f8fff', emissiveIntensity: 0 });
    const e = new THREE.Mesh(new THREE.TubeGeometry(curve, 50, .5, 10), m); e.castShadow = true; e.userData.own = 1; put(e, r.pts[0][2]); return { e, m, tx };
  });
  // robot cats
  const blk0 = mat('#23202b');
  const catOf = (c, i, cop) => {
    const g = new THREE.Group(), body = cop ? mat('#8b93a3') : mat(['#6f7f95', '#8a6f95', '#7b8f7a'][i % 3]), m = (geo, mt, x, y, z, r) => { const e = new THREE.Mesh(geo, mt); e.position.set(x, y, z); if (r) e.rotation.set(...r); e.castShadow = true; g.add(e); return e; };
    m(new THREE.CapsuleGeometry(.42, .75, 6, 12), body, 0, .85, 0, [0, 0, Math.PI / 2]); m(new THREE.SphereGeometry(.5, 16, 12), body, .78, 1.3, 0);
    for (const s of [-1, 1]) { m(new THREE.ConeGeometry(.2, .4, 4), body, .74, 1.8, s * .28); m(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2d1a' }), 1.18, 1.38, s * .2); }
    const legs = [[.45, .25], [.45, -.25], [-.45, .25], [-.45, -.25]].map(([x, z]) => m(box(.18, .6, .18), dark, x, .3, z));
    m(new THREE.CylinderGeometry(.06, .06, .5, 8), steel, -.1, 1.5, 0); const key = m(new THREE.TorusGeometry(.24, .08, 8, 16), mat('#ffcf4a'), -.1, 1.9, 0); const tail = m(new THREE.CylinderGeometry(.06, .09, 1, 8), body, -1, 1.3, 0, [0, 0, .5]);
    { const s2 = mat(cop ? '#b3bac6' : ['#9aa8ba', '#b39abd', '#a5b599'][i % 3]), pk = mat('#ff9aa8'), G = mat('#ffcf4a'); m(new THREE.SphereGeometry(.24, 10, 8), s2, 1.16, 1.14, 0).scale.set(.9, .7, 1.15); m(new THREE.SphereGeometry(.07, 8, 6), pk, 1.38, 1.22, 0); m(new THREE.TorusGeometry(.43, .07, 6, 14), red, .5, .98, 0, [0, Math.PI / 2, 0]).rotation.set(0, 1.15, 0, 'ZYX'); m(box(.16, .2, .16), G, .74, .66, 0); // snout, nose, collar and tag
      for (const s of [-1, 1]) { m(new THREE.ConeGeometry(.12, .26, 4), pk, .8, 1.79, s * .28); for (const k of [-.05, .05]) m(box(.02, .02, .42), dark, 1.24, 1.17 + k, s * .38, [-s * k * 3, s * .35, 0]); if (!cop) { m(box(.7, .5, .06), s2, -.06, .88, s * .42); for (const a of [-.32, .2]) for (const b of [-.16, .16]) m(new THREE.CylinderGeometry(.035, .035, .05, 6), dark, a, .88 + b, s * .46, [Math.PI / 2, 0, 0]); } }
      for (const l of legs) { const f = new THREE.Mesh(box(.3, .15, .26), s2); f.position.set(.05, -.24, 0); f.castShadow = true; l.add(f); } }
    let lamps; if (cop) { // the uniform: blue jacket, badge, peaked cap and two flashing lamps
      const blue = mat('#23418f'), navy = mat('#1b2b5e'), gold = mat('#f2c230'); m(new THREE.CapsuleGeometry(.46, .5, 6, 14), blue, -.02, .86, 0, [0, 0, Math.PI / 2]); m(new THREE.CylinderGeometry(.13, .13, .05, 5), gold, .42, .95, .43, [Math.PI / 2, 0, 0]); m(new THREE.CylinderGeometry(.13, .13, .05, 5), gold, .42, .95, -.43, [Math.PI / 2, 0, 0]);
      m(new THREE.CylinderGeometry(.5, .42, .2, 18), navy, .76, 1.82, 0); m(new THREE.CylinderGeometry(.42, .44, .12, 18), blk0, .76, 1.68, 0); m(box(.34, .05, .56), blk0, 1.2, 1.66, 0, [0, 0, -.2]); m(new THREE.CylinderGeometry(.1, .1, .05, 5), gold, 1.2, 1.8, 0, [0, 0, Math.PI / 2]);
      lamps = [['#ff2d2d', .16], ['#2d7bff', -.16]].map(([c, z]) => m(new THREE.SphereGeometry(.15, 12, 8), new THREE.MeshBasicMaterial({ color: c }), .72, 2.02, z)); key.visible = false; g.children.find(e => e.geometry.type === 'CylinderGeometry' && e.position.x === -.1).visible = false;
    }
    melt(g, 0, [...legs, key, tail, ...(lamps || [])]); if (cop) grp.add(g); else put(g, c.z); return { g, legs, key, tail, lamps };
  }; let cats = CATS.map((c, i) => catOf(c, i));

  /* small helpers for everything that is built from shapes */
  const cheeseHole = mat('#d98f12');
  const white = mat('#fff'), blk = mat('#23202b'); for (const m of [blk0, white, blk]) street.add(m);
  const mk = (to, geo, m, x, y, z, r, s) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); if (r) e.rotation.set(...r); if (s) e.scale.set(...s); e.castShadow = true; to.add(e); return e; };
  const canv = (w, h) => { const t = tex(w, h, () => {}); return { t, c: t.image.getContext('2d'), w, h }; };
  // shared by the shop looks and the city: a work boot, and a slice of pizza
  const bootM = mat('#d9963c'), soleM = mat('#8a5a2b'), cuffM = mat('#5b3a22'); for (const m of [bootM, soleM, cuffM]) street.add(m);
  function bootOn(to, x, y, z, k) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); to.add(g); const P = (geo, m, a, b, c, r, s) => mk(g, geo, m, a, b, c, r, s); P(new THREE.BoxGeometry(.3, .07, .54), soleM, 0, .035, .07); for (let i = 0; i < 5; i++) P(new THREE.BoxGeometry(.32, .04, .06), soleM, 0, .02, -.14 + i * .11); P(new THREE.CapsuleGeometry(.135, .2, 5, 12), bootM, 0, .15, .1, [Math.PI / 2, 0, 0], [1.05, 1, .95]); P(new THREE.CylinderGeometry(.14, .15, .3, 14), bootM, 0, .29, -.07); P(new THREE.TorusGeometry(.14, .045, 8, 18), cuffM, 0, .43, -.07, [Math.PI / 2, 0, 0]); for (let i = 0; i < 3; i++) P(new THREE.BoxGeometry(.16, .022, .03), cream, 0, .25 + i * .06, .08 - i * .012); return g; }
  const crustM = mat('#c98237'), pieM = mat('#ffcb3d'), pepM = mat('#d8382a');
  function sliceOn(to, k) { const g = new THREE.Group(); g.scale.setScalar(k); to.add(g); mk(g, new THREE.ExtrudeGeometry(new THREE.Shape([[-.6, .6], [.6, .6], [0, -.75]].map(v => new THREE.Vector2(...v))), { depth: .12, bevelEnabled: false }), pieM, 0, 0, -.06); mk(g, new THREE.CapsuleGeometry(.12, 1.12, 4, 12), crustM, 0, .64, 0, [0, 0, Math.PI / 2]); for (const [x, y, r] of [[-.22, .34, .13], [.2, .2, .14], [-.02, -.16, .12]]) mk(g, new THREE.CylinderGeometry(r, r, .17, 14), pepM, x, y, 0, [Math.PI / 2, 0, 0]); return g; }
  const dome = (r, a = Math.PI / 2) => new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, a), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
  const flat = (q, d) => new THREE.ExtrudeGeometry(new THREE.Shape(q.map(a => new THREE.Vector2(...a))), { depth: d, bevelEnabled: false }), starPts = r => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + Math.PI / 2, k = i % 2 ? r * .5 : r; return [Math.cos(a) * k, Math.sin(a) * k]; }), heartPts = r => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU; return [r * Math.sin(a) ** 3, r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  const steelM = mat('#c3ccd4'), skiM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: tex(256, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); [['#ff4f9a', 0], ['#ff8a1f', .45], ['#ffe45c', .8], ['#8fe0ff', 1]].forEach(([k, a]) => g.addColorStop(a, k)); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }), shoeSole = mat('#5b3a22'), bloomP = mat('#ffc21a'), bloomC = mat('#ff8a1f'),
    swirlM = new THREE.MeshBasicMaterial({ map: tex(128, 128, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); c.lineWidth = 9; c.strokeStyle = '#23202b'; c.beginPath(); for (let a = 0; a < TAU * 3.4; a += .1) c.lineTo(w / 2 + Math.cos(a) * a * 2.9, w / 2 + Math.sin(a) * a * 2.9); c.stroke(); }) }),
    kiltT = tex(512, 64, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(20,16,40,.34)'; c.fillRect(i * 32, 0, 13, h); c.fillStyle = 'rgba(255,225,120,.75)'; c.fillRect(i * 32 + 22, 0, 3, h); } c.fillStyle = 'rgba(20,16,40,.34)'; c.fillRect(0, 8, w, 13); c.fillRect(0, 40, w, 13); c.fillStyle = 'rgba(255,225,120,.75)'; c.fillRect(0, 30, w, 3); });
  const petals = (() => { const q = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = .62 + .38 * Math.abs(Math.cos(a * 2.5)); q.push([Math.cos(a) * r, Math.sin(a) * r]); } return new THREE.ExtrudeGeometry(new THREE.Shape(q.map(a => new THREE.Vector2(...a))), { depth: .22, bevelEnabled: false }); })();
  const bloom = (to, x, y, z, r, k, m) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; g.rotation.set(...r); g.scale.setScalar(k); to.add(g); mk(g, petals, m, 0, 0, 0); mk(g, new THREE.SphereGeometry(.3, 8, 6), m === bloomP ? white : bloomC, 0, 0, .2); };
  // small pictures shared by shirts and boards, about 200 units tall round (0, 0)
  const INK = '#23202b', shade = (c, k) => { const q = new THREE.Color(c); q.lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)); return '#' + q.getHexString(); }, lum = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11) / 255; };
  function emblem(c, kind, x, y, k, colr) {
    c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = lum(colr) < .3 ? '#fff6e4' : INK; c.fillStyle = colr; const poly = a => { c.beginPath(); a.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.stroke(); c.fill(); }, dot = (a, b, r1, r2 = r1) => { c.beginPath(); c.ellipse(a, b, r1, r2, 0, 0, TAU); c.fill(); };
    if (kind === 'Bolt') poly([[25, -100], [-55, 15], [-8, 15], [-28, 100], [58, -22], [8, -22]]);
    if (kind === 'Cheese') { poly([[-90, 0], [70, -70], [90, 0]]); poly([[-90, 0], [90, 0], [90, 65], [-90, 65]]); c.fillStyle = shade(colr, -.35); dot(-35, 34, 15); dot(38, 24, 11); dot(10, 48, 8); dot(45, -28, 11, 8); }
    if (kind === 'Rat skull') { for (const g of [-1, 1]) { c.beginPath(); c.arc(g * 62, -58, 36, 0, TAU); c.stroke(); c.fill(); } c.beginPath(); c.moveTo(-72, -20); c.bezierCurveTo(-72, -100, 72, -100, 72, -20); c.bezierCurveTo(72, 25, 34, 30, 28, 85); c.lineTo(-28, 85); c.bezierCurveTo(-34, 30, -72, 25, -72, -20); c.stroke(); c.fill(); c.fillStyle = c.strokeStyle; dot(-32, -18, 20, 24); dot(32, -18, 20, 24); dot(0, 36, 9, 12); c.fillRect(-3, 60, 6, 30); dot(-62, -58, 15); dot(62, -58, 15); }
    if (kind === 'Pizza') { poly([[-80, -62], [80, -62], [0, 98]]); c.fillStyle = '#c98237'; c.beginPath(); c.roundRect(-94, -90, 188, 36, 18); c.stroke(); c.fill(); c.fillStyle = '#d8382a'; dot(-28, -18, 19); dot(30, -28, 17); dot(4, 34, 16); }
    if (kind === 'Star') poly(starPts(98).map(([x, y]) => [x, -y]));
    if (kind === 'Heart') poly(heartPts(88).map(([x, y]) => [x, -y]));
    if (kind === 'Rewind') { poly([[-95, 0], [-5, -65], [-5, 65]]); poly([[-5, 0], [85, -65], [85, 65]]); }
    if (kind === 'Forward') { poly([[95, 0], [5, -65], [5, 65]]); poly([[5, 0], [-85, -65], [-85, 65]]); }
    if (kind === 'Pause') for (const g of [-1, 1]) poly([[g * 40 - 24, -68], [g * 40 + 24, -68], [g * 40 + 24, 68], [g * 40 - 24, 68]]);
    if (kind === 'Paw') { const pads = [[0, 38, 50, 42], [-66, -8, 21, 29], [-25, -58, 21, 30], [25, -58, 21, 30], [66, -8, 21, 29]]; for (const [a, b, x, y] of pads) { c.beginPath(); c.ellipse(a, b, x, y, 0, 0, TAU); c.stroke(); c.fill(); } }
    c.restore();
  }
  const blobs = (c, w, h, cols, k) => { let n = 7; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < k; i++) { c.fillStyle = cols[i % cols.length]; const x = rnd() * w, y = rnd() * h; for (const o of [-w, 0, w]) { c.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, q = 34 + ((i * 13 + j * 29) % 38); c.lineTo(x + o + Math.cos(a) * q * 1.3, y + Math.sin(a) * q); } c.closePath(); c.fill(); } } }, dotsOn = (c, w, h, st, q) => { for (let y = 0, i = 0; y <= h + st; y += st * .8, i++) for (let x = i % 2 ? st / 2 : 0; x <= w + st; x += st) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); } };
  const words = (c, t, x, y, maxW, sz, colr, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.font = `400 ${sz}px "Bowlby One","Arial Black",sans-serif`; const k = Math.min(1, maxW / c.measureText(t).width); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sz * .16; c.strokeStyle = lum(colr) < .3 ? '#fff6e4' : INK; c.strokeText(t, 0, 0); c.fillStyle = colr; c.fillText(t, 0, 0); c.restore(); };
  const blossom = (c, x, y, k, colr) => { c.fillStyle = colr; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(x + Math.sin(a) * k * .62, y - Math.cos(a) * k * .62, k * .5, 0, TAU); c.fill(); } c.fillStyle = lum(colr) > .75 ? '#ffc21a' : '#fff6e4'; c.beginPath(); c.arc(x, y, k * .36, 0, TAU); c.fill(); };


  const fanM = mat('#ffc21a'), trapM = mat('#d9a05b');
  // speed effects: comic speed lines round the edge of the screen, a wider and lower camera, a rush of wind and a little shake
  // each view of the street has its own camera, speed lines and shake; the names below always belong to the view being drawn
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SN = 64, M = new THREE.Matrix4(), F = new V(), U = new V(), X = new V(), dir = new V(0, 0, 1), UP = new V(0, 1, 0); let vis = 0, vw = null, camP, look, lastZ, shake, rush, punch, roll2, wasA;
  const newView = c => {
    const pos = new Float32Array(SN * 9), geo = new THREE.BufferGeometry(), mt = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide }); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const mesh = new THREE.Mesh(geo, mt); mesh.frustumCulled = false; mesh.renderOrder = 999; mesh.visible = false; c.add(mesh);
    views.push({ cam: c, camP: new V(0, 5, -8), look: new V(0, 1, 6), lastZ: 2, shake: 0, rush: 0, punch: 0, roll2: 0, wasA: 0, pos, geo, mt, mesh, streaks: Array.from({ length: SN }, () => ({ a: 0, r: 0, len: 0, w: 0, l: 0 })) });
  };
  const lookThrough = i => { if (vw === views[i]) return; if (vw) Object.assign(vw, { lastZ, shake, rush, punch, roll2, wasA }); vw = views[i]; ({ cam, camP, look, lastZ, shake, rush, punch, roll2, wasA } = vw); };
  newView(cam); lookThrough(0);
  function speedLines(dt, k) {
    const { mesh, geo, mt, pos, streaks } = vw; mesh.visible = k > .02 && !calm; if (!mesh.visible) return;
    const hh = Math.tan(cam.fov * Math.PI / 360), hw = hh * cam.aspect; // the screen at distance 1
    streaks.forEach((q, i) => {
      if ((q.l -= dt) <= 0) { q.a = rnd() * TAU; q.l = (.05 + rnd() * .1) * (gfx.flash ? 1 : 4); q.r = 1.02 - k * .3 * rnd() - .12; q.w = (.004 + rnd() * .012) * (.6 + k); q.on = rnd() < k * .9 * (gfx.low ? .5 : 1); }
      q.r += dt * (gfx.flash ? 1.2 : .3); const c = Math.cos(q.a), s = Math.sin(q.a), o = i * 9, R1 = q.r, R2 = 1.6, e = q.on ? q.w : 0; // thin at the inner end, wide past the edge
      pos.set([c * R1 * hw, s * R1 * hh, -1, (c * R2 - s * e * R2) * hw, (s * R2 + c * e * R2) * hh, -1, (c * R2 + s * e * R2) * hw, (s * R2 - c * e * R2) * hh, -1], o);
    });
    geo.attributes.position.needsUpdate = true; mt.opacity = .25 + .5 * k; mt.color.set(S.pw.forward > 0 ? '#ffd0a0' : S.big > 0 ? '#fff0a0' : '#ffffff');
  }
  // Rewind: the lines of an old tape, short ones at both sides and long ones only along the top and the bottom, so the middle stays free
  function tapeLines(dt) {
    const { mesh, geo, mt, pos, streaks } = vw, hh = Math.tan(cam.fov * Math.PI / 360), hw = hh * cam.aspect; mesh.visible = true;
    for (let i = 0; i < SN; i += 2) { const q = streaks[i]; if ((q.l -= dt) <= 0) { q.l = (.04 + rnd() * .12) * (gfx.flash ? 1 : 5); const edge = rnd() < .45; q.a = edge ? (rnd() < .5 ? 1 : -1) * (.8 + rnd() * .2) : rn2() * .78; q.r = (rnd() < .5 ? 1 : -1); q.len = edge ? .3 + rnd() * .9 : .06 + rnd() * .22; q.w = .0025 + rnd() * rnd() * .014; q.on = rnd() < (gfx.low ? .45 : .8); }
      q.a -= dt * (gfx.flash ? .5 : .1); const w = q.on ? q.w : 0, x0 = q.r * 1.02 * hw, x1 = q.r * (1.02 - q.len * 1.02) * hw, y = q.a * hh, t = w * hh; pos.set([x0, y - t, -1, x1, y - t, -1, x0, y + t, -1, x0, y + t, -1, x1, y - t, -1, x1 + q.r * t, y + t, -1], i * 9); }
    geo.attributes.position.needsUpdate = true; mt.opacity = .8; mt.color.set('#fff4ea');
  }
  const nearZ = (z, r) => r + dz(z, r);
  // what the start screen is showing: the camera and the rat both follow it
  const stage = () => { const menu = phase === 'menu' && S.t === 0, cus = menu && card === 'custom', tname = TABS[tab][0]; return { menu, cus, tname, onB: cus && (tname === 'Board' || tname === 'Wheels') }; }; // the ride itself is on show
  const RS = .86; // the size of the rats (v55): only the picture, they jump, reach and bump as before
//@include rat-model.js
//@include rat.js
  let rig = makeRat(); const rigs = [rig]; rig.wear(RAT); document.fonts?.load('40px "Bowlby One"').then(() => rig.wear(RAT)).catch(() => {});
  /* the painter's kit, shared by every built-up place: everything that never moves is poured into a few big meshes, one per picture and per stretch of street */
  let MT = null; const FLATS = ['road', 'walk', 'grass', 'glow', 'pavers', 'water', 'paint'];
  const kit = (cell = 100, half = 0, own = null) => {
    const buf = {}, C = new THREE.Color(), bucket = (key, z, x) => { const k = key + (small ? '~|' : '|') + Math.floor(z / cell) + (half ? x > 0 : ''); return buf[k] ||= { pos: [], nor: [], uv: [], col: [] }; };
    // whatever is made inside tiny() is a small detail, in a mesh of its own, which Low graphics leaves out
    let small = false; const tiny = f => (...a) => { const was = small; small = true; const q = f(...a); small = was; return q; };
    // whatever is painted inside turn() is turned by ry and moved to x, y, z
    let TM = null; const turn = (x, z, ry, f, y = 0) => { const was = TM, m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); TM = was ? was.clone().multiply(m) : m; f(); TM = was; };
    const quad = (key, a, b, c, d, color = '#ffffff', uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => { // a b c d run anticlockwise seen from outside
      const flat3 = c === d; // three corners are enough
      if (TM) [a, b, c, d] = [a, b, c, d].map(q => new V(...q).applyMatrix4(TM).toArray());
      const o = bucket(key, (a[2] + c[2]) / 2, (a[0] + c[0]) / 2), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); if (l < 1e-6) { n = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]]; l = Math.hypot(...n) || 1; } n = n.map(q => q / l); C.set(color);
      for (const [p, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]], ...(flat3 ? [] : [[a, uv[0]], [c, uv[2]], [d, uv[3]]])]) { o.pos.push(...p); o.nor.push(...n); o.uv.push(...t); o.col.push(C.r, C.g, C.b); }
    };
    const geoIn = (g, color, x, y, z, r, s, key = 'plain') => { const q = g.index ? g.toNonIndexed() : g.clone(), m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new V(...(s || [1, 1, 1]))); q.applyMatrix4(m); if (TM) { q.applyMatrix4(TM); [x, , z] = new V(x, y, z).applyMatrix4(TM).toArray(); } const o = bucket(key, z, x), p = q.attributes.position, n = q.attributes.normal, t = q.attributes.uv; C.set(color); for (let i = 0; i < p.count; i++) { o.pos.push(p.getX(i), p.getY(i), p.getZ(i)); o.nor.push(n.getX(i), n.getY(i), n.getZ(i)); o.uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0); o.col.push(C.r, C.g, C.b); } };
    // a box with its picture laid on at real size (side pictures repeat every us metres across and vs metres up)
    const bx = (key, x0, x1, y0, y1, z0, z1, color, us = 16, vs = us, top = 'plain', topC = '#8b8492') => {
      const S1 = (a, b, len) => { const u = len / us, v0 = y0 / vs, v1 = y1 / vs; quad(key, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color, [[0, v0], [u, v0], [u, v1], [0, v1]]); };
      S1([x0, z1], [x1, z1], x1 - x0); S1([x1, z0], [x0, z0], x1 - x0); S1([x1, z1], [x1, z0], z1 - z0); S1([x0, z0], [x0, z1], z1 - z0);
      const tu = top === 'plain' ? 1 : us; quad(top, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], topC, [[x0 / tu, z1 / tu], [x1 / tu, z1 / tu], [x1 / tu, z0 / tu], [x0 / tu, z0 / tu]]);
    };
    const pb = (x, y, z, w, h, d, c) => bx('plain', x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2, c, 1, 1, 'plain', c);
    const flatQ = (key, x0, x1, z0, z1, y, color = '#ffffff', us = 1) => quad(key, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color, [[x0 / us, z1 / us], [x1 / us, z1 / us], [x1 / us, z0 / us], [x0 / us, z0 / us]]);
    const speck = (g, w, h, base, cols, n, q = 4) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = .5; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * q, 1 + Math.random() * q); } g.globalAlpha = 1; };
    // four storeys by four windows on every facade picture
    const facade = (wall, kind) => tex(512, 512, (g, w, h) => {
      speck(g, w, h, wall, ['#00000022', '#ffffff30'], 900, 5); if (kind === 'brick' || kind === 'brown') { g.fillStyle = '#00000018'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2); for (let y = 0; y < 32; y++) for (let x = (y % 2) * 16; x < w; x += 32) g.fillRect(x, y * 16, 2, 16); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128, y = j * 128, lit = (i * 7 + j * 5) % 6 < 2;
        if (kind === 'glass') { g.fillStyle = lit ? '#ffe29a' : ['#5fa3b8', '#4d8fa8', '#74b6c4'][(i + j) % 3]; g.fillRect(x + 5, y + 5, 118, 104); g.fillStyle = '#ffffff40'; g.beginPath(); g.moveTo(x + 14, y + 105); g.lineTo(x + 60, y + 8); g.lineTo(x + 84, y + 8); g.lineTo(x + 38, y + 105); g.fill(); g.fillStyle = '#00000022'; g.fillRect(x, y + 112, 128, 16); continue; }
        const tall = kind === 'stone' ? 92 : 80, ww = kind === 'stone' ? 46 : 54; for (const o of kind === 'stone' ? [10, 72] : [37]) { g.fillStyle = kind === 'stone' ? '#00000030' : '#f3e3c8'; g.fillRect(x + o - 6, y + 14, ww + 12, tall + 14); g.fillStyle = lit ? '#ffd77a' : '#3d4a63'; g.fillRect(x + o, y + 22, ww, tall); g.fillStyle = '#ffffff50'; g.fillRect(x + o, y + 22 + tall / 2, ww, 5); g.fillStyle = kind === 'stone' ? '#00000018' : '#e6d2b0'; g.fillRect(x + o - 9, y + 26 + tall, ww + 18, 8); } }
    });
    const shops = () => tex(1024, 256, (g, w, h) => { g.fillStyle = '#4a4453'; g.fillRect(0, 0, w, h); const names = ['PIZZA', 'BODEGA', 'BAGELS', 'CHEESE', 'RECORDS', 'DELI', 'KICKS', 'DECKS'], cols = ['#ee4b2b', '#0f8a8a', '#ffc21a', '#1f6fe0']; for (let i = 0; i < 8; i++) { const x = i * 128, c = cols[(i * 3) % 4]; g.fillStyle = '#ffe9b8'; g.fillRect(x + 10, 96, 68, 130); g.fillStyle = '#8fc6cf'; g.fillRect(x + 84, 96, 34, 160); g.fillStyle = '#23202b'; g.fillRect(x + 10, 160, 68, 4); g.fillStyle = c; g.fillRect(x + 4, 14, 120, 44); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff6e4' : c; g.beginPath(); g.moveTo(x + 4 + k * 20, 58); g.lineTo(x + 24 + k * 20, 58); g.lineTo(x + 24 + k * 20, 82); g.arc(x + 14 + k * 20, 82, 10, 0, Math.PI); g.fill(); } g.fillStyle = c === '#ffc21a' ? '#23202b' : '#fff6e4'; g.font = '400 25px "Bowlby One","Arial Black",sans-serif'; g.textAlign = 'center'; const k = Math.min(1, 108 / g.measureText(names[i]).width); g.save(); g.translate(x + 64, 46); g.scale(k, 1); g.fillText(names[i], 0, 0); g.restore(); } });
    const M1 = (map, o = {}) => mat('#ffffff', { map, vertexColors: true, ...o });
    const mats = own || (MT ||= {
      plain: mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), brown: M1(facade('#8d5542', 'brown')), brick: M1(facade('#b5614a', 'brick')), stone: M1(facade('#d3c3a8', 'stone')), glass: M1(facade('#6e8b99', 'glass')), shop: M1(shops()),
      road: M1(tex(512, 512, (g, w, h) => { speck(g, w, h, '#77727f', ['#6a6572', '#86818d', '#5f5a67'], 3200, 4); g.strokeStyle = '#6a6572'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 0); g.lineTo(130, 160); g.lineTo(100, 330); g.lineTo(150, 512); g.stroke(); })),
      walk: M1(tex(256, 256, (g, w, h) => { speck(g, w, h, '#cfc5b6', ['#c1b6a6', '#dcd3c5'], 800, 3); g.strokeStyle = '#a79c8f'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128); g.strokeRect(128, 128, 128, 128); })),
      brk: M1(tex(256, 256, (g, w, h) => { g.fillStyle = '#d9b9a2'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = ['#b4553f', '#a84b38', '#c0634a', '#b85a42'][(x + y * 3 + 8) % 4]; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } }), { side: THREE.DoubleSide }),
      grass: M1(tex(256, 256, (g, w, h) => speck(g, w, h, '#86bf6d', ['#76b05f', '#9bd07f', '#6da657'], 1500, 5))), conc: mat('#ffffff', { map: conc, vertexColors: true, side: THREE.DoubleSide }),
    });
    // solid shapes: a ramp (up says which way it climbs), a flat-topped pyramid, and a box whose two ends slope
    const wedge = (o, key, c, us = 3) => { const { x0, x1, z0, z1, h, up } = o, k = { 'x+': [0, 1, 1, 0], 'x-': [1, 0, 0, 1], 'z+': [0, 0, 1, 1], 'z-': [1, 1, 0, 0] }[up], P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], t = P.map(([x, z], i) => [x, k[i] * h + .02, z]), b = P.map(([x, z]) => [x, 0, z]), U = p => [(p[0]) / us, (p[2]) / us]; quad(key, t[3], t[2], t[1], t[0], c, [t[3], t[2], t[1], t[0]].map(U)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (!k[i] && !k[j]) continue; quad(key, b[j], b[i], t[i], t[j], c, [b[j], b[i], t[i], t[j]].map(p => [(p[0] + p[2]) / us, p[1] / us])); } };
    const pyr = (o, key, c, us = 3) => { const { x0, x1, z0, z1, h } = o, r = o.run, a = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], t = [[x0 + r, h, z0 + r], [x1 - r, h, z0 + r], [x1 - r, h, z1 - r], [x0 + r, h, z1 - r]], U = p => [p[0] / us, p[2] / us]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(key, a[j], a[i], t[i], t[j], c, [a[j], a[i], t[i], t[j]].map(U)); } quad(key, t[3], t[2], t[1], t[0], c, [t[3], t[2], t[1], t[0]].map(U)); };
    const pad = (o, key, c, us = 3) => { const { x0, x1, z0, z1, h, runZ: r } = o, a = [[z0, 0], [z0 + r, h], [z1 - r, h], [z1, 0]]; for (let i = 0; i < 3; i++) { const [p, q] = [a[i], a[i + 1]]; quad(key, [x0, q[1], q[0]], [x1, q[1], q[0]], [x1, p[1], p[0]], [x0, p[1], p[0]], c, [[x0 / us, q[0] / us], [x1 / us, q[0] / us], [x1 / us, p[0] / us], [x0 / us, p[0] / us]]); } for (const x of [x0, x1]) quad('plain', [x, 0, z0], [x, 0, z1], [x, h, z1 - r], [x, h, z0 + r], '#a4553f'); };
    const flush = to => { for (const k in buf) { const o = buf[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); const tag = k.split('|')[0], key = tag.replace('~', ''), e = new THREE.Mesh(g, mats[key]); if (tag !== key) e.userData.small = 1; if (!FLATS.includes(key)) { const c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) { const y = o.pos[i + 1]; if (y < 1.6) { const f = 1 - .26 * (1 - Math.max(0, o.nor[i + 1])) * (1 - clamp(y / 1.6, 0, 1)); c[i] *= f; c[i + 1] *= f; c[i + 2] *= f; } } } /* standing things are a little darker where they meet the ground */ e.receiveShadow = key !== 'glow'; e.castShadow = !['road', 'walk', 'grass', 'glow', 'pavers', 'water', 'paint'].includes(key); to.add(e); } };
    // one of the two long quarter pipes at the sides: the same curve as in the drain, then a deck with a railing
    const wall = (g, Z0, Z1, { face = ['conc', '#ffffff', 7], deck = face, cop = '#ee4b2b', fence = '#3b3644', cap = ['conc', '#cfc0ae', 7], lamps = 32, lampC = '#2f5a4e' } = {}) => {
      const ws = []; for (let i = 0; i <= 14; i++) ws.push(W + i * (SL - W) / 14); for (let i = 1; i <= 4; i++) ws.push(SL + i * 2); const mn = (a, b) => [Math.min(a, b), Math.max(a, b)];
      for (let z = Z0; z < Z1; z += 20) for (let i = 0; i < ws.length - 1; i++) { const [key, col, us] = i < 14 ? face : deck, z2 = Math.min(z + 20, Z1), a = surf(g * ws[i]), b = surf(g * ws[i + 1]), P = [[a.x, a.y, z], [a.x, a.y, z2], [b.x, b.y, z2], [b.x, b.y, z]], u = [[ws[i] / us, z / us], [ws[i] / us, z2 / us], [ws[i + 1] / us, z2 / us], [ws[i + 1] / us, z / us]]; if (g > 0) quad(key, ...P, col, u); else quad(key, P[3], P[2], P[1], P[0], col, [u[3], u[2], u[1], u[0]]); }
      for (let z = Z0; z < Z1; z += 40) { const l = Math.min(40, Z1 - z), m = z + l / 2; geoIn(cyl(.16, .16, l, 8), cop, g * XL, R, m, [Math.PI / 2, 0, 0]); if (fence) { pb(g * (XD - .1), R + 1.15, m, .12, .12, l, fence); pb(g * (XD - .1), R + .65, m, .07, .07, l, fence); } bx(cap[0], ...mn(g * XD, g * (XD + .6)), -1, R, z, z + l, cap[1], cap[2]); }
      if (fence) for (let z = Z0 + 2; z < Z1; z += 4) pb(g * (XD - .1), R + .6, z, .1, 1.2, .1, fence);
      if (lamps) for (let z = Z0 + 14; z < Z1; z += lamps) { pb(g * (XD - 1.2), R + 2.6, z, .14, 5.2, .14, lampC); geoIn(new THREE.SphereGeometry(.38, 12, 10), '#fff3b0', g * (XD - 1.2), R + 5.4, z, null, null, 'glow'); }
      for (const [z0, z1] of [[Z0 - 3, Z0], [Z1, Z1 + 3]]) bx(cap[0], ...mn(g * W, g * XD), -1, R + .02, z0, z1, cap[1], cap[2]);
    };
    // a parked car along z (k: its color), taxis have a checkered stripe and a sign
    const carAt = (x, z, k, taxi) => { pb(x, .62, z, 2.1, .72, 4.9, k); for (const [a, b, w0] of [[1.35, .0, 1.8]]) { const y0 = .98, y1 = 1.46; quad('plain', [x - w0 / 2, y0, z + 1.7], [x + w0 / 2, y0, z + 1.7], [x + w0 / 2, y1, z + .95], [x - w0 / 2, y1, z + .95], '#3d4a63'); quad('plain', [x + w0 / 2, y0, z - 1.7], [x - w0 / 2, y0, z - 1.7], [x - w0 / 2, y1, z - .95], [x + w0 / 2, y1, z - .95], '#3d4a63'); quad('plain', [x - w0 / 2, y1, z + .95], [x + w0 / 2, y1, z + .95], [x + w0 / 2, y1, z - .95], [x - w0 / 2, y1, z - .95], k); for (const s of [-1, 1]) quad('plain', [x + s * w0 / 2, y0, z - 1.7], [x + s * w0 / 2, y0, z + 1.7], [x + s * w0 / 2, y1, z + .95], [x + s * w0 / 2, y1, z - .95], '#3d4a63'); }
      if (taxi) { pb(x, 1.56, z, .9, .2, .34, '#fff6e4'); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) pb(x + s * 1.06, .7 + (i % 2) * .12, z - 1.05 + i * .3, .02, .12, .3, '#23202b'); } for (const a of [-1, 1]) for (const b of [-1, 1]) { geoIn(cyl(.38, .38, .3, 14), '#23202b', x + a * .95, .38, z + b * 1.5, [0, 0, Math.PI / 2]); geoIn(cyl(.18, .18, .32, 10), '#cfd6da', x + a * .96, .38, z + b * 1.5, [0, 0, Math.PI / 2]); pb(x + a * .75, .7, z + b * 2.46, .4, .2, .05, b > 0 ? '#fff3b0' : '#ee4b2b'); } };
    // an overhead wire with a light post at each end, merged into the street; only the live wire is its own thing. armOf says which way each lamp reaches
    const wireAt = (r, to, armOf, g = '#2f5a4e') => {
      const o = r.wire, n = r.pts.length, mid = r.pts.slice(17, n - 17), q = new THREE.CurvePath(); for (let i = 1; i < mid.length; i++) q.add(new THREE.LineCurve3(new V(...mid[i - 1]), new V(...mid[i])));
      add(new THREE.TubeGeometry(q, 150, .055, 6), wireM, 0, 0, 0, { to }); add(new THREE.TubeGeometry(q, 150, .12, 6), glowM, 0, 0, 0, { to, cast: false });
      for (const part of [r.pts.slice(0, 18), r.pts.slice(n - 18)]) { const c = new THREE.CurvePath(); for (let i = 1; i < part.length; i++) c.add(new THREE.LineCurve3(new V(...part[i - 1]), new V(...part[i]))); geoIn(new THREE.TubeGeometry(c, 40, .13, 8), g, 0, 0, 0); }
      o.posts.forEach(([x, z], k) => { const end = !k || k === o.posts.length - 1, [dx, dz2] = armOf(x, z, k), ly = o.h - (end ? 2.1 : .75);
        geoIn(cyl(.24, .34, .9, 10), end ? '#ee4b2b' : g, x, .45, z); if (!end) geoIn(cyl(.09, .15, o.h - .1, 10), g, x, o.h / 2 - .05, z);
        const arm = cyl(.055, .075, 2.3, 8); arm.rotateZ(-Math.PI / 2 + .16); geoIn(arm, g, x + dx * 1.12, ly, z + dz2 * 1.12, [0, dx ? (dx > 0 ? 0 : Math.PI) : -dz2 * Math.PI / 2, 0]); // cobra-head lamp
        geoIn(box(.95, .17, .36), '#8fa3ad', x + dx * 2.55, ly + .17, z + dz2 * 2.55, [0, dx ? 0 : Math.PI / 2, 0]); geoIn(box(.7, .07, .28), '#fff3b0', x + dx * 2.6, ly + .06, z + dz2 * 2.6, [0, dx ? 0 : Math.PI / 2, 0], null, 'glow');
        if (!end) { geoIn(box(1.1, .1, .1), '#7a4a2b', x, o.h - .22, z, [0, dx ? 0 : Math.PI / 2, 0]); for (const e of [-.42, 0, .42]) geoIn(cyl(.06, .08, .2, 8), '#fff6e4', x + (dx ? e : 0), o.h - .08, z + (dx ? 0 : e)); } });
    };
    // a tow truck whose tilted bed is a ramp
    const towAt = (t, n) => { const th = { 'z+': 0, 'x+': Math.PI / 2, 'z-': Math.PI, 'x-': -Math.PI / 2 }[t.d], sn = Math.round(Math.sin(th)), cs = Math.round(Math.cos(th)), T1 = (g, c, a, b, y, key) => geoIn(g, c, t.x + a * sn + b * cs, y, t.z + a * cs - b * sn, [0, th, 0], null, key), B1 = (w, h, l, c, a, b, y, key) => T1(box(w, h, l), c, a, b, y, key), body = ['#ee4b2b', '#0f8a8a', '#7b4fc9'][n % 3];
      const tilt = Math.atan2(TH, TL), LB = Math.hypot(TH, TL), bed = (w, h, c, b, up) => { const g = box(w, h, LB); g.rotateX(-tilt); T1(g, c, TL / 2, b, TH / 2 + up); }; bed(2.6, .16, '#cfd6da', 0, -.07); bed(.16, .3, '#ffc21a', 1.22, -.1); bed(.16, .3, '#ffc21a', -1.22, -.1); for (const u of [.2, .4, .6, .8]) { const g = box(2.2, .03, .22); g.rotateX(-tilt); T1(g, '#ffc21a', TL * u, 0, TH * u + .03); }
      B1(1.7, .3, 5.4, '#3b3644', 5.4, 0, .62); B1(.3, .9, .3, '#3b3644', 4.9, .7, 1.1); B1(.3, .9, .3, '#3b3644', 4.9, -.7, 1.1); // frame and lifting legs
      B1(2.5, .95, 2.7, body, TL + 1.35, 0, .95); B1(2.3, .72, 1.5, body, TL + .95, 0, 1.64); B1(2.34, .46, 1.1, '#3d4a63', TL + .95, 0, 1.62); B1(2, .46, .05, '#3d4a63', TL + 1.72, 0, 1.62); B1(2.52, .16, 2.72, '#fff6e4', TL + 1.35, 0, .78);
      B1(1.5, .16, .26, '#ffb020', TL + .5, 0, 2.08, 'glow'); B1(2.3, .22, .14, '#cfd6da', TL + 2.74, 0, .55); for (const s of [-1, 1]) { B1(.4, .22, .05, '#fff3b0', TL + 2.73, s * .85, 1, 'glow'); for (const a of [3.4, 4.5, TL + 1.9]) { const g = cyl(.42, .42, .3, 14), k = cyl(.2, .2, .32, 10); g.rotateZ(Math.PI / 2); k.rotateZ(Math.PI / 2); T1(g, '#23202b', a, s * 1.05, .42); T1(k, '#cfd6da', a, s * 1.06, .42); } }
    };
    const TINT = ['#ffffff', '#ffe0cf', '#f2d6d0', '#fff2d8', '#dfe6ea'], tower = (b, base = true) => { const { x0, x1, z0, z1, h, look, tint } = b; bx(look, x0, x1, 0, h, z0, z1, TINT[tint % 5], 16, 16);
      if (base) { if (look === 'brown') for (let z = z0; z < z1; z += 15) pb((x0 + x1) / 2, 4.6, (z0 + z1) / 2, x1 - x0 + .5, .35, z1 - z0, '#e9cfae'); else { bx('shop', x0 - .12, x1 + .12, 0, 4.1, z0 - .12, z1 + .12, '#ffffff', 16, 4.1, 'plain', '#5b5464'); } }
      bx('plain', x0 - .35, x1 + .35, h - .2, h + .7, z0 - .35, z1 + .35, look === 'glass' ? '#4c6470' : '#a9977f', 1, 1, 'plain', '#77707f'); };
    return polish({ buf, bucket, tiny, turn, quad, geoIn, bx, pb, flatQ, speck, facade, M1, mats, wedge, pyr, pad, flush, wall, carAt, wireAt, towAt, tower, TINT });
  };
//@include polish-drain.js
  /* ---------- the city's picture, built the first time the story opens ---------- */
  let cityG = null, wheat = null, wizard = null, sliceM = [], copM = [], signs = [], flags = [], marker = null, boombox = [], paintM = [], lib0 = null;
  const buildCity = () => {
    cityG = new THREE.Group(); scene.add(cityG); const G0 = grp, L0 = live; grp = cityG; live = [];
    const { quad, geoIn, bx, pb, flatQ, wedge, pyr, pad, flush, wall, carAt, wireAt, towAt, tower, block, railTrim, post, treeAt, hydrant, kerb } = kit();
    // ground: road everywhere, sidewalks and plazas on top
    const A = 42; for (let z = CZ0; z < CZ1; z += 50) flatQ('road', -W, W, z, Math.min(z + 50, CZ1), 0, '#ffffff', 9);
    const pave = (x0, x1, z0, z1, key = 'walk', y = .03, c = '#ffffff', us = 4) => { for (let z = z0; z < z1; z += 60) flatQ(key, x0, x1, z, Math.min(z + 60, z1), y, c, us); };
    for (const [z0, z1] of [[37, 103], [115, 181], [193, 259], [271, 337], [349, 405]]) { pave(39, 67, z0, z1); pave(-67, -39, z0, z1); pave(-19, 19, z0, z1); kerb(39, 67, z0, z1); kerb(-67, -39, z0, z1); kerb(-19, 19, z0, z1); }
    pave(-W, W, CZ0, 26); pave(80, W, 26, CZ1); pave(-W, -80, 26, CZ1); pave(-64, -39, 38, 104, 'brk', .05, '#ffe6d6', 3); pave(-20, 20, 116, 180, 'walk', .05, '#ffe9cf', 6); pave(-14, 14, 272, 336, 'walk', .05, '#ffd9cf', 5); pave(-42, 42, 351, 403, 'grass', .05, '#ffffff', 8); pave(-3, 3, 351, 403, 'walk', .07, '#ffe3b8', 4); pave(-42, 42, 374, 378, 'walk', .08, '#ffe3b8', 4);
    const paint = '#fff6e4', yel = '#ffc21a', strip = (x0, x1, z0, z1, c = paint) => flatQ('plain', x0, x1, z0, z1, .035, c);
    for (const s of [-1, 1]) { for (let z = 28; z < 414; z += 6) if (![[100, 118], [178, 196], [256, 274], [334, 352]].some(q => z > q[0] - 5 && z < q[1] + 1) && !(s < 0 && z < 104)) { strip(s * 29 - .12, s * 29 + .12, z, z + 3, yel); } for (let z = 28; z < 412; z += 7) strip(s * 73.5 - .1, s * 73.5 + .1, z, z + 3); 
      for (const [a, b] of [[100, 118], [178, 196], [256, 274], [334, 352]]) for (let i = 0; i < 9; i++) { const x = s * 29 - 9 + i * 2.2; strip(x, x + 1.1, a + .8, a + 3.6); strip(x, x + 1.1, b - 3.6, b - .8); } }
    for (const [x, z] of [[27, 44], [31, 128], [-28, 140], [26, 190], [-31, 212], [30, 254], [-25, 300], [28, 350], [-30, 404], [70, 150], [-70, 230]]) geoIn(cyl(.75, .75, .03, 20), '#4c4756', x, .03, z);
    // the river walls: the same curve as the drain, then a deck with a railing and the water below
    for (const g of [-1, 1]) wall(g, CZ0, CZ1);
    // buildings
    BLD.forEach((b, i) => { const low = !(b.h > 40 || (b.x0 === -13)); tower(b, low || b.x0 === -13); if (b.x0 === -13 || b.x0 === -9 || b.x0 === -5.5) return; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (i % 2 === 0 && b.look !== 'glass') { for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pb(cx + a * 1.1, b.h + 1.7, cz + d * 1.1, .18, 2.6, .18, '#3b3644'); geoIn(cyl(1.75, 1.75, 2.8, 16), '#9b6a46', cx, b.h + 4.2, cz); geoIn(new THREE.ConeGeometry(2, 1.3, 16), '#4c4756', cx, b.h + 6.2, cz); } else pb(cx, b.h + 1.6, cz, 4, 2, 4, '#9a93a0');
      if (b.look === 'brick') { const s = b.x0 > 0 ? -1 : 1, x = s < 0 ? b.x0 : b.x1; for (let y = 6; y < b.h - 3; y += 4) { pb(x + s * .75, y, cz, 1.3, .1, 5, '#3b3644'); pb(x + s * 1.4, y + .9, cz, .07, .07, 5, '#3b3644'); for (const o of [-2.4, 0, 2.4]) pb(x + s * 1.4, y + .45, cz + o, .07, .9, .07, '#3b3644'); if (y + 4 < b.h - 3) geoIn(box(.5, .08, 5.2), '#3b3644', x + s * .8, y + 2, cz, [(Math.round(y) % 8 ? 1 : -1) * .87, 0, 0]); } } });
    { const b = BLD.find(q => q.h === 66), x = 0, z = 226; geoIn(cyl(.3, 2.4, 9, 12), '#c9c2b2', x, b.h + 5, z); geoIn(cyl(.08, .2, 12, 8), '#8fa3ad', x, b.h + 15, z); }
    // the solid things on the street
    for (const o of CSOLIDS) { const mx = (o.x0 + o.x1) / 2, mz = (o.z0 + o.z1) / 2;
      if (o.c === 'brick') o.up ? wedge(o, 'brk', '#ffffff') : pyr(o, 'brk', '#ffffff'); else if (o.c === 'wood') o.up ? wedge(o, 'plain', '#e5a13a') : pyr(o, 'plain', '#e5a13a'); else if (o.c === 'pad') pad(o, 'plain', '#d98a4a');
      else if (o.c === 'rock') pyr(o, 'conc', '#b9b2ad', 6); else if (o.c === 'wall') bx('brk', o.x0, o.x1, 0, o.h, o.z0, o.z1, '#e8d2c8', 3, 3, 'plain', '#d8c7b4'), block(o, '#e0d2c0', '#a08a7c');
      else if (o.c === 'ledge') bx('conc', o.x0, o.x1, 0, o.h, o.z0, o.z1, '#f0dcc0', 6, 6, 'plain', '#f4e4cc'), block(o); else if (o.c === 'red') { if (o.up) { const n = 12; for (let i = 0; i < n; i++) { const z = lerp(o.z0, o.z1, i / n), h = o.h * i / n; bx('plain', o.x0, o.x1, 0, h + .04, z, o.z1, i % 2 ? '#e23b2e' : '#d4322a', 1, 1, 'plain', i % 2 ? '#ff5a45' : '#ee4b2b'); } } else bx('plain', o.x0, o.x1, 0, o.h, o.z0, o.z1, '#c42c24', 1, 1, 'plain', '#ff6a50'); }
      else if (o.c === 'step') { for (let i = 0; i < 6; i++) bx('plain', lerp(o.x0, o.x1, i / 6), o.x1, 0, o.h * (i + 1) / 6 - .1, o.z0, o.z1, i % 2 ? '#a4644e' : '#96583f', 1, 1, 'plain', '#b87a60'); bx('plain', 43.9, 44.06, 1.5, 4.2, mz - 1, mz + 1, ['#0f8a8a', '#ee4b2b', '#2e6f9e', '#ffc21a'][Math.round(mz / 15) % 4], 1); for (const s of [-1, 1]) { geoIn(cyl(.05, .05, 4, 6), '#23202b', 42.2, 1.75, mz + s * 1.75, [0, 0, -1.2]); } }
      else if (o.c === 'garage') { if (o.up) wedge(o, 'conc', '#d8ccbe', 6); else { bx('conc', o.x0, o.x1, 0, o.h, o.z0, o.z1, '#cbbdb0', 6, 6, 'conc', '#d8ccbe'); for (const z of [210, 215, 220]) bx('plain', o.x1 - .02, o.x1 + .05, .4, 3, z - 1.8, z + 1.8, '#4c4756', 1); } }
      else if (o.c === 'pier') bx('stone', o.x0, o.x1, 0, o.h, o.z0, o.z1, '#c9b69a', 40, 40); else if (o.tree) treeAt(mx, mz, 0, 1, ['#5fa35a', '#e58a3a', '#d9a63a'][Math.round(Math.abs(mx + mz)) % 3], undefined, Math.round(mz)); }
    for (const { x, z, c } of CARS) carAt(x, z, c ? '#1f6fe0' : '#ffc21a', !c);
    // rails
    for (const r of CRAILS) { if (r.coping || r.wire) continue; if (r.loop) { for (let k = 0; k < r.pts.length - 1; k++) { const a = r.pts[k], b = r.pts[k + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), g = cyl(.12, .12, l + .06, 8); g.rotateX(Math.PI / 2); geoIn(g, '#ffc21a', (a[0] + b[0]) / 2, a[1] - .05, (a[2] + b[2]) / 2, [0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]); } const n = Math.round(r.len / 6); for (let i = 0; i < n; i++) { const q = railAt(r, i * r.len / n).p; post(q[0], 0, q[1] - .14, q[2]); geoIn(cyl(.15, .15, .34, 8), '#d99a14', q[0], q[1] - .05, q[2], [Math.PI / 2, 0, Math.atan2(railAt(r, i * r.len / n + .1).p[0] - q[0], railAt(r, i * r.len / n + .1).p[2] - q[2]) * -1]); } continue; }
      const a = r.pts[0], b = r.pts[1], len = b[2] - a[2], pitch = Math.atan2(a[1] - b[1], len); geoIn(cyl(r.thin ? .08 : .12, r.thin ? .08 : .12, Math.hypot(len, a[1] - b[1]), 10), r.thin ? '#8fa3ad' : '#ee4b2b', a[0], (a[1] + b[1]) / 2 - .05, (a[2] + b[2]) / 2, [Math.PI / 2 + pitch, 0, 0]); railTrim([a[0], a[1] - .05, a[2]], [b[0], b[1] - .05, b[2]], r.thin ? .08 : .12, r.thin ? '#8fa3ad' : '#ee4b2b'); if (!r.thin) for (let i = 0; i <= 4; i++) { const u = .04 + i * .23; post(a[0], 0, lerp(a[1], b[1], u) - .14, lerp(a[2], b[2], u)); } }
    world = cityG;
    for (const r of CRAILS) if (r.wire) wireAt(r, cityG, (x, z) => { const o = r.wire, harbor = z < 40 && o.posts[0][1] < 40; return harbor ? [0, z > 31 ? -1 : 1] : [Math.sign((Math.abs(x) < 50 ? 29 : 73.5) - Math.abs(x)) * Math.sign(x), 0]; });
    // the tow trucks
    TOWS.forEach((t, n) => towAt(t, n));
    // Brooklyn-style bridge over the Banks and out across the river
    { const D = '#b79a7c', X = [-120, -200]; bx('stone', -230, -18, 16.2, 17.6, 65, 77, '#c9a98a', 40, 40, 'plain', '#77727f'); for (const z of [65.2, 76.8]) for (let x = -226; x < -18; x += 6) pb(x, 18.3, z, .14, 1.4, .14, '#3b3644'); for (const z of [65.2, 76.8]) pb(-124, 19, z, 212, .14, .14, '#3b3644');
      for (const x of X) { for (const z of [64, 71, 78]) pb(x, 18, z, 4.5, 46, 2.6, D); pb(x, 42, 71, 5, 5, 18, D); pb(x, 45, 71, 5.8, 1, 19, '#8f7760'); pb(x, 30, 67.5, 4.4, 1.6, 5, D); pb(x, 30, 74.5, 4.4, 1.6, 5, D); }
      for (const z of [65, 77]) { const hang = (x0, y0, x1, y1, sag) => { let q = null; for (let i = 0; i <= 14; i++) { const u = i / 14, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - 4 * sag * u * (1 - u); if (q) { const l = Math.hypot(x - q[0], y - q[1]); geoIn(cyl(.16, .16, l, 6), '#5d5767', (x + q[0]) / 2, (y + q[1]) / 2, z, [0, 0, Math.atan2(y - q[1], x - q[0]) - Math.PI / 2]); if (y > 18) pb(x, (y + 17.6) / 2, z, .06, y - 17.6, .06, '#5d5767'); } q = [x, y]; } }; hang(-120, 44, -22, 18, 6); hang(-200, 44, -120, 44, 11); hang(-240, 22, -200, 44, 2); } }
    // Washington Squeak arch and fountain
    { const c = '#efe3cf', d = '#d8c7ad'; for (const s of [-1, 1]) { pb(s * 5.1, 5, 174, 3.4, 10, 4, c); pb(s * 5.1, .6, 174, 3.9, 1.2, 4.5, d); pb(s * 5.1, 7.2, 174, 3.7, .4, 4.3, d); } for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, y = 6.3 + Math.sin(a) * 3.2; pb(Math.cos(a) * 3.4, (y + 10.2) / 2, 174, .95, 10.2 - y + .4, 3.9, c); } pb(0, 11.2, 174, 14, 2.2, 4.2, c); pb(0, 12.5, 174, 14.8, .5, 4.9, d); pb(0, 13.2, 174, 13, 1, 3.8, c);
      const f = CSOLIDS.find(o => o.c === 'fount'); pyr(f, 'conc', '#efdcc0', 6); geoIn(new THREE.CircleGeometry(3.6, 28), '#5cc4cf', 0, .95, 146, [-Math.PI / 2, 0, 0], null, 'glow'); geoIn(new THREE.TorusGeometry(3.7, .16, 8, 32), '#d8c7ad', 0, .95, 146, [Math.PI / 2, 0, 0]); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; geoIn(new THREE.TorusGeometry(1.1, .06, 6, 12, Math.PI), '#d5f7ee', Math.cos(a) * 1.2, .95, 146 + Math.sin(a) * 1.2, [0, -a, 0], null, 'glow'); } }
    // Crumbs Square billboards: bright pictures on every wall round the square
    { const ads = [['CHEESE', '#ee4b2b', '#ffc21a'], ['SKATE RAT', '#0f8a8a', '#fff6e4'], ['CRUMBS!', '#7b4fc9', '#ffc21a'], ['HOT SLICE', '#ffc21a', '#ee4b2b'], ['NINE LIVES', '#1f6fe0', '#fff6e4'], ['SQUEAK 6', '#23202b', '#6cf08a'], ['GOUDA TV', '#ff7fb0', '#23202b'], ['REWIND', '#ff8a1f', '#fff6e4']];
      const am = ads.map(([t, a, b]) => new THREE.MeshBasicMaterial({ map: tex(512, 384, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.globalAlpha = .25; g.fillStyle = b; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 137) % w, (i * 89) % h, 30 + i * 9, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = b; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 110px "Bowlby One","Arial Black",sans-serif'; const k = Math.min(1, 430 / g.measureText(t).width); g.translate(w / 2, h / 2); g.rotate(-.06); g.scale(k, k); g.lineWidth = 20; g.lineJoin = 'round'; g.strokeStyle = '#23202b'; g.strokeText(t, 0, 0); g.fillStyle = b; g.fillText(t, 0, 0); }) }));
      const ad = (i, x, y, z, w, h, ry) => { const e = add(new THREE.PlaneGeometry(w, h), am[i % 8], x, y, z, { r: [0, ry, 0], cast: false, to: cityG }); e.receiveShadow = false; const s = Math.sin(ry), c = Math.cos(ry); pb(x - s * .3, y, z - c * .3, Math.abs(c) * (w + .6) + Math.abs(s) * .4, h + .6, Math.abs(s) * (w + .6) + Math.abs(c) * .4, '#23202b'); };
      ad(1, 0, 23, 291.2, 13, 8, Math.PI); ad(3, 0, 30.5, 291.2, 11, 5, Math.PI); ad(2, 0, 14, 318.8, 13, 9, 0); ad(7, 0, 24, 318.8, 12, 8, 0); [[42, 1], [-42, -1]].forEach(([x, s], q) => [282, 302, 322].forEach((z, i) => { ad(q * 3 + i, x - s * .6, 11 + (i % 2) * 2, z, 13, 9, -s * Math.PI / 2); ad(q * 3 + i + 4, x - s * .6, 20 + (i % 2) * 2, z + 2, 9, 6, -s * Math.PI / 2); })); for (const s of [-1, 1]) ad(s > 0 ? 0 : 5, s * 8.6, 13, 305, 16, 9, s * Math.PI / 2); }
    // street furniture beside the walls: hydrants, a steam stack, subway stairs, bins and hot dog carts
    for (const [x, z] of [[39.4, 102], [-41.2, 180], [39.6, 200], [-40, 268], [19.4, 180], [39.6, 270]]) { hydrant(x, z); }
    const steam = [[31, 113], [-29, 193]]; for (const [x, z] of steam) for (let i = 0; i < 5; i++) geoIn(cyl(.34, .34, .5, 14), i % 2 ? '#fff6e4' : '#ff8a1f', x, .25 + i * .5, z);
    for (const [x, z] of [[40.6, 122], [-40.6, 278], [40.6, 356]]) { const s = Math.sign(x); pb(x, .5, z, 2.2, 1, .1, '#2f6b4f'); pb(x, .5, z + 5, 2.2, 1, .1, '#2f6b4f'); pb(x - s * 1.1, .5, z + 2.5, .1, 1, 5, '#2f6b4f'); flatQ('plain', x - 1, x + 1, z + .2, z + 4.8, .06, '#23202b'); for (const q of [0, 5]) { pb(x - s * 1.1, 1.2, z + q, .12, 2.4, .12, '#2f6b4f'); geoIn(new THREE.SphereGeometry(.3, 12, 10), '#6cf08a', x - s * 1.1, 2.6, z + q, null, null, 'glow'); } pb(x, 2.2, z, 2.2, .55, .12, '#23202b'); }
    for (const [x, z] of [[-13, 182.5], [15, 270], [36.5, 336]]) { pb(x, .9, z, 1.5, .9, 2.2, '#d7dde0'); pb(x, 1.05, z, 1.54, .3, 2.24, '#ee4b2b'); geoIn(new THREE.ConeGeometry(1.7, .8, 10), '#ffc21a', x, 3, z); pb(x, 1.9, z, .07, 1.6, .07, '#8fa3ad'); }
    // beyond the island: more city to the north, two far shores, and the harbor with its statue
    for (let i = 0; i < 9; i++) { const x = -84 + i * 19; tower({ x0: x, x1: x + 17, z0: CZ1 + 1, z1: CZ1 + 24, h: 20 + (i * 13) % 34, look: ['stone', 'glass', 'brick'][i % 3], tint: i }); }
    const far = []; const fb1 = new THREE.MeshBasicMaterial({ color: '#d98f7a', fog: false }), fb2 = new THREE.MeshBasicMaterial({ color: '#e5a98a', fog: false }), inst = (n, m, f) => { const e = new THREE.InstancedMesh(box(1, 1, 1), m, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { f(o, i); o.updateMatrix(); e.setMatrixAt(i, o.matrix); } e.frustumCulled = false; cityG.add(e); far.push(e); };
    inst(60, fb1, (o, i) => { const g = i % 2 ? 1 : -1, h = 8 + (i * 17) % 30; o.position.set(g * (215 + (i * 7) % 30), h / 2, -20 + i * 8.4); o.scale.set(12, h, 11 + (i * 5) % 8); }); inst(26, fb2, (o, i) => { const h = 36 + (i * 29) % 60; o.position.set(-130 + i * 10.5, h / 2, CZ1 + 42 + (i * 11) % 26); o.scale.set(9, h, 9); });
    const wat = new THREE.MeshBasicMaterial({ color: '#69bfc9' }), sea = add(new THREE.PlaneGeometry(700, 760), wat, 0, -1.1, 200, { r: [-Math.PI / 2, 0, 0], cast: false, to: cityG }); sea.receiveShadow = false;
    for (let x = -84; x < 84; x += 4) pb(x, .6, CZ0 - .1, .12, 1.2, .12, '#3b3644'); pb(0, 1.2, CZ0 - .1, 168, .12, .12, '#3b3644'); pb(0, .65, CZ0 - .1, 168, .07, .07, '#3b3644'); bx('conc', -W, W, -2, 0, CZ0 - .6, CZ0, '#cfc0ae', 7);
    { const g = '#7fc4a5', d = '#5fa98b', X0 = 22, Z0 = -62; geoIn(cyl(9, 12, 7, 5), '#c9b08c', X0, 1.5, Z0); geoIn(cyl(3.6, 4.6, 9, 4), '#d8c7ad', X0, 9.5, Z0, [0, Math.PI / 4, 0]); geoIn(cyl(1.5, 3, 11, 14), g, X0, 19.5, Z0); geoIn(new THREE.SphereGeometry(1.7, 14, 12), g, X0, 26, Z0); geoIn(new THREE.ConeGeometry(.9, 2.2, 12), g, X0, 25.7, Z0 + 1.9, [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) geoIn(cyl(1, 1, .3, 16), g, X0 + s * 1.5, 27.3, Z0, [Math.PI / 2, 0, 0]); for (let i = 0; i < 7; i++) geoIn(new THREE.ConeGeometry(.2, 1.8, 6), d, X0 + Math.sin((i - 3) * .42) * 2, 27.3 + Math.cos((i - 3) * .42) * 1.4, Z0 + .3, [0, 0, -(i - 3) * .42]); geoIn(cyl(.5, .6, 7, 10), g, X0 - 2.3, 26.5, Z0, [0, 0, .2]); geoIn(cyl(.9, .5, 1, 10), d, X0 - 3.1, 30.4, Z0); geoIn(new THREE.ConeGeometry(.7, 2, 8), '#ffc21a', X0 - 3.1, 31.8, Z0, null, null, 'glow'); pb(X0 + 1.9, 21, Z0 + 1, 1.8, 2.6, .5, d); }
    flush(cityG);
    // painted lines round every turf, in the owner's color, and a sign with the owner's name
    TURFS.forEach((t, i) => { const m = new THREE.MeshBasicMaterial({ color: '#d98a3a' }), x1 = Math.min(t.x1, W - .4); paintM.push(m); const ln = (x0, xx, z0, z1) => { const e = add(new THREE.PlaneGeometry(xx - x0, z1 - z0), m, (x0 + xx) / 2, .1, (z0 + z1) / 2, { r: [-Math.PI / 2, 0, 0], cast: false, to: cityG }); e.receiveShadow = false; }; ln(t.x0, x1, t.z0, t.z0 + .5); ln(t.x0, x1, t.z1 - .5, t.z1); ln(t.x0, t.x0 + .5, t.z0, t.z1); ln(x1 - .5, x1, t.z0, t.z1);
      const s = canv(1024, 512), [x, y, z, ry] = t.sign, e = add(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: s.t }), x, y, z, { r: [0, ry, 0], cast: false, to: cityG }); e.receiveShadow = false; add(box(11.6, 6.1, .3), dark, x - Math.sin(ry) * .22, y, z - Math.cos(ry) * .22, { r: [0, ry, 0], to: cityG }); signs.push(s);
      const bb = new THREE.Group(); mk(bb, box(1.5, .8, .5), dark, 0, .42, 0); for (const q of [-1, 1]) { mk(bb, cyl(.27, .27, .06, 18), steel, q * .42, .42, .26, [Math.PI / 2, 0, 0]); mk(bb, cyl(.13, .13, .08, 12), red, q * .42, .42, .27, [Math.PI / 2, 0, 0]); } mk(bb, box(.34, .2, .04), fanM, 0, .56, .26); mk(bb, new THREE.TorusGeometry(.5, .04, 6, 18, Math.PI), steel, 0, .82, 0); bb.position.set(t.at[0], 0, t.at[1]); bb.rotation.y = t.at[2]; cityG.add(bb); boombox.push(bb); });
    // Big Wheat: a big rat in a puffer jacket and very big boots
    { const g = new THREE.Group(), f = mat('#7a5a44'), pk = mat('#e9a0a0'), jk = mat('#2b2833'), jn = mat('#3a5688'), gd = mat('#f2c230'), P = (geo, m, x, y, z, r, s, to = g) => mk(to, geo, m, x, y, z, r, s);
      for (const s of [-1, 1]) { bootOn(g, s * .3, 0, 0, 1.55); P(cyl(.24, .27, .75, 14), jn, s * .28, .95, 0); P(new THREE.TorusGeometry(.25, .07, 8, 18), jn, s * .29, .66, 0, [Math.PI / 2, 0, 0]); }
      const top = new THREE.Group(); top.position.y = 1.25; g.add(top); [[.56, .1], [.63, .38], [.64, .66], [.55, .92]].forEach(([r, y]) => P(new THREE.TorusGeometry(r * .62, .24, 10, 24), jk, 0, y, 0, [Math.PI / 2, 0, 0], [1.05, .95, 1], top)); P(cyl(.45, .45, 1, 18), jk, 0, .5, 0, null, null, top); P(box(.05, 1, .05), gd, 0, .5, .62, null, null, top);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, k = (1 + Math.cos(a)) / 2; P(new THREE.SphereGeometry(.055, 8, 6), gd, Math.sin(a) * .42, 1.12 - k * .42, Math.cos(a) * .46 + k * .22, null, null, top); } P(cyl(.17, .17, .06, 20), gd, 0, .62, .72, [Math.PI / 2, 0, 0], null, top);
      const hd = new THREE.Group(); hd.position.y = 1.42; top.add(hd); const H1 = (...a) => { const o = a.slice(0, 7); while (o.length < 7) o.push(null); return P(...o, hd); }; H1(new THREE.SphereGeometry(.42, 18, 14), f, 0, .1, 0); H1(new THREE.ConeGeometry(.3, .7, 14), f, 0, .02, .5, [Math.PI / 2, 0, 0]); H1(new THREE.SphereGeometry(.11, 10, 8), pk, 0, .02, .86); for (const s of [-1, 1]) { H1(cyl(.32, .32, .07, 18), f, s * .42, .42, -.05, [Math.PI / 2, 0, 0]); H1(cyl(.21, .21, .04, 18), pk, s * .42, .42, 0, [Math.PI / 2, 0, 0]); H1(new THREE.SphereGeometry(.1, 10, 8), white, s * .19, .2, .35); H1(new THREE.SphereGeometry(.055, 8, 6), blk, s * .19, .19, .44); H1(box(.22, .05, .05), blk, s * .19, .31, .4, [0, 0, s * -.25]); } H1(new THREE.TorusGeometry(.39, .09, 8, 24), red, 0, .33, -.03, [Math.PI / 2, 0, 0]); H1(new THREE.SphereGeometry(.41, 18, 10, 0, TAU, 0, Math.PI / 2), red, 0, .33, -.03, null, [1, .95, 1]); H1(box(.05, .05, .02), gd, .08, -.12, .7);
      const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .62, .95, 0); top.add(a); P(new THREE.CapsuleGeometry(.2, .45, 4, 10), jk, 0, -.3, 0, null, null, a); P(new THREE.SphereGeometry(.17, 10, 8), pk, 0, -.72, 0, null, null, a); a.rotation.set(-.75, 0, s * -.55); return a; }); const tl = new THREE.Group(); tl.position.set(0, 1.05, -.4); g.add(tl); for (let i = 0; i < 6; i++) P(new THREE.CapsuleGeometry(.07 - i * .007, .2, 3, 6), pk, Math.sin(i * .7) * .12, -i * .11, -.1 - i * .19, [1.1, 0, 0], null, tl);
      g.scale.setScalar(1.12); cityG.add(g); wheat = { g, top, hd, arms, lids: makeLids(hd, f, [[-.19, .2, .35], [.19, .2, .35]], .1, 1.52) }; }
    marker = new THREE.Group(); { const c = mk(marker, new THREE.ConeGeometry(.55, 1, 4), fanM, 0, 0, 0, [Math.PI, 0, 0]); c.castShadow = false; mk(marker, new THREE.ConeGeometry(.72, 1.3, 4), new THREE.MeshBasicMaterial({ color: '#23202b', side: THREE.BackSide }), 0, .02, 0, [Math.PI, 0, 0]).castShadow = false; } cityG.add(marker);
    // Gouda the Timewise: an old white-whiskered rat in a starry robe, with three gems circling his staff
    { const g = new THREE.Group(), f = mat('#b9b2a6'), pk = mat('#e9a0a0'), rb = mat('#4b3aa8'), rd = mat('#36297f'), gd = mat('#f2c230'), wh = mat('#fbf7ee'), wd = mat('#7a4a2b'), P = (geo, m, x, y, z, r, s, to = g) => mk(to, geo, m, x, y, z, r, s), star = (x, y, z, ry, k, to = g, rx = 0) => P(flat(starPts(k), .03), gd, x, y, z, [rx, ry, 0], null, to);
      P(cyl(.3, .78, 1.65, 22), rb, 0, .84, 0); P(cyl(.79, .82, .12, 22), gd, 0, .08, 0); P(new THREE.TorusGeometry(.44, .06, 8, 24), gd, 0, 1.12, 0, [Math.PI / 2, 0, 0]); for (const [a, y, k] of [[.5, .55, .12], [-.6, .75, .1], [1.7, .6, .13], [2.7, .8, .11], [3.7, .5, .13], [4.6, .75, .1]]) { const r = .79 - y * .28; star(Math.sin(a) * r, y, Math.cos(a) * r, a, k); }
      P(cyl(.36, .46, .2, 20), rd, 0, 1.62, 0); const hd = new THREE.Group(); hd.position.y = 1.9; g.add(hd); const H1 = (geo, m, x, y, z, r, s) => P(geo, m, x, y, z, r, s, hd);
      H1(new THREE.SphereGeometry(.4, 18, 14), f, 0, .06, 0); H1(new THREE.ConeGeometry(.26, .62, 14), f, 0, .02, .46, [Math.PI / 2, 0, 0]); H1(new THREE.SphereGeometry(.1, 10, 8), pk, 0, .02, .78);
      for (const s of [-1, 1]) { H1(cyl(.3, .3, .07, 18), f, s * .44, .3, -.05, [Math.PI / 2, 0, 0]); H1(cyl(.2, .2, .04, 18), pk, s * .44, .3, 0, [Math.PI / 2, 0, 0]); H1(new THREE.SphereGeometry(.095, 10, 8), white, s * .18, .16, .33); H1(new THREE.SphereGeometry(.05, 8, 6), blk, s * .18, .15, .42); H1(new THREE.CapsuleGeometry(.05, .17, 3, 8), wh, s * .19, .3, .36, [0, 0, s * 1.25]); H1(new THREE.TorusGeometry(.12, .02, 6, 18), gd, s * .18, .15, .44); H1(new THREE.CapsuleGeometry(.045, .3, 3, 8), wh, s * .24, -.1, .56, [.3, 0, s * .9]); }
      H1(new THREE.ConeGeometry(.27, 1, 14), wh, 0, -.55, .36, [Math.PI - .12, 0, 0]); H1(cyl(.68, .72, .05, 28), rb, 0, .37, -.03); H1(cyl(.22, .42, .55, 20), rb, 0, .66, -.04); H1(new THREE.ConeGeometry(.225, .62, 18), rb, 0, 1.17, -.14, [-.4, 0, 0]); H1(cyl(.4, .43, .1, 20), gd, 0, .45, -.03); star(.03, .72, .3, 0, .1, hd, -.3); star(-.3, .64, -.04, -1.5, .09, hd); star(.29, .76, -.06, 1.5, .08, hd); star(0, .66, -.38, Math.PI, .11, hd);
      const staff = new THREE.Group(); staff.position.set(.86, 0, .38); g.add(staff); P(cyl(.05, .065, 2.5, 10), wd, 0, 1.25, 0, null, null, staff); for (const s of [0, Math.PI]) P(new THREE.ConeGeometry(.2, .3, 16), mat('#9fdcf0'), 0, s ? 2.66 : 2.94, 0, [s ? 0 : Math.PI, 0, 0], null, staff); for (const y of [2.5, 3.1]) P(cyl(.25, .25, .06, 18), gd, 0, y, 0, null, null, staff); for (const a of [0, 2.1, 4.2]) P(cyl(.02, .02, .6, 6), gd, Math.sin(a) * .22, 2.8, Math.cos(a) * .22, null, null, staff);
      P(new THREE.CapsuleGeometry(.17, .5, 4, 10), rb, .56, 1.32, .16, [-.5, 0, .95]); P(new THREE.SphereGeometry(.14, 10, 8), pk, .84, 1.24, .36); const arm = new THREE.Group(); arm.position.set(-.38, 1.5, .05); g.add(arm); P(new THREE.CapsuleGeometry(.17, .45, 4, 10), rb, 0, -.26, 0, null, null, arm); P(new THREE.SphereGeometry(.14, 10, 8), pk, 0, -.62, 0, null, null, arm);
      const orb = POWERS.map(k => { const m = makeGem(k); m.scale.setScalar(.42); m.traverse(e => e.castShadow = false); g.add(m); return m; }); const mk2 = marker.clone(); cityG.add(mk2); g.position.set(WIZ.at[0], 0, WIZ.at[1]); cityG.add(g); wizard = { g, hd, arm, orb, mark: mk2, lids: makeLids(hd, f, [[-.18, .16, .33], [.18, .16, .33]], .095, 1.5) }; }
    // pizza slices
    sliceM = SLICES.map(s => { const g = new THREE.Group(); sliceOn(g, 1.15); const rim = mk(g, new THREE.ExtrudeGeometry(new THREE.Shape([[-.95, .95], [.95, .95], [0, -1.1]].map(v => new THREE.Vector2(...v))), { depth: .34, bevelEnabled: false }), haloMat, 0, 0, -.17); rim.castShadow = false; g.position.set(s.x, s.y, s.z); cityG.add(g); return g; });
    copM = COPS.map((c, i) => { const o = catOf({ z: c.p[1] }, i, 1); return o; });
    const V2 = { gemM: GEMS.map(gemOf), cheeseM: CHEESE.map(cheeseOf), cats: CATS.map((c, i) => catOf(c, i)), traps: TRAPS.map(trapOf), live }; grp = G0; live = L0; world = world0; return Object.assign(V2, { steam, wat });
  };
  const cityOwn = () => TURFS.forEach((t, i) => { const mine = story.own[t.id], { c, w, h } = signs[i], boss = mine ? (RATS[who].name.trim() || 'Skate Rat').toUpperCase() : 'BIG WHEAT', bg = mine ? '#0f8a8a' : '#c9782f'; paintM[i].color.set(mine ? '#0f8a8a' : '#d98a3a'); boombox[i].visible = !!mine;
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff6e4'; c.lineWidth = 16; c.strokeRect(20, 20, w - 40, h - 40); words(c, t.name.toUpperCase(), w / 2, 110, 900, 84, '#fff6e4'); words(c, boss, w / 2, 262, 900, 150, '#ffc21a', -.04); words(c, `${mine ? 'TOP SCORE' : 'SCORE TO BEAT'} ${fmt(mine || t.goal)}`, w / 2, 418, 860, 66, '#fff6e4'); signs[i].t.needsUpdate = true; });
//@include cleveland-look.js
  let sets = null, mapNow = 'drain', ownKey = '';
  function useMap() {
    if (mapNow === MAP) return; sets ||= { drain: { gemM, cheeseM, cats, traps, live } }; const had = !!sets[MAP]; if (MAP === 'city' && !sets.city) sets.city = buildCity(); if (MAP === 'boss' && !sets.boss) sets.boss = buildBoss(); if (inPlace() && !sets[MAP]) sets[MAP] = buildPlace(MAP); if (!had) { const q = sets[MAP]; for (const o of [...q.gemM, ...q.cheeseM, ...(q.find || []), ...(MAP === 'city' ? [...sliceM, marker] : [])]) keepAll(o); if (gfx.low) finer(); }
    mapNow = MAP; ({ gemM, cheeseM, cats, traps, live } = sets[MAP]); drainG.visible = MAP === 'drain'; if (cityG) cityG.visible = MAP === 'city'; for (const k in placeG) placeG[k].visible = k === MAP; ownKey = ''; bossMood();
  }
  function fiveFx(n) { rig.five(n); const k = n === 5 ? 1 : n === 10 ? 2 : n === 20 ? 3 : 0; punch = .6 + k * .3; if (!calm && k) shake = Math.max(shake, .15 + k * .12); }
  /* ---------- the boss hill ---------- */
  let bossG = null, mitt = null, bossS = null, moodNow = '', bD = 12.5; const skyDay = sky.material.map, fogDay = scene.fog.color.clone(), fogDusk = new THREE.Color('#ee9a7c'), hemi = scene.children.find(e => e.isHemisphereLight), sunDay = sun.color.clone(); let skyDusk = null;
  function bossMood() {
    if (moodNow === MAP) return; moodNow = MAP; const b = inBoss(); if (b && !skyDusk) skyDusk = tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2c2766'); q.addColorStop(.2, '#6b3f96'); q.addColorStop(.36, '#d85888'); q.addColorStop(.47, '#ffb070'); q.addColorStop(.53, '#ee9a7c'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    sky.material.map = b ? skyDusk : skyDay; scene.fog.color.copy(b ? fogDusk : fogDay); scene.fog.near = b ? 70 : 60; scene.fog.far = b ? 175 : 165; hemi.intensity = b ? 1.6 : 1.5; sun.color.set(b ? '#ffd9b8' : '#ffe2b0'); if (bossG) bossG.visible = b;
    const m = MAPS[MAP].mood; if (m) { sky.material.map = m.map ||= tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [t, c] of m.sky) q.addColorStop(t, c); g.fillStyle = q; g.fillRect(0, 0, w, h); }); scene.fog.color.set(m.fog); scene.fog.near = m.near; scene.fog.far = m.far; hemi.intensity = m.hemi; sun.color.set(m.sun); }
  }
  const tiltM = new THREE.Matrix4(), tiltI = new THREE.Matrix4(), atV = new V();
  // the rules know a flat street; only the finished picture is slanted, uprights stay upright
  function tiltOn(z0) { const k = BSLOPE; tiltM.set(1, 0, 0, 0, 0, 1, -k, k * z0, 0, 0, 1, 0, 0, 0, 0, 1); tiltI.set(1, 0, 0, 0, 0, 1, k, -k * z0, 0, 0, 1, 0, 0, 0, 0, 1); scene.matrixAutoUpdate = false; scene.matrix.copy(tiltM); scene.matrixWorldNeedsUpdate = true; for (const o of [cam, sky]) { o.updateMatrix(); o.matrixAutoUpdate = false; o.matrix.premultiply(tiltI); o.matrixWorldNeedsUpdate = true; } }
  function tiltOff() { scene.matrix.identity(); scene.matrixWorld.identity(); scene.matrixAutoUpdate = cam.matrixAutoUpdate = sky.matrixAutoUpdate = true; scene.matrixWorldNeedsUpdate = true; }
  const bossAt = (x, y, z) => { atV.set(x, y - (z - S.p.z) * BSLOPE, z).project(cam); return [(atV.x + 1) / 2, (1 - atV.y) / 2, atV.z]; };
  const fuse = (l, m) => { const P = [], N = [], K = [], c = new THREE.Color(); for (const [g0, color, x = 0, y = 0, z = 0, r, s] of l) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new V(...(s || [1, 1, 1])))); c.set(color); const a = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { P.push(a[i], a[i + 1], a[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); K.push(c.r, c.g, c.b); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const e = new THREE.Mesh(o, m); e.castShadow = e.receiveShadow = true; return e; };
  function buildMitt() { // Big Mittens: about 14 metres of cat-shaped police robot
    const g = new THREE.Group(), body = mat('#8793ad'), lite = mat('#b9c3d6'), dk = mat('#3b3644'), blue = mat('#23418f'), navy = mat('#1b2b5e'), gold = mat('#f2c230'), teeth = mat('#fff6e4'), pad = mat('#ff8fa6'), redB = new THREE.MeshBasicMaterial({ color: '#ff2d2d' }), bluB = new THREE.MeshBasicMaterial({ color: '#2d7bff' }), eyeM = new THREE.MeshBasicMaterial({ color: '#ffe11a' }), pupM = new THREE.MeshBasicMaterial({ color: '#ff2413' }), ball = (r, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b), tint = [body, lite, blue, navy, pad];
    const all = new THREE.Group(); g.add(all); const trunk = new THREE.Group(); trunk.position.y = 6.4; all.add(trunk);
    mk(trunk, ball(1), blue, 0, 0, 0, null, [3.5, 3.4, 2.8]); mk(trunk, ball(1), lite, 0, -.9, .55, null, [2.5, 2.4, 2.5]); mk(trunk, new THREE.TorusGeometry(3.05, .3, 8, 40), dk, 0, -1.9, 0, [Math.PI / 2, 0, 0], [1, .82, 1]); mk(trunk, box(1.1, .8, .3), gold, 0, -1.9, 2.55);
    mk(trunk, flat(starPts(.8), .2), gold, -1.5, 1.15, 2.3, [-.35, -.5, 0]); mk(trunk, cyl(.32, .32, .3), blue, -1.52, 1.17, 2.42, [Math.PI / 2 - .35, 0, .5]); for (const y of [.55, -.35]) mk(trunk, ball(.18, 10, 8), gold, 0, 1.7 + y, 2.55 - y * .2);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1), new THREE.MeshBasicMaterial({ map: tex(256, 128, (c, w, h) => { c.fillStyle = '#1b2b5e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c230'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); words(c, 'CAT', w / 2, 40, 210, 52, '#fff6e4'); words(c, 'POLICE', w / 2, 90, 210, 46, '#ffc21a'); }) })); plate.position.set(1.45, 1.15, 2.62); plate.rotation.set(-.3, .5, .1); trunk.add(plate);
    const key = new THREE.Group(); key.position.set(0, .8, -2.7); trunk.add(key); mk(key, cyl(.28, .28, 1.5), gold, 0, 0, -.6, [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) mk(key, new THREE.TorusGeometry(1, .3, 10, 24), gold, s * 1.15, 0, -1.4);
    const tail = []; { let to = new THREE.Group(); to.position.set(0, -1.6, -2.4); trunk.add(to); for (let i = 0; i < 8; i++) { const n = new THREE.Group(); n.position.set(0, i ? .95 : 0, 0); mk(n, new THREE.CapsuleGeometry(.42 - i * .025, .8, 4, 12), i % 2 ? body : lite, 0, .45, 0); to.add(n); to = n; tail.push(n); } }
    // head
    const hd = new THREE.Group(); hd.position.set(0, 4.3, .5); trunk.add(hd); mk(hd, ball(1, 30, 22), body, 0, 0, 0, null, [3.05, 2.45, 2.5]); mk(hd, ball(1), lite, 0, -.75, 1.35, null, [1.75, 1.1, 1.45]); mk(hd, ball(.36, 14, 10), pad, 0, -.25, 2.72, null, [1.25, .8, .8]);
    for (const s of [-1, 1]) { const ear = mk(hd, new THREE.ConeGeometry(1, 2, 4), body, s * 1.95, 2, -.1, [0, Math.PI / 4, 0]); ear.rotation.z = s * -.32; const inn = mk(hd, new THREE.ConeGeometry(.62, 1.4, 4), pad, s * 1.95, 1.95, .33, [0, Math.PI / 4, 0]); inn.rotation.z = s * -.32; for (const k of [-.22, .02, .26]) mk(hd, box(2.1, .07, .07), dk, s * 2.6, -.75 + k, 1.75, [0, s * -.25, s * k * .9]); }
    const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 1.15, .45, 2.08); e.rotation.set(-.12, s * .38, 0); hd.add(e); mk(e, cyl(.86, .86, .2, 28), dk, 0, 0, 0, [Math.PI / 2, 0, 0]); const q = mk(e, cyl(.72, .72, .24, 28), eyeM, 0, 0, .03, [Math.PI / 2, 0, 0]), u = mk(e, ball(.3, 12, 10), pupM, 0, 0, .15, null, [.5, 1.7, .25]); q.castShadow = u.castShadow = false; const lid = mk(e, box(1.9, .42, .5), dk, 0, .66, .1, [0, 0, s * .38]); return { e, u, lid }; });
    const jaw = new THREE.Group(); jaw.position.set(0, -1.25, .7); hd.add(jaw); mk(jaw, ball(1), lite, 0, -.25, .75, null, [1.5, .62, 1.3]); for (const x of [-.75, -.25, .25, .75]) mk(jaw, new THREE.ConeGeometry(.17, .5, 8), teeth, x, .22, 1.5 - Math.abs(x) * .25); for (const x of [-.95, .95]) mk(hd, new THREE.ConeGeometry(.24, .85, 8), teeth, x, -1.55, 2.05, [Math.PI, 0, 0]); const mouth = mk(hd, ball(1), dk, 0, -1.35, 1.15, null, [1.3, .55, 1.1]);
    mk(hd, cyl(2.5, 2, 1, 30), navy, 0, 2.55, 0); mk(hd, cyl(2.03, 2.1, .5, 30), dk, 0, 2, .05); mk(hd, cyl(1.5, 1.5, .18, 28), dk, 0, 1.85, 1.2, [.22, 0, 0], [1.25, 1, 1]); mk(hd, flat(starPts(.55), .16), gold, 0, 2.55, 2.28, [-.2, 0, 0]);
    const lamps = [mk(hd, ball(.55, 16, 12), redB, 1.1, 3.3, 0), mk(hd, ball(.55, 16, 12), bluB, -1.1, 3.3, 0)]; mk(hd, box(3.4, .2, .9), dk, 0, 3.05, 0); lamps.forEach(l => { l.castShadow = false; });
    // legs and arms: a piston from the joint to a big soft paw
    const strut = (m, w) => { const e = mk(all, cyl(w, w, 1, 14), m, 0, 0, 0); return e; }, paw = (to, k, m) => { const q = new THREE.Group(); q.scale.setScalar(k); to.add(q); mk(q, ball(1), m, 0, .15, 0, null, [1.05, .85, 1.25]); for (const x of [-.55, 0, .55]) { mk(q, ball(.42, 14, 10), m, x, -.05, 1.05); mk(q, new THREE.ConeGeometry(.12, .42, 8), teeth, x, -.16, 1.5, [Math.PI / 2, 0, 0]); } mk(q, new THREE.TorusGeometry(.72, .2, 8, 24), blue, 0, .8, -.05, [Math.PI / 2, 0, 0]); return q; };
    const legs = [-1, 1].map(s => ({ s, up: strut(body, .72), foot: paw(all, 1.75, lite) })), arms = [-1, 1].map(s => ({ s, up: strut(blue, .78), ball: mk(all, ball(1.15), blue, 0, 0, 0), paw: paw(all, 1.55, lite) }));
    // searchlights out of the eyes
    const beamG = new THREE.ConeGeometry(4.2, 34, 24, 1, true); beamG.translate(0, -17, 0); const beamM = new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, fog: false }), beams = [-1, 1].map(s => { const e = new THREE.Mesh(beamG, beamM); e.position.set(s * 1.15, .45, 2.3); e.rotation.set(-Math.PI / 2 + .34, 0, s * .06); hd.add(e); return e; });
    return { g, all, trunk, hd, jaw, mouth, eyes, eyeM, pupM, lamps, legs, arms, key, tail, tint, beams, beamM, pw: [new V(), new V()] };
  }
  const sA = new V(), sB = new V(), sC = new V(), sUp = new V(0, 1, 0), strutTo = (e, a, b) => { sC.subVectors(b, a); const l = sC.length() || .01; e.position.copy(a).add(b).multiplyScalar(.5); e.scale.y = l; e.quaternion.setFromUnitVectors(sUp, sC.divideScalar(l)); };
  function buildBoss() {
    bossG = new THREE.Group(); scene.add(bossG); const G0 = grp, L0 = live; grp = bossG; live = []; const vtx = mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), glow = new THREE.MeshBasicMaterial({ vertexColors: true }), Z0 = -130, Z1 = BFIN + 120, K = BSLOPE;
    const buf = {}, C = new THREE.Color(), quad = (key, P, color = '#ffffff', uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => { const o = buf[key + '|' + Math.floor((P[0][2] + P[2][2]) / 160)] ||= { P: [], N: [], U: [], C: [] }, [a, b, c, d] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; C.set(color); for (const i of [0, 1, 2, 0, 2, 3]) { o.P.push(...P[i]); o.N.push(n[0] / l, n[1] / l, n[2] / l); o.U.push(...uv[i]); o.C.push(C.r, C.g, C.b); } };
    const flatQ = (key, x0, x1, z0, z1, y, color, us = 1) => quad(key, [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], color, [[x0 / us, z1 / us], [x1 / us, z1 / us], [x1 / us, z0 / us], [x0 / us, z0 / us]]);
    const speck = (g, w, h, base, cols, n, q) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = .5; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * q, 1 + Math.random() * q); } g.globalAlpha = 1; };
    const facade = (wall, trim, arch) => tex(512, 512, (g, w, h) => { speck(g, w, h, wall, ['#00000020', '#ffffff28'], 800, 5); g.fillStyle = '#00000014'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2); for (let j = 0; j < 4; j++) { g.fillStyle = trim; g.fillRect(0, j * 128 + 116, w, 9); for (let i = 0; i < 4; i++) { const x = i * 128 + 34, y = j * 128 + 18, lit = (i * 5 + j * 3 + (arch ? 1 : 0)) % 4 < 2; g.fillStyle = trim; g.beginPath(); g.roundRect(x - 7, y - 7, 74, 98, arch ? [36, 36, 0, 0] : 4); g.fill(); g.fillStyle = lit ? '#ffe08a' : '#4a4a72'; g.beginPath(); g.roundRect(x, y, 60, 84, arch ? [30, 30, 0, 0] : 2); g.fill(); g.fillStyle = trim; g.fillRect(x, y + 42, 60, 6); g.fillRect(x + 27, y, 6, 84); if (lit && (i + j) % 3 === 0) { g.fillStyle = '#4a3b52'; g.beginPath(); g.arc(x + 44, y + 66, 9, 0, 7); g.moveTo(x + 36, y + 60); g.lineTo(x + 38, y + 48); g.lineTo(x + 44, y + 58); g.lineTo(x + 50, y + 48); g.lineTo(x + 52, y + 60); g.fill(); g.fillRect(x + 34, y + 72, 20, 14); } } } });
    const shops = tex(1024, 256, (g, w, h) => { g.fillStyle = '#54455c'; g.fillRect(0, 0, w, h); const nm = ['CHEESE', 'DECKS', 'PIZZA', 'FISH', 'YARN', 'KICKS', 'DELI', 'BREW'], cs = ['#ee4b2b', '#0f8a8a', '#ffc21a', '#1f6fe0', '#d85888']; for (let i = 0; i < 8; i++) { const x = i * 128, c = cs[(i * 3) % 5]; g.fillStyle = '#ffe9a8'; g.fillRect(x + 8, 92, 72, 140); g.fillStyle = '#7fb8c9'; g.fillRect(x + 86, 92, 34, 164); g.fillStyle = c; g.fillRect(x + 4, 12, 120, 44); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff6e4' : c; g.fillRect(x + 4 + k * 20, 56, 20, 26); g.beginPath(); g.arc(x + 14 + k * 20, 82, 10, 0, Math.PI); g.fill(); } words(g, nm[i], x + 64, 35, 104, 28, c === '#ffc21a' ? '#23202b' : '#fff6e4'); } });
    const M = (map, o = {}) => mat('#ffffff', { map, vertexColors: true, ...o }), mats = { plain: vtx, glow, road: M(tex(512, 512, (g, w, h) => speck(g, w, h, '#75697f', ['#695d74', '#84788e', '#5f5469'], 3000, 4))), walk: M(tex(256, 256, (g, w, h) => { speck(g, w, h, '#d6c4b8', ['#c8b5a8', '#e4d4c8'], 700, 3); g.strokeStyle = '#a8968f'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); })), f0: M(facade('#c4574a', '#f7e2c0')), f1: M(facade('#e0a04e', '#8a4a3a', 1)), f2: M(facade('#5f8f9a', '#f4ead2')), f3: M(facade('#a86a94', '#ffe3c4', 1)), f4: M(facade('#d8c09a', '#8c5a5a')), shop: M(shops) };
    const list = {}, put2 = (e, z, g = 'plain') => (list[g + '|' + Math.floor(z / 80)] ||= []).push(e), pb = (x, y, z, w, h, d, c, g) => put2([box(w, h, d), c, x, y, z], z, g);
    // road, kerbs, sidewalks and lane marks
    for (let z = Z0; z < Z1; z += 40) { flatQ('road', -10.4, 10.4, z, z + 40, 0, '#ffffff', 9); for (const s of [-1, 1]) { const a = Math.min(s * 10.4, s * 15), b = Math.max(s * 10.4, s * 15); flatQ('walk', a, b, z, z + 40, .22, '#ffffff', 2.3); quad('plain', s > 0 ? [[10.4, 0, z], [10.4, 0, z + 40], [10.4, .22, z + 40], [10.4, .22, z]] : [[-10.4, 0, z + 40], [-10.4, 0, z], [-10.4, .22, z], [-10.4, .22, z + 40]], '#f0d9b8'); } }
    for (let z = Z0; z < Z1; z += 9) for (const x of [-6, -2, 2, 6]) flatQ('plain', x - .08, x + .08, z, z + 3.6, .02, '#d9cfd6');
    // painted warnings lead up to everything in the way: yellow is jump, red is go round, blue is a ramp, green is a rail
    const road = new THREE.Color('#75697f'), warn = (x, z, col, len, w, arrow) => { for (let d = 1.6; d < len; d += 2.6) { const c = '#' + new THREE.Color(col).lerp(road, clamp(d / len, 0, 1) ** 1.6 * .8).getHexString(), a = z - d, t = arrow ? 1.1 : 0; quad('plain', [[x - w, .035, a - t], [x, .035, a], [x, .035, a - 1.1], [x - w, .035, a - 1.1 - t]], c); quad('plain', [[x, .035, a], [x + w, .035, a - t], [x + w, .035, a - 1.1 - t], [x, .035, a - 1.1]], c); } };
    for (const o of BWARN) { const near = BWARN.some(q => q !== o && Math.abs(q.x - o.x) < 1 && q.z < o.z && q.z > o.z - 24 && q.k !== 'slow' && q.k !== 'pause' && q.k !== 'forward' && q.k !== 'cheese'); if (near && o.k === 'block') continue; if (o.k === 'jump') { const cone = BOBS.find(q => q.x === o.x && Math.abs(q.z - o.z) < 1.2 && (q.k === 'cone' || q.k === 'crate')); if (!cone) warn(o.x, o.z - .4, '#ffc21a', 24, 1.5, 1); } else if (o.k === 'block') warn(o.x, o.z - .4, '#f0402c', 24, 1.5, 0); else if (o.k === 'ramp') warn(o.x, o.z, '#2f9bff', 18, 1.5, 1); else if (o.k === 'rail') warn(o.x, o.z, '#3fdc8a', 18, .7, 1); }
    // houses with level floors, stepping down the hill
    const TINT = ['#ffffff', '#ffe6d8', '#f3e4ff', '#fff0d0', '#dff0f4']; let hs = 5; const hr = () => (hs = hs * 16807 % 2147483647) / 2147483647;
    for (const s of [-1, 1]) for (let z = Z0; z < Z1 - 20;) {
      const d = 12 + hr() * 9, z1 = z + d, zc = z + d / 2, h = 9 + Math.floor(hr() * 5) * 4, f = 'f' + Math.floor(hr() * 5), X = s * 15, X2 = s * 30, tint = TINT[Math.floor(hr() * 5)], up = q => K * (q - zc), y0 = -5, P = (x, y, q) => [x, y + up(q), q], u = d / 16, v0 = y0 / 16, v1 = h / 16;
      if (Math.floor(z / 230) !== Math.floor((z - d) / 230) && z > 0) { flatQ('road', Math.min(X, X * 6), Math.max(X, X * 6), z, z + 13, .01, '#ffffff', 9); for (let i = 0; i < 8; i++) flatQ('plain', s * (10.8 + i * .55), s * (11.1 + i * .55), z + 1, z + 12, .24, '#fff6e4'); z += 13; continue; } // a side street
      const street = s > 0 ? [P(X, y0, z), P(X, y0, z1), P(X, h, z1), P(X, h, z)] : [P(X, y0, z1), P(X, y0, z), P(X, h, z), P(X, h, z1)]; quad(f, street, tint, [[0, v0], [u, v0], [u, v1], [0, v1]]);
      const a = Math.min(X, X2), b = Math.max(X, X2); quad(f, [P(a, y0, z1), P(b, y0, z1), P(b, h, z1), P(a, h, z1)], tint, [[0, v0], [15 / 16, v0], [15 / 16, v1], [0, v1]]); quad('plain', [P(a, h, z1), P(b, h, z1), P(b, h, z), P(a, h, z)], '#6d5a72');
      const xs = X - s * .14, k0 = Math.floor(hr() * 8) / 8, sh = [P(xs, .4, z + .3), P(xs, .4, z1 - .3), P(xs, 4.3, z1 - .3), P(xs, 4.3, z + .3)]; quad('shop', s < 0 ? [sh[1], sh[0], sh[3], sh[2]] : sh, '#ffffff', [[k0, 0], [k0 + d / 32, 0], [k0 + d / 32, 1], [k0, 1]]);
      { const bar = (q0, q1, y, t, o, c) => { const A = X - s * o, lo = Math.min(A, X), hi = Math.max(A, X), e = s > 0 ? [[A, q1], [A, q0]] : [[A, q0], [A, q1]]; quad('plain', [P(A, y, e[0][1]), P(A, y, e[1][1]), P(A, y + t, e[1][1]), P(A, y + t, e[0][1])], c); quad('plain', [P(lo, y + t, q1), P(hi, y + t, q1), P(hi, y + t, q0), P(lo, y + t, q0)], '#fff6e4'); quad('plain', [P(lo, y, q0), P(hi, y, q0), P(hi, y, q1), P(lo, y, q1)], '#7a5f66'); quad('plain', [P(lo, y, q0), P(lo, y + t, q0), P(hi, y + t, q0), P(hi, y, q0)], c); }, tc = f === 'f4' || f === 'f1' ? '#9c6a62' : '#f4e2c6';
        for (let y = 4; y < h - 2; y += 4) for (let i = 0; i * 4 + 3.2 < d; i++) { const q = s > 0 ? z + 2 + i * 4 : z1 - 2 - i * 4; if (y > 4) bar(q - 1.15, q + 1.15, y + .46, .16, .2, tc); bar(q - 1.1, q + 1.1, y + 3.62, .14, .12, tc); } for (let i = 0, n = Math.floor(d / 1.5); i < n; i++) { const q = z + (i + .5) * d / n; bar(q - .18, q + .18, h - .45, .45, .36, tc); }
        const k0 = ['#ee4b2b', '#0f8a8a', '#1f6fe0', '#d85888'][Math.floor(Math.abs(z)) % 4], m = Math.round((d - .8) / .7), A = X - s * 1, B = X - s * .16; for (let i = 0; i < m; i++) { const a = z + .4 + i * (d - .8) / m, b = a + (d - .8) / m, c = i % 2 ? '#fff6e4' : k0; quad('plain', s > 0 ? [P(A, 2.75, b), P(A, 2.75, a), P(B, 3.2, a), P(B, 3.2, b)] : [P(A, 2.75, a), P(A, 2.75, b), P(B, 3.2, b), P(B, 3.2, a)], c); quad('plain', s > 0 ? [P(A, 2.5, b), P(A, 2.5, a), P(A, 2.75, a), P(A, 2.75, b)] : [P(A, 2.5, a), P(A, 2.5, b), P(A, 2.75, b), P(A, 2.75, a)], c); } }
      for (const [y, t, o] of [[h, .9, .5], [4.5, .3, .35]]) { const c = f === 'f4' || f === 'f1' ? '#8c5a5a' : '#f4e2c6', A = X - s * o; quad('plain', s > 0 ? [P(A, y, z1), P(A, y, z), P(A, y + t, z), P(A, y + t, z1)] : [P(A, y, z), P(A, y, z1), P(A, y + t, z1), P(A, y + t, z)], c); quad('plain', [P(Math.min(A, X2), y, z1 + .02), P(Math.max(A, X2), y, z1 + .02), P(Math.max(A, X2), y + t, z1 + .02), P(Math.min(A, X2), y + t, z1 + .02)], c); quad('plain', [P(Math.min(A, X2), y + t, z1), P(Math.max(A, X2), y + t, z1), P(Math.max(A, X2), y + t, z), P(Math.min(A, X2), y + t, z)], c); }
      if (hr() < .4) { const x = s * 21; put2([cyl(1.5, 1.5, 2.6, 14), '#9b6a46', x, h + 3.6, zc], zc); put2([new THREE.ConeGeometry(1.8, 1.2, 14), '#4c4756', x, h + 5.5, zc], zc); for (const q of [-1, 1]) pb(x + q, h + 1.3, zc, .16, 2.4, .16, '#3b3644'); }
      z = z1;
    }
    // street lamps, hydrants, parked bins and posters
    const BH = [];
    for (let z = Z0 + 8, i = 0; z < Z1; z += 27, i++) for (const s of [-1, 1]) { const q = z + (s > 0 ? 0 : 13); put2([cyl(.09, .15, 6.4, 8), '#2f5a4e', s * 11.2, 3.3, q], q); pb(s * 10.3, 6.4, q, 2, .12, .12, '#2f5a4e'); put2([new THREE.SphereGeometry(.36, 12, 10), '#fff3b0', s * 9.5, 6.2, q], q, 'glow'); if (i % 3 === 0) { BH.push([s * 11.4, q + 5]); } else if (i % 3 === 1) { put2([cyl(.42, .34, 1, 12), '#5f7f8f', s * 12.4, .72, q + 7], q + 7); put2([cyl(.3, .48, .16, 12), '#3b3644', s * 12.4, 1.3, q + 7], q + 7); for (const y of [.5, .95]) put2([cyl(.44, .44, .06, 12), '#8fa3ad', s * 12.4, y, q + 7], q + 7); } }
    const poster = tex(256, 340, (c, w, h) => { c.fillStyle = '#f6e3b4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4a2b'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); words(c, 'WANTED', w / 2, 46, 214, 54, '#ee4b2b'); emblem(c, 'Rat skull', w / 2, 168, .86, '#8b7f86'); words(c, 'FOR CHEESE', w / 2, 278, 200, 34, '#23202b'); words(c, 'THEFT', w / 2, 312, 200, 28, '#23202b'); }), pm = new THREE.MeshBasicMaterial({ map: poster }), pg = new THREE.PlaneGeometry(3, 4); for (let z = 40, i = 0; z < BFIN; z += 95, i++) { const s = i % 2 ? 1 : -1, e = new THREE.Mesh(pg, pm); e.position.set(s * 14.5, 6.8, z); e.rotation.y = -s * (Math.PI / 2 - .5); bossG.add(e); }
    // ramps and rails
    const BK = kit(160, 0, mats), railTo = (a, b) => BK.railTrim(a, b, .12, '#ffc21a', false);
    for (const o of BSOLIDS) { const w = o.x1 - o.x0, d = o.z1 - o.z0, sh = new THREE.Shape([[0, 0], [d, 0], [d, o.h]].map(v => new THREE.Vector2(...v))), g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); BK.wedge({ ...o, up: 'z+' }, 'plain', '#2f7fd6'); g.dispose(); const an = Math.atan2(o.h, d); for (const u of [.28, .52, .76]) for (const s of [-1, 1]) put2([box(1.35, .04, .42), '#fff6e4', (o.x0 + o.x1) / 2 + s * .52, o.h * u + .07, o.z0 + d * u, [-an, s * .62, 0]], o.z0); pb((o.x0 + o.x1) / 2, o.h, o.z1 - .05, w + .1, .14, .16, '#ffc21a'); }
    for (const r of BRAILS) { const [a, b] = r.pts, m = (a[2] + b[2]) / 2; put2([cyl(.12, .12, b[2] - a[2], 10), '#ffc21a', a[0], a[1] - .05, m, [Math.PI / 2, 0, 0]], m); for (let z = a[2] + 1; z < b[2]; z += 5.6) { BK.post(a[0], 0, a[1] - .14, z); } railTo([a[0], a[1] - .05, a[2]], [b[0], b[1] - .05, b[2]]); for (const z of [a[2], b[2]]) put2([new THREE.SphereGeometry(.2, 10, 8), '#3fdc8a', a[0], a[1] - .05, z], m); }
    // the bridge at the bottom: just high enough for a rat
    { const z = BFIN + 4.6, st = '#b98d74'; for (const s of [-1, 1]) { pb(s * 13, 2, z, 5, 15, 9.4, st); for (let y = -1; y < 9; y += 2) pb(s * 13, y, z, 5.12, .14, 9.52, '#9a7058'); } pb(0, 8.3, z, 74, 2.2, 9, st); pb(0, 9.55, z, 75, .4, 10, '#f0d9b8'); pb(0, 7.2, z, 74, .4, 9.6, '#8f6852'); for (let i = 0; i < 9; i++) for (const q of [-4.55, 4.55]) pb(-8 + i * 2, 7.35, z + q, 1, .9, .12, i % 2 ? '#ffc21a' : '#23202b');
      const sg = (t, sub, bg) => new THREE.MeshBasicMaterial({ map: tex(1024, 180, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff6e4'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); words(c, t, w / 2, 70, 920, 84, '#fff6e4'); words(c, sub, w / 2, 142, 900, 40, '#ffc21a'); }) }); for (const [q, t, u, bg] of [[4.62, 'RATS ONLY', 'CLEARANCE 24 FT', '#0f6f5a'], [-4.62, 'NO GIANT CATS', 'CLEARANCE 24 FT', '#ee4b2b']]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.9), sg(t, u, bg)); e.position.set(0, 8.4, z + q * 1.01); if (q < 0) e.rotation.y = Math.PI; bossG.add(e); } for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) flatQ('plain', -10 + i * 2, -8 + i * 2, BFIN - 2 + j, BFIN - 1 + j, .03, (i + j) % 2 ? '#23202b' : '#fff6e4'); }
    for (const [x, z] of BH) BK.hydrant(x, z, .22); BK.flush(bossG);
    for (const k in buf) { const o = buf[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.C, 3)); const e = new THREE.Mesh(g, mats[k.split('|')[0]]); e.receiveShadow = true; bossG.add(e); }
    for (const k in list) { const e = fuse(list[k], mats[k.split('|')[0]]); if (k.startsWith('glow')) e.castShadow = false; bossG.add(e); }
    // things in the way
    const car = [[carBody(), '#2b2733', 0, 0, 0], [box(2.13, .5, 1.9), '#fff6e4', 0, .72, 0], ...[-1, 1].flatMap(e => [[box(2.1, .2, .18), '#aab9c0', 0, .47, e * 2.44], [box(.2, .15, .12), '#fff6e4', e * 1.02, 1.08, .95], [box(.03, .05, .2), '#aab9c0', e * 1.08, .86, .3]]), [box(1, .16, .08), '#17141d', 0, .74, 2.42], [box(.1, .5, .1), '#8fa3ad', -.5, .6, 2.6], [box(.1, .5, .1), '#8fa3ad', .5, .6, 2.6], [box(1.1, .1, .1), '#8fa3ad', 0, .82, 2.6], [box(1.84, .6, 2.5), '#fff6e4', 0, 1.26, -.15], [box(1.88, .4, 1.9), '#4a5a86', 0, 1.24, -.15], [box(1.6, .42, 2.54), '#4a5a86', 0, 1.24, -.15], [box(1.5, .14, .4), '#3b3644', 0, 1.6, -.15], ...[-1, 1].flatMap(s => [[box(.42, .2, .08), '#fff3b0', s * .75, .74, 2.44], [box(.42, .2, .08), '#ff4b3a', s * .75, .74, -2.44], ...[-1, 1].flatMap(t => [[cyl(.38, .38, .28, 14), '#17141d', s * 1, .38, t * 1.55, [0, 0, Math.PI / 2]], [cyl(.18, .18, .32, 10), '#cfd6da', s * 1, .38, t * 1.55, [0, 0, Math.PI / 2]]])]), [flat(starPts(.3), .03), '#f2c230', 1.12, .72, -.1, [0, Math.PI / 2, 0]], [flat(starPts(.3), .03), '#f2c230', -1.15, .72, -.1, [0, Math.PI / 2, 0]]];
    const bar = [...[-1, 1].flatMap(s => [[box(.1, 1.05, .1), '#fff6e4', s * 1.35, .48, .2, [.38, 0, 0]], [box(.1, 1.05, .1), '#fff6e4', s * 1.35, .48, -.2, [-.38, 0, 0]], [new THREE.SphereGeometry(.13, 10, 8), '#ff8a1f', s * 1.35, 1.1, 0]]), ...Array.from({ length: 8 }, (_, i) => [box(.43, .32, .1), i % 2 ? '#23202b' : '#ffc21a', -1.505 + i * .43, .8, 0]), ...Array.from({ length: 8 }, (_, i) => [box(.43, .2, .08), i % 2 ? '#fff6e4' : '#1f6fe0', -1.505 + i * .43, .36, 0])];
    const cone = [[box(.72, .07, .72), '#23202b', 0, .04, 0], [new THREE.ConeGeometry(.27, .85, 16), '#ff6a1a', 0, .48, 0], [cyl(.135, .185, .16, 16), '#fff6e4', 0, .5, 0], [cyl(.07, .11, .12, 16), '#fff6e4', 0, .72, 0]], crate = [[box(1.4, 1.15, 1.4), '#c98a4a', 0, .58, 0], ...[-1, 1].flatMap(s => [[box(1.5, .16, 1.5), '#8a5a2b', 0, .58 + s * .5, 0], ...[-1, 1].map(t => [box(.16, 1.16, .16), '#8a5a2b', s * .69, .58, t * .69])]), [flat([[-.42, -.24], [.42, -.24], [.42, .1], [-.42, -.02]], .06), '#ffcb1f', 0, .58, .69], [flat([[-.42, -.24], [.42, -.24], [.42, .1], [-.42, -.02]], .06), '#ffcb1f', 0, .58, -.75]];
    const hole = [[cyl(1.05, 1.05, .05, 28), '#ffc21a', 0, .03, 0], [cyl(.88, .88, .06, 28), '#0d0a12', 0, .035, 0], [cyl(.82, .82, .1, 24), '#5d5767', 1.45, .32, .1, [0, 0, .5]], [cyl(.5, .5, .11, 24), '#4a4453', 1.45, .325, .1, [0, 0, .5]]];
    const proto = { car: fuse(car, vtx), bar: fuse(bar, vtx), cone: fuse(cone, vtx), crate: fuse(crate, vtx), hole: fuse(hole, vtx) }, lampR = new THREE.MeshBasicMaterial({ color: '#ff2d2d' }), lampB = new THREE.MeshBasicMaterial({ color: '#2d7bff' });
    const obs = BOBS.map((o, i) => { const e = proto[o.k].clone(); if (o.k === 'car') for (const s of [-1, 1]) { const q = new THREE.Mesh(box(.62, .2, .36), s > 0 ? lampR : lampB); q.position.set(s * .38, 1.76, -.15); e.add(q); } e.position.set(o.x, 0, o.z); if (o.k === 'car') e.rotation.y = i % 2 ? Math.PI : 0; if (o.k === 'cone') e.rotation.y = i; e.visible = false; bossG.add(e); return e; });
    const gemM2 = BGEMS.map(gemOf), cheeseM2 = BCHEESE.map(cheeseOf), traps2 = BTRAPS.map(trapOf), cops = COPX.map((x, i) => catOf({}, i, 1));
    mitt = buildMitt(); bossG.add(mitt.g);
    // his attacks
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1), new THREE.MeshBasicMaterial({ color: '#ff1f2d', transparent: true, opacity: .4, depthWrite: false })); aim.rotation.x = -Math.PI / 2; aim.position.y = .06; bossG.add(aim);
    const ray = [0, 1].map(() => { const e = new THREE.Mesh(cyl(.22, .22, 1, 10), new THREE.MeshBasicMaterial({ color: '#ff4a5a', fog: false })), c = new THREE.Mesh(cyl(.1, .1, 1, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); e.add(c); c.scale.set(1.2, 1.002, 1.2); bossG.add(e); return e; }), hot = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff0a0', fog: false })); bossG.add(hot);
    const wave = new THREE.Group(); { const c = new THREE.Mesh(cyl(.62, .62, 21, 18), new THREE.MeshBasicMaterial({ color: '#ffe45c' })), k = new THREE.Mesh(cyl(.74, .74, 20.9, 18), new THREE.MeshBasicMaterial({ color: '#23202b', side: THREE.BackSide })); for (const e of [c, k]) { e.rotation.z = Math.PI / 2; e.scale.x = .85; wave.add(e); } } bossG.add(wave);
    const yarn = new THREE.Group(), yb = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 18), mat('#ffffff', { map: tex(256, 256, (c, w, h) => { c.fillStyle = '#ff4f8b'; c.fillRect(0, 0, w, h); c.lineWidth = 7; for (let i = 0; i < 26; i++) { c.strokeStyle = ['#ff86b1', '#c92f68', '#ffb3cd'][i % 3]; c.beginPath(); const y = i * 11 - 10; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 60 * Math.sin(i), w * .7, y - 60 * Math.sin(i * 1.7), w, y); c.stroke(); } }) })); yb.castShadow = true; yarn.add(yb); const thread = new THREE.Mesh(new THREE.PlaneGeometry(.26, 1), new THREE.MeshBasicMaterial({ color: '#ff4f8b', side: THREE.DoubleSide })); thread.rotation.x = -Math.PI / 2; bossG.add(yarn, thread);
    bossS = { obs, cops, aim, ray, hot, wave, yarn, yb, thread, lampR, lampB }; moodNow = '';
    const out = { gemM: gemM2, cheeseM: cheeseM2, cats: [], traps: traps2, live }; grp = G0; live = L0; return out;
  }
  function drawBoss(dt) {
    const p = S.p, b = S.bs, q = bossS, m = mitt, cat = has('cats'), t = b.t, flash = Math.floor(vis * 6) % 2, paused = S.pw.pause > 0, slowed = S.pw.slow > 0, gap = bossGap(), a = b.atk;
    BOBS.forEach((o, i) => { const e = q.obs[i], d = o.z - p.z; e.visible = !b.ob[i] && d > -110 && d < 24; }); q.lampR.color.set(flash ? '#ff2d2d' : '#5a1620'); q.lampB.color.set(flash ? '#16264f' : '#3d8bff');
    // the robot: heavy steps, swinging mittens, eyes on the rat
    const ph = b.ph, cr = b.crash, fall = cr ? clamp((cr - .55) / .9, 0, 1) : 0, near = clamp(1 - (gap - 4) / 14, 0, 1), grab = b.caught ? 1 : near, jumpU = a?.k === 'wave' && a.t < .75 ? a.t / .75 : -1, sq = a?.k === 'wave' && a.t >= .75 && a.t < 1.05 ? 1 - (a.t - .75) / .3 : 0, hop = jumpU >= 0 ? Math.sin(jumpU * Math.PI) * 4 : 0, mad = b.rage > 0 ? 1 : 0;
    m.g.position.set(b.x, 0, b.z); m.all.position.y = hop; m.all.rotation.set((mad ? .1 : .04) + grab * .1 - fall * fall * 1.35 + (cr && cr < .55 ? .08 : 0), 0, Math.sin(ph) * .035); m.all.scale.set(1 + sq * .08, 1 - sq * .16 - (cr && cr < .55 ? Math.sin(cr / .55 * Math.PI) * .08 : 0), cr && cr < .55 ? 1 - Math.sin(cr / .55 * Math.PI) * .3 : 1);
    m.trunk.position.set(Math.sin(ph) * .3, 6.4 + Math.abs(Math.cos(ph)) * .5 - .3, 0); m.trunk.rotation.set(0, Math.sin(ph) * .1, 0);
    m.legs.forEach(l => { const o = ph + (l.s > 0 ? 0 : Math.PI), lift = Math.max(0, Math.sin(o)) * (1.6 + mad * .5) * (cr ? 0 : 1), z = Math.cos(o) * -2.5 * (cr ? 0 : 1); l.foot.position.set(l.s * 1.9, 1.2 + lift, z + .4); l.foot.rotation.x = lift * .22; sA.set(l.s * 1.7, 4.8, 0); sB.copy(l.foot.position); sB.y += .7; strutTo(l.up, sA, sB); });
    m.arms.forEach((l, i) => { const o = ph + (l.s > 0 ? Math.PI : 0), sw = Math.sin(vis * (paused ? 0 : 7) + (l.s > 0 ? 0 : 2.2)), x = l.s * lerp(5.1, 2.4 + sw * .6, grab), y = lerp(5.6 + Math.sin(o) * .9, 2.8 + Math.max(0, sw) * 3.4, grab) + hop * .5 + (jumpU >= 0 ? 3 : 0), z = lerp(1.4 + Math.cos(o) * 2.4, 6.6 + sw * .9, grab); sB.set(x, y, z); m.pw[i].lerp(sB, dt > 0 ? 1 - Math.exp(-dt * 12) : 0); if (!m.pw[i].lengthSq()) m.pw[i].copy(sB); l.paw.position.copy(m.pw[i]); l.paw.rotation.set(lerp(.5, 1, grab), 0, l.s * -.2); l.ball.position.set(l.s * 3.3, 8 + (m.trunk.position.y - 6.4), .2); strutTo(l.up, l.ball.position, m.pw[i]); });
    const mouth = b.roar > .5 && b.roar < 1.9 ? 1 : mad ? .6 + .3 * Math.sin(t * 14) : a?.k === 'laser' && a.t > .9 ? .8 : a?.k === 'yarn' && a.t < .7 ? a.t / .7 : b.caught ? 1 : .15 + .12 * Math.sin(t * 5); m.jaw.rotation.x = .1 + mouth * .5; m.mouth.scale.y = .35 + mouth * .55;
    const yaw = clamp(Math.atan2(p.x - b.x, Math.max(6, gap + 5)), -.6, .6); m.hd.rotation.set(clamp(.06 + near * .34, 0, .5) - (b.roar > .5 ? .22 : 0) + (b.stun > 0 ? Math.sin(vis * 22) * .1 : 0), yaw + (b.stun > 0 ? Math.sin(vis * 18) * .3 : 0), Math.sin(ph) * -.05); m.key.rotation.z = t * 3; m.tail.forEach((n, i) => { n.rotation.set(-.12 - i * .03, 0, Math.sin(t * 2.6 - i * .55) * .2); });
    for (const e of m.eyes) { e.lid.position.y = lerp(.66, .5, mad); e.u.visible = !cr; } m.eyeM.color.set(cr ? '#5d5767' : mad || a?.k === 'laser' ? '#ff8a3a' : '#ffe11a'); m.lamps[0].visible = flash > 0; m.lamps[1].visible = !flash; m.beams.forEach(e => { e.visible = !cr && !paused; }); m.beamM.opacity = .07 + mad * .05; m.beamM.color.set(mad ? '#ff9a7a' : '#fff0a0');
    for (const c of m.tint) { c.emissive.set(paused ? '#2f9bff' : slowed ? '#ffc21a' : '#ff3020'); c.emissiveIntensity = paused ? .5 : slowed ? .22 : mad ? .12 + .08 * Math.sin(vis * 16) : 0; }
    if (b.stun > 0 && phase === 'play' && Math.random() < .6) puff(b.x + (Math.random() - .5) * 6, 13, b.z, 1, '#ffe45c', 5, 3); if ((paused || slowed) && phase === 'play' && Math.random() < .5) puff(b.x + (Math.random() - .5) * 8, 2 + Math.random() * 11, b.z + 3, 1, paused ? '#8fd0ff' : '#ffe08a', 1, .4); if (cr > .6 && Math.random() < .5) puff(b.x + (Math.random() - .5) * 7, 6 + Math.random() * 5, b.z, 2, '#6d6575', 2, 5);
    // cops
    q.cops.forEach((c, n) => { const k = b.cops[n], up = !(k.down > 0), run = k.st !== 'pack', d = k.z - p.z; c.g.visible = cat && !cr && d < 20 && d > -100 && (up || !k.broke); c.g.position.set(k.x, 0, k.z); c.g.rotation.y = -Math.PI / 2 + (k.st === 'lunge' ? -k.sd * .9 : 0); c.g.scale.set(1.15, up ? 1.15 : Math.max(.12, k.down < .5 ? 1.15 - k.down * 1.9 : .14), 1.15); c.g.position.y = k.st === 'lunge' ? Math.sin(clamp(k.t / .75, 0, 1) * Math.PI) * .9 : 0; c.legs.forEach((l, j) => { l.rotation.z = up ? Math.sin(t * 24 + n + (j % 3 ? Math.PI : 0)) * .85 : 0; }); c.lamps[0].visible = !run || flash > 0; c.lamps[1].visible = !run || !flash; });
    // laser lane, beams, shockwave and yarn
    const L1 = a?.k === 'laser', fire = L1 && a.t >= 1.15 && a.t < 1.65; q.aim.visible = L1 && a.t < 1.65; if (q.aim.visible) { const z0 = b.z + 6, z1 = p.z + 11; q.aim.position.set(a.x, .06, (z0 + z1) / 2); q.aim.scale.y = z1 - z0; q.aim.material.opacity = fire ? .8 : (a.t < .6 ? .22 : .3 + .3 * (Math.floor(a.t * 14) % 2)); q.aim.material.color.set(fire ? '#ff6a4a' : '#ff1f2d'); }
    q.ray.forEach((e, i) => { e.visible = fire; if (!fire) return; const u = clamp((a.t - 1.15) / .32, 0, 1); m.eyes[i].e.updateWorldMatrix(true, false); sA.setFromMatrixPosition(m.eyes[i].e.matrixWorld); sB.set(a.x + (i ? .25 : -.25), 0, lerp(b.z + 9, p.z + 9, u)); strutTo(e, sA, sB); const w = 1 + Math.sin(vis * 60 + i) * .25; e.scale.x = e.scale.z = w; }); q.hot.visible = fire; if (fire) { q.hot.position.copy(sB); q.hot.scale.setScalar(.7 + Math.random() * .4); puff(sB.x, .4, sB.z, 5, ['#ff8a3a', '#ffe45c', '#ffffff'][Math.floor(Math.random() * 3)], 7, 6); }
    const wv = a?.k === 'wave' && a.t >= .75; q.wave.visible = wv; if (wv) { q.wave.position.set(0, .02, a.z); q.wave.scale.y = q.wave.scale.z = 1 + Math.sin(vis * 30) * .1; if (phase === 'play') for (let i = 0; i < 3; i++) puff((Math.random() - .5) * 20, .4, a.z - .5, 1, i ? '#efe4d2' : '#ffe45c', 2, 4); }
    const yn = a?.k === 'yarn' && a.t >= .55; q.yarn.visible = q.thread.visible = yn; if (yn) { const h = Math.abs(Math.sin(a.t * 5)) * .9; q.yarn.position.set(a.x, 1.35 + h, a.z); q.yb.rotation.x = a.z * .75; const l = a.z - b.z - 4; q.thread.position.set((a.x + b.x) / 2, .08, b.z + 4 + l / 2); q.thread.scale.y = Math.max(.1, l); q.thread.rotation.z = Math.atan2(a.x - b.x, -l) + Math.PI; }
  }
  function bossCam(dt, fx, fy, fz, k1) {
    const b = S.bs, x = clamp(fx, -9.4, 9.4), up = fy, near = b.won ? 0 : clamp(1 - (bossGap() - 9) / 21, 0, 1), far = b.won ? 18 : (11.4 + near * 2.6 + (calm ? 0 : k1 * 1.4)) * clamp(Math.exp(view.z[camV]), .7, 1.5); bD = lerp(bD, far, 1 - Math.exp(-dt * 2.5));
    camP.x = lerp(camP.x, x * .7, 1 - Math.exp(-dt * 8)); camP.y = lerp(camP.y, up * .55 + 5.1 - near * 1.2, 1 - Math.exp(-dt * 7)); camP.z = fz + bD; look.x = lerp(look.x, x * .86, 1 - Math.exp(-dt * 9)); look.y = lerp(look.y, up * .7 + 3.3 + near * 1.9 + (b.won ? 1.2 : 0), 1 - Math.exp(-dt * 5)); look.z = fz - 3;
  }
  function bossFx(e) {
    const p = S.p, b = S.bs, nr = clamp(1 - (e.gap ?? 30) / 55, .08, 1), M1 = { car: [steel, dark, cream], bar: [teal, dark, cream], cone: [red, cream], crate: [trapM, dark] }[e.k];
    if (e.type === 'stomp') { if (!calm) shake = Math.max(shake, .55 * nr * nr); const s = b.foot % 2 ? 1 : -1; puff(b.x + s * 1.9, .3, b.z + 1.5, 7, '#efe4d2', 7, 3); }
    else if (e.type === 'crush') { shatter(e.x, .8, e.z, e.k === 'car' ? 9 : 5, M1, e.k === 'car' ? .7 : .4, 9); puff(e.x, 1, e.z, 14, '#ffe45c', 9, 7); }
    else if (e.type === 'knock') { shatter(e.x, .5, e.z, e.k === 'cone' ? 3 : 7, M1, .32, 8); shake = Math.max(shake, .3); }
    else if (e.type === 'slam') { shake = Math.max(shake, .9); for (let i = 0; i < 24; i++) puff(b.x + (Math.random() - .5) * 14, .3, b.z + 4, 1, '#efe4d2', 8, 7); }
    else if (e.type === 'laser') shake = Math.max(shake, .4); else if (e.type === 'stumble') shake = Math.max(shake, .8); else if (e.type === 'bonk') { shake = 1; puff(p.x, 3, p.z - 5, 50, '#ffe45c', 14, 9); }
    else if (e.type === 'caught') { shake = 1.2; puff(p.x, 1, p.z, 40, '#efe4d2', 10, 6); }
    else if (e.type === 'robocrash') { shake = 1.8; shatter(b.x, 9, BFIN, 34, [steel, dark, red, fanM], 1, 16); for (let i = 0; i < 6; i++) puff(b.x + (i - 2.5) * 2, 9, BFIN - 1, 30, ['#ffe45c', '#ff8a1f', '#ffffff'][i % 3], 18, 14); }
    else if (e.type === 'bossstart') { bD = 12.5; camP.set(0, 5.1, p.z + bD); look.set(0, 2.5, p.z - 3); lastZ = p.z; rig.settle(p); mitt?.pw.forEach(v => v.set(0, 0, 0)); }
  }

  /* ---------- pigeons: four shapes, drawn once each for every bird ---------- */
  const PMAX = 460;
  const birdM = (() => {
    const join = l => { const P = [], N = [], K = [], c = new THREE.Color(); for (const [g0, color, x, y, z, r, s] of l) { const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new V(...(s || [1, 1, 1])))); c.set(color); const n = g.attributes.position.count; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < n; i++) K.push(c.r, c.g, c.b); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return o; };
    const ball = (r = 1) => new THREE.SphereGeometry(r, r < 1 ? 5 : 8, r < 1 ? 4 : 6), side = [-1, 1];
    const body = join([[ball(), '#8f97ab', 0, .36, 0, [.18, 0, 0], [.17, .165, .29]], [ball(), '#4f8f7c', 0, .47, .2, [-.5, 0, 0], [.105, .15, .11]], [ball(), '#7f5f97', 0, .4, .21, [-.5, 0, 0], [.13, .1, .11]], [box(.17, .035, .27), '#4c5163', 0, .34, -.36, [.12, 0, 0]],
      ...side.flatMap(s => [[ball(), '#a4acbf', s * .14, .39, -.05, [.16, s * .08, 0], [.055, .12, .26]], [box(.03, .13, .035), '#3a3f52', s * .185, .38, -.13, [.5, 0, 0]], [box(.03, .11, .035), '#3a3f52', s * .175, .37, -.21, [.5, 0, 0]], [new THREE.CylinderGeometry(.017, .017, .22, 5), '#e8705a', s * .07, .12, .02], [box(.075, .02, .13), '#e8705a', s * .07, .015, .05]])]);
    const head = join([[ball(), '#646c86', 0, .08, .02, null, [.098, .1, .112]], [new THREE.ConeGeometry(.034, .11, 6), '#3a3540', 0, .06, .17, [Math.PI / 2 + .15, 0, 0]], [ball(.028), '#fff6e4', 0, .09, .125], ...side.flatMap(s => [[ball(.032), '#ff8a1f', s * .083, .1, .055], [ball(.018), '#23202b', s * .105, .1, .06]])]);
    const wing = s => join([[box(.3, .03, .27), '#a4acbf', s * .15, 0, 0], [box(.3, .025, .2), '#6d748a', s * .42, 0, -.03, [0, s * .22, 0]], [box(.27, .035, .045), '#3a3f52', s * .15, .003, -.1]]);
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), c = new THREE.Color();
    return [body, head, wing(1), wing(-1)].map((g, i) => { const e = new THREE.InstancedMesh(g, m, PMAX); e.frustumCulled = false; e.castShadow = i !== 1; e.setColorAt(0, c); e.instanceMatrix.setUsage(THREE.DynamicDrawUsage); e.count = 0; scene.add(e); return e; });
  })();
  const pgO = new THREE.Object3D(), pgA = new THREE.Object3D(), pgC = new THREE.Color(); pgO.rotation.order = 'YXZ'; pgA.rotation.order = 'YXZ'; pgO.add(pgA); let coo = 3;
  function drawPigeons(dt) {
    let n = 0; const p = S.p, F = S.flk?.length ? flocks() : [], big = 1.35; coo -= dt;
    F.forEach((f, i) => { const o = S.flk[i], zz = dz(f.z, p.z); if (Math.abs(zz) > (f.rail === undefined ? 105 : 72) || (o.t > PGONE + 1.5)) return; if (coo < 0 && o.t < 0 && !(o.b > 0) && phase === 'play' && Math.hypot(zz, f.x - p.x) < 16) { coo = 3 + Math.random() * 5; SFX.coo(); }
      for (const q of f.birds) { const b = birdPose(f, o, q, S.wt); if (!b || n >= PMAX) continue; const dir = b.x, z = p.z + dz(b.z, p.z);
        pgO.position.set(dir, b.y + .02, z); pgO.rotation.set(b.pt, b.h, b.bk); pgO.scale.setScalar(big * b.s); pgO.updateMatrix(); birdM[0].setMatrixAt(n, pgO.matrix);
        const part = (k, x, y, zq, rx, rz, s = 1) => { pgA.position.set(x, y, zq); pgA.rotation.set(rx, 0, rz); pgA.scale.setScalar(s); pgA.updateMatrix(); pgA.matrixWorld.multiplyMatrices(pgO.matrix, pgA.matrix); birdM[k].setMatrixAt(n, pgA.matrixWorld); };
        part(1, 0, .56 - b.hd * .16, .25 + b.hd * .1, b.hd * 1.1 - b.pt * .7, 0); const fly = b.w !== null; part(2, .1, .45, .02, 0, fly ? b.w : 0, fly ? 1 : 0); part(3, -.1, .45, .02, 0, fly ? -b.w : 0, fly ? 1 : 0);
        const c = PCOL[q.c]; pgC.setRGB(...c); for (const e of birdM) e.setColorAt(n, pgC); n++; } });
    for (const e of birdM) { e.count = n; e.visible = n > 0; e.instanceMatrix.needsUpdate = true; e.instanceColor.needsUpdate = true; }
  }
  // the things to find, the water, and whatever else moves in a real place
  function drawPlace(dt, ice) {
    const s = sets[MAP], p = S.p, d = placed[MAP]; for (const f of s.move) f(dt, ice);
    s.find.forEach((m, i) => { const f = MAPS[MAP].finds[i]; m.visible = !duo && !film?.take.two && !d.finds.includes(i); if (!m.visible) return; m.rotation.y = vis * 1.7 + i; m.position.y = f.y + Math.sin(vis * 2.4 + i) * .14; if (phase === 'play' && Math.random() < .14 && Math.hypot(f.x - p.x, f.z - p.z) < 70) puff(f.x + (Math.random() - .5) * 1.8, f.y + (Math.random() - .3) * 1.6, f.z + (Math.random() - .5) * 1.8, 1, '#ffd84a', .7, 1.2); });
    if (p.wet > 0 && dt > 0 && Math.random() < .75) { const v = Math.hypot(p.vs, p.vz); if (v > 1) puff(p.x, .25, p.z, 2, '#dff7fb', 2 + v * .3, 1 + v * .22); }
  }
  function drawCity(dt) {
    const p = S.p, k = JSON.stringify(story.own) + RATS[who].name; if (k !== ownKey) { ownKey = k; cityOwn(); }
    if (duo || film?.take.two) { for (const o of [wheat.g, marker, wizard.g, wizard.mark, ...sliceM]) o.visible = false; } else { wizard.g.visible = true;
    const i = film ? S.wh ?? -1 : wheatNow(), show = i >= 0; wheat.g.visible = show && !(S.bt && story.own[TURFS[i].id]); marker.visible = wheat.g.visible && !S.bt && !talk && !film;
    if (show) { const [x, z, a] = TURFS[i].at; wheat.g.position.set(x, 0, z); const d = Math.hypot(p.x - x, p.z - z), want = d < 26 ? Math.atan2(p.x - x, p.z - z) : a; wheat.g.rotation.y += angDiff(want, wheat.g.rotation.y) * (1 - Math.exp(-dt * 5)); const b = Math.sin(vis * (talk ? 7 : 3)); wheat.top.position.y = 1.25 + b * .025; wheat.hd.rotation.set(talk ? Math.sin(vis * 8) * .09 : 0, talk ? 0 : glance(vis), b * .05); wheat.lids.live(dt); wheat.arms[0].rotation.x = -.75 - (talk ? 0 : Math.max(0, glance(vis + 5)) * 1.3); wheat.arms[1].rotation.x = -.75 - (talk ? .5 + Math.sin(vis * 5) * .35 : 0); marker.position.set(x, 4.7 + Math.sin(vis * 4) * .2, z); marker.rotation.y = vis * 2; }
    { const q = wizard, [x, z, a] = WIZ.at, d = Math.hypot(p.x - x, p.z - z), me = talk?.who === WIZ.name; q.g.rotation.y += angDiff(d < 22 ? Math.atan2(p.x - x, p.z - z) : a, q.g.rotation.y) * (1 - Math.exp(-dt * 5)); q.g.position.y = .02 + Math.max(0, Math.sin(vis * 1.6)) * .06; q.hd.rotation.set(me ? Math.sin(vis * 7) * .08 : 0, me ? 0 : glance(vis + 9), Math.sin(vis * 1.6) * .05); q.lids.live(dt); q.arm.rotation.set(me ? -1.5 + Math.sin(vis * 5) * .4 : -.45, 0, -.35);
      q.orb.forEach((m, n) => { const o = vis * 1.5 + n * TAU / 3; m.position.set(.86 + Math.sin(o) * .72, 2.8 + Math.sin(vis * 2 + n * 2) * .12, .38 + Math.cos(o) * .72); m.rotation.y = -q.g.rotation.y + Math.atan2(cam.position.x - x, cam.position.z - z) + Math.sin(o) * .3; }); q.mark.visible = !story.wiz && !S.bt && !talk && warm?.i !== 'wiz' && !film; q.mark.position.set(x, 5.1 + Math.sin(vis * 4) * .2, z); q.mark.rotation.y = vis * 2; if (phase === 'play' && d < 40 && Math.random() < .12) puff(x + (Math.random() - .5) * 2, 1 + Math.random() * 2.5, z + (Math.random() - .5) * 2, 1, ['#ffc21a', '#1f8fff', '#ff8a1f'][Math.floor(Math.random() * 3)], .6, 1.4); }
    sliceM.forEach((m, n) => { m.visible = !story.slices.includes(n); m.rotation.y = vis * 1.7 + n; m.position.y = SLICES[n].y + Math.sin(vis * 2.4 + n) * .14; }); }
    copM.forEach((c, n) => { const q = S.cops[n], up = !(q.down > 0), ch = q.st === 'chase', t = S.wt; c.g.visible = has('cats') && (up || !q.broke); c.g.position.set(q.x, q.y, q.z); c.g.rotation.y = q.a - Math.PI / 2; c.g.scale.y = up ? 1 : Math.max(.12, q.down < .5 ? 1 - q.down * 1.7 : .12); c.legs.forEach((l, j) => l.rotation.z = up ? Math.sin(t * (ch ? 24 : 9) + (j % 3 ? Math.PI : 0)) * (ch ? .85 : .5) : 0); c.key.rotation.y = t * (ch ? 14 : 5); const on = Math.floor(vis * 7) % 2; c.lamps[0].visible = !ch || !on; c.lamps[1].visible = !ch || !!on; });
    if (phase === 'play') for (const [x, z] of sets.city.steam) if (Math.random() < .22) steam(x, 2.6, z);
    wtex.offset.y = -S.wt * .5;
  }
  // keep walls from coming between the camera and the rat
  function clearCam(px, py, pz) { const dx = camP.x - px, dy = camP.y - py, dzz = camP.z - pz; for (let i = 1; i <= 12; i++) { const u = i / 12, x = px + dx * u, z = pz + dzz * u; if (groundY(x, z) > py + dy * u - .25) { const v = Math.max(.12, (i - 1.3) / 12); camP.set(px + dx * v, py + Math.max(dy * v, .9 + (1 - v) * 1.6), pz + dzz * v); return; } } }
  // the same where there are roofs: anything solid between the two, above or below, pulls the camera in
  function placeCam(px, py, pz) {
    const dx = camP.x - px, dy = camP.y - py, dq = camP.z - pz; let v = 1; for (let i = 1; i <= 14; i++) { const u = i / 14, x = px + dx * u, y = py + dy * u, z = pz + dq * u; if (inSolid(x, y, z, .22) || (Math.abs(x) > W && groundY(x, z) > y - .25)) { v = Math.max(.12, (i - 1.3) / 14); break; } }
    if (v < 1) { const y = py + Math.max(dy * v, .9 + (1 - v) * 1.6); camP.set(px + dx * v, Math.min(y, Math.max(py + .2, roofAt(px + dx * v, pz + dq * v, py) - .5)), pz + dq * v); }
  }
  function draw(dt) {
    useMap(); vis += dt; rig.pose(dt, S.p); view1(dt); if (!window.__norender) ren.render(scene, cam); if (inBoss()) tiltOff();
  }
  // two players: both rats take their pose, then each half of the screen is drawn through its own camera
  function draw2(dt, still) {
    const all = still[0] && still[1] ? 0 : dt; useMap(); vis += all; for (const i of [0, 1]) { sw(i); eye(i); rig.pose(still[i] ? 0 : dt, S.p); }
    const w = Math.floor(innerWidth / 2), h = innerHeight; ren.setScissorTest(true);
    for (const i of [0, 1]) {
      sw(i); eye(i); view1(still[i] ? 0 : dt, i ? 0 : all); rigs[i].at(S.p, S.p.z); rigs[1 - i].at(duo.ps[1 - i].S.p, S.p.z); views[1 - i].mesh.visible = false;
      ren.setViewport(i * w, 0, w, h); ren.setScissor(i * w, 0, w, h); if (!window.__norender) ren.render(scene, cam);
    }
    ren.setScissorTest(false);
  }
  // split screen draws everything twice. If that is too much for this computer, give up some sharpness and in the end the shadows, not the speed
  let lag = 0, lagN = -90, ease = 0;
  const eased = n => { ease = n; lag = 0; lagN = -30; px = (gfx.low ? 1 : Math.min(devicePixelRatio, 1.75)) * [1, .8, .62, .62][n]; sun.castShadow = n < 3; size(); };
  function relief(dt) { if (lagN++ < 0) return; lag += dt; if (lagN < 90) return; const slow = lag / lagN > .024; lag = lagN = 0; if (slow && ease < 3) eased(ease + 1); }
  const eye = i => { lookThrough(i); rig = rigs[i]; }, mateV = new V();
  // where the other rat is on this half of the screen: across, down, in front or not, metres away
  function mate() { const c = views[duo.i].cam, o = duo.ps[1 - duo.i].S.p, p = S.p, z = nearZ(o.z, p.z), h = Math.tan(c.fov * Math.PI / 360); mateV.set(o.x, o.y + 2.55, z).applyMatrix4(c.matrixWorldInverse); const k = 1 / Math.max(.5, Math.abs(mateV.z)); return [.5 + mateV.x * k / h / c.aspect / 2, .5 - mateV.y * k / h / 2, mateV.z < -.5, Math.hypot(o.x - p.x, o.y - p.y, z - p.z)]; }
  function split(on) {
    if (on) { if (rigs.length < 2) rigs.push(makeRat()); if (views.length < 2) newView(newCam()); } two = on; eased(0); if (on) lagN = -90; if (rigs[1]) rigs[1].show(on); for (const v of views) v.mesh.visible = false;
    if (on) duo.rats.forEach((n, i) => rigs[i].wear(n)); else { eye(0); rig.wear(RAT); }
  }
  // everything one player sees: the world around their rat, then their camera. dw moves the world and is 0 for the second player, who shares it
  function view1(dt, dw = dt) {
    const p = S.p, t = S.wt, rag = rig.rag, { menu, cus, tname, onB } = stage();
    if (film) { camP.fromArray(film.eye); cam.position.copy(camP); lastZ = p.z; }
    // when the loop wraps, move the camera with the rat so the seam never shows
    const jump = p.z - lastZ; if (Math.abs(jump) > L / 2) { const o = Math.sign(jump) * L; camP.z += o; look.z += o; } lastZ = p.z;
    { const h = phase === 'play' && !film ? (p.hop || (p.st === 'grind' || p.st === 'lip' ? findHop() : null)) : null; hopRing.visible = !!h; if (h) { hopRing.position.set(h.x1, h.y1 + .75, h.z0 + h.dz); const z = nearZ(wrap(h.z0 + h.dz), p.z); hopRing.position.z = z; hopRing.material = sparkM[Math.floor(vis * (gfx.flash ? 11 : 2)) % 2]; hopRing.material.rotation = Math.sin(vis * 5) * .15; hopRing.scale.setScalar(2.1 + Math.sin(vis * 16) * .16); } }
    for (const [o, z] of live) o.position.z = nearZ(z, p.z);
    gemM.forEach((m, i) => { const g = GEMS[i]; m.visible = !(S.gem[i] > 0) && Math.hypot(g.x - camP.x, g.y - camP.y, nearZ(g.z, p.z) - camP.z) > 3; faceCam(m, i); /* a gem you already passed must not fill the screen */ m.position.y = GEMS[i].y + Math.sin(vis * 2.5 + i) * .12; });
    cheeseM.forEach((m, i) => { m.visible = !(S.chz[i] > 0); faceCam(m, i); m.position.y = CHEESE[i].y + .25 + Math.sin(vis * 3 + i) * .15; }); glowM.opacity = gfx.flash ? .3 + .25 * Math.random() : .42;
    looseM.forEach((m, i) => { const g = S.loose[i]; m.visible = !!g && (g.t > 1.5 || Math.floor(vis * (gfx.flash ? 10 : 3)) % 2 === 0); if (g) { m.children.forEach(q => q.visible = q.name === g.type); m.position.set(g.x, g.y, nearZ(g.z, p.z)); faceCam(m, i); } });
    watch.visible = !done.watch && !duo; watch.rotation.y = vis * 1.6; fan.rotation.z = S.fan; fan.visible = ring.visible = has('fan') && !(S.fanDown > 0); fanBase.visible = has('fan');
    traps.forEach((q, i) => { const c = S.trap[i], off = c.t > 0; q.g.visible = has('traps') && (!off || c.how === 'shut'); q.bar.rotation.x = lerp(q.bar.rotation.x, off ? -Math.PI : -.12, 1 - Math.exp(-dw * 30)); });
    const frozen = lasts('pause') > 0; jets.forEach(j => { j.tx.offset.x = -t * 2.2; j.m.opacity = frozen ? 1 : .72; j.m.emissiveIntensity = frozen ? .45 : 0; }); wtex.offset.y = -t * .5;
    cats.forEach((c, i) => { const k = S.cat[i], up = !(k.down > 0); c.g.visible = has('cats') && !(k.down > 100) && (up || !k.broke); c.g.position.x = k.x; c.g.rotation.y = k.d > 0 ? 0 : Math.PI; c.g.scale.y = up ? 1 : Math.max(.12, k.down < .5 ? 1 - k.down * 1.7 : .12); c.legs.forEach((l, n) => l.rotation.z = up ? Math.sin(t * 9 + (n % 3 ? Math.PI : 0)) * .5 : 0); c.key.rotation.y = t * 5; });
    if (inCity()) drawCity(dw); if (inBoss()) drawBoss(dt); if (inPlace()) drawPlace(dw, frozen); drawPigeons(dw);
    if (dw > 0 && !frozen && phase === 'play' && Math.random() < .7) for (const r of RAILS) if (r.jet) { const z = nearZ(r.pts[0][2], p.z); if (Math.abs(z - p.z) < 70) { const e = r.pts[Math.floor(Math.random() * r.pts.length)]; puff(e[0], e[1] - .3, z + e[2] - r.pts[0][2], 1, '#dffcf6', 3, 2); } }
    grayOut(dw); drawPool(SHARD, dw, p.z); drawPool(LUMP, dw, p.z); drawChunks(dw, p.z); drawGhosts(dw, p.z);
    if (film) return filmCam(p);
    // camera
    dir.set(Math.sin(view.a), 0, Math.cos(view.a));
    if (menu) { const a = Math.PI + turn + Math.sin(vis * .5) * (cus ? .22 : .5) + (onB ? 0 : .35); dir.set(Math.sin(a), 0, Math.cos(a)); }
    const feet = onB && rig.blade, close = cus && ['Fur', 'Hat', 'Glasses'].includes(tname), slim = innerWidth <= 760, mD = RS * Math.max(feet ? 4 : close ? 4.6 : cus ? 6.6 : 7, slim && cus ? (feet || close ? 3.4 : onB ? 5.8 : 4.6) / (.728 * cam.aspect) : 0), mY = RS * (feet ? .62 : close ? 1.95 : 1.25), side = slim && !cus ? 0 : Math.tan(cam.fov * Math.PI / 360) * cam.aspect * mD * (slim ? .56 : onB ? .4 : .46); // in the closet the options are always on the left and the rat on the right; in a slim window the camera steps back so the whole rat fits in its part
    // beside a wall the camera keeps clear of it, a step out on the rat's side
    if (p.st === 'wall') { view.ox = p.wx; view.oz = p.wz; } view.ok = lerp(view.ok || 0, p.st === 'wall' && phase === 'play' && !menu ? 1 : 0, 1 - Math.exp(-dt * 6)); if (view.ok < .002 || menu) view.ok = 0; const wo = view.ok * 1.5;
    const fx = rag ? rag.p[0].x : p.x + wo * (view.ox || 0), fy = rag ? Math.max(p.y, rag.p[0].y - .6) : p.y, fz = rag ? rag.p[0].z : p.z + wo * (view.oz || 0); // the camera follows the falling rat, not the spot it gets up from
    if (phase === 'play' && dt > 0) camLook(dt); const zm = menu ? 1 : Math.exp(view.z[camV]), near1 = Math.min(1, (zm - .4) / .6);
    const spd = phase === 'play' && !rag ? speedNow(p) : 0; rush = lerp(rush, clamp((spd - 15.5) / (T.pushMax - 15.5), 0, 1.5), 1 - Math.exp(-dt * (spd > 15.5 ? 5 : 8))); punch = Math.max(0, punch - dt * 3.2); const k1 = Math.min(1, rush), low = camV && !menu, sh = low && !rag ? .55 : 0, back0 = (low ? 4.5 + (calm ? 0 : k1 * .5) : 7.6 + (calm ? 0 : k1 * .9)) * zm, up0 = 1.3 + ((low ? 1.75 - (calm ? 0 : k1 * .25) : 3.5 - (calm ? 0 : k1 * .8)) - 1.3) * zm, tl = clamp(Math.atan2(up0 - 1.3, back0) + (menu ? 0 : view.t), .02, 1.38), rd = Math.hypot(back0, up0 - 1.3), back = rd * Math.cos(tl), ahead = 3 * lerp(.15, 1, near1) * clamp(1.25 - Math.max(0, view.t), .1, 1);
    if (phase === 'rewind') tapeLines(dt); else speedLines(dt, k1);
    F.set(fx - dir.x * (menu ? mD : back), fy + (menu ? mY + .35 : 1.3 + rd * Math.sin(tl)), fz - dir.z * (menu ? mD : back)); F.x -= dir.z * sh; F.z += dir.x * sh; F.x = clamp(F.x, -XD + 1.2, XD - 1.2); { const gy = groundY(F.x, wrap(F.z)); F.y = Math.max(F.y, (inTown() && gy > fy + 3 ? fy : gy) + (low ? .75 : lerp(.7, 1.4, Math.min(near1, 1 + Math.min(0, view.t) * 2.5)))); }
    const npc = inCity() && talk && !menu ? talk.who === WIZ.name ? wizard?.g.position : talk.who === WHEAT && wheat?.g.visible ? wheat.g.position : null : null, chat = npc && Math.hypot(npc.x - fx, npc.z - fz) < 9; view.dw = menu ? 0 : lerp(view.dw || 0, view.dr && (phase === 'play' || phase === 'menu') && !rag ? 1 : 0, 1 - Math.exp(-dt * (view.dr ? 7 : 4))); const dw3 = view.dw, zd = clamp(zm, .7, 1.7);
    if (inDrain()) for (const q of spans) { const k = 1 - .88 * clamp(dw3 * 1.6 - .02, 0, 1) * clamp((15 - Math.abs(nearZ(q.z, fz) - fz)) / 4, 0, 1); if (k !== q.k) { q.k = k; for (const m of q.M) { if (m.transparent !== k < 1) { m.transparent = k < 1; m.needsUpdate = true; } m.opacity = k; m.depthWrite = k >= 1; } } } // a bridge overhead turns to glass while it would hide the landing
    if (dw3 > .002) { F.x = lerp(F.x, clamp(fx - dir.x * 3.2 * zd, -XD + 1.2, XD - 1.2), dw3); F.y = lerp(F.y, fy + .8 + 6.8 * zd, dw3); F.z = lerp(F.z, fz - dir.z * 3.2 * zd, dw3); if (fy < 15 && F.y > 15.4 && inCity() && fx < -18 && Math.abs(fz - 71) < 12) F.y = 15.4; /* stays under a bridge the rat has dropped below */ } // above and behind, looking down on the landing
    if (chat) { const a = Math.atan2(npc.x - fx, npc.z - fz), sx = Math.sin(a), sz = Math.cos(a); F.set(fx - sx * 2.6 - sz * 2.7, fy + 2.5, fz - sz * 2.6 + sx * 2.7); }
    const fast = chat ? 6 : low ? 16 : phase === 'rewind' ? 12 : 9; camP.lerp(F, 1 - Math.exp(-dt * fast)); if (menu) { U.set(fx + dir.z * side, fy + mY, fz - dir.x * side); F.x += dir.z * side; F.z -= dir.x * side; camP.lerp(F, 1 - Math.exp(-dt * 6)); } else U.set(fx + dir.x * (rag ? Math.min(1, ahead) : ahead) - dir.z * sh, fy + (low ? 1.45 : 1.3), fz + dir.z * (rag ? Math.min(1, ahead) : ahead) + dir.x * sh); if (dw3 > .002) { const air = p.st === 'air' && p.vert, h = air ? Math.max(0, fy - R) : 0; U.x = lerp(U.x, fx + dir.x * 1.6, dw3); U.y = lerp(U.y, fy - Math.min(h, 4) * .8, dw3); U.z = lerp(U.z, fz + dir.z * 1.6, dw3); } if (chat) U.set(lerp(fx, npc.x, .8), fy + .95, lerp(fz, npc.z, .8)); look.lerp(U, 1 - Math.exp(-dt * (chat ? 7 : 14)));
    if (inBoss() && !menu) bossCam(dt, fx, fy, fz, k1); if (inCity() && !menu) clearCam(fx, fy + 1.3, fz); else if (inPlace() && !menu) placeCam(fx, fy + 1.3, fz); shake = Math.max(0, shake - dt * 2); cam.position.copy(camP); if (gfx.shake) { cam.position.x += Math.sin(vis * 70) * shake * .2; cam.position.y += Math.cos(vis * 63) * shake * .2; } if (!calm && gfx.shake && k1 > .3) { const j = (k1 - .3) * .045 + Math.max(0, rush - 1) * .05; cam.position.x += Math.sin(vis * 47) * j; cam.position.y += Math.sin(vis * 59 + 1) * j; } if (inBoss()) { cam.position.y -= (cam.position.z - p.z) * BSLOPE; U.copy(look); U.y -= (U.z - p.z) * BSLOPE; cam.lookAt(U); } else cam.lookAt(look);
    { const tr = dt > 0 ? angDiff(view.a, wasA) / dt : 0; wasA = view.a; roll2 = lerp(roll2, calm ? 0 : clamp(tr * .05, -.09, .09) * k1, 1 - Math.exp(-dt * 6)); cam.rotateZ(roll2); } window.__shotCam?.(cam, p);
    const wantF = menu ? 40 : (inBoss() ? 58 : low ? 72 : 68) + (S.pw.slow > 0 ? -8 : 0) + (calm ? k1 * 8 : clamp(rush, 0, 1.4) * 20 + punch * 5); if (Math.abs(cam.fov - wantF) > .1) { cam.fov = lerp(cam.fov, wantF, 1 - Math.exp(-dt * 7)); cam.updateProjectionMatrix(); }
    sky.position.copy(cam.position); const sx = inTown() ? p.x : 0, sy = inPlace() ? Math.max(0, p.y - 3) : 0; sun.target.position.set(sx, sy, p.z + 6); sun.position.set(sx + 22, sy + 46, p.z + (menu ? 30 : -22));
    if (inBoss()) { sun.target.position.set(0, 0, p.z - (menu ? 0 : 12)); sun.position.set(20, 48, p.z + 22); tiltOn(p.z); }
  }
  /* ---------- a recording being watched: every rat takes the pose it had, seen through the camera of the clip ---------- */
  function filmCam(p) {
    const e = film.eye, sx = inTown() ? p.x : 0; vw.mesh.visible = false; U.set(e[3], e[4], e[5]); if (inBoss()) { cam.position.y -= (e[2] - p.z) * BSLOPE; U.y -= (e[5] - p.z) * BSLOPE; } cam.lookAt(U); if (cam.fov !== e[6]) { cam.fov = e[6]; cam.updateProjectionMatrix(); }
    sky.position.copy(cam.position); const sy = inPlace() ? Math.max(0, p.y - 3) : 0; sun.target.position.set(sx, sy, p.z + 6); sun.position.set(sx + 22, sy + 46, p.z - 22); if (inBoss()) { sun.target.position.set(0, 0, p.z - 12); sun.position.set(20, 48, p.z + 22); tiltOn(p.z); }
  }
  function actors(dt) { film.F.forEach((s, i) => { S = s; RAT = film.looks[i] || RAT; view.a = s.va || 0; rigs[i].pose(dt, s.p); }); const i = film.clip.star; S = film.F[i]; RAT = film.looks[i] || RAT; view.a = S.va || 0; rig = rigs[i]; }
  function drawFilm(dt) { useMap(); lookThrough(0); vis += dt; actors(dt); view1(dt); film.F.forEach((s, i) => rigs[i].at(s.p, S.p.z)); if (!window.__norender) ren.render(scene, cam); if (inBoss()) tiltOff(); }
  function cast(looks) { while (rigs.length < looks.length) rigs.push(makeRat()); rigs.forEach((r, i) => { r.show(i < looks.length); if (looks[i]) r.wear(looks[i]); }); lookThrough(0); rig = rigs[0]; }
  function clean() { for (const K of [SHARD, LUMP, ...CHUNK]) { for (const q of K.a) q.l = 0; K.e.visible = false; } for (const g of ghosts) { g.l = 0; g.e.visible = false; } for (const r of rigs) r.calmDown(); shake = punch = rush = 0; }
  // Low graphics: one picture point for each point of the screen, and smaller shadows
  function finer() { const n = gfx.low ? 1024 : 2048; if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; } scene.traverse(o => { if (o.userData.small) o.visible = !gfx.low; }); eased(two ? ease : 0); }
  for (const o of [...gemM, ...looseM, ...cheeseM, watch, ...jets.map(j => j.e)]) keepAll(o, o.userData.own); sparkM.forEach(keepM); document.body.classList.toggle('calm', !gfx.flash); if (gfx.low) finer();
  return { canvas: cv, finer, keepM, pieces: () => [SHARD, LUMP, ...CHUNK].reduce((n, K) => n + K.a.filter(q => q.l > 0).length, 0), fxParts: () => [SHARD.e, LUMP.e, ...CHUNK.map(k => k.e), ...ghosts.map(g => g.e), ...rigs.flatMap(r => r.fx), vw.mesh], actors, drawFilm, cast, clean, fit: size, turn: i => { rig = rigs[i]; }, scene, relief, get ease() { return ease; }, hopRing, draw, draw2, eye, mate, split, rigs, views, wear: q => rig.wear(q), at: bossAt, get mitt() { return mitt; }, get camPos() { return camP; }, info: () => ({ calls: ren.info.render.calls, tris: ren.info.render.triangles }), get wheat() { return wheat; }, get rag() { return rig.rag; }, get fx() { return { gray: ren.toneMappingExposure, rush, punch, fov: cam.fov, lines: vw.mesh.visible, streaks: vw.mt.opacity }; }, react(e) { const p = S.p; if (e.type === 'five') fiveFx(e.n); if (inBoss()) bossFx(e); if (e.type === 'bail') shake = 1; if (e.type === 'bump') { shake = Math.max(shake, .25 + .45 * e.k); for (const c of ['#ffe45c', '#ffffff']) puff(e.x, e.y + 1.1, e.z, 5 + Math.round(9 * e.k), c, 5, 3.5); } if (e.type === 'push') punch = 1; if (e.type === 'power' && e.power === 'forward') { punch = 1.7; for (const d of [.5, 1.2, 2]) puff(p.x - Math.sin(view.a) * d, p.y + .3, p.z - Math.cos(view.a) * d, 9, d > 1 ? '#ffb04d' : '#fff6e4', 5, 2.2); } if (e.type === 'smash') { const z = nearZ(e.z, p.z); if (e.kind === 'fan') { shatter(e.x, e.y, z, 30, [red, dark, fanM], .8, 12); shake = 1; } else { shatter(e.x, e.y, z, e.kind === 'cat' ? 20 : 9, e.kind === 'cat' ? [steel, dark, red] : [trapM, dark], .4, 8); shake = .5; } apart(e.x, e.y + .5, z, e.kind === 'fan' ? 44 : 22, '#ffe45c', 10, 7, e.kind === 'fan' ? .42 : .32, '#ff8a1f'); } if (e.type === 'slice') apart(e.x, e.y, e.z, 26, '#ffcb3d', 7, 5, .24); if (e.type === 'splosh') for (const c of ['#dff7fb', '#8fdcee']) puff(p.x, .2, p.z, Math.round(22 * e.k), c, 8 * e.k, 7 * e.k); if (e.type === 'claim') { for (let i = 0; i < 5; i++) apart(p.x, p.y + 1 + i * .5, p.z, 20, ['#ffc21a', '#0f8a8a', '#ee4b2b', '#ffffff', '#1f8fff'][i], 11, 9, .26); shake = .6; } if (e.type === 'thud') shake = Math.max(shake, .25); if (e.type === 'bop') { shatter(e.x, .5, nearZ(e.z, p.z), 9, [steel, dark, red], .26, 7); apart(e.x, .7, nearZ(e.z, p.z), 20, '#ffe45c', 8, 5, .28, '#ff8a1f'); shake = .5; } if (e.type === 'gem') apart(p.x, p.y + 1, p.z, 10, COLORS[e.power], 5, 3.4, .2); if (e.type === 'place') { const a = view.a; camP.set(p.x - Math.sin(a) * 7.6, p.y + 3.5, p.z - Math.cos(a) * 7.6); look.set(p.x + Math.sin(a) * 3, p.y + 1.3, p.z + Math.cos(a) * 3); lastZ = p.z; rig.settle(p); } if (e.type === 'start') { dir.set(0, 0, 1); camP.set(0, 5, -8); look.set(0, 1, 6); lastZ = S.p.z; } } };
}
padUI(); boot();
