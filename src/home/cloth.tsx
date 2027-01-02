/** Вещи, вырезанные по контуру: одежда, носок, печенье, нож. Рисунок наносится холстом в тех же координатах, что и контур. */
import {useMemo} from 'react';
import {BackSide, CanvasTexture, ExtrudeGeometry, IcosahedronGeometry, Shape, SRGBColorSpace, Vector3} from 'three';
import {INK} from './Hero';
import type {V3} from './motion';

type Pen = {moveTo: (x: number, y: number) => unknown; lineTo: (x: number, y: number) => unknown; bezierCurveTo: (a: number, b: number, c: number, d: number, x: number, y: number) => unknown; quadraticCurveTo: (a: number, b: number, x: number, y: number) => unknown};
type Cut = {box: [number, number, number, number]; path: (p: Pen) => void; paint: (c: CanvasRenderingContext2D) => void; depth: number; soft: number};

const LINE = 0.032, PX = 300;

/** soft: скругление краёв. Контур толще на LINE со всех сторон, поэтому обводка ровная. */
const build = ({box, path, paint, depth, soft}: Cut) => {
  const shape = new Shape();
  path(shape);
  const make = (grow: number) => new ExtrudeGeometry(shape, {depth, curveSegments: 14, bevelEnabled: true, bevelSegments: 4, bevelSize: soft * 0.6 + grow, bevelThickness: soft + grow}).translate(0, 0, -depth / 2);
  const body = make(0), [x0, y0, x1, y1] = box, p = body.attributes.position, uv = body.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round((x1 - x0) * PX); canvas.height = Math.round((y1 - y0) * PX);
  const c = canvas.getContext('2d')!;
  c.scale(PX, -PX); c.translate(-x0, -y1); c.lineCap = 'round'; c.lineJoin = 'round';
  paint(c);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  return {body, hull: make(LINE), map};
};

const Piece = ({cut, id, at = [0, 0, 0], turn = [0, 0, 0], size = 1, rough = 0.95}: {cut: () => Cut; id: string; at?: V3; turn?: V3; size?: number; rough?: number}) => {
  const {body, hull, map} = useMemo(() => build(cut()), [id]);
  return (
    <group position={at} rotation={turn} scale={size}>
      <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial map={map} roughness={rough} emissive="#fff" emissiveMap={map} emissiveIntensity={0.12} /></mesh>
      <mesh geometry={hull}><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    </group>
  );
};

type Props = {at?: V3; turn?: V3; size?: number};
const fill = (c: CanvasRenderingContext2D, color: string) => { c.fillStyle = color; c.fillRect(-9, -9, 18, 18); };
const stroke = (c: CanvasRenderingContext2D, color: string, width: number, points: number[][], dash: number[] = []) => {
  c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.beginPath();
  points.forEach(([x, y, a, b], i) => i ? (a === undefined ? c.lineTo(x, y) : c.quadraticCurveTo(x, y, a, b)) : c.moveTo(x, y));
  c.stroke(); c.setLineDash([]);
};
const disc = (c: CanvasRenderingContext2D, color: string, x: number, y: number, rx: number, ry = rx, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); c.fill(); };

