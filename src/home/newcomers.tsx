/** Модели новых героев: датчик дыма, беговая дорожка, чайник, зеркало, лифт. */
import {useMemo, type ReactNode} from 'react';
import {BackSide, DoubleSide, Vector2} from 'three';
import {Blob, Box, Decal, INK, Limb, LINE, Tube, useCanvas, type Limbs} from './Hero';
import {drawFace, LOOKS, type FaceState} from './faces';
import {Cylinder} from './rooms';
import type {V3} from './motion';

const DARK = '#2c2850';
type Model = {face?: FaceState; limbs?: Limbs; children?: ReactNode};

/** Шайба, повёрнутая к зрителю. */
export const Puck = ({r, h, at = [0, 0, 0], color, glow = 0, outline = LINE}: {r: number; h: number; at?: V3; color: string; glow?: number; outline?: number}) => (
  <group position={at} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow receiveShadow><cylinderGeometry args={[r, r, h, 56]} /><meshStandardMaterial color={color} roughness={0.5} emissive={color} emissiveIntensity={glow} /></mesh>
    {outline > 0 && <mesh><cylinderGeometry args={[r + outline, r + outline, h + outline * 2, 56]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>}
  </group>
);

/** Надпись на прозрачном фоне. */
export const Label = ({text, at, w, h, color = INK, turn, back}: {text: string; at: V3; w: number; h: number; color?: string; turn?: V3; back?: string}) => (
  <Decal w={w} h={h} px={[Math.round(w * 200), Math.round(h * 200)]} at={at} turn={turn} draw={(c) => {
    if (back) { c.fillStyle = back; c.fillRect(0, 0, w * 200, h * 200); }
    c.fillStyle = color; c.font = `800 ${h * 160}px Rubik`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w * 100, h * 108, w * 190);
  }} />
);

/** Стив. Центр корпуса в начале координат, висит на стене позади. lit: лампочка от 0 до 1. */
export const Detector = ({face, limbs = {}, lit = 0, children}: Model & {lit?: number}) => (
  <group>
    <Puck r={1.42} h={0.2} at={[0, 0, -0.18]} color="#d9cdb8" />
    <Puck r={1.32} h={0.3} color="#fff3dc" />
    {/* щели, через которые он нюхает */}
    {Array.from({length: 28}, (_, i) => { const a = i / 28 * Math.PI * 2; return <Box key={i} size={[0.2, 0.05, 0.04]} radius={0.015} color="#8a7c68" at={[Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.15]} turn={[0, 0, a]} />; })}
    <Puck r={1.05} h={0.34} at={[0, 0, 0.05]} color="#fff8ea" outline={0} />
    {face && <Decal w={2.04} h={2.04} px={[640, 640]} at={[0, -0.04, 0.24]} draw={(c) => { c.translate(320, 270); c.scale(1.24, 1.24); drawFace(c, 'steve', face, '#f3e6cf'); }} />}
    <mesh position={[0, 0.93, 0.24]}><sphereGeometry args={[0.1 + lit * 0.05, 18, 14]} /><meshBasicMaterial color={lit > 0.3 ? '#ff2d44' : '#8f3346'} toneMapped={false} /></mesh>
    {lit > 0.3 && <pointLight position={[0, 0.9, 1]} intensity={lit * 7} distance={6} color="#ff3b4e" />}
    {limbs.left && <Limb from={[-1.3, -0.3, 0.05]} arm={limbs.left} side={-1} sleeve={DARK} />}
    {limbs.right && <Limb from={[1.3, -0.3, 0.05]} arm={limbs.right} side={1} sleeve={DARK} />}
    {children}
  </group>
);

