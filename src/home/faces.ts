/** Плоские лица героев. Рисуются кодом, но их можно заменить картинками: см. README, раздел «Лица». */

export type Mood = 'calm' | 'joy' | 'anger' | 'sad' | 'fear' | 'surprise' | 'sarcasm' | 'hurt' | 'tired' | 'special';
export type Mouth = 'X' | 'M' | 'e' | 'A' | 'O' | 'E' | 'F';
export type HeroName = 'phil' | 'frida' | 'tony' | 'rowan' | 'bella' | 'wanda' | 'mike' | 'walter' | 'kevin' | 'steve' | 'greta' | 'dolores' | 'vincent' | 'otis' | 'remy' | 'vera';

/** open: насколько открыт глаз; tilt: наклон века (плюс злость, минус грусть); brow*: высота и наклон бровей; smile: углы рта; gap: приоткрытый рот. */
type Pose = {
  openL: number; openR: number; tilt: number; low: number; pupil: number; x: number; y: number; cross: number;
  browL: number; browR: number; browTilt: number; smile: number; gap: number; wide: number; skew: number; teeth: number;
};
const base: Pose = {openL: 0.85, openR: 0.85, tilt: 0, low: 0, pupil: 1, x: 0, y: 0, cross: 0, browL: 0, browR: 0, browTilt: 0, smile: 0.12, gap: 0, wide: 0.75, skew: 0, teeth: 0};

const MOODS: Record<Mood, Partial<Pose>> = {
  calm: {},
  joy: {openL: 0.95, openR: 0.95, low: 0.38, browL: 16, browR: 16, pupil: 1.12, smile: 1, gap: 0.5, wide: 1.15, teeth: 1},
  anger: {openL: 0.7, openR: 0.7, tilt: 0.5, pupil: 0.8, browL: -20, browR: -20, browTilt: 0.42, smile: -0.7, wide: 0.85, low: 0.12},
  sad: {openL: 0.72, openR: 0.72, tilt: -0.42, y: 0.35, pupil: 1.15, browL: 6, browR: 6, browTilt: -0.42, smile: -0.75, wide: 0.7},
  fear: {openL: 1.14, openR: 1.14, pupil: 0.5, browL: 24, browR: 24, browTilt: -0.4, smile: -0.5, gap: 0.34, wide: 1.1, teeth: 1},
  surprise: {openL: 1.18, openR: 1.18, pupil: 0.72, browL: 36, browR: 36, smile: 0, gap: 0.75, wide: 0.5},
  sarcasm: {openL: 0.5, openR: 0.74, pupil: 0.95, x: 0.2, browL: -14, browR: 32, browTilt: 0.1, smile: 0.5, skew: 0.55, wide: 0.8},
  hurt: {openL: 0.62, openR: 0.62, tilt: 0.12, x: 0.8, y: -0.1, browL: -10, browR: -10, browTilt: 0.22, smile: -0.55, wide: 0.42},
  tired: {openL: 0.34, openR: 0.34, y: 0.3, browL: -4, browR: -4, browTilt: -0.16, smile: -0.22, wide: 0.6, low: 0.1},
  special: {},
};

