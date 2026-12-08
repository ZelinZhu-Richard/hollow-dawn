import { openGame } from './lib.mjs';
import { mkdirSync } from 'node:fs';
mkdirSync('capture/scout', { recursive: true });
const which = process.argv[2] || 'all';
const S = (g, n) => g.shot(`capture/scout/${n}.png`);
const fire = (g, on) => g.eval((on) => { __game.player.input.fire = on; }, on);
async function fight(g, secs, name, every = 1, types) {
  for (let t = 0; t < secs * 30; t++) {
    await g.eval((types) => { const z = __nearest(types); if (z) __aim({ x: z.position.x, y: z.position.y + 1.3, z: z.position.z }); }, types);
    await g.advance(1 / 30);
    if (name && t % (every * 30) === 0) await S(g, `${name}-${t}`);
  }
}
async function night(g) {
  await g.eval(() => __game.debug.skipToNight()); await g.advance(12);
}
if (which === 'all' || which === 'day') {
  const g = await openGame(); await g.start();
  console.log(await g.eval(() => ({ p: __game.player.position.toArray(), spawn: __game.world.playerSpawn && __game.world.playerSpawn.toArray() })));
  await S(g, 'day-tp');
  await g.eval(() => { const p = __game.player.position; window.__dir = { pos: [p.x + 40, p.y + 30, p.z + 40], look: [p.x, p.y, p.z], fov: 50 }; });
  await g.advance(1 / 30); await S(g, 'day-crane');
  await g.eval(() => { window.__dir = null; }); await g.close();
}
if (which === 'all' || which === 'horde') {
  const g = await openGame(); await g.start(); await g.eval(() => __game.debug.giveAll());
  await night(g); await S(g, 'night-start');
  await g.eval(() => { __game.debug.spawnWave(20, 'walker'); __game.debug.spawnWave(6, 'runner'); __game.debug.spawnWave(2, 'brute'); __game.debug.spawnWave(3, 'spitter'); });
  await g.advance(4); await S(g, 'horde-approach');
  await g.eval(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit3' })));
  await fire(g, true); await fight(g, 6, 'horde-fight', 1.5); await fire(g, false);
  await g.close();
}
if (which === 'all' || which === 'boss') {
  const g = await openGame(); await g.start(); await g.eval(() => __game.debug.giveAll());
  await night(g); await g.eval(() => __game.debug.spawnBoss()); await g.advance(3); await S(g, 'boss-rise');
  await g.eval(() => { const b = __game.zombies.boss, p = __game.player.position; console.log(b && b.position.distanceTo(p)); });
  await fight(g, 6, 'boss', 1, ['boss']);
  await g.close();
}
if (which === 'all' || which === 'dawn') {
  const g = await openGame(); await g.start(); await g.eval(() => __game.debug.giveAll());
  await night(g); await g.eval(() => { __game.debug.spawnWave(25, 'walker'); __game.skills.addUltKills(20); });
  await g.advance(6);
  await g.eval(() => { const z = __nearest(); __aim({ x: z.position.x, y: z.position.y, z: z.position.z }, { k: 1 }); });
  await g.eval(() => __game.emit('keydown', 'KeyX'));
  for (let t = 0; t < 120; t++) { await g.advance(1 / 30); if (t % 15 === 0) await S(g, `dawn-${t}`); }
  await g.close();
}
if (which === 'all' || which === 'gatling') {
  const g = await openGame(); await g.start(); await g.eval(() => { __game.debug.giveGatling(); __game.debug.giveFlamethrower(); });
  await night(g); await g.eval(() => { __game.debug.spawnWave(20, 'walker'); __game.debug.spawnWave(6, 'runner'); });
  await g.advance(5);
  await g.eval(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit5' })));
  await g.advance(1); await fire(g, true); await fight(g, 4, 'heavy', 1); await fire(g, false);
  await g.close();
}
