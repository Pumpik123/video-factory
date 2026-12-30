/** Фрида, холодильник: модель, её кухня и все сцены. */
import type {ReactNode} from 'react';
import {Easing, random} from 'remotion';
import type {FridaShot} from '../types';
import {Blob, Box, Decal, Leg, Limb, Tube, type Arm} from './Hero';
import {Cylinder, Window} from './rooms';
import {drawFace, LOOKS, type FaceState} from './faces';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {Sign, type Context, type Staged} from './shots';

const INK = '#1a1833', SKIN = '#f0b48c', SLEEVE = '#7a5cff';
const BODY = '#9adcfa';
const LIFT = 0.42, DOOR_Y = 1.42, DOOR_H = 2.86, ARM = 1.45;

type FridgeProps = {
  face: FaceState; tone?: string; door?: number; light?: number; inside?: ReactNode; rack?: ReactNode; magnets?: ReactNode;
  left?: Arm; right?: Arm; feet?: [V3, V3];
};

/** Ноль координат на полу. door: угол открытой дверцы в радианах, петли слева. */
const Fridge = ({face, tone = LOOKS.frida.skin, door = 0, light = 1, inside, rack, magnets, left, right, feet = [[-0.62, 0.12, 0.1], [0.62, 0.12, 0.1]]}: FridgeProps) => {
  const lit = clamp(door * 3) * light, small = (a: Arm): Arm => ({...a, to: a.to.map((v) => v / ARM) as V3, bend: a.bend?.map((v) => v / ARM) as V3 | undefined});
  return (
    <group>
      {feet.map((to, i) => <Leg key={i} from={[i ? 0.62 : -0.62, LIFT + 0.1, 0]} to={to} shoe="#28415e" />)}
      <group position={[0, LIFT, 0]}>
        {/* корпус из панелей, внутри пусто */}
        <mesh position={[0, 2.15, -0.1]}><boxGeometry args={[2.48, 4.4, 1.78]} /><meshBasicMaterial color={INK} side={1} /></mesh>
        <Box size={[2.4, 4.3, 0.16]} radius={0.07} color={BODY} at={[0, 2.15, -0.9]} />
        <Box size={[0.16, 4.3, 1.7]} radius={0.07} color={BODY} at={[-1.12, 2.15, -0.1]} />
        <Box size={[0.16, 4.3, 1.7]} radius={0.07} color={BODY} at={[1.12, 2.15, -0.1]} />
        <Box size={[2.4, 0.18, 1.7]} radius={0.08} color={BODY} at={[0, 4.21, -0.1]} />
        <Box size={[2.3, 1.36, 1.6]} radius={0.05} color={BODY} at={[0, 0.7, -0.1]} />
        {door > 0.01 && <>
          <mesh position={[0, 2.8, -0.8]}><planeGeometry args={[2.1, 2.8]} /><meshBasicMaterial color="#e9fbff" toneMapped={false} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 1.03, 2.8, -0.1]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[1.6, 2.8]} /><meshBasicMaterial color="#cfeef8" toneMapped={false} /></mesh>)}
          {[1.45, 2.42, 3.36].map((y) => <Box key={y} size={[2.06, 0.06, 1.4]} radius={0.02} color="#9fd8ea" at={[0, y, -0.1]} glow={0.25} />)}
          {inside}
          <pointLight position={[0, 3, 1.1]} intensity={lit * 9} distance={8} color="#d9f6ff" />
        </>}
        {/* морозилка */}
        <Box size={[2.4, 1.3, 0.24]} radius={0.1} color={BODY} at={[0, 0.72, 0.88]} outline={0.035} rough={0.35} />
        <Box size={[0.9, 0.12, 0.14]} radius={0.05} color="#7f98ad" at={[0, 1.14, 1.06]} outline={0.025} />
        {/* дверца с лицом */}
        <group position={[-1.2, DOOR_Y + DOOR_H / 2, 0.78]} rotation={[0, -door, 0]}>
          <Box size={[2.4, DOOR_H, 0.24]} radius={0.1} color={BODY} at={[1.2, 0, 0.1]} outline={0.035} rough={0.35} />
          <Decal w={2} h={2} px={[640, 640]} at={[1.08, -0.02, 0.226]} draw={(c) => { c.translate(320, 250); c.scale(1.72, 1.72); drawFace(c, 'frida', face, tone); }} />
          <Box size={[0.13, 1.15, 0.13]} radius={0.05} color="#7f98ad" at={[2.2, -0.55, 0.34]} outline={0.025} />
          <group position={[1.2, 0, 0.24]}>{magnets}</group>
          {door > 0.01 && <group position={[1.2, 0, -0.04]}>
            <mesh rotation={[0, Math.PI, 0]}><planeGeometry args={[2.1, 2.6]} /><meshBasicMaterial color="#e2f5fb" toneMapped={false} /></mesh>
            {[-0.95, 0.35].map((y) => <Box key={y} size={[2, 0.34, 0.1]} radius={0.04} color="#8fcbe0" at={[0, y, -0.5]} />)}
            {[-1.1, 0.2].map((y) => <Box key={y} size={[2, 0.06, 0.5]} radius={0.02} color="#8fcbe0" at={[0, y, -0.26]} />)}
            {rack}
          </group>}
        </group>
      </group>
      <group scale={ARM}>
        {left && <Limb from={[-1.2 / ARM, 2.3 / ARM, 0]} arm={small(left)} side={-1} sleeve="#28415e" />}
        {right && <Limb from={[1.2 / ARM, 2.3 / ARM, 0]} arm={small(right)} side={1} sleeve="#28415e" />}
      </group>
    </group>
  );
};

/** Рука хозяина: тянется из from к to. grip: насколько согнуты пальцы. */
const OwnerHand = ({from, to, grip = 0, point = false, size = 1}: {from: V3; to: V3; grip?: number; point?: boolean; size?: number}) => {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]), wrist = mix3(from, to, 0.66);
  const side = to[0] > from[0] ? -1 : 1, tuck = point ? 0.8 : grip; // слева тянется левая рука, справа правая: большой палец всегда снизу
  const sag: V3 = [(from[0] + wrist[0]) / 2, (from[1] + wrist[1]) / 2 - 0.12, (from[2] + wrist[2]) / 2];
  return (
    <>
      <Tube points={[mix3(from, to, 0.55), mix3(from, to, 0.8), to]} radius={0.19 * size} color={SKIN} />
      <Tube points={[from, sag, wrist]} radius={0.31 * size} color={SLEEVE} round />
      <Tube points={[mix3(from, to, 0.6), mix3(from, to, 0.64), mix3(from, to, 0.68)]} radius={0.35 * size} color="#6748e0" round />
      <group position={to} rotation={[0, 0, angle]} scale={[size, size * side, size]}>
        <Blob at={[0.08, 0, 0]} scale={[0.34, 0.31, 0.17]} color={SKIN} />
        {[0.24, 0.08, -0.08, -0.23].map((y, i) => {
          const g = point && i > 0 ? 1 : grip, l = 0.42 - Math.abs(i - 1.3) * 0.05 + (point && i === 0 ? 0.12 : 0);
          return <Tube key={y} points={[[0.26, y, 0.02], [0.26 + l * (0.65 - g * 0.15), y * 1.12, 0.05 + g * 0.1], [0.26 + l * (1.25 - g * 1.05), y * 1.18, 0.04 - g * 0.24]]} radius={0.083} color={SKIN} outline={0.028} round />;
        })}
        <Tube points={[[-0.02, 0.2, 0.04], [mix(0.16, 0.2, tuck), mix(0.42, 0.35, tuck), 0.1], [mix(0.4, 0.46, tuck), mix(0.52, 0.24, tuck), mix(0.1, 0.17, tuck)]]} radius={0.09} color={SKIN} outline={0.028} round />
      </group>
    </>
  );
};

