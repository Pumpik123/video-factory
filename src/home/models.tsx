/** Модели героев: микроволновка, роутер, ноутбук, будильник, стиралка. Начало координат у каждой внизу по центру. */
import type {ReactNode} from 'react';
import {BackSide, DoubleSide} from 'three';
import {Blob, Box, Decal, INK, Leg, Limb, LINE, Tube, type Limbs} from './Hero';
import {drawFace, LOOKS, type FaceState} from './faces';
import type {V3} from './motion';

const DARK = '#2c2850';
type Draw = (c: CanvasRenderingContext2D) => void;
export type HeroProps = {face: FaceState; limbs?: Limbs; children?: ReactNode};

const Disc = ({r, h, at = [0, 0, 0], color, glow = 0, outline = LINE}: {r: number; h: number; at?: V3; color: string; glow?: number; outline?: number}) => (
  <group position={at} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow receiveShadow><cylinderGeometry args={[r, r, h, 48]} /><meshStandardMaterial color={color} roughness={0.45} emissive={color} emissiveIntensity={glow} /></mesh>
    {outline > 0 && <mesh><cylinderGeometry args={[r + outline, r + outline, h + outline * 2, 48]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>}
  </group>
);

/** Майк. open: угол дверцы от 0 до 1; time: табло; lit: свет внутри; mess: рисунок поверх дверцы. */
export const Microwave = ({face, limbs = {}, open = 0, time = '0:00', lit = 0, mess, inside, children}: HeroProps & {open?: number; time?: string; lit?: number; mess?: Draw; inside?: ReactNode}) => {
  const skin = LOOKS.mike.skin, W = 3.3, H = 2.1, D = 1.7;
  return (
    <group>
      <group position={[0, H / 2 + 0.12, 0]}>
        <Box size={[W, 0.14, D]} radius={0.06} color={skin} at={[0, H / 2 - 0.07, 0]} />
        <Box size={[W, 0.14, D]} radius={0.06} color={skin} at={[0, -H / 2 + 0.07, 0]} />
        <Box size={[0.14, H, D]} radius={0.06} color={skin} at={[-W / 2 + 0.07, 0, 0]} />
        <Box size={[0.95, H, D]} radius={0.08} color={skin} at={[W / 2 - 0.475, 0, 0]} />
        <mesh><boxGeometry args={[W + LINE * 2, H + LINE * 2, D + LINE * 2]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
        <mesh position={[-0.42, 0, -D / 2 + 0.05]}><planeGeometry args={[2.4, 1.9]} /><meshStandardMaterial color="#fff1c4" emissive="#ffc64a" emissiveIntensity={0.15 + lit * 0.8} /></mesh>
        {lit > 0 && <pointLight position={[-0.42, 0.5, 0.2]} intensity={lit * 9} distance={5} color="#ffd98a" />}
        <Box size={[2.2, 0.06, 1.4]} radius={0.02} color="#dfe4f2" at={[-0.42, -H / 2 + 0.2, 0]} />
        <group position={[-0.42, -H / 2 + 0.24, 0]}>{inside}</group>
        {/* панель */}
        <Box size={[0.72, 0.42, 0.06]} radius={0.025} color="#11142b" at={[1.18, 0.68, D / 2]} />
        <Decal w={0.68} h={0.38} px={[204, 114]} at={[1.18, 0.68, D / 2 + 0.04]} draw={(c) => { c.font = '800 82px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7dffb0'; c.fillText(time, 102, 62); }} />
        {Array.from({length: 6}, (_, i) => <Box key={i} size={[0.2, 0.16, 0.08]} radius={0.03} color={i === 5 ? '#3ce07f' : '#e8ecff'} at={[1.18 + (i % 2 ? 0.17 : -0.17), 0.24 - Math.floor(i / 2) * 0.26, D / 2 + 0.01]} />)}
        <Box size={[0.56, 0.24, 0.1]} radius={0.04} color="#ffd23f" at={[1.18, -0.72, D / 2 + 0.01]} outline={0.025} />
        {/* дверца с лицом */}
        <group position={[-W / 2 + 0.02, 0, D / 2 + 0.04]} rotation={[0, -open * 1.9, 0]}>
          <Box size={[2.3, H - 0.04, 0.16]} radius={0.07} color={skin} at={[1.15, 0, 0]} outline={LINE} />
          <Box size={[0.1, 1.3, 0.12]} radius={0.05} color="#e8ecff" at={[2.17, 0, 0.17]} outline={0.025} />
          <Decal w={2.1} h={1.9} px={[672, 608]} at={[1.08, 0, 0.09]} draw={(c) => { c.save(); c.translate(336, 238); c.scale(1.5, 1.5); drawFace(c, 'mike', face); c.restore(); mess?.(c); }} />
        </group>
        {children}
      </group>
      {[-1.2, 1.2].map((x) => <Box key={x} size={[0.4, 0.16, 1.2]} radius={0.05} color={DARK} at={[x, 0.06, 0]} />)}
      {limbs.left && <Limb from={[-1.65, 1, 0.2]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[1.65, 1, 0.2]} arm={limbs.right} side={1} sleeve={DARK} />}
    </group>
  );
};

/** Роуэн. ears: наклон антенн (0 торчком, 1 повисли); light: цвет лампочек; blink: какие горят. */
export const Router = ({face, limbs = {}, ears = [0, 0], light = '#3ce07f', on = [1, 1, 1, 1], skin = LOOKS.rowan.skin, children}: HeroProps & {ears?: [number, number]; light?: string; on?: number[]; skin?: string}) => {
  const lift = limbs.feet ? 0.5 : 0.08;
  return (
    <group>
      {limbs.feet?.map((foot, i) => <Leg key={i} from={[i ? 0.45 : -0.45, lift + 0.08, 0]} to={foot} shoe="#8f6fd6" turn={limbs.footTurn?.[i] ?? 0} />)}
      <group position={[0, lift + 0.95, 0]}>
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.92, 0.85, -0.12]} rotation={[0, 0, -s * (0.12 + ears[i] * 1.5)]}>
            <Box size={[0.2, 1.35, 0.16]} radius={0.075} color="#7f63c4" at={[0, 0.62, 0]} outline={LINE} />
            <Blob at={[0, 0, 0]} scale={[0.17, 0.17, 0.17]} color={DARK} />
          </group>
        ))}
        <Box size={[2.6, 1.9, 0.75]} radius={0.3} color={skin} outline={LINE} rough={0.4} />
        <Decal w={2.1} h={1.75} px={[672, 560]} at={[0, 0.06, 0.385]} draw={(c) => { c.translate(336, 226); c.scale(1.38, 1.38); drawFace(c, 'rowan', face, skin); }} />
        {on.map((v, i) => <mesh key={i} position={[-0.42 + i * 0.28, -0.77, 0.37]}><sphereGeometry args={[0.065, 14, 10]} /><meshBasicMaterial color={v > 0.5 ? light : '#5a4a86'} toneMapped={false} /></mesh>)}
        {children}
      </group>
      {limbs.left && <Limb from={[-1.3, lift + 0.8, 0]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[1.3, lift + 0.8, 0]} arm={limbs.right} side={1} sleeve={DARK} />}
    </group>
  );
};

