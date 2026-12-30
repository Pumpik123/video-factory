import {CanvasTexture, SRGBColorSpace} from 'three';
import type {Planet} from '../types';

type Look = {colors: string[]; kind: 'gas' | 'rock' | 'sun'; glow: string; sky: [string, string]; ring?: string};

/** colors: у газовых планет это полосы, у каменных высоты от низких к высоким. sky: цвета облаков при падении. */
export const LOOKS: Record<Planet, Look> = {
  jupiter: {kind: 'gas', glow: '#ffb27a', sky: ['#ffcf96', '#7c3524'], colors: ['#8f5a3c', '#f3dcb8', '#c98552', '#fbeed6', '#b5613a', '#f0cfa0', '#d79a68', '#fff3de', '#a8593a', '#e8c290', '#8f5a3c']},
  saturn: {kind: 'gas', glow: '#ffe2a8', sky: ['#ffe9b8', '#8a6433'], ring: '#e6cf9d', colors: ['#b89560', '#f2dfae', '#dcc088', '#fbf0cc', '#cfae74', '#efd9a2', '#b89560']},
  neptune: {kind: 'gas', glow: '#6fb4ff', sky: ['#7fc4ff', '#142a78'], colors: ['#1c3f9e', '#3d74e0', '#2a55c4', '#6aa6ff', '#2f62d2', '#4d88ee', '#1c3f9e']},
  earth: {kind: 'rock', glow: '#7cc4ff', sky: ['#d5efff', '#3d7fc4'], colors: ['#14418f', '#1d5fbd', '#2f86d6', '#e8d9a0', '#56ab5b', '#2f7f45', '#8a7b5c', '#ffffff']},
  mars: {kind: 'rock', glow: '#ff9a6b', sky: ['#ffc29a', '#8a3a22'], colors: ['#6e2a1c', '#95402a', '#b9553a', '#d2714c', '#e39a6c', '#f0b98c']},
  moon: {kind: 'rock', glow: '#aab4d8', sky: ['#cdd3ea', '#3a4060'], colors: ['#565c74', '#747a92', '#9298ae', '#b2b7c9', '#d3d7e3']},
  sun: {kind: 'sun', glow: '#ffb02e', sky: ['#fff0a0', '#ff6a1a'], colors: ['#ff7a12', '#ff9d1f', '#ffc23a', '#ffe27a', '#fff6c9']},
};

export const hash = (x: number, y: number, z: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const noise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = (v: number) => v * v * (3 - 2 * v);
  const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  const row = (dy: number, dz: number) => mix(hash(xi, yi + dy, zi + dz), hash(xi + 1, yi + dy, zi + dz), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
};
const fbm = (x: number, y: number, z: number, octaves: number) => {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise(x, y, z) * amp;
    norm += amp;
    amp *= 0.5; x = x * 2 + 17; y = y * 2 + 5; z = z * 2 + 31;
  }
  return sum / norm;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const cache = new Map<Planet, CanvasTexture>();

/** Рисует поверхность планеты шумом. Шум берётся в точках сферы, поэтому шва нет. */
export const planetTexture = (planet: Planet) => {
  const ready = cache.get(planet);
  if (ready) return ready;
  const {colors, kind} = LOOKS[planet];
  const palette = colors.map(rgb);
  const W = 1024, H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(W, H);
  for (let j = 0; j < H; j++) {
    const lat = (j / H) * Math.PI, y = Math.cos(lat), r = Math.sin(lat);
    for (let i = 0; i < W; i++) {
      const lon = (i / W) * Math.PI * 2, x = Math.cos(lon) * r, z = Math.sin(lon) * r;
      let v: number;
      if (kind === 'gas') {
        const swirl = fbm(x * 3 + 9, y * 9, z * 3 + 9, 4) - 0.5;
        v = j / H + swirl * 0.09 + (fbm(x * 6, y * 34, z * 6, 2) - 0.5) * 0.045;
        // Большое Красное Пятно
        const dx = (i / W - 0.3) * 2.1, dy = j / H - 0.62, d = Math.hypot(dx / 1.75, dy) / 0.062;
        if (planet === 'jupiter' && d < 1.35) v = d < 1 ? 0.4 + Math.sin(d * 9 + swirl * 9) * 0.035 : 0.7;
      } else {
        v = (fbm(x * 2.2 + 4, y * 2.2 + 7, z * 2.2 + 2, 5) - 0.25) * 1.9;
        if (planet === 'earth' && Math.abs(y) > 0.86 + swirlEdge(x, z)) v = 1;
      }
      const p = Math.min(0.9999, Math.max(0, v)) * (palette.length - 1);
      const k = Math.floor(p), f = Math.min(1, Math.max(0, (p - k - 0.3) / 0.4)); // мягкие, но заметные границы
      const o = (j * W + i) * 4;
      for (let c = 0; c < 3; c++) image.data[o + c] = mix(palette[k][c], palette[k + 1][c], f);
      image.data[o + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  cache.set(planet, texture);
  return texture;
};
const swirlEdge = (x: number, z: number) => (fbm(x * 5, 3, z * 5, 3) - 0.5) * 0.12;