/** Грета. Начало координат на полу под пультом, полотно идёт к зрителю. run: пройденный путь; load: что висит на пульте. */
export const Treadmill = ({face, limbs = {}, run = 0, band = true, children}: Model & {run?: number; band?: boolean}) => (
  <group>
    <Box size={[2.35, 0.32, 3.7]} radius={0.12} color="#3a3560" at={[0, 0.2, 1.75]} outline={LINE} />
    <Decal w={1.86} h={3.5} px={[186, 350]} at={[0, 0.375, 1.8]} turn={[-Math.PI / 2, 0, 0]} draw={(c) => {
      c.fillStyle = '#1f1c38'; c.fillRect(0, 0, 186, 350); c.fillStyle = '#4b4580';
      for (let i = -1; i < 8; i++) { const y = i * 50 + (run * 100 % 50); c.beginPath(); c.moveTo(20, y + 22); c.lineTo(93, y); c.lineTo(166, y + 22); c.lineTo(166, y + 34); c.lineTo(93, y + 12); c.lineTo(20, y + 34); c.fill(); }
    }} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[0.24, 0.12, 3.6]} radius={0.05} color="#ffd23f" at={[s * 1.06, 0.4, 1.75]} outline={0.025} />
        <Box size={[0.2, 2.3, 0.28]} radius={0.07} color="#56508a" at={[s * 1.22, 1.45, -0.1]} outline={LINE} />
        <Tube points={[[s * 1.24, 2.02, 0], [s * 1.27, 1.98, 0.6], [s * 1.27, 1.86, 1.15]]} radius={0.08} color="#ffd23f" round />
      </group>
    ))}
    <Box size={[2.5, 0.62, 0.75]} radius={0.2} color="#f07ba0" at={[0, 0.4, -0.1]} outline={LINE} />
    <group position={[0, 3.1, 0]} rotation={[-0.06, 0, 0]}>
      <Box size={[2.85, 2.0, 0.36]} radius={0.17} color="#f07ba0" outline={LINE} rough={0.4} />
      {face && <Decal w={2.4} h={1.7} px={[768, 544]} at={[0, -0.12, 0.19]} draw={(c) => { c.translate(384, 208); c.scale(1.24, 1.24); drawFace(c, 'greta', face, '#ee86a9'); }} />}
      {/* повязка бывшего тренера */}
      {band && <><Box size={[2.93, 0.3, 0.44]} radius={0.1} color="#fff" at={[0, 0.86, 0]} outline={LINE} />{[-0.045, 0.045].map((y, i) => <Box key={y} size={[2.945, 0.06, 0.455]} radius={0.02} color={i ? '#e0315c' : '#3f6fd1'} at={[0, 0.86 + y, 0]} />)}</>}
      {/* свисток */}
      <Tube points={[[-0.7, -1.0, 0.1], [-0.3, -1.32, 0.2], [0.05, -1.42, 0.22], [0.4, -1.32, 0.2], [0.75, -1.0, 0.1]]} radius={0.028} color="#e0315c" outline={0.02} />
      <group position={[0.05, -1.56, 0.24]}><Puck r={0.15} h={0.14} color="#ffd23f" outline={0.025} /><Box size={[0.26, 0.1, 0.13]} radius={0.03} color="#ffd23f" at={[0.17, 0.09, 0]} outline={0.025} /></group>
      {children}
    </group>
    {limbs.left && <Limb from={[-1.32, 2.55, -0.02]} arm={limbs.left} side={-1} sleeve={DARK} />}
    {limbs.right && <Limb from={[1.32, 2.55, -0.02]} arm={limbs.right} side={1} sleeve={DARK} />}
  </group>
);

const lathe = (points: [number, number][], grow = 0) => points.map(([r, y], i) => {
  const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return new Vector2(Math.max(0, r + (b[1] - a[1]) / n * grow), y - (b[0] - a[0]) / n * grow);
});
const KETTLE: [number, number][] = [[0, 0.24], [1.14, 0.24], [1.25, 0.32], [1.27, 0.5], [1.27, 2.05], [1.22, 2.25], [1.08, 2.4], [0.92, 2.45], [0, 2.45]];

