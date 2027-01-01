// runs in the Higgsfield sandbox: serves hf/out and takes pictures. node hf/tools/shot.mjs <scene file>
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let pw; for (const p of ['playwright', '/usr/lib/node_modules/playwright', '/usr/local/lib/node_modules/playwright', '/opt/node22/lib/node_modules/playwright']) try { pw = require(p); break; } catch {}
const types = { js: 'text/javascript', html: 'text/html', jpg: 'image/jpeg', png: 'image/png', mp3: 'audio/mpeg', wav: 'audio/wav' };
export async function open(size = { width: 1280, height: 720 }, root = 'hf/out') {
  const s = http.createServer((q, a) => { try { const u = q.url.split('?')[0], f = path.join(root, u === '/' ? 'index.html' : u); a.setHeader('content-type', types[f.split('.').pop()] || 'application/octet-stream'); a.end(fs.readFileSync(f)); } catch { a.statusCode = 404; a.end(); } }).listen(8124);
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await b.newPage({ viewport: size }), errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text())) errs.push(m.text().slice(0, 400)); });
  await pg.goto('http://localhost:8124/'); await pg.waitForFunction(() => window.__game && !document.getElementById('play').disabled, null, { timeout: 40000 }).catch(() => { errs.push('DID NOT LOAD ' + 0); });
  await pg.evaluate(() => { window.__manual = true; }); return { b, pg, errs, close: async () => { await b.close(); s.close(); } };
}