/** Уолтер. tilt: наклон крышки назад; screen: рисунок под лицом (холст 760 x 500); tabs: сколько вкладок сверху. */
export const Laptop = ({face, limbs = {}, tilt = 0.16, screen, over, tabs = 5, faceScale = 1, faceAtY = 250, skin = LOOKS.walter.skin, keys = true, children}: HeroProps & {
  tilt?: number; screen?: Draw; over?: Draw; tabs?: number; faceScale?: number; faceAtY?: number; skin?: string; keys?: boolean;
}) => (
  <group>
    <Box size={[3.4, 0.24, 2.1]} radius={0.09} color="#8d8577" at={[0, 0.16, 0.55]} outline={LINE} />
    <Decal w={3.1} h={1.8} px={[620, 360]} at={[0, 0.29, 0.6]} turn={[-Math.PI / 2, 0, 0]} draw={(c) => {
      c.fillStyle = '#5f584d'; c.beginPath(); c.roundRect(14, 8, 592, 226, 16); c.fill();
      for (let row = 0; row < 4; row++) for (let k = 0; k < 11; k++) {
        if (keys && row === 2 && k === 5) continue; // клавиши G давно нет
        c.fillStyle = '#3b3630'; c.beginPath(); c.roundRect(28 + k * 52 + (row % 2) * 6, 20 + row * 52, 44, 42, 8); c.fill();
      }
      c.fillStyle = '#777063'; c.beginPath(); c.roundRect(215, 250, 190, 98, 12); c.fill();
    }} />
    <group position={[0, 0.26, -0.5]} rotation={[-tilt, 0, 0]}>
      <Box size={[3.4, 2.5, 0.16]} radius={0.07} color="#a59d8c" at={[0, 1.25, 0]} outline={LINE} />
      <Decal w={3.16} h={2.22} px={[760, 534]} at={[0, 1.29, 0.09]} draw={(c) => {
        c.beginPath(); c.roundRect(0, 0, 760, 534, 22); c.clip();
        c.fillStyle = skin; c.fillRect(0, 0, 760, 534); screen?.(c);
        c.fillStyle = '#7d7566'; c.fillRect(0, 0, 760, 46);
        const w = Math.min(118, 740 / tabs);
        for (let i = 0; i < tabs; i++) { c.fillStyle = ['#efe9da', '#ff9f8a', '#9fd8ff', '#ffe08a', '#b6e8a8'][i % 5]; c.beginPath(); c.roundRect(10 + i * w, 10, Math.max(3, w - 5), 44, [10, 10, 0, 0]); c.fill(); }
        c.save(); c.translate(380, faceAtY); c.scale(1.28 * faceScale, 1.28 * faceScale); drawFace(c, 'walter', face, skin); c.restore();
        over?.(c);
      }} />
      {/* заплатка из скотча */}
      <Box size={[0.62, 0.2, 0.03]} radius={0.01} color="#e9dcae" at={[1.4, 2.38, 0.09]} turn={[0, 0, -0.7]} />
      {children}
    </group>
    {limbs.left && <Limb from={[-1.7, 0.3, 0.5]} arm={limbs.left} side={-1} sleeve={DARK} />}
    {limbs.right && <Limb from={[1.7, 0.3, 0.5]} arm={limbs.right} side={1} sleeve={DARK} />}
  </group>
);