type Paint = (c: CanvasRenderingContext2D) => void;
/** Пустой внутри стакан, дно в начале координат. level от 0 до 1: сколько налито. glass: стенка прозрачная, налитое видно сбоку. */
export const Cup = ({top, bottom, h, color, inner, level = 0, drink = '#c9772e', glass = false, t = 0, stir = 0, paint, children}: {top: number; bottom: number; h: number; color: string; inner: string; level?: number; drink?: string; glass?: boolean; t?: number; stir?: number; paint?: Paint; children?: ReactNode}) => {
  const wall = 0.045, floor = 0.06, y = floor + (h - floor - 0.05) * level, at = (k: number) => bottom + (top - bottom) * (k / h) - wall, r = at(y);
  return (
    <group>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[top + LINE, bottom + LINE, h + LINE, 48, 1, true]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[bottom + LINE * 1.3, 48]} /><meshBasicMaterial color={INK} /></mesh>
      {/* изнанка и дно */}
      <mesh position={[0, h / 2 + floor / 2, 0]} receiveShadow><cylinderGeometry args={[top - wall, at(floor), h - floor, 48, 1, true]} /><meshStandardMaterial color={inner} roughness={0.7} side={BackSide} /></mesh>
      <mesh position={[0, floor, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[at(floor), 48]} /><meshStandardMaterial color={inner} roughness={0.7} /></mesh>
      {level > 0.01 && <group>
        <mesh position={[0, (floor + y) / 2, 0]}><cylinderGeometry args={[r, at(floor), y - floor, 48]} /><meshStandardMaterial color={drink} emissive={drink} emissiveIntensity={0.25} roughness={0.4} /></mesh>
        <Decal w={r * 2} h={r * 2} px={[256, 256]} at={[0, y + 0.006, 0]} turn={[-Math.PI / 2, 0, 0]} draw={(c) => {
          c.beginPath(); c.arc(128, 128, 126, 0, 7); c.clip(); const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#f0a552'); g.addColorStop(0.8, '#d98436'); g.addColorStop(1, '#9c5218'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
          c.lineWidth = 6; for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; c.strokeStyle = `rgba(255,236,200,${(1 - k) * 0.9 * stir})`; c.beginPath(); c.arc(128, 128, 14 + k * 104, 0, 7); c.stroke(); }
          c.strokeStyle = '#ffe6bfaa'; c.lineWidth = 7; c.beginPath(); c.arc(128, 128, 104, 3.5, 4.6); c.stroke();
        }} />
      </group>}
      {/* наружная стенка */}
      <mesh position={[0, h / 2, 0]} castShadow={!glass}><cylinderGeometry args={[top, bottom, h, 48, 1, true]} /><meshStandardMaterial color={color} roughness={glass ? 0.1 : 0.5} transparent={glass} opacity={glass ? 0.22 : 1} depthWrite={!glass} /></mesh>
      {paint && <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[top + 0.004, bottom + 0.004, h, 48, 1, true, -1.2, 2.4]} /><Painted paint={paint} /></mesh>}
      {/* ободок */}
      <mesh position={[0, h, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[top - wall, top, 48]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
      {[top + 0.012, top - wall].map((k) => <mesh key={k} position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[k, 0.013, 8, 56]} /><meshBasicMaterial color={INK} /></mesh>)}
      {children}
    </group>
  );
};
const Painted = ({paint}: {paint: Paint}) => <meshBasicMaterial map={useCanvas(480, 200, paint)} transparent toneMapped={false} />;