/** Носок: резинка сверху около y = 1, носок смотрит вправо. */
export const Sock = ({tone = ['#e0315c', '#ffd23f', '#9ad8ff'], ...p}: Props & {tone?: [string, string, string]}) => (
  <Piece {...p} id={`sock${tone.join('')}`} cut={() => ({
    box: [-0.4, -0.4, 1.0, 1.25], depth: 0.16, soft: 0.1,
    path: (s) => { s.moveTo(-0.2, 1.06); s.lineTo(0.2, 1.06); s.bezierCurveTo(0.2, 0.7, 0.17, 0.5, 0.24, 0.34); s.bezierCurveTo(0.34, 0.22, 0.52, 0.24, 0.66, 0.2); s.bezierCurveTo(0.9, 0.14, 0.9, -0.17, 0.64, -0.2); s.bezierCurveTo(0.4, -0.23, 0.18, -0.24, 0, -0.22); s.bezierCurveTo(-0.24, -0.18, -0.27, 0.04, -0.22, 0.24); s.bezierCurveTo(-0.17, 0.5, -0.2, 0.8, -0.2, 1.06); },
    paint: (c) => {
      fill(c, tone[0]);
      for (const y of [0.64, 0.44]) { c.fillStyle = tone[1]; c.fillRect(-0.5, y - 0.05, 1, 0.1); }
      c.fillStyle = tone[2]; c.fillRect(-0.5, 0.82, 1.4, 0.5);
      for (let x = -0.24; x < 0.3; x += 0.075) stroke(c, '#5fa9dc', 0.018, [[x, 0.86], [x, 1.2]]);
      stroke(c, '#b81f46', 0.025, [[-0.4, 0.82], [0.4, 0.82]]);
      disc(c, tone[1], -0.2, -0.12, 0.27, 0.25); stroke(c, '#c98a10', 0.018, [[-0.02, -0.3], [0.12, -0.08, -0.12, 0.14]], [0.04, 0.035]); // пятка
      disc(c, tone[1], 0.86, 0, 0.27, 0.34); stroke(c, '#c98a10', 0.018, [[0.6, 0.3], [0.5, 0.02, 0.62, -0.3]], [0.04, 0.035]); // мысок
      stroke(c, '#b81f46', 0.025, [[0.2, 0.32], [0.08, 0.24, 0.02, 0.26]]); stroke(c, '#b81f46', 0.022, [[0.27, 0.24], [0.17, 0.12, 0.09, 0.12]]);
    },
  })} />
);

/** Белая рубашка с пятнами: ворот, планка с пуговицами, карман и складки. */
export const Shirt = (p: Props) => (
  <Piece {...p} id="shirt" cut={() => ({
    box: [-1.25, -1, 1.25, 0.95], depth: 0.1, soft: 0.07,
    path: (s) => { s.moveTo(-0.2, 0.74); s.quadraticCurveTo(0, 0.6, 0.2, 0.74); s.lineTo(0.52, 0.64); s.quadraticCurveTo(0.86, 0.42, 1.06, 0.02); s.lineTo(0.76, -0.16); s.quadraticCurveTo(0.66, 0.04, 0.52, 0.14); s.quadraticCurveTo(0.5, -0.4, 0.58, -0.82); s.quadraticCurveTo(0.28, -0.72, 0, -0.84); s.quadraticCurveTo(-0.28, -0.92, -0.58, -0.8); s.quadraticCurveTo(-0.5, -0.4, -0.52, 0.14); s.quadraticCurveTo(-0.66, 0.04, -0.76, -0.16); s.lineTo(-1.06, 0.02); s.quadraticCurveTo(-0.86, 0.42, -0.52, 0.64); s.lineTo(-0.2, 0.74); },
    paint: (c) => {
      fill(c, '#fbfaff');
      for (let x = -1.2; x < 1.25; x += 0.17) stroke(c, '#dfe6fb', 0.035, [[x, -1], [x, 1]]);
      for (const s of [-1, 1]) {
        stroke(c, '#b9b6d6', 0.022, [[s * 0.5, 0.66], [s * 0.42, 0.4, s * 0.53, 0.1]]); // пройма
        stroke(c, '#a9a6cc', 0.02, [[s * 1.0, 0.09], [s * 0.72, -0.08]], [0.05, 0.04]); // манжета
        stroke(c, '#c9c7e2', 0.035, [[s * 0.5, -0.05], [s * 0.36, -0.2, s * 0.42, -0.55]]); stroke(c, '#c9c7e2', 0.03, [[s * 0.55, 0.12], [s * 0.4, 0.06, s * 0.3, -0.06]]);
      }
      c.fillStyle = '#eef0ff'; c.fillRect(-0.07, -1, 0.14, 1.7); for (const x of [-0.07, 0.07]) stroke(c, '#b9b6d6', 0.014, [[x, -1], [x, 0.62]]);
      for (const y of [0.4, 0.12, -0.16, -0.44, -0.7]) { disc(c, '#7b78a8', 0, y, 0.036); disc(c, '#fff', -0.008, y + 0.008, 0.016); }
      stroke(c, '#b9b6d6', 0.02, [[-0.42, 0.28], [-0.16, 0.28], [-0.16, 0.02], [-0.29, -0.05], [-0.42, 0.02], [-0.42, 0.28]]); stroke(c, '#b9b6d6', 0.018, [[-0.42, 0.21], [-0.16, 0.21]]);
      stroke(c, '#b9b6d6', 0.016, [[-0.7, -0.74], [0, -0.82, 0.7, -0.74]], [0.05, 0.04]);
      for (const s of [-1, 1]) { c.fillStyle = '#e4e6ff'; c.strokeStyle = INK; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0, 0.6); c.lineTo(s * 0.2, 0.86); c.lineTo(s * 0.36, 0.7); c.lineTo(s * 0.2, 0.42); c.closePath(); c.fill(); c.stroke(); }
      // Кетчуп, шоколад, трава, горчица: клякса с брызгами и подтёком
      const splat = (color: string, dark: string, x: number, y: number, r: number, drip: number, k: number) => {
        c.fillStyle = color; c.beginPath();
        for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, d = r * (1 + 0.07 * Math.sin(a * 3 + k) + 0.06 * Math.sin(a * 7 + k * 2) + 0.04 * Math.sin(a * 11 + k * 3)); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9); }
        c.fill(); stroke(c, color, r * 0.42, [[x + r * 0.35, y], [x + r * 0.35, y - r - drip]]);
        for (let i = 0; i < 5; i++) { const a = k + i * 1.35; disc(c, color, x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.45, r * (0.1 + (i % 3) * 0.05)); }
        disc(c, dark, x + r * 0.3, y - r * 0.15, r * 0.16, r * 0.11, 0.4); disc(c, '#ffffff88', x - r * 0.35, y + r * 0.4, r * 0.18, r * 0.1, 0.6);
      };
      splat('#d8321f', '#a01f12', 0.3, 0.12, 0.17, 0.12, 0.4); splat('#7a4a22', '#54300f', -0.24, -0.36, 0.2, 0.1, 1.7);
      splat('#4fae3f', '#2f7d28', 0.3, -0.5, 0.12, 0.04, 2.6); splat('#ffb52e', '#d98a0a', -0.78, 0.2, 0.09, 0.03, 3.3);
    },
  })} />
);

