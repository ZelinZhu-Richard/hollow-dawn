// One recipe per footage clip. Usage: node capture/shots.mjs <name|all> [...]   (PREVIEW=1 for 4 stills each)
import { openGame, key } from './lib.mjs';

const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
};
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// page-side setup shared by recipes
async function setup(g, { night = false, weapons = true } = {}) {
  await g.start();
  await g.eval(() => {
    const G = window.__game, V = G.THREE.Vector3;
    window.__P0 = G.player.position.clone();
    // ground point at distance d along heading a (radians, 0 = player's start forward)
    window.__pt = (d, a, base) => {
      const b = base || window.__P0, yaw0 = window.__yaw0;
      const h = yaw0 + a, x = b.x - Math.sin(h) * d, z = b.z - Math.cos(h) * d;
      return new V(x, G.world.heightAt(x, z), z);
    };
    window.__yaw0 = G.player.yaw;
    window.__spawnArc = (type, n, d0, d1, spread, a0 = 0) => {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, d = d0 + (d1 - d0) * ((i * 0.618) % 1);
        G.zombies.spawn(type, window.__pt(d, a0 + (u - 0.5) * spread));
      }
    };
    G.loot.inventory.scrap = 60;
    // re-point heading 0 at the most open wedge (no barn between camera, player and horde)
    const free = (h) => {
      let m = 60;
      for (const y of [0.6, 1.6, 3.2]) {
        const o = new V(window.__P0.x, window.__P0.y + y, window.__P0.z), d = new V(-Math.sin(h), 0, -Math.cos(h));
        const r = G.world.raycast(o, d, 60); if (r && r.distance !== undefined) m = Math.min(m, r.distance);
        else if (r && r.point) m = Math.min(m, r.point.distanceTo(o));
      }
      return m;
    };
    let best = 0, bestScore = -1;
    for (let k = 0; k < 64; k++) {
      const h = (k / 64) * Math.PI * 2;
      let s = 1e9; for (const w of [-0.5, -0.25, 0, 0.25, 0.5]) s = Math.min(s, free(h + w));
      const back = Math.min(free(h + Math.PI), free(h + Math.PI + 0.4), free(h + Math.PI - 0.4));
      const score = Math.min(s, 40) + Math.min(back, 12) * 0.5;
      if (score > bestScore) { bestScore = score; best = h; }
    }
    window.__yaw0 = best; G.player.yaw = best; G.player.pitch = -0.05;
    window.__openScore = bestScore;
    window.__sunH = () => { const L = G.world.sunLight, d = L.position.clone().sub(L.target.position); return Math.atan2(-d.x, -d.z); };
  });
  if (weapons) await g.eval(() => window.__game.debug.giveAll());
  if (night) {
    await g.eval(() => window.__game.debug.skipToNight());
    await g.advance(12);
    await g.eval(() => { for (const z of window.__game.zombies.list) z.alive && window.__game.zombies.damage && 0; });
  }
}
const dir = (g, pos, look, fov, roll = 0) => g.eval((d) => { window.__dir = d; }, { pos, look, fov, roll });
const P = (g) => g.eval(() => { const p = window.__game.player.position; return [p.x, p.y, p.z]; });
const pt = (g, d, a) => g.eval(({ d, a }) => { const v = window.__pt(d, a); return [v.x, v.y, v.z]; }, { d, a });
const fire = (g, on) => g.eval((on) => { window.__game.player.input.fire = on; }, on);
const select = (g, slot) => key(g, `Digit${slot}`).then(() => key(g, `Digit${slot}`, false));
const aimNearest = (g, k = 0.3, types = null) => g.eval(({ k, types }) => {
  const z = window.__nearest(types); if (z) window.__aim({ x: z.position.x, y: z.position.y + 1.2, z: z.position.z }, { k });
}, { k, types });
const clearZ = (g) => g.eval(() => { const Z = window.__game.zombies; Z.clear && Z.clear(); });

// bank the first kill-perk before recording (20 kills) so the picker can't pop up mid-take
async function bankPerk(g) {
  await g.eval(() => { const G = window.__game, p = G.player.position;
    for (let i = 0; i < 20; i++) G.emit('zombieKilled', { zombie: { position: p.clone(), type: 'walker', boss: false, alive: false }, headshot: false, type: 'walker', position: p.clone(), boss: false, source: 'capture' }); });
  for (let k = 0; k < 30; k++) {
    await g.advance(0.3);
    if (await g.eval(() => window.__game.choosing)) { await key(g, 'Digit1'); await g.advance(0.05); await key(g, 'Digit1', false); }
  }
  await g.advance(0.5);
  const choosing = await g.eval(() => window.__game.choosing);
  if (choosing) console.error('perk picker still open');
}