/** Вода сверху: перелив, рябь, блики и пузырьки, которые всплывают и лопаются. */
const Surface = ({r, y, t}: {r: number; y: number; t: number}) => (
  <Decal w={r * 2} h={r * 2} px={[640, 640]} at={[0, y, 0]} turn={[-Math.PI / 2, 0, 0]} draw={(c) => {
    c.beginPath(); c.arc(320, 320, 318, 0, 7); c.clip();
    const g = c.createRadialGradient(320, 300, 30, 320, 320, 320); g.addColorStop(0, '#9be4ff'); g.addColorStop(0.55, '#4fb2ee'); g.addColorStop(0.88, '#2a7fcb'); g.addColorStop(1, '#1b5a9c'); c.fillStyle = g; c.fillRect(0, 0, 640, 640);
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { // рябь: изогнутые светлые полоски
      const v = 70 + i * 62, half = Math.sqrt(Math.max(0, 300 * 300 - (v - 320) ** 2)) * 0.8; c.strokeStyle = i % 2 ? '#d8f5ff88' : '#1f6fb855'; c.lineWidth = i % 2 ? 9 : 12; c.beginPath();
      for (let k = 0; k <= 24; k++) { const x = 320 - half + half * 2 * k / 24; c.lineTo(x, v + Math.sin(x * 0.03 + t * 5 + i * 1.7) * 11); } c.stroke();
    }
    for (let i = 0; i < 16; i++) { // пузырьки
      const life = (t * 1.1 + i * 0.37) % 1, a = i * 2.4, d = 60 + (i * 53) % 210, x = 320 + Math.cos(a) * d, v = 320 + Math.sin(a) * d, s = (10 + (i * 7) % 20) * Math.min(1, life * 2.2);
      if (life < 0.82) { c.fillStyle = '#e8fbffaa'; c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.arc(x, v, s, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - s * 0.35, v - s * 0.35, s * 0.25, 0, 7); c.fill(); }
      else { const k = (life - 0.82) / 0.18; c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.lineWidth = 5; c.beginPath(); c.arc(x, v, s * (1.2 + k * 1.5), 0, 7); c.stroke(); }
    }
    c.strokeStyle = '#ffffffcc'; c.lineWidth = 13; c.beginPath(); c.arc(320, 320, 262, 3.5, 4.35); c.stroke(); c.beginPath(); c.arc(320, 320, 262, 4.5, 4.62); c.stroke();
    c.strokeStyle = '#123f73'; c.lineWidth = 12; c.beginPath(); c.arc(320, 320, 314, 0, 7); c.stroke();
  }} />
);
const OPEN: [number, number][] = [...([[0, 0.24], [1.14, 0.24], [1.25, 0.32], [1.27, 0.5], [1.27, 2.05], [1.22, 2.25], [1.08, 2.4], [0.98, 2.45], [0.9, 2.45], [0.88, 2.4]] as [number, number][])];
const INSIDE: [number, number][] = [[0, 0.4], [1.12, 0.4], [1.18, 0.6], [1.18, 2.0], [1.12, 2.2], [1.0, 2.34], [0.88, 2.41]];

