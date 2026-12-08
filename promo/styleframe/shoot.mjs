import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file://' + process.cwd() + '/styleframe/index.html'); await p.evaluate(() => document.fonts.ready);
for (const id of ['f1', 'f2', 'f3']) await p.locator('#' + id).screenshot({ path: 'styleframe/' + id + '.png' });
await b.close();