type Mini = 'sad' | 'happy' | 'shock' | 'flat' | 'love';
/** Маленькое лицо для еды и облачков холода. */
const MiniFace = ({at, size, mood, t = 0, sweat = false, seed = ''}: {at: V3; size: number; mood: Mini; t?: number; sweat?: boolean; seed?: string}) => (
  <Decal w={size} h={size} px={[160, 160]} at={at} draw={(c) => {
    c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 9; c.lineCap = 'round';
    const shut = (t + random(`mini${seed}`) * 2) % 2.4 < 0.1;
    for (const s of [-1, 1]) {
      const x = 80 + s * 32;
      if (shut || mood === 'love') { c.beginPath(); c.arc(x, 72, 12, Math.PI, 0); c.stroke(); }
      else {
        const r = mood === 'shock' ? 20 : 13;
        c.fillStyle = mood === 'shock' ? '#fff' : INK; c.beginPath(); c.arc(x, 66, r, 0, 7); c.fill();
        if (mood === 'shock') { c.lineWidth = 6; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x, 66, 6, 0, 7); c.fill(); c.lineWidth = 9; }
        else { c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 4, 61, 4, 0, 7); c.fill(); }
      }
      if (mood === 'sad') { c.beginPath(); c.moveTo(x - s * 14, 38); c.lineTo(x + s * 14, 47); c.stroke(); }
    }
    c.beginPath();
    if (mood === 'sad') c.arc(80, 122, 17, Math.PI * 1.15, Math.PI * 1.85);
    else if (mood === 'flat') { c.moveTo(64, 108); c.lineTo(96, 108); }
    else if (mood === 'shock') c.ellipse(80, 114, 10, 15, 0, 0, 7);
    else c.arc(80, 94, 20, Math.PI * 0.12, Math.PI * 0.88);
    c.stroke();
    if (sweat) { c.fillStyle = '#4ab8f0'; for (const s of [-1, 1]) { const y = 30 + ((t * 70 + (s > 0 ? 35 : 0)) % 90); c.beginPath(); c.ellipse(80 + s * 66, y, 7, 11, 0, 0, 7); c.fill(); } }
  }} />
);

const Lemon = ({at, size = 1, mood = 'sad', t = 0, turn = 0}: {at: V3; size?: number; mood?: Mini; t?: number; turn?: number}) => (
  <group position={at} scale={size} rotation={[0, 0, turn]}>
    <Blob at={[0, 0, 0]} scale={[0.34, 0.29, 0.28]} color="#ffd62e" />
    {[-1, 1].map((s) => <Blob key={s} at={[s * 0.34, 0, 0]} scale={[0.08, 0.08, 0.08]} color="#f2bd16" />)}
    <Blob at={[0, 0, 0.01]} scale={[0.33, 0.28, 0.28]} color="#ffd62e" />
    <MiniFace at={[0, 0, 0.34]} size={0.46} mood={mood} t={t} seed="lemon" />
  </group>
);

const Mustard = ({at, size = 1, t = 0, squeeze = 0}: {at: V3; size?: number; t?: number; squeeze?: number}) => (
  <group position={at} scale={[size * (1 - squeeze * 0.15), size * (1 + squeeze * 0.1), size]}>
    <Cylinder top={0.24} bottom={0.28} h={0.8} color="#f2a512" at={[0, 0.4, 0]} />
    <Cylinder top={0.05} bottom={0.2} h={0.28} color="#c0392b" at={[0, 0.94, 0]} />
    <MiniFace at={[0, 0.42, 0.3]} size={0.48} mood="flat" t={t} seed="mustard" />
  </group>
);