/** Долорес. water: корпус полый, вода стоит на этой высоте. skin: от персикового к красному; lid: насколько подпрыгнула крышка; on: горит ли кнопка. */
export const Kettle = ({face, limbs = {}, skin = LOOKS.dolores.skin, lid = 0, on = false, base = true, water, t = 0, children}: Model & {skin?: string; lid?: number; on?: boolean; base?: boolean; water?: number; t?: number}) => {
  const [body, hull] = useMemo(() => [lathe(water ? OPEN : KETTLE), lathe(water ? OPEN : KETTLE, LINE)], [Boolean(water)]);
  const map = useCanvas(840, 640, (c) => { if (face) { c.translate(420, 235); c.scale(1.36, 1.36); drawFace(c, 'dolores', face, skin); } });
  return (
    <group>
      {base && <><Cylinder top={1.3} bottom={1.38} h={0.2} color={DARK} at={[0, 0.1, 0]} /><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[1.33, 1.42, 0.26, 48]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh></>}
      {/* носик и ручка */}
      <Tube points={[[-1.0, 1.35, 0], [-1.5, 1.7, 0], [-1.72, 2.3, 0]]} radius={0.21} color={skin} round />
      <mesh position={[-1.73, 2.42, 0]} rotation={[0, 0, 0.12]}><cylinderGeometry args={[0.13, 0.13, 0.17, 20]} /><meshBasicMaterial color="#3a1422" /></mesh>
      <Tube points={[[1.12, 2.1, 0], [1.75, 2.22, 0], [1.95, 1.6, 0], [1.8, 0.95, 0], [1.2, 0.72, 0]]} radius={0.14} color={DARK} steps={30} />
      <mesh castShadow receiveShadow><latheGeometry args={[body, 56]} /><meshStandardMaterial color={skin} roughness={0.35} /></mesh>
      <mesh><latheGeometry args={[hull, 56]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
      {water !== undefined && <group>
        <mesh receiveShadow><latheGeometry args={[lathe(INSIDE), 56]} /><meshStandardMaterial color="#a9b4cc" roughness={0.35} metalness={0.15} side={DoubleSide} /></mesh>
        {/* отметки уровня на дальней стенке */}
        <Decal w={0.9} h={0.42} px={[270, 126]} at={[0.36, water + 0.24, -1.04]} turn={[0, -0.33, 0]} draw={(c) => { c.strokeStyle = c.fillStyle = '#b5173a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, 28); c.lineTo(90, 28); c.moveTo(20, 72); c.lineTo(62, 72); c.moveTo(20, 112); c.lineTo(90, 112); c.stroke(); c.font = '800 46px Rubik'; c.textBaseline = 'middle'; c.fillText('MAX', 112, 31); }} />
        <Surface r={1.17} y={water} t={t} />
        <mesh position={[0, 2.455, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.865, 0.905, 56]} /><meshBasicMaterial color={INK} /></mesh>
      </group>}
      {face && <mesh position={[0, 1.28, 0]}><cylinderGeometry args={[1.282, 1.282, 1.68, 40, 1, true, -0.86, 1.72]} /><meshBasicMaterial map={map} transparent toneMapped={false} /></mesh>}
      <group position={[0, 2.45 + lid * 0.5, 0]} rotation={[0, 0, lid * 0.3]}>
        <mesh scale={[1, 0.36, 1]} castShadow><sphereGeometry args={[0.92, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#fff0e6" roughness={0.35} side={DoubleSide} /></mesh>
        <mesh scale={[1, 0.38, 1]}><sphereGeometry args={[0.96, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
        <Blob at={[0, 0.44, 0]} scale={[0.17, 0.15, 0.17]} color={DARK} />
      </group>
      {/* кнопка на основании */}
      <Box size={[0.42, 0.17, 0.2]} radius={0.05} color={on ? '#ff3b4e' : '#8b86b5'} glow={on ? 0.9 : 0} at={[0.62, on ? 0.12 : 0.17, 1.24]} turn={[0, 0.46, 0]} outline={0.025} />
      {limbs.left && <Limb from={[-1.2, 0.95, 0.35]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[1.2, 0.95, 0.35]} arm={limbs.right} side={1} sleeve={DARK} />}
      {children}
    </group>
  );
};

export const GLASS: [number, number] = [2.7, 4.1];
/** Винсент. Центр стекла в начале координат. glass: прозрачность стекла (за ним можно поставить отражённый мир); over: рисунок поверх лица. */
export const Mirror = ({face, limbs = {}, glass = 1, faceY = 0.55, faceScale = 1, over, children}: Model & {glass?: number; faceY?: number; faceScale?: number; over?: (c: CanvasRenderingContext2D) => void}) => {
  const [W, H] = GLASS, GOLD = '#f0b73a';
  return (
    <group>
      <mesh><planeGeometry args={[W, H]} /><meshBasicMaterial color="#cfe6f7" transparent opacity={glass} toneMapped={false} depthWrite={glass > 0.9} /></mesh>
      <Decal w={W} h={H} px={[540, 820]} at={[0, 0, 0.01]} draw={(c) => {
        c.fillStyle = '#ffffff55'; c.beginPath(); c.moveTo(0, 250); c.lineTo(250, 0); c.lineTo(360, 0); c.lineTo(0, 360); c.fill(); c.beginPath(); c.moveTo(540, 600); c.lineTo(540, 660); c.lineTo(380, 820); c.lineTo(320, 820); c.fill();
      }} />
      {face && <Decal w={W} h={W} px={[720, 720]} at={[0, faceY, 0.03]} draw={(c) => { c.translate(360, 310); c.scale(1.42 * faceScale, 1.42 * faceScale); drawFace(c, 'vincent', face); if (over) { c.setTransform(1, 0, 0, 1, 0, 0); over(c); } }} />}
      {/* золотая рама */}
      {[-1, 1].map((s) => <group key={s}>
        <Box size={[0.32, H + 0.5, 0.34]} radius={0.12} color={GOLD} at={[s * (W / 2 + 0.12), 0, 0.02]} outline={LINE} rough={0.3} />
        <Box size={[W + 0.5, 0.32, 0.36]} radius={0.12} color={GOLD} at={[0, s * (H / 2 + 0.12), 0.02]} outline={LINE} rough={0.3} />
        {[-1, 1].map((v) => <Blob key={v} at={[s * (W / 2 + 0.12), v * (H / 2 + 0.12), 0.1]} scale={[0.3, 0.3, 0.2]} color="#ffd772" />)}
      </group>)}
      {/* завитки сверху, как укладка */}
      <Blob at={[0, H / 2 + 0.42, 0.08]} scale={[0.42, 0.34, 0.2]} color="#ffd772" />
      {[-1, 1].map((s) => <group key={s}><Blob at={[s * 0.58, H / 2 + 0.36, 0.06]} scale={[0.34, 0.2, 0.16]} turn={[0, 0, -s * 0.35]} color={GOLD} /><Blob at={[s * 1.0, H / 2 + 0.28, 0.05]} scale={[0.24, 0.13, 0.13]} turn={[0, 0, -s * 0.25]} color={GOLD} /></group>)}
      <Blob at={[0, H / 2 + 0.44, 0.27]} scale={[0.14, 0.14, 0.08]} color="#e0315c" />
      {limbs.left && <Limb from={[-W / 2 - 0.25, -0.5, 0.1]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[W / 2 + 0.25, -0.5, 0.1]} arm={limbs.right} side={1} sleeve={DARK} />}
      {children}
    </group>
  );
};

/** Отис. Начало координат на полу перед дверями. open: двери от 0 до 1; floor: табло; wall: цвет стены вокруг; children: кто внутри. */
export const Lift = ({face, limbs = {}, open = 0, floor = '1', arrow = 0, wall = '#8fb7c9', lit = 1, inside, children}: Model & {open?: number; floor?: string; arrow?: number; wall?: string; lit?: number; inside?: ReactNode}) => {
  const skin = LOOKS.otis.skin, W = 3.1, H = 3.3;
  return (
    <group>
      {/* стена с проёмом */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 + 6), 4, -0.2]} receiveShadow><planeGeometry args={[12, 20]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>)}
      <mesh position={[0, H + 5, -0.2]} receiveShadow><planeGeometry args={[W, 10]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>
      {/* кабина */}
      {open > 0 && <group>
        <mesh position={[0, H / 2, -2.9]}><planeGeometry args={[W + 0.6, H + 0.6]} /><meshStandardMaterial color="#f5dcb0" emissive="#f5c98a" emissiveIntensity={0.35 * lit} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 + 0.02), H / 2, -1.6]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[2.7, H + 0.4]} /><meshStandardMaterial color="#d9a066" emissive="#d9a066" emissiveIntensity={0.25 * lit} /></mesh>)}
        <Box size={[W, 0.08, 2.7]} radius={0.02} color="#b5524a" at={[0, 0.0, -1.6]} />
        <mesh position={[0, H, -1.6]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W, 2.7]} /><meshBasicMaterial color="#fff6dc" toneMapped={false} /></mesh>
        <Tube points={[[-1.4, 1.35, -2.75], [0, 1.35, -2.75], [1.4, 1.35, -2.75]]} radius={0.05} color="#ffe08a" outline={0.02} />
        <pointLight position={[0, H - 0.4, -1]} intensity={9 * lit * open} distance={7} color="#ffe2a8" />
        {inside}
      </group>}
      {/* створки уходят за стену */}
      {[-1, 1].map((s) => <group key={s} position={[s * (W / 4 + open * W / 2 * 0.97), H / 2, -0.3]}>
        <Box size={[W / 2 - 0.01, H, 0.08]} radius={0.02} color="#a9b7d6" rough={0.3} outline={0.018} />
        {[-0.45, 0, 0.45].map((x) => <Box key={x} size={[0.05, H - 0.3, 0.03]} radius={0.01} color="#c9d5ee" at={[x, 0, 0.05]} />)}
      </group>)}
      {/* косяки, перемычка с лицом и табло */}
      {[-1, 1].map((s) => <Box key={s} size={[0.42, H + 0.1, 0.5]} radius={0.08} color={skin} at={[s * (W / 2 + 0.19), H / 2, 0]} outline={LINE} />)}
      <Box size={[4.1, 2.0, 0.6]} radius={0.24} color={skin} at={[0, H + 0.98, 0.03]} outline={LINE} rough={0.45} />
      {face && <Decal w={2.6} h={1.85} px={[832, 592]} at={[0, H + 0.94, 0.34]} draw={(c) => { c.translate(416, 236); c.scale(1.36, 1.36); drawFace(c, 'otis', face, '#dba07b'); }} />}
      <Box size={[1.5, 0.62, 0.45]} radius={0.12} color={DARK} at={[0, H + 2.3, 0.03]} outline={LINE} />
      <Decal w={1.4} h={0.54} px={[420, 162]} at={[0, H + 2.3, 0.27]} draw={(c) => {
        c.fillStyle = '#ffb52e'; c.font = '800 130px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(floor, arrow ? 160 : 210, 90);
        if (arrow) { c.beginPath(); c.moveTo(320, 81 - arrow * 42); c.lineTo(362, 81 + arrow * 36); c.lineTo(278, 81 + arrow * 36); c.fill(); }
      }} />
      {limbs.left && <Limb from={[-2.02, H + 0.5, 0.05]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[2.02, H + 0.5, 0.05]} arm={limbs.right} side={1} sleeve={DARK} />}
      {children}
    </group>
  );
};

/** Кнопка вызова на стене. press: насколько вдавлена. */
export const CallButton = ({at, press = 0, lit = 0, size = 1}: {at: V3; press?: number; lit?: number; size?: number}) => (
  <group position={at} scale={size}>
    <Box size={[0.9, 1.5, 0.14]} radius={0.06} color="#ffe08a" outline={LINE} rough={0.3} />
    <Puck r={0.33} h={0.12} at={[0, 0.1, 0.08]} color="#56508a" outline={0.02} />
    <Puck r={0.25} h={0.2} at={[0, 0.1, 0.16 - press * 0.09]} color={lit ? '#ff8a2e' : '#fff6ea'} glow={lit * 0.8} outline={0.02} />
    <Decal w={0.3} h={0.3} px={[64, 64]} at={[0, 0.1, 0.27 - press * 0.09]} draw={(c) => { c.fillStyle = INK; c.beginPath(); c.moveTo(32, 12); c.lineTo(54, 48); c.lineTo(10, 48); c.fill(); }} />
  </group>
);