/** Джинсы: пояс, петли, карманы, строчка, ширинка и потёртости. */
export const Jeans = (p: Props) => (
  <Piece {...p} id="jeans" cut={() => ({
    box: [-0.8, -1.25, 0.8, 0.85], depth: 0.12, soft: 0.08,
    path: (s) => { s.moveTo(-0.44, 0.72); s.lineTo(0.44, 0.72); s.quadraticCurveTo(0.56, 0.3, 0.58, -0.1); s.lineTo(0.62, -1.08); s.lineTo(0.14, -1.1); s.quadraticCurveTo(0.12, -0.5, 0.07, -0.2); s.quadraticCurveTo(0, -0.08, -0.07, -0.2); s.quadraticCurveTo(-0.12, -0.5, -0.14, -1.1); s.lineTo(-0.62, -1.08); s.lineTo(-0.58, -0.1); s.quadraticCurveTo(-0.56, 0.3, -0.44, 0.72); },
    paint: (c) => {
      const GOLD = '#ffb84a', DARK = '#274a99';
      fill(c, '#3f6fd1');
      for (let i = 0; i < 60; i++) stroke(c, i % 2 ? '#4a7bdc' : '#3763bf', 0.01, [[-0.9 + i * 0.05, -1.3], [-0.5 + i * 0.05, 0.9]]);
      for (const s of [-1, 1]) {
        disc(c, '#7fa6f0aa', s * 0.36, -0.42, 0.13, 0.24); stroke(c, '#a9c4f8', 0.018, [[s * 0.26, -0.36], [s * 0.36, -0.4, s * 0.46, -0.35]]); stroke(c, '#a9c4f8', 0.018, [[s * 0.27, -0.46], [s * 0.36, -0.5, s * 0.45, -0.45]]);
        stroke(c, DARK, 0.026, [[s * 0.2, 0.56], [s * 0.24, 0.3, s * 0.58, 0.28]]); stroke(c, GOLD, 0.014, [[s * 0.16, 0.56], [s * 0.2, 0.25, s * 0.58, 0.23]], [0.04, 0.03]);
        stroke(c, GOLD, 0.014, [[s * 0.55, 0.2], [s * 0.54, -1.2]], [0.04, 0.03]);
        c.fillStyle = '#5a8aeb'; c.fillRect(s * 0.38 - 0.32, -1.3, 0.64, 0.33); stroke(c, DARK, 0.02, [[s * 0.38 - 0.32, -0.97], [s * 0.38 + 0.32, -0.97]]);
      }
      stroke(c, DARK, 0.022, [[0, 0.6], [0, -0.1]]); stroke(c, GOLD, 0.014, [[0.11, 0.56], [0.12, 0.2, 0.01, 0.08]], [0.04, 0.03]);
      c.fillStyle = '#345fb8'; c.fillRect(-0.9, 0.56, 1.8, 0.4); stroke(c, DARK, 0.02, [[-0.9, 0.56], [0.9, 0.56]]); stroke(c, GOLD, 0.013, [[-0.9, 0.6], [0.9, 0.6]], [0.04, 0.03]);
      for (const x of [-0.34, 0.3]) { c.fillStyle = '#5a8aeb'; c.fillRect(x - 0.03, 0.54, 0.06, 0.4); stroke(c, DARK, 0.012, [[x - 0.03, 0.9], [x - 0.03, 0.54], [x + 0.03, 0.54], [x + 0.03, 0.9]]); }
      disc(c, '#8a5a14', 0, 0.68, 0.052); disc(c, GOLD, 0, 0.68, 0.036);
    },
  })} />
);