const R = {};

// S1 — crane rise over Harrow Farm, day, HUD off
R['day-crane'] = async (g) => {
  await setup(g, { weapons: false });
  await g.hideHud();
  await g.eval(() => { window.__game.phaseTime = 20; });
  const p = await P(g);
  const a = await pt(g, -3.5, 0.45), far = await pt(g, -48, 0.55), l0 = await pt(g, 14, 0), l1 = await pt(g, 8, 0);
  const start = [a[0], p[1] + 1.7, a[2]], end = [far[0], p[1] + 34, far[2]];
  const look0 = [l0[0], p[1] + 1.4, l0[2]], look1 = [l1[0], p[1], l1[2]];
  await key(g, 'KeyW');
  await g.record('day-crane', 7.5, async (i, t) => {
    if (i === 40) await key(g, 'KeyW', false);
    const u = ease.inOut(clamp01(t / 7.2));
    await dir(g, lerp3(start, end, u), lerp3(look0, look1, u), lerp(58, 46, u));
  });
};

// S2 — building before dark: turret then lamp, HUD on
R['day-build'] = async (g) => {
  await setup(g, { weapons: false });
  await g.eval(() => { window.__game.phaseTime = 40; window.__game.player.yaw = window.__yaw0 + 2.2; window.__game.player.pitch = -0.32; });
  await g.advance(0.5);
  await g.eval(() => window.__game.build.select('turret'));
  await g.record('day-build', 4.5, async (i) => {
    if (i === 24) await fire(g, true);
    if (i === 26) await fire(g, false);
    if (i === 50) await g.eval(() => { window.__game.player.yaw += 0.55; window.__game.build.select('lamp'); });
    if (i === 78) await fire(g, true);
    if (i === 80) await fire(g, false);
    if (i > 26 && i < 50) await g.eval(() => { window.__game.player.yaw += 0.02; });
  });
};

// S3 — dusk timelapse, HUD off
R['dusk'] = async (g) => {
  await setup(g, { weapons: false });
  await g.hideHud();
  await g.eval(() => { const G = window.__game; G.phaseTime = G.phaseDuration - 12; });
  await g.advance(0.2);
  const sh = await g.eval(() => window.__sunH() - window.__yaw0);
  const p = await P(g), a = await pt(g, -5, sh + 0.8), b = await pt(g, 40, sh + 0.1);
  await g.record('dusk', 4, async (i, t) => {
    await g.advance(0.16); // ~5x time-lapse on top of the 1/30 s frame step
    const u = ease.inOut(t / 4);
    await dir(g, lerp3([a[0], p[1] + 3.0, a[2]], [a[0], p[1] + 4.2, a[2]], u), [b[0], p[1] + 7, b[2]], lerp(54, 50, u));
  });
};

// S4 — the horde out of the treeline, low angle, HUD off
R['horde'] = async (g) => {
  await setup(g, { night: true, weapons: false });
  await g.hideHud();
  await clearZ(g);
  await g.eval(() => { window.__game.player.flashlightOn = true; window.__spawnArc('walker', 22, 16, 34, 1.3); window.__spawnArc('runner', 4, 26, 34, 0.9); window.__spawnArc('brute', 2, 22, 30, 0.5); });
  await g.advance(1.2);
  const p = await P(g), c0 = await pt(g, 5, 0.12), c1 = await pt(g, 8.5, 0.08), look = await pt(g, 24, 0);
  await g.record('horde', 6.5, async (i, t) => {
    const u = ease.inOut(t / 6.5);
    await dir(g, lerp3([c0[0], p[1] + 0.45, c0[2]], [c1[0], p[1] + 0.55, c1[2]], u), [look[0], p[1] + 1.4, look[2]], lerp(46, 38, u));
  });
};