type Look = {
  skin: string; iris: string; brow: string; browWidth: number; eyeW: number; eyeH: number; eyeX: number; pupil: number;
  lid: number; lashes?: boolean; bags?: boolean; mouthW: number; lip?: string; messy?: boolean; always?: Partial<Pose>; moods?: Partial<Record<Mood, Partial<Pose>>>; flat?: boolean; special: Partial<Pose>;
};
export const LOOKS: Record<HeroName, Look> = {
  phil: {skin: '#38c6c0', iris: '#2b2350', brow: '#1a1833', browWidth: 13, eyeW: 62, eyeH: 78, eyeX: 78, pupil: 42, lid: 0, mouthW: 74,
    special: {openL: 0.8, openR: 0.62, pupil: 0.8, y: -1.25, x: 0.1, browL: 26, browR: 20, browTilt: -0.45, smile: -0.35, gap: 0.42, wide: 0.75}},
  frida: {skin: '#bfe3f2', iris: '#3f7fb0', brow: '#28415e', browWidth: 12, eyeW: 66, eyeH: 48, eyeX: 82, pupil: 26, lid: 0.2, lashes: true, mouthW: 60, lip: '#b8325c',
    special: {openL: 0.55, openR: 0.55, tilt: 0.22, pupil: 0.8, browL: -10, browR: 14, smile: -0.35, wide: 0.7}},
  tony: {skin: '#f0643c', iris: '#1a1833', brow: '#3a1a16', browWidth: 34, eyeW: 42, eyeH: 46, eyeX: 74, pupil: 21, lid: 0.05, mouthW: 122,
    special: {openL: 0.6, openR: 0.6, low: 0.25, browL: -8, browR: 22, browTilt: 0.12, smile: 0.7, skew: 0.35, wide: 1}},
  rowan: {skin: '#c9b6f2', iris: '#1a1833', brow: '#43306e', browWidth: 9, eyeW: 64, eyeH: 66, eyeX: 76, pupil: 15, lid: 0, mouthW: 54,
    special: {openL: 1.18, openR: 1.18, pupil: 0.8, cross: -1, browL: 28, browR: 28, browTilt: -0.4, smile: -0.6, gap: 0.3, wide: 1.2, teeth: 1}},
  bella: {skin: '#ffc531', iris: '#a3341f', brow: '#7a3310', browWidth: 15, eyeW: 66, eyeH: 70, eyeX: 78, pupil: 28, lid: 0, mouthW: 104,
    special: {openL: 1.1, openR: 1.1, pupil: 0.6, browL: 8, browR: 8, browTilt: 0.35, smile: 0.2, gap: 1.35, wide: 1.1, teeth: 1}},
  wanda: {skin: '#f3eef8', iris: '#6a4a9c', brow: '#4a3569', browWidth: 13, eyeW: 70, eyeH: 48, eyeX: 82, pupil: 28, lid: 0.12, lashes: true, mouthW: 66, lip: '#8c3a78',
    special: {openL: 1.1, openR: 1.1, pupil: 1.25, y: -0.7, x: -0.5, browL: 32, browR: 32, browTilt: -0.35, smile: 0.35, wide: 0.45}},
  mike: {skin: '#5a86f0', iris: '#0e6b58', brow: '#17204d', browWidth: 18, eyeW: 56, eyeH: 62, eyeX: 78, pupil: 30, lid: 0, mouthW: 116,
    special: {openL: 0.95, openR: 0.02, low: 0.2, browL: 24, browR: -8, smile: 1, gap: 0.42, wide: 1.1, teeth: 1, skew: 0.2}},
  kevin: {skin: '#7fe3a4', iris: '#1d4f8f', brow: '#1f5a3c', browWidth: 11, eyeW: 64, eyeH: 70, eyeX: 120, pupil: 40, lid: 0, mouthW: 54,
    special: {openL: 1.16, openR: 1.16, pupil: 1.3, y: -0.15, browL: 18, browR: 18, browTilt: -0.12, smile: 1, gap: 0.62, wide: 1.1, teeth: 0}},
  steve: {skin: '#fff3dc', iris: '#2f7d4f', brow: '#6b5a44', browWidth: 9, eyeW: 82, eyeH: 90, eyeX: 90, pupil: 22, lid: 0, mouthW: 44,
    special: {openL: 1.2, openR: 1.2, pupil: 0.45, browL: 34, browR: 34, browTilt: -0.45, smile: -0.5, gap: 1.5, wide: 1.7, teeth: 1}},
  greta: {skin: '#f07ba0', iris: '#2d4a7a', brow: '#3b1c3a', browWidth: 24, eyeW: 58, eyeH: 50, eyeX: 78, pupil: 24, lid: 0.16, mouthW: 78,
    special: {openL: 0.7, openR: 0.7, tilt: -0.25, y: -0.9, x: 0.5, browL: 14, browR: 14, browTilt: -0.35, smile: -0.25, wide: 0.6}},
  dolores: {skin: '#ffb39e', iris: '#8a2f6b', brow: '#5a1f2e', browWidth: 11, eyeW: 66, eyeH: 62, eyeX: 80, pupil: 27, lid: 0.06, lashes: true, mouthW: 72, lip: '#b5173a',
    special: {openL: 0.8, openR: 0.8, tilt: 0.35, pupil: 0.55, browL: -16, browR: -16, browTilt: 0.45, smile: -0.35, wide: 0.42}},
  vincent: {skin: '#cfe6f7', iris: '#5b4a9c', brow: '#3a2a22', browWidth: 15, eyeW: 64, eyeH: 48, eyeX: 80, pupil: 25, lid: 0.24, mouthW: 76,
    special: {openL: 0.55, openR: 0.7, x: -0.5, y: -0.3, browL: 6, browR: 34, browTilt: 0.05, smile: 0.75, skew: 0.5, wide: 0.8}},
  otis: {skin: '#d99a72', iris: '#3d3a6b', brow: '#f2ede4', browWidth: 22, eyeW: 62, eyeH: 50, eyeX: 84, pupil: 24, lid: 0.3, mouthW: 88,
    special: {openL: 0.6, openR: 0.6, x: 0.9, y: -0.35, browL: 14, browR: 14, browTilt: -0.12, smile: 0.4, wide: 0.7}},
  walter: {skin: '#b9b2a3', iris: '#4c5a66', brow: '#f4f2ec', browWidth: 30, eyeW: 54, eyeH: 52, eyeX: 78, pupil: 22, lid: 0.22, bags: true, mouthW: 82,
    special: {openL: 0.75, openR: 0.18, browL: 6, browR: -20, browTilt: 0.28, smile: -0.7, skew: -0.3, wide: 0.9}},
  // messy: растрёпанные брови; always: поправка ко всем эмоциям, здесь кривой рот
  remy: {skin: '#a9a3d6', iris: '#7a4a2b', brow: '#6a4630', browWidth: 15, eyeW: 64, eyeH: 58, eyeX: 80, pupil: 25, lid: 0.34, bags: true, mouthW: 78, messy: true, always: {skew: 0.5, browR: 7, smile: 0.22, openL: 0.09, openR: 0.09},
    special: {openL: 0.56, openR: 0.46, low: 0.3, y: 0.12, pupil: 0.55, browL: -24, browR: -28, browTilt: 0.3, smile: -0.25, gap: 0.36, wide: 1.05, teeth: 1}},
  // flat: прямые ровные брови; moods: свои поправки к эмоции, здесь глаза всегда одинаковые. Фирменное лицо не моргает
  vera: {skin: '#b9c2cf', iris: '#0f8fb3', brow: '#1a1833', browWidth: 8, eyeW: 62, eyeH: 62, eyeX: 80, pupil: 27, lid: 0, mouthW: 42, flat: true,
    moods: {sarcasm: {openL: 0.6, openR: 0.6, x: 0}},
    special: {openL: 1, openR: 1, pupil: 0.85, browL: 2, browR: 2, smile: 0.62, wide: 1.25}},
};