/** Полотенце, которое свисает от y = 1 вниз: полосы, складки и бахрома. */
export const Towel = ({color, ...p}: Props & {color: string}) => (
  <Piece {...p} id={`towel${color}`} cut={() => ({
    box: [-0.8, -0.8, 0.8, 1.2], depth: 0.16, soft: 0.1,
    path: (s) => { s.moveTo(-0.26, 1.0); s.quadraticCurveTo(0, 1.08, 0.26, 1.0); s.quadraticCurveTo(0.34, 0.5, 0.56, -0.4); s.quadraticCurveTo(0.42, -0.52, 0.3, -0.42); s.quadraticCurveTo(0.14, -0.58, 0, -0.44); s.quadraticCurveTo(-0.16, -0.6, -0.3, -0.42); s.quadraticCurveTo(-0.44, -0.54, -0.56, -0.4); s.quadraticCurveTo(-0.34, 0.5, -0.26, 1.0); },
    paint: (c) => {
      fill(c, color);
      for (const [y, h] of [[-0.12, 0.13], [0.08, 0.05]]) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-0.9, y); for (let x = -0.9; x <= 0.9; x += 0.05) c.lineTo(x, y + Math.cos(x * 21) * 0.025); for (let x = 0.9; x >= -0.9; x -= 0.05) c.lineTo(x, y + h + Math.cos(x * 21) * 0.025); c.fill(); }
      for (const [a, b] of [[-0.14, -0.3], [0.02, 0], [0.15, 0.3]]) stroke(c, '#1a183355', 0.035, [[a, 0.95], [a, 0.4, b, -0.42]]);
      for (let x = -0.6; x < 0.65; x += 0.07) stroke(c, '#1a183366', 0.015, [[x, -0.4], [x, -0.7]]);
    },
  })} />
);

/** Печенье с надкусом и шоколадом, центр в начале координат. */
export const Cookie = (p: Props) => (
  <Piece {...p} id="cookie" cut={() => ({
    box: [-0.75, -0.75, 0.75, 0.75], depth: 0.08, soft: 0.06,
    path: (s) => {
      for (let i = 0; i <= 72; i++) {
        const a = i / 72 * Math.PI * 2, bx = -0.42, by = 0.5; let x = Math.cos(a) * 0.6 * (1 + Math.sin(a * 7) * 0.012), y = Math.sin(a) * 0.6 * (1 + Math.sin(a * 5) * 0.012);
        const d = Math.hypot(x - bx, y - by), bite = 0.3 + Math.sin(a * 24) * 0.018;
        if (d < bite) { const k = Math.atan2(-by + y * 0.2, -bx + x * 0.2), w = k + (a - 2.27) * -1.6; x = bx + Math.cos(w) * bite; y = by + Math.sin(w) * bite; }
        if (i) s.lineTo(x, y); else s.moveTo(x, y);
      }
    },
    paint: (c) => {
      fill(c, '#d9984f'); c.strokeStyle = '#b87534'; c.lineWidth = 0.09; c.beginPath(); c.arc(0, 0, 0.62, 0, 7); c.stroke();
      for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i / 40) * 0.56; disc(c, i % 2 ? '#e8b06a' : '#c4823f', Math.cos(a) * r, Math.sin(a) * r, 0.022); }
      for (const [x, y, r] of [[0.05, 0.12, 0.09], [0.33, 0.3, 0.075], [0.36, -0.12, 0.085], [-0.3, 0.02, 0.08], [-0.1, -0.24, 0.09], [0.14, -0.42, 0.07], [-0.4, -0.26, 0.065], [0.06, 0.45, 0.07]]) { disc(c, '#4a2618', x, y, r, r * 0.85, x * 5); disc(c, '#8a5a44', x - r * 0.3, y + r * 0.3, r * 0.25); }
    },
  })} />
);