// S5 — four weapons vs the horde, HUD off (quads), third-person game camera
const fight = (name, slot, extra) => async (g) => {
  await setup(g, { night: true });
  if (extra) await extra(g);
  await g.hideHud();
  await clearZ(g);
  await g.eval(() => { window.__spawnArc('walker', 14, 9, 18, 1.4); window.__spawnArc('runner', 4, 12, 20, 1.0); });
  await g.advance(1.5);
  await select(g, slot);
  await g.advance(0.6);
  await aimNearest(g, 1);
  await fire(g, true);
  await g.record(name, 4.5, async () => { await aimNearest(g, 0.25); });
  await fire(g, false);
};
R['shotgun'] = fight('shotgun', 4);
R['rifle'] = fight('rifle', 3);
R['smg'] = fight('smg', 2);
R['gatling'] = fight('gatling', 5, (g) => g.eval(() => window.__game.debug.giveGatling()));
// S6 — flamethrower hero, HUD on
R['flamer'] = async (g) => {
  await setup(g, { night: true });
  await g.eval(() => window.__game.debug.giveFlamethrower());
  await bankPerk(g);
  await clearZ(g);
  await g.eval(() => { window.__spawnArc('walker', 16, 6, 14, 1.2); window.__spawnArc('runner', 5, 9, 16, 0.8); });
  await g.advance(1.5);
  await select(g, 5); await g.advance(0.6); await aimNearest(g, 1);
  await fire(g, true);
  await g.record('flamer', 4.5, async () => { await aimNearest(g, 0.2); });
  await fire(g, false);
};

// S7 — abilities, HUD on
const ability = (name, fn) => async (g) => {
  await setup(g, { night: true });
  await clearZ(g);
  await g.eval(() => { window.__spawnArc('walker', 14, 5, 13, 1.6); window.__spawnArc('runner', 3, 8, 14, 0.8); });
  await g.advance(1.2);
  await aimNearest(g, 1);
  await g.record(name, 2.6, async (i) => fn(g, i));
};
R['dash'] = ability('dash', async (g, i) => {
  // sideways: the afterimage streaks across the frame instead of into the farmhouse
  if (i === 8) await key(g, 'KeyD');
  if (i === 14) await key(g, 'KeyQ'); if (i === 16) await key(g, 'KeyQ', false);
  if (i === 30) { await key(g, 'KeyD', false); await key(g, 'KeyA'); }
  if (i === 40) await key(g, 'KeyQ'); if (i === 42) await key(g, 'KeyQ', false);
  if (i === 60) await key(g, 'KeyA', false);
});
R['slam'] = ability('slam', async (g, i) => {
  if (i === 6) await key(g, 'Space'); if (i === 8) await key(g, 'Space', false);
  if (i === 16) await key(g, 'Space'); if (i === 18) await key(g, 'Space', false);
  if (i === 30) await key(g, 'KeyC'); if (i === 32) await key(g, 'KeyC', false);
});
R['frag'] = ability('frag', async (g, i) => {
  if (i === 0) await g.eval(() => { window.__game.player.pitch = -0.12; });
  if (i === 4) await key(g, 'KeyG'); if (i === 6) await key(g, 'KeyG', false);
});
R['flare'] = ability('flare', async (g, i) => {
  if (i === 0) await g.eval(() => { window.__game.player.pitch = -0.25; });
  if (i === 4) await key(g, 'KeyE'); if (i === 6) await key(g, 'KeyE', false);
});