/** Белла. ring: сила звона; time: положение часовой и минутной стрелок в часах. */
export const Alarm = ({face, limbs = {}, ringing = 0, t = 0, time = 6, children}: HeroProps & {ringing?: number; t?: number; time?: number}) => {
  const lift = limbs.feet ? 0.42 : 0.16, shake = Math.sin(t * 70) * 0.05 * ringing, skin = LOOKS.bella.skin;
  return (
    <group>
      {limbs.feet ? limbs.feet.map((foot, i) => <Leg key={i} from={[i ? 0.5 : -0.5, lift + 0.2, 0]} to={foot} shoe="#e0402e" turn={limbs.footTurn?.[i] ?? 0} />)
        : [-1, 1].map((s) => <Tube key={s} points={[[s * 0.6, 0.45, 0], [s * 0.85, 0.08, 0]]} radius={0.11} color="#e0402e" round />)}
      <group position={[shake, lift + 1.28, 0]} rotation={[0, 0, shake * 1.4]}>
        {/* колокольчики и молоточек */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.72, 1.13, 0]} rotation={[0, 0, -s * 0.55 + shake * s]}>
            <mesh castShadow><sphereGeometry args={[0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#e0402e" roughness={0.25} metalness={0.2} side={DoubleSide} /></mesh>
            <mesh scale={[1.08, 1.08, 1.08]}><sphereGeometry args={[0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
            <Blob at={[0, 0.55, 0]} scale={[0.1, 0.1, 0.1]} color="#ffe9a8" />
          </group>
        ))}
        <group position={[0, 1.2, 0]} rotation={[0, 0, Math.sin(t * 60) * 0.5 * ringing]}><Tube points={[[0, 0, 0], [0, 0.42, 0]]} radius={0.05} color={DARK} /><Blob at={[0, 0.48, 0]} scale={[0.17, 0.12, 0.12]} color={DARK} /></group>
        <Disc r={1.28} h={0.62} color="#e0402e" />
        <Disc r={1.13} h={0.68} color={skin} outline={0} />
        <Decal w={2.2} h={2.2} px={[704, 704]} at={[0, 0, 0.35]} draw={(c) => {
          c.translate(352, 352); c.strokeStyle = INK; c.lineCap = 'round';
          for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 3 ? 318 : 300; c.lineWidth = i % 3 ? 9 : 16; c.beginPath(); c.moveTo(Math.sin(a) * r, -Math.cos(a) * r); c.lineTo(Math.sin(a) * 336, -Math.cos(a) * 336); c.stroke(); }
          // стрелки ходят по краю, чтобы не закрывать лицо
          for (const [a, color, size] of [[(time % 12) * Math.PI / 6, '#e0402e', 34], [(time % 1) * Math.PI * 2, INK, 24]] as const) {
            c.save(); c.rotate(a); c.fillStyle = color; c.beginPath(); c.moveTo(0, -296); c.lineTo(-size * 0.7, -296 + size * 1.7); c.lineTo(size * 0.7, -296 + size * 1.7); c.closePath(); c.fill(); c.restore();
          }
          c.translate(0, -62); c.scale(1.42, 1.42); drawFace(c, 'bella', face);
        }} />
        {children}
      </group>
      {limbs.left && <Limb from={[-1.25, lift + 1.05, 0]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[1.25, lift + 1.05, 0]} arm={limbs.right} side={1} sleeve={DARK} />}
    </group>
  );
};