/** Кухонный тесак. Рукоятка в начале координат, лезвие уходит влево. */
export const Cleaver = (p: Props) => (
  <group position={p.at} rotation={p.turn} scale={p.size ?? 1}>
    <Piece id="blade" rough={0.25} cut={() => ({
      box: [-1.5, -0.5, 0, 0.3], depth: 0.02, soft: 0.02,
      path: (s) => { s.moveTo(-0.22, 0.14); s.lineTo(-1.22, 0.17); s.quadraticCurveTo(-1.32, 0.16, -1.32, 0.05); s.lineTo(-1.3, -0.32); s.quadraticCurveTo(-0.8, -0.4, -0.26, -0.32); s.lineTo(-0.22, 0.14); },
      paint: (c) => { fill(c, '#cfd8ee'); c.fillStyle = '#f6f9ff'; c.fillRect(-1.5, -0.5, 1.5, 0.27); stroke(c, '#93a0c4', 0.02, [[-1.4, -0.22], [-0.1, -0.22]]); disc(c, INK, -1.16, 0.04, 0.05); stroke(c, '#fff', 0.035, [[-0.95, 0.08], [-0.45, 0.07]]); },
    })} />
    <Piece id="handle" rough={0.6} cut={() => ({
      box: [-0.3, -0.2, 0.4, 0.2], depth: 0.08, soft: 0.05,
      path: (s) => { s.moveTo(-0.24, 0.05); s.lineTo(0.26, 0.05); s.quadraticCurveTo(0.34, 0, 0.26, -0.08); s.lineTo(-0.24, -0.05); s.lineTo(-0.24, 0.05); },
      paint: (c) => { fill(c, '#e0402e'); for (const x of [-0.14, 0.02, 0.18]) disc(c, '#ffd23f', x, 0, 0.025); },
    })} />
  </group>
);

/** Скомканная вещь: складки по поверхности и один из трёх рисунков. */
export const Crumple = ({at, scale, color, turn = [0, 0, 0], kind = 0}: {at: V3; scale: V3; color: string; turn?: V3; kind?: number}) => {
  const [body, hull, map] = useMemo(() => {
    const make = (grow: number) => {
      const g = new IcosahedronGeometry(1, 12), p = g.attributes.position, v = new Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const fold = 0.075 * Math.sin(v.x * 7 + v.y * 4 + kind * 2) + 0.055 * Math.sin(v.y * 9 - v.z * 5 + kind) + 0.04 * Math.sin(v.z * 11 + v.x * 6);
        v.multiplyScalar(1 + fold); p.setXYZ(i, v.x * scale[0] + v.x * grow, v.y * scale[1] + v.y * grow, v.z * scale[2] + v.z * grow);
      }
      g.computeVertexNormals();
      return g;
    };
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256;
    const c = canvas.getContext('2d')!; c.fillStyle = color; c.fillRect(0, 0, 512, 256); c.fillStyle = color === '#fff' ? '#9fb4ff' : '#ffffffcc';
    if (kind % 3 === 0) for (let y = 20; y < 256; y += 52) c.fillRect(0, y, 512, 14);
    if (kind % 3 === 1) for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i % 12) * 43 + (Math.floor(i / 12) % 2) * 21, Math.floor(i / 12) * 52 + 24, 9, 0, 7); c.fill(); }
    const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace;
    return [make(0), make(0.035), t];
  }, [color, kind, ...scale]);
  return (
    <group position={at} rotation={turn}>
      <mesh geometry={body} castShadow><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      <mesh geometry={hull}><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    </group>
  );
};