// S8 — the Hollow King rises; real lens crash zoom (FOV) at CRASH frame, HUD off
const CRASH = 46; // clip frame where the 6 f crash lands; film aligns it to b47 (src/timeline.ts BOSS_CRASH)
// fov(i) is mirrored in src/scenes.tsx PUSH_FOV (zoom blur): keep both in step
const bossFov = (i) => {
  if (i < CRASH - 6) return i >= CRASH - 14 ? lerp(49, 49 * 1.03, ease.inOut(clamp01((i - (CRASH - 14)) / 8))) : lerp(52, 49, Math.min(1, i / (CRASH - 14)));
  return lerp(49 * 1.03, 17, Math.pow(Math.min(1, (i - (CRASH - 6)) / 6), 3));
};
R['boss'] = async (g) => {
  await setup(g, { night: true });
  await g.hideHud();
  await clearZ(g);
  await g.eval(() => { const G = window.__game; G.player.flashlightOn = true; window.__boss = G.zombies.spawnBoss(window.__pt(14, 0)); window.__spawnArc('walker', 6, 15, 22, 1.8); });
  await g.advance(0.9);
  const p = await P(g), cam = await pt(g, 3.2, 0.55), bp = await pt(g, 14, 0);
  await g.record('boss', 6, async (i) => {
    const b = await g.eval(() => { const z = window.__boss; return z ? [z.position.x, z.position.y, z.position.z, z.height || 3.5] : null; });
    const head = b ? [b[0], b[1] + b[3] * 0.82, b[2]] : [bp[0], bp[1] + 3, bp[2]];
    const mid = b ? [b[0], b[1] + b[3] * 0.5, b[2]] : [bp[0], bp[1] + 1.8, bp[2]];
    const look = i >= CRASH - 6 ? lerp3(mid, head, Math.pow(clamp01((i - (CRASH - 6)) / 6), 3)) : mid;
    await dir(g, [cam[0], p[1] + 0.7, cam[2]], look, bossFov(i));
  });
};
R['boss-fight'] = async (g) => {
  await setup(g, { night: true });
  await g.eval(() => window.__game.debug.giveFlamethrower());
  await clearZ(g);
  await g.eval(() => { const G = window.__game; window.__boss = G.zombies.spawnBoss(window.__pt(11, 0)); window.__spawnArc('walker', 4, 8, 13, 2.2); });
  await g.advance(3.2);
  await select(g, 3); await g.advance(0.5);
  await fire(g, true);
  await g.record('boss-fight', 4.5, async () => { await aimNearest(g, 0.35, ['boss']); });
  await fire(g, false);
};

// S9 — legendary perk picker, HUD on
R['perks'] = async (g) => {
  await setup(g, { night: true });
  await g.advance(1);
  await g.record('perks', 3.4, async (i) => {
    if (i === 8) await g.eval(() => window.__game.debug.offerPerks(true));
  });
};
// S9b — Dawnbreaker strike, wide, HUD off
R['dawn'] = async (g) => {
  await setup(g, { night: true });
  await g.hideHud();
  await clearZ(g);
  await g.eval(() => { window.__spawnArc('walker', 18, 14, 22, 0.9); window.__spawnArc('brute', 2, 16, 20, 0.4); window.__game.skills.addUltKills(20); });
  await g.advance(1.5);
  const p = await P(g), tgt = await pt(g, 18, 0), cam = await pt(g, -7, 0.12);
  await g.eval(({ tgt }) => window.__aim({ x: tgt[0], y: tgt[1], z: tgt[2] }, { k: 1 }), { tgt });
  await g.record('dawn', 4.2, async (i, t) => {
    if (i === 49) await g.eval(() => window.__game.emit('keydown', 'KeyX'));
    const u = ease.out(clamp01(t / 4.2));
    await dir(g, lerp3([cam[0], p[1] + 3.2, cam[2]], [cam[0], p[1] + 4.2, cam[2]], u), [tgt[0], tgt[1] + 3, tgt[2]], lerp(56, 50, u));
  });
};

// S10 — sunrise pull-back, HUD off
R['sunrise'] = async (g) => {
  await setup(g, { night: true });
  await g.hideHud();
  await clearZ(g);
  await g.eval(() => { const G = window.__game; G.phaseTime = G.phaseDuration - 8; });
  await g.advance(0.2);
  const sh = await g.eval(() => window.__sunH() - window.__yaw0);
  await g.eval((sh) => { window.__game.player.yaw = window.__yaw0 + sh; }, sh);
  const p = await P(g), c0 = await pt(g, -3.4, sh + 0.35), c1 = await pt(g, -30, sh + 0.3), look = await pt(g, 40, sh);
  await g.record('sunrise', 9.5, async (i, t) => {
    await g.advance(0.035);
    const u = ease.out(clamp01(t / 9.2));
    await dir(g, lerp3([c0[0], p[1] + 1.7, c0[2]], [c1[0], p[1] + 14, c1[2]], u), lerp3([p[0], p[1] + 1.4, p[2]], [look[0], p[1] + 4, look[2]], ease.inOut(clamp01(t / 6.8))), lerp(40, 50, u));
  });
};

const names = process.argv.slice(2);
const list = names[0] === 'all' || !names.length ? Object.keys(R) : names;
for (const n of list) {
  const g = await openGame({ seed: 11 });
  try { await R[n](g); } catch (e) { console.error(n, e); }
  await g.close();
}
