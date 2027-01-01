/* ---------- Higgsfield edition: generated sounds and music ---------- */
const CLIP = {}; let muse = null, music = true, loops = null;
async function loadSound() {
  const get = async (n, x = 'mp3') => { try { const r = await fetch(`snd/${n}.${x}`); if (r.ok) CLIP[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch {} };
  await Promise.all([...['ollie', 'land', 'push', 'bail', 'smash', 'snap', 'slow', 'cheer', 'splash'].map(n => get(n)), get('roll', 'wav'), get('grind', 'wav')]);
  const loop = n => { if (!CLIP[n]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = CLIP[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(bus); s.start(); return { s, g }; }; loops = { roll: loop('roll'), grind: loop('grind') };
  await get('music'); if (!CLIP.music) return; const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = CLIP.music; s.loop = true; s.loopEnd = Math.min(120, CLIP.music.duration); f.type = 'lowpass'; f.frequency.value = 18000; g.gain.value = 0; s.connect(f).connect(g).connect(ac.destination); s.start(); muse = { s, g, f };
}
function clip(n, vol = 1, rate = 1) { if (!ac || !sound || !CLIP[n]) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = CLIP[n]; s.playbackRate.value = rate * (PITCH[bent()] || 1) * (.96 + Math.random() * .08); g.gain.value = vol; s.connect(g).connect(bus); s.start(); return true; }
// the music is a tape too: it drags in Slow, races in Fast Forward and almost stops in Pause
function soundFrame(still) {
  if (!ac) return; const t = ac.currentTime, on = sound && phase === 'play' && !still, k = bent(), P = PITCH[k] || 1, p = S.p, v = Math.hypot(p.vs, p.vz), set = (q, x, c = .05) => q.setTargetAtTime(x, t, c);
  if (loops?.roll) { const g = on && p.st === 'ground' && !blades(); set(loops.roll.g.gain, g ? .5 * Math.min(1, v / 14) * (1 + .5 * tucked(p)) : 0, .03); set(loops.roll.s.playbackRate, (.7 + Math.min(.8, v / 30)) * P); }
  if (loops?.grind) { set(loops.grind.g.gain, on && p.st === 'grind' ? .42 : 0, .025); set(loops.grind.s.playbackRate, (.85 + Math.min(.4, v / 60)) * P); }
  if (muse) { const stop = phase === 'play' && lasts('pause') > 0, rate = phase === 'rewind' ? 1.7 : stop ? .06 : k === 'slow' ? .62 : k === 'forward' ? 1.3 : 1; set(muse.s.playbackRate, rate, .12); set(muse.f.frequency, stop ? 300 : k === 'slow' ? 1100 : phase === 'play' ? 18000 : phase === 'rewind' ? 2600 : 2200, .15); set(muse.g.gain, !sound || !music || film ? 0 : phase === 'play' ? .5 : .32, .2); }
}
{ const over = (k, f) => { const was = SFX[k]; SFX[k] = e => { if (!f(e, was)) was?.(e); }; };
  over('ollie', () => !blades() && clip('ollie', .9)); over('land', e => !blades() && clip('land', .5 + .5 * (e?.hard || 0))); over('push', () => clip('push', .8)); over('bail', () => clip('bail', .95)); over('splash', () => clip('splash', .6)); over('splosh', e => clip('splash', .5 * (e?.k ?? 1))); over('snap', () => clip('snap', .9));
  over('bop', (e, was) => { was?.(e); return clip('smash', .8); }); over('smash', () => clip('smash', 1)); over('power', (e, was) => { if (e?.power !== 'slow' || !CLIP.slow) return false; return clip('slow', .7, 2); }); over('five', (e, was) => { was?.(e); if (e.n >= 10) clip('cheer', .75); return true; }); }
