// Frame-exact gameplay capture for HOLLOW DAWN.
// The game runs on requestAnimationFrame + THREE.Clock (performance.now). We replace both with a
// virtual clock, so every captured frame advances the simulation by exactly 1/30 s no matter how
// slow the screenshot is. Math.random is seeded, so a take is reproducible.
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

export const GAME_URL = process.env.GAME_URL || 'http://localhost:5173/';
export const FPS = 30;
const SUB = 2; // simulation substeps per output frame (60 Hz sim, 30 fps footage)

const INIT = (seed) => {
  let s = seed >>> 0;
  Math.random = () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const vc = { now: 1000, queue: [] };
  window.__vc = vc;
  performance.now = () => vc.now;
  window.requestAnimationFrame = (cb) => { vc.queue.push(cb); return vc.queue.length; };
  window.cancelAnimationFrame = () => {};
  vc.tick = (ms) => {
    vc.now += ms;
    const q = vc.queue.splice(0);
    for (const cb of q) { try { cb(vc.now); } catch (e) { console.error(e); } }
  };
};

export async function openGame({ seed = 7, hud = true } = {}) {
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()); });
  await page.addInitScript(INIT, seed);
  await page.goto(GAME_URL);
  await page.waitForFunction(() => window.__game && window.__game.player && window.__vc.queue.length > 0, null, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  if (!hud) await page.addStyleTag({ content: '#hud{display:none!important}' });
  // director camera: window.__dir = { pos:[x,y,z], look:[x,y,z], fov } replaces the game camera for the
  // render only (state restored afterwards so the player's own camera smoothing is untouched).
  // __aim(target, opts) turns the survivor toward a world point; __nearest() finds the closest zombie.
  await page.evaluate(() => {
    const G = window.__game, R = G.renderer, cam = G.camera, orig = R.render.bind(R);
    const sp = cam.position.clone(), sq = cam.quaternion.clone();
    R.render = (scene, camera) => {
      const d = window.__dir;
      if (!d || camera !== cam) return orig(scene, camera);
      sp.copy(cam.position); sq.copy(cam.quaternion); const sf = cam.fov;
      cam.position.set(d.pos[0], d.pos[1], d.pos[2]);
      cam.up.set(0, 1, 0); cam.lookAt(d.look[0], d.look[1], d.look[2]);
      if (d.roll) cam.rotateZ(d.roll);
      if (d.fov) { cam.fov = d.fov; cam.updateProjectionMatrix(); }
      orig(scene, camera);
      cam.position.copy(sp); cam.quaternion.copy(sq);
      if (d.fov) { cam.fov = sf; cam.updateProjectionMatrix(); }
    };
    window.__nearest = (types) => {
      const p = G.player.position; let best = null, bd = 1e9;
      for (const z of G.zombies.list) {
        if (!z.alive || (types && !types.includes(z.type))) continue;
        const d = z.position.distanceTo(p); if (d < bd) { bd = d; best = z; }
      }
      return best;
    };
    window.__aim = (pt, { k = 0.35, pitchBias = 0 } = {}) => {
      const p = G.player.position, dx = pt.x - p.x, dz = pt.z - p.z;
      const yaw = Math.atan2(-dx, -dz), dist = Math.hypot(dx, dz) || 1;
      const pitch = Math.atan2((pt.y || p.y) - (p.y + 1.5), dist) + pitchBias;
      let dy = yaw - G.player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      G.player.yaw += dy * k; G.player.pitch += (pitch - G.player.pitch) * k;
    };
  });
  const g = {
    page, browser,
    // run the simulation without recording
    async advance(seconds) {
      const n = Math.round(seconds * FPS * SUB);
      await page.evaluate(({ n, ms }) => { for (let i = 0; i < n; i++) window.__vc.tick(ms); }, { n, ms: 1000 / FPS / SUB });
    },
    eval: (fn, arg) => page.evaluate(fn, arg),
    async start() {
      await page.evaluate(() => { const G = window.__game; G.debug.noLock = true; G.debug.god = true; G.start(); });
      await g.advance(0.2);
    },
    async hideHud(on = true) {
      await page.evaluate((on) => { document.getElementById('hud').style.visibility = on ? 'hidden' : ''; }, on);
    },
    // record `seconds` of footage; `each(frameIndex, t)` runs in node before each frame (may call g.eval)
    // PREVIEW=1 simulates every frame but only screenshots first / middle / last into capture/preview
    async record(name, seconds, each) {
      const preview = !!process.env.PREVIEW;
      const dir = path.resolve(preview ? 'capture/preview' : 'capture/frames', preview ? '' : name);
      if (!preview) rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      const n = Math.round(seconds * FPS);
      const marks = preview ? new Set([0, Math.floor(n / 3), Math.floor(2 * n / 3), n - 1]) : null;
      for (let i = 0; i < n; i++) {
        if (each) await each(i, i / FPS);
        await page.evaluate(({ k, ms }) => { for (let j = 0; j < k; j++) window.__vc.tick(ms); }, { k: SUB, ms: 1000 / FPS / SUB });
        if (preview) { if (marks.has(i)) await page.screenshot({ path: path.join(dir, `${name}-${String(i).padStart(3, '0')}.png`), type: 'png' }); continue; }
        await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`), type: 'png' });
      }
      if (preview) { console.log(`previewed ${name}`); return; }
      const out = path.resolve('public/footage', `${name}.mp4`);
      mkdirSync(path.dirname(out), { recursive: true });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'),
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
      console.log(`recorded ${name}: ${n} frames -> ${out}`);
      return out;
    },
    async shot(file) { await page.screenshot({ path: file }); },
    close: () => browser.close(),
  };
  return g;
}

// helpers usable inside g.eval
export const key = (g, code, down = true) => g.eval(({ code, down }) => {
  window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
}, { code, down });
export const tap = async (g, code) => { await key(g, code, true); await g.advance(1 / 30); await key(g, code, false); };