/** Вещь за стеклом барабана: футболка, носок или штаны. Цвет и контур заданы снаружи. */
const garment = (c: CanvasRenderingContext2D, i: number) => {
  const line = (...p: number[][]) => { c.beginPath(); p.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  if (i % 3 === 0) line([-20, -44], [-8, -34], [8, -34], [20, -44], [62, -20], [48, 8], [32, -2], [34, 46], [-34, 46], [-32, -2], [-48, 8], [-62, -20]);
  else if (i % 3 === 1) line([-22, -52], [18, -52], [20, 2], [54, 14], [56, 40], [34, 48], [-14, 44], [-26, 18]);
  else line([-34, -48], [34, -48], [46, 50], [10, 50], [0, -8], [-10, 50], [-46, 50]);
  c.lineJoin = 'round'; c.stroke(); c.fill();
  c.save(); c.clip(); c.fillStyle = '#ffffffb0';
  if (i % 3 === 0) { c.fillRect(-70, 8, 140, 9); c.fillRect(-70, 24, 140, 9); } else if (i % 3 === 1) { c.fillRect(-60, -56, 100, 16); c.fillRect(-60, -26, 100, 8); } else c.fillRect(-60, -52, 120, 14);
  c.restore();
};

/** Ванда. spin: угол барабана; open: дверца от 0 до 1; load: сколько вещей внутри; look: рисунок за стеклом. */
export const Washer = ({face, limbs = {}, spin = 0, open = 0, load = 5, water = 0, peek, children, time = ''}: HeroProps & {spin?: number; open?: number; load?: number; water?: number; peek?: ReactNode; time?: string}) => {
  const skin = LOOKS.wanda.skin;
  return (
    <group>
      <group position={[0, 1.95, 0]}>
        <Box size={[2.8, 3.8, 2.2]} radius={0.22} color={skin} outline={LINE} rough={0.35} />
        <Box size={[2.6, 0.42, 0.08]} radius={0.03} color="#cbbbe6" at={[0, 1.6, 1.1]} />
        <Disc r={0.15} h={0.14} color="#8c3a78" at={[0.98, 1.6, 1.16]} outline={0.025} />
        <Box size={[0.8, 0.28, 0.06]} radius={0.025} color="#2a1b3d" at={[-0.8, 1.6, 1.14]} />
        {time && <Decal w={0.76} h={0.26} px={[228, 78]} at={[-0.8, 1.6, 1.18]} draw={(c) => { c.font = '800 60px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffb3e6'; c.fillText(time, 114, 42); }} />}
        <Decal w={2.3} h={1.75} px={[736, 560]} at={[0, 0.55, 1.105]} draw={(c) => { c.translate(368, 210); c.scale(1.5, 1.5); drawFace(c, 'wanda', face); }} />
        {/* барабан */}
        <group position={[0, -0.93, 1.1]}>
          <Disc r={0.88} h={0.14} color="#a48fcb" />
          <mesh position={[0, 0, 0.08]}><circleGeometry args={[0.72, 48]} /><meshBasicMaterial color="#1d1436" toneMapped={false} /></mesh>
          <Decal w={1.44} h={1.44} px={[360, 360]} at={[0, 0, 0.09]} draw={(c) => {
            c.beginPath(); c.arc(180, 180, 178, 0, 7); c.clip(); c.save(); c.translate(180, 180);
            if (water) { c.fillStyle = '#4fb8ff'; c.beginPath(); c.moveTo(-200, 40 - water * 60); for (let x = -200; x <= 200; x += 20) c.lineTo(x, 60 - water * 70 + Math.sin(x * 0.04 + spin * 2) * 10); c.lineTo(200, 200); c.lineTo(-200, 200); c.fill(); }
            c.rotate(-spin);
            for (let i = 0; i < load; i++) { const a = i * 2.4, r = 40 + (i % 3) * 38; c.fillStyle = ['#ff6b6b', '#ffd23f', '#39c98a', '#7a5cff', '#ff9f43', '#4aa8ff'][i % 6]; c.strokeStyle = INK; c.lineWidth = 12; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(a * 1.7); garment(c, i); c.restore(); }
            c.restore();
          }} />
          {peek}
          <group position={[-0.86, 0, 0.12]} rotation={[0, -open * 2, 0]}>
            <group position={[0.86, 0, 0]}>
              <mesh><torusGeometry args={[0.78, 0.1, 12, 48]} /><meshStandardMaterial color="#e6dcf5" roughness={0.3} /></mesh>
              <mesh><torusGeometry args={[0.78, 0.135, 12, 48]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
              <mesh position={[-0.2, 0.24, 0.05]} rotation={[0, 0, 0.7]}><planeGeometry args={[0.6, 0.12]} /><meshBasicMaterial color="#fff" transparent opacity={0.35} /></mesh>
              <Box size={[0.14, 0.4, 0.14]} radius={0.05} color="#8c3a78" at={[0.86, 0, 0.06]} outline={0.025} />
            </group>
          </group>
        </group>
        {children}
      </group>
      {limbs.left && <Limb from={[-1.4, 1.9, 0.4]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[1.4, 1.9, 0.4]} arm={limbs.right} side={1} sleeve={DARK} />}
    </group>
  );
};
