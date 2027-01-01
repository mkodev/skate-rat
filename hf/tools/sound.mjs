import { open } from './shot.mjs';
const { pg, errs, close } = await open({ width: 400, height: 300 }); await pg.evaluate(() => { __norender = true; }); await pg.click('#play'); await pg.waitForTimeout(6000); console.log(await pg.evaluate(() => { for (let i = 0; i < 30; i++) __game.advance(1 / 60); return [__game.phase, __game.clips()]; }), errs); await close();
