// Tokens lifted verbatim from workspace/index.html (:root) — the film reuses the game's own skin.
export const C = {
  night: '#0b1020',
  ink: '#070a14',
  ember: '#ff7a3c',
  emberHot: '#ffa06e',
  bone: '#e8e4d8',
  dim: 'rgba(232,228,216,.55)',
  toxic: '#9be564',
  blood: '#d2323f',
  steel: '#8d99ae',
  line: 'rgba(232,228,216,.16)',
  panel: 'rgba(8,11,22,.62)',
  hot: '#fff5ee',
};
export const FONT = {
  display: '"Avenir Next Condensed", "DIN Condensed", "Arial Narrow", "Helvetica Neue", sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
};
// the Drop-in button's clipped corner
export const CLIP = 'polygon(0 0, 100% 0, 100% 68%, 94% 100%, 0 100%)';
export const alpha = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