/** Кастрюля супа: крышка подпрыгивает, из щели смотрят глаза. */
const Soup = ({at, size = 1, t, peek}: {at: V3; size?: number; t: number; peek: number}) => {
  const lid = peek * (0.26 + Math.abs(Math.sin(t * 9)) * 0.05);
  return (
    <group position={at} scale={size}>
      <Cylinder top={0.62} bottom={0.56} h={0.7} color="#c65b4b" at={[0, 0.35, 0]} />
      <Cylinder top={0.58} h={0.04} color="#7fd13b" at={[0, 0.7, 0]} glow={0.6} />
      {[-1, 1].map((s) => <Box key={s} size={[0.24, 0.12, 0.2]} radius={0.05} color="#7a2f26" at={[s * 0.7, 0.5, 0]} outline={0.025} />)}
      {peek > 0.05 && <mesh position={[0, 0.72 + lid / 2, 0.3]}><boxGeometry args={[0.86, lid, 0.3]} /><meshBasicMaterial color="#16240f" /></mesh>}
      {peek > 0.05 && [-1, 1].map((s) => <group key={s} position={[s * 0.18 + Math.sin(t * 2.4) * 0.08, 0.72 + lid * 0.5, 0.47]} scale={[1, Math.min(1, lid * 3.6) * (t % 1.7 < 0.1 ? 0.1 : 1), 1]}>
        <mesh><circleGeometry args={[0.1, 24]} /><meshBasicMaterial color="#e6ff5c" toneMapped={false} /></mesh>
        <mesh position={[Math.sin(t * 2.4) * 0.03, 0, 0.01]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color={INK} /></mesh>
      </group>)}
      <group position={[0, 0.76 + lid, 0]} rotation={[0, 0, Math.sin(t * 11) * 0.05 * peek]}>
        <Cylinder top={0.6} bottom={0.66} h={0.12} color="#e07a68" at={[0, 0, 0]} />
        <mesh position={[0, 0.13, 0]}><sphereGeometry args={[0.1, 16, 12]} /><meshStandardMaterial color="#7a2f26" /></mesh>
      </group>
      <Decal w={0.66} h={0.3} px={[220, 100]} at={[0, 0.32, 0.63]} draw={(c) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, 220, 100); c.fillStyle = INK; c.font = '800 76px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2019', 110, 55); }} />
      {/* зелёный пар */}
      {[0, 1, 2, 3, 4].map((i) => { const life = (t * 0.5 + i / 5) % 1; return <mesh key={i} position={[Math.sin(life * 7 + i * 2) * 0.22 + (i - 2) * 0.17, 0.9 + life * 1.1, 0.35]} scale={peek * (0.06 + life * 0.13)}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#a5e65a" transparent opacity={0.6 * (1 - life)} /></mesh>; })}
    </group>
  );
};

const Milk = ({at, size = 1, mood, t, hot = 0}: {at: V3; size?: number; mood: Mini; t: number; hot?: number}) => (
  <group position={at} scale={size}>
    <Box size={[0.62, 0.86, 0.5]} radius={0.05} color="#ffffff" at={[0, 0.43, 0]} outline={0.03} />
    <Box size={[0.64, 0.2, 0.52]} radius={0.03} color="#4a86e8" at={[0, 0.13, 0]} />
    <mesh position={[0, 0.98, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]}><cylinderGeometry args={[0.08, 0.42, 0.28, 4]} /><meshStandardMaterial color="#4a86e8" /></mesh>
    <Box size={[0.5, 0.16, 0.08]} radius={0.02} color="#ffffff" at={[0, 1.16, 0]} outline={0.02} />
    <mesh position={[0, 0.52, 0.262]}><planeGeometry args={[0.5, 0.5]} /><meshBasicMaterial color="#ff7a5c" transparent opacity={hot * 0.55} /></mesh>
    <MiniFace at={[0, 0.52, 0.285]} size={0.56} mood={mood} t={t} sweat={hot > 0.3} seed="milk" />
  </group>
);

/** Еда на полках: всё как всегда. */
const Food = ({t, lemon = 'sad', soup = 0, lemonAt = [-0.35, 2.76, 0.35]}: {t: number; lemon?: Mini; soup?: number; lemonAt?: V3}) => (
  <>
    <Lemon at={lemonAt} mood={lemon} t={t} />
    <Mustard at={[0.55, 3.4, 0]} size={0.62} t={t} />
    <Soup at={[0.1, 1.48, 0]} size={0.85} t={t} peek={soup} />
  </>
);

const MOON = {sky: '#141a48', ambient: ['#8f95ff', 0.85] as [string, number], sun: ['#a9b8ff', 1.5, [4, 9, 6]] as [string, number, V3]};
const SUNNY = {sky: '#ffd9a8', ambient: ['#fff3e6', 1.35] as [string, number], sun: ['#fff0cf', 2.3, [5, 9, 7]] as [string, number, V3]};
const NIGHT_TONE = '#a9c6e6';

/** Кухня в полный рост. hour: время на стенных часах. */
const Galley = ({day = 0, hour = 2}: {day?: number; hour?: number}) => (
  <group>
    <mesh position={[0, 5, -2.4]} receiveShadow><planeGeometry args={[36, 22]} /><meshStandardMaterial color={day ? '#ffb98a' : '#5b6fc4'} roughness={1} /></mesh>
    {Array.from({length: 84}, (_, i) => { const x = i % 12 - 5.5, z = Math.floor(i / 12); return <Box key={i} size={[1.46, 0.1, 1.46]} radius={0.03} color={(i % 12 + z) % 2 ? '#f3ead9' : '#7c9fd6'} at={[x * 1.5, -0.05, z * 1.5 - 1.6]} rough={0.4} />; })}
    <Box size={[36, 0.35, 0.2]} color="#f3ecff" at={[0, 0.18, -2.3]} />
    {/* тумбы по бокам */}
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 4.1, 0, -1.2]}>
        <Box size={[4.6, 2.5, 2]} radius={0.08} color="#e8716a" at={[0, 1.3, 0]} />
        <Box size={[4.8, 0.24, 2.3]} radius={0.08} color="#fff4e0" at={[0, 2.62, 0.05]} />
        {[-1.5, 0, 1.5].map((x) => <group key={x} position={[x, 1.35, 1.03]}><Box size={[1.3, 2, 0.1]} radius={0.05} color="#f28b7d" /><mesh position={[s * -0.45, 0.5, 0.12]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#ffd23f" /></mesh></group>)}
      </group>
    ))}
    <group scale={0.62} position={[0.95, 2.5, 0]}><Window day={day} at={[3.6, 5.1, -3.6]} /></group>
    {/* чайник и банки */}
    <mesh position={[2.45, 3.15, -1]} castShadow><sphereGeometry args={[0.46, 24, 18]} /><meshStandardMaterial color="#39b58a" roughness={0.35} /></mesh>
    <Tube points={[[2.75, 3.1, -1], [3.05, 3.3, -1], [3.12, 3.55, -1]]} radius={0.07} color="#39b58a" outline={0} />
    {[-2.2, -2.95, -3.6].map((x, i) => <Cylinder key={x} top={0.3} h={0.7 + i * 0.2} color={['#ffd23f', '#6fd3e8', '#ff8f6b'][i]} at={[x, 3.1 + i * 0.1, -1.3]} />)}
    {/* часы */}
    <group position={[-2.05, 5.85, -2.2]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.66, 0.66, 0.16, 40]} /><meshStandardMaterial color="#ffd23f" /></mesh>
      <mesh position={[0, 0, 0.09]}><circleGeometry args={[0.54, 40]} /><meshBasicMaterial color={day ? '#fff' : '#dfe4ff'} toneMapped={false} /></mesh>
      {[[0.44, hour % 1, 0.05], [0.29, hour / 12, 0.08]].map(([l, turn, w]) => <group key={l} position={[0, 0, 0.12]} rotation={[0, 0, -turn * Math.PI * 2]}><mesh position={[0, l / 2, 0]}><boxGeometry args={[w, l, 0.03]} /><meshBasicMaterial color={INK} /></mesh></group>)}
    </group>
  </group>
);

const REST: {left: Arm; right: Arm} = {left: {to: [-1.55, 1.1, 0.35], bend: [-0.3, 0, 0.1], turn: 2.9}, right: {to: [1.55, 1.1, 0.35], bend: [0.3, 0, 0.1], turn: -2.9}};
const arm = (a: Arm, b: Arm, k: number): Arm => ({to: mix3(a.to, b.to, k), bend: mix3(a.bend ?? [0, 0, 0], b.bend ?? [0, 0, 0], k), turn: mix(a.turn ?? 0, b.turn ?? 0, k), hand: k > 0.5 ? b.hand : a.hand});
const outer = (t: number, a: number, b: number) => go(t, a, b, Easing.out(Easing.cubic));

