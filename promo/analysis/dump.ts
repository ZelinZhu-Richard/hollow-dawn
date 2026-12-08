import { SFX } from '../src/sfx';
import { SHOTS, DURATION, beatF } from '../src/timeline';
console.log(JSON.stringify({ SFX, SHOTS, DURATION, beats: Object.fromEntries(Array.from({ length: 80 }, (_, n) => [n, beatF(n)])) }));