const pose = (hero: HeroName, mood: Mood): Pose => {
  const p: Pose = {...base, ...MOODS[mood], ...LOOKS[hero].moods?.[mood], ...(mood === 'special' ? LOOKS[hero].special : {})};
  for (const [key, add] of Object.entries(LOOKS[hero].always ?? {})) p[key as keyof Pose] += add;
  return p;
};
const blend = (a: Pose, b: Pose, k: number) =>
  Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map((key) => [key, a[key] + (b[key] - a[key]) * k])) as Pose;

let INK = '#1a1833'; // цвет контура, в темноте его меняют
type C = CanvasRenderingContext2D;

const eye = (c: C, look: Look, p: Pose, side: -1 | 1) => {
  const open = Math.max(0, (side < 0 ? p.openL : p.openR) - look.lid * 0.6);
  const {eyeW: w} = look, h = look.eyeH * Math.max(1, open);
  c.save();
  c.translate(side * look.eyeX, 0);
  if (open < 0.1) { // закрыт
    c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, look.eyeH * 0.42, w, 0);
    c.lineWidth = 13; c.stroke(); c.restore(); return;
  }
  const shape = () => { c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); };
  shape(); c.fillStyle = '#fff'; c.fill();
  c.save(); shape(); c.clip();
  const r = look.pupil * p.pupil;
  const px = Math.max(-1.3, Math.min(1.3, p.x + side * p.cross * 0.9)) * (w - r * 0.55) * 0.75, py = p.y * (h - r * 0.4) * 0.72;
  c.fillStyle = look.iris; c.beginPath(); c.ellipse(px, py, r, r * 1.16, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(px - r * 0.32, py - r * 0.42, r * 0.36, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(px + r * 0.34, py + r * 0.44, r * 0.17, 0, Math.PI * 2); c.fill();
  // верхнее и нижнее веко
  const top = -h + (1 - Math.min(1, open)) * h * 2, slope = p.tilt * h * 0.8 * side;
  c.fillStyle = look.skin; c.lineWidth = 12;
  if (open < 0.97 || p.tilt) {
    c.beginPath(); c.moveTo(-w * 1.3, top + slope * 1.0); c.quadraticCurveTo(0, top - h * 0.12, w * 1.3, top - slope * 1.0);
    c.lineTo(w * 1.3, -h * 1.6); c.lineTo(-w * 1.3, -h * 1.6); c.closePath(); c.fill(); c.stroke();
  }
  if (p.low > 0.02) {
    const b = h - p.low * h * 1.2;
    c.beginPath(); c.moveTo(-w * 1.3, b + h * 0.35); c.quadraticCurveTo(0, b - h * 0.3, w * 1.3, b + h * 0.35);
    c.lineTo(w * 1.3, h * 1.6); c.lineTo(-w * 1.3, h * 1.6); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
  shape(); c.lineWidth = 12; c.stroke();
  if (look.lashes) {
    c.lineWidth = 10;
    for (const a of [0.28, 0.55, 0.82]) {
      const x = side * Math.cos(a) * w, y = -Math.sin(a) * h;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.24, y * 1.24 - 10); c.stroke();
    }
  }
  if (look.bags) {
    c.lineWidth = 8; c.beginPath(); c.moveTo(-w * 0.8, h + 14); c.quadraticCurveTo(0, h + 38, w * 0.8, h + 14); c.stroke();
  }
  c.restore();
};

const brow = (c: C, look: Look, p: Pose, side: -1 | 1) => {
  const lift = side < 0 ? p.browL : p.browR, w = look.eyeW * 0.86, turn = p.browTilt * side;
  c.save();
  c.translate(side * look.eyeX, -look.eyeH - 26 - look.browWidth * 0.4 - lift);
  c.rotate(-turn);
  c.strokeStyle = INK; c.lineWidth = look.browWidth + (look.browWidth > 16 ? 11 : 0);
  const arc = () => { c.beginPath(); c.moveTo(-w, 6); c.quadraticCurveTo(0, look.flat ? 6 : -16 - Math.max(0, lift) * 0.3, w, 6); c.stroke(); };
  if (look.messy) { // пучок волосков торчит в разные стороны
    const hairs = [[-1, 20, -0.5], [-0.72, 33, -0.95], [-0.42, 26, -0.15], [-0.12, 37, -0.5], [0.2, 27, 0.35], [0.48, 38, 0.1], [0.78, 28, 0.75], [1, 21, 0.45]];
    for (const [width, color] of [[look.browWidth + 11, INK], [look.browWidth, look.brow]] as const) {
      c.strokeStyle = color; c.lineWidth = width; arc();
      c.lineWidth = width - 5;
      for (const [x, l, a] of hairs) { const y = 6 - (1 - x * x) * 13, k = a * side + 0.12; c.beginPath(); c.moveTo(x * side * w, y); c.lineTo(x * side * w + Math.sin(k) * l, y - Math.cos(k) * l); c.stroke(); }
    }
    c.restore(); return;
  }
  arc();
  if (look.browWidth > 16) { c.strokeStyle = look.brow; c.lineWidth = look.browWidth; arc(); }
  c.restore();
};

const SPEECH: Record<Exclude<Mouth, 'X'>, {gap: number; wide: number; round: number; teeth: number}> = {
  M: {gap: 0, wide: 0.72, round: 0, teeth: 0},
  e: {gap: 0.32, wide: 0.72, round: 0.2, teeth: 1},
  A: {gap: 1.05, wide: 0.86, round: 0.35, teeth: 1},
  O: {gap: 0.72, wide: 0.44, round: 1, teeth: 0},
  E: {gap: 0.44, wide: 1.08, round: 0, teeth: 1},
  F: {gap: 0.2, wide: 0.78, round: 0, teeth: 2},
};

const mouth = (c: C, look: Look, p: Pose, m: {gap: number; wide: number; round: number; teeth: number}, y: number) => {
  const w = look.mouthW * m.wide, h = 78 * m.gap, bend = p.smile * 30;
  const left = -bend * (1 - p.skew), right = -bend * (1 + p.skew);
  c.save(); c.translate(p.skew * 12, y);
  if (h < 7) {
    c.beginPath(); c.moveTo(-w, left); c.quadraticCurveTo(0, bend * 1.3, w, right);
    if (look.lip) { c.strokeStyle = INK; c.lineWidth = 24; c.stroke(); c.strokeStyle = look.lip; }
    c.lineWidth = 13; c.stroke(); c.restore(); return;
  }
  const shape = () => {
    c.beginPath();
    if (m.round > 0.7) { c.ellipse(0, h * 0.2, w, h * 0.72, 0, 0, Math.PI * 2); return; }
    const top = bend * 0.5 - h * 0.35 * (0.5 + m.round), bottom = bend * 1.1 + h * 1.25;
    c.moveTo(-w, left * 0.8); c.bezierCurveTo(-w * 0.5, top, w * 0.5, top, w, right * 0.8);
    c.bezierCurveTo(w * 0.86, bottom, -w * 0.86, bottom, -w, left * 0.8); c.closePath();
  };
  shape(); c.fillStyle = '#5c1230'; c.fill();
  c.save(); shape(); c.clip();
  c.fillStyle = '#f2607a'; c.beginPath(); c.ellipse(0, bend * 0.6 + h * 1.12, w * 0.62, h * 0.5, 0, 0, Math.PI * 2); c.fill();
  if (m.teeth) {
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 6;
    const t = m.teeth > 1 ? h * 0.8 + 8 : Math.min(26, h * 0.4), edge = Math.min(left, right) * 0.8 - 30;
    c.beginPath(); c.moveTo(-w, edge); c.lineTo(w, edge); c.lineTo(w, right * 0.4 + t); c.quadraticCurveTo(0, bend * 0.5 + t, -w, left * 0.4 + t); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
  shape(); c.strokeStyle = look.lip ?? INK; c.lineWidth = look.lip ? 15 : 12; c.stroke();
  c.restore();
};

export type FaceState = {
  from: Mood; to: Mood; k: number; mouth: Mouth; before: Mouth; blink: number;
  look?: [number, number]; off?: boolean; art?: Record<string, HTMLImageElement>;
};

/** Рисует лицо (skin: цвет век, он же цвет фона под лицом) с центром между глаз. Размах примерно 340 единиц по ширине. */
export const drawFace = (c: C, hero: HeroName, f: FaceState, skin = LOOKS[hero].skin, ink = '#1a1833') => {
  if (f.off) return; // герой притворяется обычной вещью
  INK = ink;
  const look = {...LOOKS[hero], skin};
  if (f.art) { // картинки вместо рисунка кодом, все размером 512 x 512
    const mood = f.k > 0.5 ? f.to : f.from;
    const at = (name: string) => f.art![name] && c.drawImage(f.art![name], -256, -190, 512, 512);
    if (f.mouth === 'X' || !f.art[`mouth-${f.mouth}`]) at(`face-${mood}`);
    else { at(`eyes-${mood}`); at(`mouth-${f.mouth}`); }
    return;
  }
  const p = blend(pose(hero, f.from), pose(hero, f.to), f.k);
  const blink = hero === 'vera' && f.to === 'special' ? 0 : f.blink;
  p.openL *= 1 - blink; p.openR *= 1 - blink;
  if (f.look) { p.x = f.look[0]; p.y = f.look[1]; }
  const shape = (m: Mouth) => (m === 'X' ? {gap: p.gap, wide: p.wide, round: 0, teeth: p.teeth} : SPEECH[m]);
  const a = shape(f.before), b = shape(f.mouth), mix = (x: number, y: number) => x + (y - x) * 0.65;
  const m = {gap: mix(a.gap, b.gap), wide: mix(a.wide, b.wide), round: mix(a.round, b.round), teeth: b.teeth};
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK;
  if (p.smile > 0.7) { // румянец
    c.fillStyle = '#ff7f8e88';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * (look.eyeX + look.eyeW * 0.75), look.eyeH + 18, 30, 17, 0, 0, Math.PI * 2); c.fill(); }
  }
  eye(c, look, p, -1); eye(c, look, p, 1);
  brow(c, look, p, -1); brow(c, look, p, 1);
  mouth(c, look, p, m, look.eyeH + 74);
  c.restore();
};