/** 1. Дверцу захлопывают в четырнадцатый раз. */
const fourteen = ({scene, t, fps, end}: Context): Staged => {
  const [num, you, food] = scene.lines, SHUT = 0.36;
  const show = go(t, food.start - 0.25, food.start + 0.15) * (1 - go(t, food.end + 0.2, food.end + 0.45, Easing.in(Easing.quad)));
  const door = Math.max(1.5 * (1 - go(t, 0, SHUT, Easing.in(Easing.quad))), show * 0.95);
  const jolt = ring(t, SHUT, 26, 6) + ring(t, food.end + 0.45, 26, 8) * 0.6;
  const accuse = go(t, you.start - 0.1, you.start + 0.2) * (1 - go(t, food.start - 0.4, food.start - 0.1));
  const face = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [num.start - 0.15, 'special'], [you.start, 'anger'], [you.end, 'sarcasm'], [food.start, 'tired'], [food.end, 'special']], {blink: t < num.start - 0.12 ? 1 : 0});
  const leave = go(t, SHUT + 0.05, SHUT + 0.5, Easing.in(Easing.quad));
  const angle = -Math.min(1.5, door);
  const edge: V3 = [-1.2 + 2.2 * Math.cos(angle), 3.2, 1.15 - 2.2 * Math.sin(angle)];
  return {
    ...MOON, fill: ['#7ad7ff', 0.9, [-3, 4, 5]],
    camera: [mix(1.9, -0.5, go(t, 0, end)), mix(3.1, 2.9, go(t, 0, end)), mix(10.4, 9.7, go(t, 0.3, num.end)) - accuse * 1.5 + show * 0.5], look: [0, mix(2.45, 2.75, accuse), 0], roll: jolt * 0.03,
    node: (
      <>
        <Galley hour={2.1} />
        <group rotation={[accuse * 0.07, 0, jolt * 0.035]} position={[jolt * 0.05, 0, 0]}>
          <Fridge face={face} tone={NIGHT_TONE} door={door} inside={<Food t={t} />} left={REST.left}
            right={arm(REST.right, {to: [1.0 + Math.sin(t * 10) * 0.05, 2.5 + Math.sin(t * 10) * 0.1, 1.9], bend: [0.6, -0.25, 0], hand: 'point', turn: 0.15}, accuse)} />
        </group>
        {t < SHUT + 0.5 && <OwnerHand from={[4.6 + leave * 2, 2.1, 4.4]} to={[edge[0] + 0.45 + leave * 3, edge[1] - 0.2, edge[2] + 0.25]} />}
        {t > you.start + 0.5 && <Sign at={[0.5, 5.12 + show * 0.25, 0.9]} text="×14" color="#e0315c" w={1.5} size={pop(t, you.start + 0.55) * (1 + ring(t, you.start + 0.9, 16, 5) * 0.25)} turn={-0.09} />}
      </>
    ),
  };
};

/** 2. Внутри: лимон, горчица и суп с прошлым. */
const inside = ({scene, t, fps}: Context): Staged => {
  const [lemon, mustard, soup] = scene.lines;
  const a = go(t, mustard.start - 0.3, mustard.start + 0.1), b = go(t, soup.start - 0.35, soup.start + 0.15), creep = go(t, soup.start + 0.6, soup.end + 0.5);
  const on = t < 0.3 ? 0.12 : t < 0.36 ? 1 : t < 0.44 ? 0.25 : 1;
  const wave = go(t, lemon.start, lemon.start + 0.2) * (1 - go(t, lemon.end, lemon.end + 0.2));
  return {
    sky: '#bfeefa', ambient: ['#e8fbff', 2.2 * on], sun: ['#ffffff', 1.7 * on, [2, 9, 7]], fill: creep > 0 ? ['#9dff4a', creep * 3, [1, -4, 3]] : undefined,
    camera: [mix(mix(-0.9, 1.1, a), 0, b), mix(mix(3.6, 3.9, a), -2.1, b), mix(mix(7, 6.2, a), 6.6, b) + 0.5 * b - creep * 0.5 - go(t, 0.3, lemon.end) * 0.6], look: [mix(mix(-0.55, 0.85, a), 0, b), mix(mix(3.2, 3.6, a), -2.7, b), 0], roll: Math.sin(t * 1.1) * 0.02 + creep * 0.06,
    node: (
      <>
        <mesh position={[0, 0, -2]}><planeGeometry args={[14, 24]} /><meshStandardMaterial color="#d9f5fc" /></mesh>
        {[-1, 1].map((s) => <Box key={s} size={[0.4, 24, 5]} color="#b5e3f0" at={[s * 2.75, 0, 0]} />)}
        {Array.from({length: 7}, (_, i) => <Box key={i} size={[5.2, 0.05, 0.06]} radius={0.02} color="#a9dcea" at={[0, i * 1.8 - 5.6, -1.94]} />)}
        {[2.35, -3.9].map((y) => <Box key={y} size={[5.2, 0.14, 3.4]} radius={0.05} color="#8fd0e4" at={[0, y, -0.2]} glow={0.15} />)}
        <group position={[-0.95, 3.02 + Math.abs(Math.sin(t * 6)) * 0.14 * wave, 0]}>
          <Lemon at={[0, 0, 0]} size={1.9} t={t} turn={Math.sin(t * 7) * 0.08 * wave} mood={t > soup.start - 0.35 ? 'shock' : 'sad'} />
          <Limb from={[0.55, 0, 0.1]} arm={{to: [0.95, mix(-0.3, 0.55, wave), 0.3], bend: [0.1, -0.1, 0], turn: Math.sin(t * 14) * 0.4 * wave}} side={1} sleeve="#f2bd16" />
        </group>
        {/* паутина и муха: здесь давно пусто */}
        {[0, 0.4, 0.8, 1.2, 1.57].map((r) => <Tube key={r} points={[[-2.5, 6, -1.6], [-2.5 + Math.sin(r) * 1.6, 6 - Math.cos(r) * 1.6, -1.6]]} radius={0.012} color="#fff" outline={0} />)}
        <mesh position={[Math.sin(t * 2.3) * 1.5, 4.5 + Math.sin(t * 5) * 0.3, 0.6]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color={INK} /></mesh>
        <Mustard at={[1.05, 2.42, 0]} size={1.75} t={t} squeeze={Math.max(0, ring(t, mustard.start + 0.1, 12, 4))} />
        <Soup at={[0, -3.82, 0]} size={1.9} t={t} peek={go(t, soup.start + 0.45, soup.start + 1.0)} />
        <mesh position={[0, -1.6, -1.5]}><planeGeometry args={[5.4, 5]} /><meshBasicMaterial color="#24401d" transparent opacity={0.45 * creep} /></mesh>
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#071026', opacity: 0.85 * (1 - on)}} />,
  };
};

/** 3. Девять, десять, одиннадцать: три визита и лимон. */
const rounds = ({scene, t, fps, end}: Context): Staged => {
  const [nine, ten, eleven] = scene.lines;
  const cut2 = ten.start - 0.15, cut3 = eleven.start - 0.15, n = t < cut2 ? 0 : t < cut3 ? 1 : 2;
  const from = [0, cut2, cut3][n], T = t - from;
  const behind = eleven.start + (eleven.end - eleven.start) * 0.58; // «and looked behind it»
  const shut = [nine.end + 0.1, ten.end + 0.05, end + 9][n];
  const door = [1.0, 1.25, 2.35][n] * outer(t, from + 0.15, from + 0.45) * (1 - go(t, shut - 0.2, shut, Easing.in(Easing.quad)));
  const mood = ([['calm', 'sarcasm'], ['tired', 'anger'], ['surprise', 'hurt']] as const)[n];
  const face = faceAt(scene, 'frida', t, fps, [[from, mood[0]], [from + 0.6, mood[1]]], {look: n < 2 ? [0.9, 0.1] : undefined});
  const lift = go(t, eleven.start + 0.75, eleven.start + 1.15), poke = go(t, behind - 0.1, behind + 0.25);
  const lemonAt: V3 = [mix(-0.35, -0.5, lift), 2.76 + lift * 0.42, 0.35 + lift * 0.5];
  const cam = ([[-2.6, 3.4, 9.6], [-3.6, 1.5, 8.4], [mix(1.5, 0.7, go(T, 0.4, 1.4)), mix(4, 3.6, go(T, 0.4, 1.4)), mix(8.4, 5.6, go(T, 0.4, 1.4))]] as V3[])[n];
  const look = ([[-0.5, 2.7, 0.5], [-0.6, 3.1, 0.5], [-0.12, mix(3, 3.12, go(T, 0.4, 1.4)), 0.4]] as V3[])[n];
  const reach = outer(t, from, from + 0.25) * (1 - go(t, shut, shut + 0.3));
  return {
    ...MOON, fill: ['#ffb070', 1, [-4, 5, 5]], camera: [cam[0] + T * 0.15, cam[1], cam[2] - T * 0.12], look, roll: [0.03, -0.08, 0][n] + ring(t, shut, 26, 7) * 0.03,
    node: (
      <>
        <Galley hour={9 + n + 0.02} />
        <group rotation={[0, 0, ring(t, shut, 26, 7) * 0.03]}>
          <Fridge face={face} tone={NIGHT_TONE} door={door} inside={<Food t={t} soup={n === 2 ? 0.6 : 0} lemonAt={lemonAt} lemon={n === 2 && lift > 0.3 ? 'shock' : 'sad'} />} left={REST.left}
            right={n === 1 ? {to: [1.25, 1.75, 0.9], bend: [0.75, 0, 0], hand: 'fist'} : REST.right} />
        </group>
        {n < 2 && <OwnerHand from={[3.9, 1.2, 4]} to={mix3([3.4, 1.8, 3.2], [-1.2 + 2.2 * Math.cos(door), 2.9, 1.3 + 2.2 * Math.sin(door)], reach)} grip={1} />}
        {n === 2 && <>
          <OwnerHand from={[-2.6, 1.6, 4.2]} to={[mix(-1.9, lemonAt[0] - 0.42, outer(t, eleven.start + 0.35, eleven.start + 0.75)), lemonAt[1] + 0.12 + (1 - lift) * 0.2, lemonAt[2] + 0.35]} grip={lift * 0.8} size={0.62} />
          {poke > 0 && <OwnerHand from={[3, 1.9, 4]} to={[mix(1.8, 0.62, poke) + Math.sin(t * 13) * 0.06 * poke, 3.2, 0.75]} point size={0.6} />}
          {t > behind + 0.3 && <Sign at={[0.1, 4.05, 1.3]} text="?" color="#7a5cff" w={0.8} size={pop(t, behind + 0.35) * 0.6} turn={0.12} />}
        </>}
      </>
    ),
    over: (
      <div style={{position: 'absolute', top: '7%', width: '100%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 800, fontSize: 150, color: '#ffd23f', WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${pop(T, 0.05)}) rotate(${[-4, 3, -3][n]}deg)`}}>{9 + n}:00 PM</div>
    ),
  };
};

const MAGNETS: {at: [number, number]; kind: string; color: string; turn: number}[] = [
  {at: [-0.75, 1.08], kind: 'heart', color: '#ff4d6d', turn: 0.2}, {at: [0.72, 1.1], kind: 'PIZZA', color: '#ff9f43', turn: -0.18},
  {at: [-0.8, -0.35], kind: 'star', color: '#ffd23f', turn: -0.3}, {at: [-0.12, 1.14], kind: 'A+', color: '#39c98a', turn: 0.1},
  {at: [0.62, -0.95], kind: 'NYC', color: '#4a86e8', turn: 0.15}, {at: [0.02, 0.05], kind: 'star', color: '#ff7ad1', turn: 0.4},
];
const Magnet = ({kind, color}: {kind: string; color: string}) => kind === 'heart' ? (
  <Decal w={0.55} h={0.55} px={[160, 160]} draw={(c) => { c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(80, 142); c.bezierCurveTo(-30, 66, 34, -8, 80, 44); c.bezierCurveTo(126, -8, 190, 66, 80, 142); c.fill(); c.stroke(); }} />
) : kind === 'star' ? (
  <Decal w={0.55} h={0.55} px={[160, 160]} draw={(c) => { c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 32 : 70, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(80 + Math.cos(a) * r, 84 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }} />
) : <Sign at={[0, 0, 0]} text={kind} color={color} size={0.4} w={kind.length > 3 ? 2.1 : 1.5} />;

/** 4. Магниты на лице, хлопок дверцей, обидное «шумишь». */
const magnets = ({scene, t, fps}: Context): Staged => {
  const [cover, slam, noisy] = scene.lines;
  const stick = (i: number) => cover.start - 0.15 + i * 0.27, HIT = slam.start + (slam.end - slam.start) * 0.42;
  const open = outer(t, slam.start - 0.3, slam.start) * (1 - go(t, HIT - 0.16, HIT, Easing.in(Easing.quad))), jolt = ring(t, HIT, 24, 4.5);
  const taps = MAGNETS.reduce((s, _, i) => s + ring(t, stick(i), 30, 12), 0);
  const last = MAGNETS.findLastIndex((_, i) => t > stick(i) - 0.12), hum = go(t, noisy.start - 0.35, noisy.start) , buzz = Math.sin(t * 95) * 0.022 * hum * (0.6 + 0.4 * Math.sin(t * 5));
  const face = faceAt(scene, 'frida', t, fps, [[0, 'calm'], [stick(0), 'surprise'], [stick(2), 'anger'], [cover.end, 'special'], [HIT, 'fear'], [noisy.start - 0.4, 'sarcasm'], [noisy.start + 0.3, 'hurt']],
    {look: t > stick(0) - 0.1 && t < cover.end && last >= 0 ? [MAGNETS[last].at[0] * 1.2, -MAGNETS[last].at[1] * 0.8] : undefined});
  const busy = t < stick(5) + 0.35, target = MAGNETS[clamp(last < 0 ? 0 : last, 0, 5)];
  const near = Math.max(0, ...MAGNETS.map((_, i) => 1 - Math.abs(t - stick(i)) / 0.13));
  return {
    ...SUNNY, fill: ['#ffb48f', 1.1, [-5, 3, 5]],
    camera: [mix(-1.6, 1.3, go(t, 0, noisy.start)) - hum * 0.9, 3 - hum * 0.5, mix(8.2, 9.9, go(t, cover.end, slam.start)) - hum * 0.8], look: [0, mix(3, 2.6, go(t, cover.end, slam.start)), 0], roll: jolt * 0.06 + hum * 0.05,
    node: (
      <>
        <Galley day={1} hour={12.5} />
        <group position={[buzz, Math.max(0, jolt) * 0.12, 0]} rotation={[-taps * 0.02, 0, jolt * 0.06 + buzz]}>
          <Fridge face={face} door={open * 1.1} inside={<Food t={t} />} left={arm(REST.left, {to: [-1.45, 1.95, 0.9], bend: [-0.6, 0, 0], hand: 'fist'}, hum)} right={arm(REST.right, {to: [1.45, 1.95, 0.9], bend: [0.6, 0, 0], hand: 'fist'}, hum)}
            magnets={MAGNETS.map((m, i) => {
              if (t < stick(i)) return null;
              const loose = i !== 0 && i !== 3 && t > HIT, d = Math.max(0, t - HIT); // часть магнитов слетает
              return <group key={i} position={[m.at[0] + (loose ? (m.at[0] || 0.3) * d * 3 : 0), m.at[1] + (loose ? d * 3 - d * d * 10 : 0), 0.04 + i * 0.006 + (loose ? d * 3 : 0)]} rotation={[0, 0, m.turn + (loose ? d * 9 : 0)]} scale={1 + (1 - pop(t, stick(i))) * 0.8}><Magnet {...m} /></group>;
            })} />
        </group>
        {t > stick(0) - 0.3 && busy && <OwnerHand from={[4.2, 0.6, 4.6]} to={[target.at[0] + 0.75 + (1 - near) * 0.5, LIFT + DOOR_Y + DOOR_H / 2 + target.at[1] - 0.25, 1.45 + (1 - near) * 0.7]} point size={0.85} />}
        {t > slam.start - 0.35 && t < HIT + 0.5 && <OwnerHand from={[4.4, 1.5, 5]} to={[mix(-1.2 + 2.2 * Math.cos(open * 1.1), 3.6, go(t, HIT + 0.05, HIT + 0.45)) + 0.35, 3.1, 1.4 + 2.2 * Math.sin(open * 1.1)]} size={0.95} />}
        {/* гудение */}
        {hum > 0 && [-1, 1].map((s) => [0, 1, 2].map((i) => { const life = (t * 1.5 + i / 3) % 1; return <mesh key={`${s}${i}`} position={[s * (1.35 + life * 0.75), 2.7, 0.9]} rotation={[0, 0, s > 0 ? -0.7 : Math.PI - 0.7]} scale={0.5 + life * 0.75}><torusGeometry args={[0.6, 0.045, 8, 24, 1.4]} /><meshBasicMaterial color="#4a86e8" transparent opacity={hum * (1 - life)} /></mesh>; }))}
      </>
    ),
  };
};

const Puff = ({at, size, t, mood, seed}: {at: V3; size: number; t: number; mood: Mini; seed: string}) => (
  <group position={at} scale={size}>
    {[[0, 0, 0, 0.42], [-0.36, -0.08, 0, 0.29], [0.36, -0.08, 0, 0.3], [0.12, 0.24, -0.05, 0.3]].map(([x, y, z, r]) => <mesh key={x} position={[x, y, z]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color="#f4fcff" emissive="#a9e2ff" emissiveIntensity={0.5} /></mesh>)}
    <MiniFace at={[0, 0, 0.44]} size={0.62} mood={mood} t={t} seed={seed} />
  </group>
);

/** 5. Холод сбегает на пол, Фрида снова морозит. */
const coldair = ({scene, t, fps, end}: Context): Staged => {
  const [falls, again] = scene.lines, SHUT = again.start - 0.1;
  const door = 1.35 * outer(t, 0.1, 0.45) * (1 - go(t, SHUT - 0.25, SHUT, Easing.in(Easing.quad)));
  const work = go(t, again.start, again.start + 0.3), run = t * 15, jolt = ring(t, SHUT, 24, 7);
  const grab = go(t, falls.start + 0.7, falls.start + 1.1) * (1 - go(t, SHUT - 0.2, SHUT + 0.1));
  const face = faceAt(scene, 'frida', t, fps, [[0, 'calm'], [0.35, 'surprise'], [falls.start + 0.6, 'fear'], [SHUT, 'tired'], [again.start + 0.2, 'anger'], [again.end + 0.1, 'tired']]);
  const degrees = Math.round(keys(t, [[SHUT, 46], [end - 0.15, 38]]));
  const step = (p: number, x: number): V3 => [x, 0.12 + Math.max(0, Math.sin(run + p)) * 0.38 * work, 0.1 + Math.cos(run + p) * 0.42 * work];
  return {
    ...SUNNY, fill: ['#8fdcff', 2.2, [2, 2, 5]],
    camera: [mix(-1.6, -0.9, go(t, 0, SHUT)) + work * 1.4, mix(mix(3.4, 2.2, go(t, 0.3, falls.end)), 2.7, work), mix(10.6, 9.5, go(t, 0, SHUT)) + work * 0.4], look: [work * 0.05, mix(mix(2.6, 2, go(t, 0.3, falls.end)), 2.65, work), 0.3], roll: Math.sin(run) * 0.012 * work + jolt * 0.03 - 0.03,
    node: (
      <>
        <Galley day={1} hour={3.4} />
        <group position={[0, Math.abs(Math.sin(run)) * 0.1 * work, 0]} rotation={[grab * 0.08, 0, Math.sin(run) * 0.035 * work + jolt * 0.04]}>
          <Fridge face={face} door={door} inside={<Food t={t} lemon="shock" />} feet={[step(0, -0.62), step(Math.PI, 0.62)]}
            left={work > 0 ? {to: [-1.75, 1.7 + Math.sin(run) * 0.35, 0.7 + Math.cos(run) * 0.5], bend: [-0.35, -0.2, 0], hand: 'fist'} : REST.left}
            right={work > 0 ? {to: [1.75, 1.7 - Math.sin(run) * 0.35, 0.7 - Math.cos(run) * 0.5], bend: [0.35, -0.2, 0], hand: 'fist'} : arm(REST.right, {to: [1.15 + Math.sin(t * 12) * 0.35, 0.95, 2.1], bend: [0.7, 0.1, 0], turn: 0.6}, grab)} />
        </group>
        {/* холод вываливается и разбегается по полу */}
        {Array.from({length: 11}, (_, i) => {
          const r = (k: string) => random(`puff${i}${k}`), life = t - 0.35 - i * 0.2;
          if (life < 0 || t > SHUT + 0.9) return null;
          const fallT = clamp(life / 0.55), run2 = Math.max(0, life - 0.55), x = mix(0.2 + (r('a') - 0.5), 0.5 + (r('x') - 0.4) * 1.6, fallT) + (r('d') > 0.4 ? 1 : -1) * run2 * (0.7 + r('v'));
          const y = life < 0.55 ? mix(3.6 - r('y') * 1.2, 0.35, fallT * fallT) : 0.35 + Math.abs(Math.sin(run2 * 9)) * 0.3;
          return <Puff key={i} at={[x, y, 0.7 + fallT * (0.9 + r('z') * 1.3) + run2 * 0.4]} size={(0.55 + r('s') * 0.35) * (1 - go(t, SHUT + 0.4, SHUT + 0.9))} t={t} mood={life < 0.55 ? 'shock' : 'happy'} seed={`p${i}`} />;
        })}
        {work > 0 && [0, 1, 2, 3].map((i) => { const life = (t * 2 + i / 4) % 1, s = i % 2 ? 1 : -1; return <mesh key={i} position={[s * (0.9 + life * 0.9), 4.8 + Math.sin(life * 3) * 0.5, 1]} scale={[0.07, 0.12, 0.07]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#3aa9e8" toneMapped={false} /></mesh>; })}
      </>
    ),
    over: work > 0 ? <div style={{position: 'absolute', top: '7%', width: '100%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 800, fontSize: 170, color: degrees > 40 ? '#ff6b4a' : '#7fe0ff', WebkitTextStroke: `24px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${pop(t, again.start)})`}}>{degrees}°F</div> : undefined,
  };
};

/** 6. Молоку не место в дверце. */
const milkdoor = ({scene, t, fps, end}: Context): Staged => {
  const [live, warm, bye] = scene.lines, CUT = warm.start - 0.12, BACK = bye.start - 0.15;
  const beach = t >= CUT && t < BACK, happy = t >= BACK, T = t - (happy ? BACK : beach ? CUT : 0);
  const face = faceAt(scene, 'frida', t, fps, [[0, 'sarcasm'], [live.start + 0.2, 'anger'], [BACK, 'special'], [bye.start + 0.1, 'sarcasm']], {look: !happy && t < live.start + 0.35 ? [0.9, 0.4] : undefined});
  const wag = Math.sin(t * 11), heat = beach ? 1 : 0.6;
  if (beach) return {
    ...SUNNY, sun: ['#ffd9a0', 2.6, [6, 9, 8]], fill: ['#ff8a3d', 2.6, [2, 4, 5]],
    camera: [mix(1.3, 0.5, go(T, 0, 1.6)), mix(1.0, 0.75, go(T, 0, 1.6)), mix(6.3, 5.2, go(T, 0, 1.6))], look: [0.1, 0.75, 0], roll: -0.05 + T * 0.02,
    node: (
      <>
        {/* полка дверцы крупно: у молока здесь пляж */}
        <mesh position={[0, 2, -1.4]}><planeGeometry args={[16, 18]} /><meshStandardMaterial color="#ffe0b0" /></mesh>
        <mesh position={[1.05, 3.0, -1.2]} rotation={[0, 0, t * 0.5]}><circleGeometry args={[0.62, 12]} /><meshBasicMaterial color="#ffb02e" toneMapped={false} /></mesh>
        <mesh position={[1.05, 3.0, -1.15]}><circleGeometry args={[0.48, 32]} /><meshBasicMaterial color="#ffe14d" toneMapped={false} /></mesh>
        <Box size={[9, 0.3, 2.4]} radius={0.08} color="#8fcbe0" at={[0, -0.75, 0]} />
        <Box size={[9, 0.62, 0.14]} radius={0.05} color="#a9dcec" at={[0, -0.4, 1.1]} />
        <Milk at={[-0.15, -0.6 + Math.sin(t * 5) * 0.03, 0.1]} size={1.5} t={t} mood="sad" hot={1} />
        <Cylinder top={0.24} bottom={0.3} h={1.3} color="#e0413a" at={[-1.35, 0.05, 0]} /><Cylinder top={0.1} bottom={0.18} h={0.3} color="#fff" at={[-1.35, 0.85, 0]} />
        {/* зонтик */}
        <Tube points={[[0.95, -0.6, -0.2], [0.8, 0.8, -0.2], [0.65, 2.05, -0.2]]} radius={0.04} color="#fff" outline={0.02} />
        {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[0.65, 1.95, -0.2]} rotation={[0, i * Math.PI / 3, 0.1]}><coneGeometry args={[0.95, 0.5, 8, 1, true, 0, Math.PI / 3]} /><meshStandardMaterial color={i % 2 ? '#fff' : '#ff5d73'} side={2} /></mesh>)}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#ff8a3d44, transparent 60%)'}} />,
  };
  const chill = happy ? pop(t, BACK + 0.1) : 0;
  return {
    ...SUNNY, fill: ['#ffb48f', 1.1, [-5, 3, 5]],
    camera: happy ? [-0.4 + T * 0.3, 2.9, 8.8 - T * 0.4] : [mix(1.4, 0.3, go(t, 0, CUT)), 3, mix(9.6, 8.2, go(t, 0, CUT))], look: [happy ? 0.4 : 0.2, 2.75, 0.4], roll: happy ? 0.04 : -0.03,
    node: (
      <>
        <Galley day={1} hour={8.2} />
        <group rotation={[0.03, happy ? 0.12 : -0.1, happy ? 0 : wag * 0.015]}>
          <Fridge face={face} left={happy ? REST.left : {to: [-1.75, 3.2, 1.1], bend: [-0.5, -0.4, 0], hand: 'point', turn: wag * 0.45}}
            right={{to: [1.2, happy ? 2.05 : 1.95 + Math.abs(Math.sin(t * 6)) * 0.1, 1.75], bend: [0.75, -0.3, 0], hand: 'fist'}} />
          <Milk at={[0.95, happy ? 2.1 : 2.0 + Math.abs(Math.sin(t * 6)) * 0.1, 1.75]} size={1.05} t={t} mood={happy ? 'love' : 'shock'} hot={happy ? 0 : heat} />
        </group>
        {happy && Array.from({length: 12}, (_, i) => { const life = (T * 0.8 + random(`sn${i}`)) % 1; return <mesh key={i} position={[0.95 + (random(`sx${i}`) - 0.5) * 1.8, 3.9 - life * 2, 2.2]} rotation={[0, 0, life * 4]} scale={0.07 * chill * Math.sin(life * Math.PI)}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>; })}
      </>
    ),
  };
};

/** Хозяин со спины: сидит на полу перед открытым холодильником. */
const OwnerBack = ({sigh, turn}: {sigh: number; turn: number}) => (
  <group rotation={[0, turn, 0]} scale={[1, 1 + sigh * 0.02, 1]}>
    <Blob at={[0, 0.95, 0]} scale={[0.98, 1.2, 0.72]} color={SLEEVE} />
    <Blob at={[0, 0.25, 0.1]} scale={[1.2, 0.42, 0.95]} color="#3b4a8c" />
    <Blob at={[0, 2.02, -0.05]} scale={[0.5, 0.24, 0.42]} color="#6748e0" />
    <Blob at={[0, 2.55, -0.05]} scale={[0.6, 0.62, 0.58]} color="#5b3524" />
    {[-0.3, 0.05, 0.32].map((x, i) => <Blob key={x} at={[x, 3.08 - Math.abs(x) * 0.3, 0]} scale={[0.14, 0.2, 0.14]} turn={[0, 0, -x + (i - 1) * 0.3]} color="#5b3524" />)}
    {[-1, 1].map((s) => <Tube key={s} points={[[s * 0.78, 1.55, 0], [s * 1.18, 0.95, -0.1], [s * 0.85, 0.65, -0.6]]} radius={0.27} color={SLEEVE} round />)}
  </group>
);

/** 7. Ночь, хозяин сидит в её свете. */
const midnight = ({scene, t, fps, end}: Context): Staged => {
  const [why, thinking, cold] = scene.lines;
  const pat = go(t, cold.start - 0.5, cold.start + 0.2), tap = Math.max(0, Math.sin((t - cold.start) * 6)) * 0.12 * pat, shy = go(t, cold.end + 0.1, cold.end + 0.35);
  const face = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [why.start, 'calm'], [thinking.start, 'sad'], [cold.start - 0.2, 'calm'], [cold.start + (cold.end - cold.start) * 0.55, 'joy'], [cold.end + 0.1, 'hurt']], {look: shy > 0.3 ? [-0.9, -0.1] : [0.75, 0.55]});
  return {
    ...MOON, ambient: ['#7f86f0', 0.7], fill: ['#ffc58a', 0.8, [-4, 4, 6]],
    camera: [mix(-2.2, -1.1, go(t, 0, end)), mix(3.8, 3.1, go(t, 0, end)), mix(12.2, 10.4, go(t, 0, end, Easing.inOut(Easing.sin)))], look: [0.15, 2.4, 0.6], roll: 0.02,
    node: (
      <>
        <Galley hour={0.02} />
        <Fridge face={face} tone={NIGHT_TONE} door={0.92} light={1.8} inside={<Food t={t} lemon={pat > 0.5 ? 'love' : 'sad'} />} right={REST.right}
          magnets={<group position={[-0.75, 1.08, 0.04]} rotation={[0, 0, 0.2]} scale={1 + pat * 0.25 * Math.abs(Math.sin(t * 5))}><Magnet kind="heart" color="#ff4d6d" /></group>}
          left={arm(REST.left, {to: [0.42, 1.75 + tap, 3.4], bend: [-0.55, -0.35, 0.3], turn: -1.1}, pat)} />
        <group position={[0.98, 0, 2.7]} scale={0.88}><OwnerBack sigh={Math.sin(t * 2)} turn={-0.12 + Math.sin(t * 0.9) * 0.03} /></group>
        {/* мысли хозяина */}
        {t > thinking.start && t < cold.start + 0.3 && [0, 1, 2].map((i) => <mesh key={i} position={[1.35 + i * 0.22, 3.55 + i * 0.42 + Math.sin(t * 2 + i) * 0.05, 2.6]} scale={pop(t, thinking.start + 0.1 + i * 0.18) * (0.09 + i * 0.09) * (1 - go(t, cold.start, cold.start + 0.3))}><sphereGeometry args={[1, 18, 12]} /><meshBasicMaterial color="#fff" /></mesh>)}
        {Array.from({length: 14}, (_, i) => { const life = (t * 0.16 + random(`dm${i}`)) % 1; return <mesh key={i} position={[(random(`dx${i}`) - 0.3) * 3, 0.6 + life * 4, 1.6 + random(`dz${i}`)]} scale={0.03 * Math.sin(life * Math.PI)}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#e6fbff" toneMapped={false} /></mesh>; })}
      </>
    ),
  };
};

/** 8. Рука крадётся к ручке. Пятнадцать. */
const fifteen = ({scene, t, fps}: Context): Staged => {
  const [dont, saw, num, mike] = scene.lines, GRAB = num.start - 0.5, DING = mike.start - 0.45;
  const glow = go(t, DING, DING + 0.12); // за кадром звякнула микроволновка: намёк на следующую серию
  const creep = go(t, 0.1, dont.start - 0.25, Easing.linear) , back = go(t, saw.start + 0.1, saw.end + 0.25), dash = go(t, GRAB - 0.28, GRAB, Easing.in(Easing.quad));
  const x = mix(mix(4.3, 1.75, creep) + Math.sin(t * 9) * 0.1 * (t < dont.start ? 1 : 0), 4.6, back), frozen = t > dont.start - 0.1 && t < saw.start ? Math.sin(t * 55) * 0.02 : 0;
  const door = 1.15 * go(t, GRAB, GRAB + 0.28, Easing.out(Easing.back(1.5))), wide = go(t, GRAB, GRAB + 0.3);
  const face = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [dont.start - 0.15, 'anger'], [saw.start - 0.2, 'special'], [saw.end + 0.2, 'sarcasm'], [GRAB, 'surprise'], [num.start - 0.1, 'special'], [DING + 0.1, 'calm'], [mike.start + 0.5, 'tired'], [mike.end, 'special']],
    {blink: t < dont.start - 0.12 ? 1 : 0, look: t > dont.start - 0.12 && t < GRAB ? [1, 0.25] : t > DING ? [-1.1, 0] : undefined});
  const hand: V3 = [mix(x, 1.35, dash), 2.55 + (t < dont.start ? Math.abs(Math.sin(t * 9)) * 0.1 : 0), 1.65];
  const held: V3 = [-1.2 + 2.2 * Math.cos(door), 2.6, 1.35 + 2.2 * Math.sin(door)];
  return {
    ...MOON, ambient: ['#7a80f5', mix(0.55, 0.85, wide)], fill: glow > 0 ? ['#ffc21f', 1 + glow * 7, [-3.6, 3.4, 3]] : ['#7ad7ff', 0.6 + wide, [-3, 4, 5]],
    camera: [mix(0.9, -1.7, wide), mix(3.1, 2.9, wide), mix(10.4 - creep * 1.2, 9.8, wide)], look: [mix(0.4, -0.2, wide), 2.75, 0.2], roll: mix(-0.04, 0.03, wide) + ring(t, GRAB + 0.2, 26, 6) * 0.03,
    node: (
      <>
        <Galley hour={2.4} />
        <group rotation={[0, 0, ring(t, GRAB + 0.2, 24, 6) * 0.03 + (t < dont.start - 0.2 ? Math.sin(t * 2) * 0.008 : 0)]}>
          <Fridge face={face} tone={NIGHT_TONE} door={door} inside={<Food t={t} lemon="happy" lemonAt={[-0.35, 2.76 + Math.abs(Math.sin(t * 8)) * 0.12, 0.35]} />} {...REST} />
        </group>
        {(t < saw.end + 0.4 || t > GRAB - 0.3) && <OwnerHand from={[hand[0] + 3.2, 1.7, 4.4]} to={t > GRAB ? held : [hand[0] + frozen, hand[1] + frozen, hand[2]]} grip={t > GRAB - 0.05 ? 1 : 0.15 + Math.sin(t * 9) * 0.15 * (t < dont.start - 0.1 ? 1 : 0)} />}
        {t > num.start - 0.05 && <Sign at={[0.55, 5.65, 0.9]} text="×15" color="#e0315c" w={1.5} size={pop(t, num.start) * 1.05} turn={-0.09} />}
      </>
    ),
    over: glow > 0 ? <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(255,196,40,${0.55 * glow}), transparent 55%)`}} /> : undefined,
  };
};

export const FRIDA: Record<FridaShot, (c: Context) => Staged> = {fourteen, inside, rounds, magnets, coldair, milkdoor, midnight, fifteen};
