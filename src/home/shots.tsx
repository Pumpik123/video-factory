import type {ReactNode} from 'react';
import {Easing, random} from 'remotion';
import type {HomeScene, Shot} from '../types';
import {Box, Decal, Phone, Toaster, Tube, type Arm} from './Hero';
import {Battery, Bedroom, Bolts, Kitchen} from './rooms';
import {drawFace} from './faces';
import {BELLA} from './bella';
import {MIKE} from './mike';
import {ROWAN} from './rowan';
import {TONY} from './tony';
import {WALTER} from './walter';
import {WANDA} from './wanda';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';

export type Staged = {
  camera: V3; look: V3; roll?: number; fov?: number; sky: string; fog?: [string, number, number];
  ambient: [string, number]; sun: [string, number, V3]; fill?: [string, number, V3];
  node: ReactNode; over?: ReactNode;
};
export type Context = {scene: HomeScene; t: number; fps: number; end: number};

export const NIGHT = {sky: '#171a4d', ambient: ['#8d8cff', 0.95] as [string, number], sun: ['#a9b8ff', 1.7, [4, 8, 3]] as [string, number, V3]};
export const DAY = {sky: '#ffcf9e', ambient: ['#fff0e0', 1.5] as [string, number], sun: ['#fff0cf', 2.6, [5, 9, 6]] as [string, number, V3]};
const APPS = ['#ffd23f', '#7a5cff', '#39c98a'];

/** Грустная иконка приложения с маленьким лицом. */
const AppIcon = ({at, color, turn, size = 1, sob}: {at: V3; color: string; turn: number; size?: number; sob: number}) => (
  <group position={at} rotation={[0, 0, turn]} scale={size}>
    <Box size={[0.72, 0.72, 0.2]} radius={0.09} color={color} outline={0.03} />
    <Decal w={0.7} h={0.7} px={[128, 128]} at={[0, 0, 0.11]} draw={(c) => {
      c.strokeStyle = '#1a1833'; c.fillStyle = '#1a1833'; c.lineWidth = 7; c.lineCap = 'round';
      for (const s of [-1, 1]) {
        c.beginPath(); c.arc(64 + s * 24, 56, 9, 0, 7); c.fill();
        c.beginPath(); c.moveTo(64 + s * 12, 34); c.lineTo(64 + s * 36, 42); c.stroke();
      }
      c.beginPath(); c.arc(64, 100, 16, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      c.fillStyle = '#6fd3ff';
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 30, 70 + ((sob * 60 + (s > 0 ? 20 : 0)) % 44), 6, 9, 0, 0, 7); c.fill(); }
    }} />
  </group>
);

export const Sign = ({at, text, color, size, turn = 0, w = 1.6}: {at: V3; text: string; color: string; size: number; turn?: number; w?: number}) => (
  <group position={at} rotation={[0, 0, turn]} scale={size}>
    <Box size={[w, 0.8, 0.14]} radius={0.06} color={color} outline={0.04} />
    <Decal w={w} h={0.8} px={[Math.round(w * 200), 160]} at={[0, 0, 0.08]} draw={(c) => {
      c.font = '800 104px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.strokeStyle = '#1a1833'; c.lineWidth = 16; c.lineJoin = 'round';
      c.strokeText(text, w * 100, 88); c.fillText(text, w * 100, 88);
    }} />
  </group>
);

/** 1. Фил умирает на тумбочке. */
const dying = ({scene, t, fps, end}: Context): Staged => {
  const [one, two] = scene.lines;
  const gone = go(t, two.end - 0.05, two.end + 0.35, Easing.in(Easing.quad));
  const reach = go(t, two.start - 0.35, two.start + 0.5) * (1 - gone);
  const shiver = Math.sin(t * 31) * 0.012 * (1 - gone);
  const cough = ring(t, one.start, 26, 5) * 0.05;
  const face = faceAt(scene, 'phil', t, fps, [[0, 'tired'], [one.start - 0.4, 'sad'], [one.end + 0.1, 'tired'], [two.start - 0.2, 'special'], [two.start + (two.end - two.start) * 0.55, 'sad'], [two.end + 0.05, 'special']],
    {blink: Math.max(1 - go(t, 0.35, 0.8), gone * 0.9 * go(t, two.end + 0.3, two.end + 0.5))});
  if (t < one.start - 0.1) face.look = [keys(t, [[0.5, -0.5], [0.75, 0.6], [0.95, 0]]), 0.2];
  const right: Arm = {to: mix3([1.15, 0.25, 0.35], [0.95 + shiver * 4, 2.75 + Math.sin(t * 3) * 0.12, 0.7], reach), bend: [0.4 - reach * 0.1, -0.15, 0.2], turn: mix(-2.2, -0.15, reach)};
  const left: Arm = {to: mix3([-1.05, 0.2, 0.4], [-0.3, 0.72, 0.5], go(t, 0.9, 1.4) * (1 - gone)), bend: [-0.45, -0.1, 0.25], turn: mix(2, -0.9, 1 - gone)};
  return {
    ...NIGHT, camera: [mix(-1.1, 0.35, go(t, 0, end)), mix(1.9, 1.6, go(t, 0, end)), mix(9.6, 7.3, go(t, 0, end, Easing.inOut(Easing.sin)))], look: [0.1, 1.0, 0], roll: mix(0.05, -0.03, go(t, 0, end)),
    fill: ['#ff4d63', 2.2 + Math.sin(t * 5) * 0.8, [-3, 1.5, 3]],
    node: (
      <>
        <Bedroom />
        <group position={[0.1 + shiver, 0.05, 0.25]} rotation={[-0.2 - gone * 0.06, -0.12, mix(0.13, 0.3, gone) + cough + shiver]}>
          <Phone face={face} screen={{percent: 1, color: '#4b6f9c', dim: 0.12 + gone * 0.45, blink: t % 0.9 > 0.62}} limbs={{left, right}} glow={0.7 * (1 - gone * 0.7)} />
        </group>
        {APPS.map((color, i) => {
          const up = pop(t, two.start + 0.15 + i * 0.2, 0.8);
          const place = ([[-1.02, 0.3, 1.5], [1.02, 0.3, 1.6], [-0.62, 3.2, 0.1]] as V3[])[i];
          return up > 0 && <AppIcon key={color} color={color} at={[place[0], place[1] + Math.abs(Math.sin(t * 5 + i)) * 0.07 - (1 - up) * 0.6, place[2]]} size={up * 0.72} turn={Math.sin(t * 4 + i * 2) * 0.12} sob={t + i * 0.3} />;
        })}
      </>
    ),
  };
};

/** 2. Флешбэк: хозяин весь день листает ролики. */
const flashback = ({scene, t, fps, end}: Context): Staged => {
  const [day, no, more, forty] = scene.lines;
  const scrolls = [...[0, 1, 2, 3].map((i) => day.start + i * 0.35), ...[0, 1, 2, 3, 4].map((i) => more.start + i * 0.25), forty.start + 0.2, forty.start + 0.5, forty.start + 0.8];
  const feed = scrolls.reduce((n, at) => n + go(t, at, at + 0.22, Easing.out(Easing.cubic)), 0);
  const flick = scrolls.reduce((n, at) => n + (t > at - 0.08 && t < at + 0.25 ? Math.sin(((t - at + 0.08) / 0.33) * Math.PI) : 0), 0);
  const percent = keys(t, [[0, 96], [day.end, 61], [more.start, 48], [more.end, 22], [forty.end, 3]], Easing.linear);
  const hour = go(t, 0, end, Easing.linear);
  const face = faceAt(scene, 'phil', t, fps, [[0, 'surprise'], [day.start, 'anger'], [no.start - 0.05, 'sarcasm'], [more.start, 'joy'], [more.end, 'tired'], [forty.start, 'anger'], [forty.start + 0.7, 'fear']]);
  if (t > more.start && t < more.end) face.look = [Math.sin(t * 9) * 0.5, -0.8 + ((t * 4) % 1.6)];
  const punch = go(t, no.start - 0.08, no.start + 0.06) * (1 - go(t, more.start - 0.2, more.start + 0.1));
  const count = Math.round(keys(t, [[forty.start - 0.1, 1], [forty.start + 0.75, 40]]));
  const sky = ['#8fdcff', '#ffb26b', '#e0608a', '#241b56'], s = Math.min(2.999, hour * 3), at = Math.floor(s);
  const skin = '#f0b48c';
  return {
    sky: sky[at], ambient: ['#ffe8d0', 1.45], sun: ['#ffe0b0', 2.2, [mix(-6, 6, hour), 7, 6]], fill: ['#ff9f6b', 1.5, [4, 1, 5]],
    camera: [Math.sin(t * 0.9) * 0.7, 1.7 + Math.sin(t * 1.3) * 0.12, mix(9.4, 6.1, punch) - go(t, forty.start, end) * 1.2], look: [0, mix(1.15, 1.35, punch), 0], roll: mix(Math.sin(t * 1.1) * 0.03, -0.07, punch) + ring(t, forty.start + 0.75) * 0.03,
    node: (
      <>
        {/* небо за окном меняется от дня к ночи */}
        {[at, at + 1].map((k) => <mesh key={k} position={[0, 2, -9 + (k - at) * 0.01]}><planeGeometry args={[40, 30]} /><meshBasicMaterial color={sky[k]} transparent opacity={k === at ? 1 : s % 1} toneMapped={false} /></mesh>)}
        <mesh position={[mix(-4.2, 4.6, (hour * 1.15) % 1), 4.6 + Math.sin(((hour * 1.15) % 1) * Math.PI) * 1.6, -8]}><circleGeometry args={[0.8, 40]} /><meshBasicMaterial color={hour < 0.8 ? '#fff3b0' : '#e8ecff'} toneMapped={false} /></mesh>
        {[-3.6, -1.9, 0.1, 2, 3.7].map((x, i) => <Box key={x} size={[1.5, 3 + (i % 3), 0.5]} radius={0.06} color={['#6d5bb5', '#8a67c4', '#5c4fa0'][i % 3]} at={[x, -0.6, -7]} />)}
        <Box size={[14, 0.4, 0.6]} color="#fff0dc" at={[0, -1.6, -5]} />
        {/* часы, стрелки которых бешено крутятся */}
        <group position={[-1.32, 3.9, -1.6]} rotation={[0, 0.2, Math.sin(t * 18) * 0.05]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.72, 0.72, 0.2, 40]} /><meshStandardMaterial color="#ff5d73" /></mesh>
          <mesh position={[0, 0, 0.11]}><circleGeometry args={[0.6, 40]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>
          {[[0.48, 14, 0.07], [0.32, 1.17, 0.1]].map(([l, speed, w]) => <group key={l} position={[0, 0, 0.14]} rotation={[0, 0, -t * speed]}><mesh position={[0, l / 2, 0]}><boxGeometry args={[w, l, 0.03]} /><meshBasicMaterial color="#1a1833" /></mesh></group>)}
        </group>
        {/* рука хозяина */}
        <group position={[0, -0.05 + flick * 0.03, 0]} rotation={[-0.1 + flick * 0.03, Math.sin(t * 0.8) * 0.12, -0.05]}>
          <Phone face={face} screen={{percent, feed, faceY: 480, faceScale: 0.8}} limbs={{}} glow={0.5} />
          <Tube points={[[1.9, -3.6, -0.6], [1.3, -1.4, -0.65], [0.5, 0.5, -0.6]]} radius={0.62} color={skin} />
          <Tube points={[[2.3, -4.6, -0.7], [1.55, -2, -0.68]]} radius={0.82} color="#7a5cff" />
          {[0.55, 1.05, 1.55].map((y, i) => <Tube key={y} points={[[-0.3, y - 0.5, -0.45], [-0.95, y - 0.1, -0.2], [-0.86, y, 0.2], [-0.66, y + 0.02, 0.27]]} radius={0.17 - i * 0.012} color={skin} round />)}
          <Tube points={[[1.1, -0.9, -0.3], [1.15, 0, 0.35], [mix(0.75, 0.5, flick), mix(0.45, 1.05, flick), 0.5]]} radius={0.2} color={skin} round />
        </group>
        {t > forty.start - 0.1 && <Sign at={[0.32, 3.55, 0.5]} text={`VIDEO ${count}`} color="#e0315c" w={2.7} size={pop(t, forty.start - 0.1) * (0.8 + Math.max(0, ring(t, forty.start + 0.75, 14, 5)) * 0.3)} turn={0.08 + Math.sin(t * 8) * 0.03} />}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 48%, rgba(255,240,210,.62))'}} />,
  };
};

/** 3. Кабель-змейка втыкается, Фил взлетает и крутится. */
const charge = ({scene, t, fps, end}: Context): Staged => {
  const [oh] = scene.lines, HIT = 0.5;
  const up = go(t, HIT, HIT + 0.3, Easing.out(Easing.back(1.6)));
  const leap = oh.start + 0.7, k = clamp((t - leap) / Math.max(0.9, oh.end - leap)), hop = Math.sin(k * Math.PI);
  const land = leap + Math.max(0.9, oh.end - leap);
  const y = up * 0.95 + hop * 0.95 - go(t, land - 0.1, land) * 0.3;
  const spin = go(k, 0.05, 0.85) * Math.PI * 2;
  const stretch = 1 + ring(t, HIT, 24, 5) * 0.2 + hop * 0.06 - Math.abs(ring(t, land, 18, 7)) * 0.22;
  const power = t < HIT ? 0 : Math.max(Math.exp(-(t - HIT) * 1.6), hop * 0.7);
  const lit = go(t, HIT, HIT + 0.15);
  const face = faceAt(scene, 'phil', t, fps, [[0, 'special'], [0.25, 'tired'], [HIT, 'surprise'], [oh.start + 0.45, 'joy']], {blink: t < HIT ? 0.7 : 0});
  const plug: V3 = mix3([1.6, -2.4, 3], [0, -0.14, 0.2], go(t, 0.05, HIT, Easing.in(Easing.quad)));
  const wave = Math.sin(t * 16) * 0.35 * (1 - go(t, HIT, HIT + 0.2));
  const arms = go(t, oh.start, oh.start + 0.25);
  return {
    ...NIGHT, camera: [mix(0.9, -0.5, go(t, 0, end)), 1.6 + y * 0.35, mix(8.6, 9.6, lit) - Math.exp(-Math.max(0, t - HIT) * 6) * lit * 1.3], look: [0, 1.15 + y * 0.42, 0], roll: ring(t, HIT, 40, 7) * 0.05,
    fill: ['#59ffd0', lit * 3.5 + power * 4, [0, 3, 3]],
    node: (
      <>
        <Bedroom />
        <group position={[mix(0.1, 0, up), 0.05 + y, 0.4]} rotation={[mix(-0.2, 0, up), mix(-0.12, 0, up) + spin, mix(0.3, 0, up) + Math.sin(t * 50) * 0.02 * power]} scale={[2 - stretch, stretch, 1]}>
          <Phone face={face} screen={{percent: t < HIT ? 1 : mix(1, 14, go(t, HIT, end)), charging: t > HIT, color: lit > 0.5 ? '#38c6c0' : '#4b6f9c', dim: 0.4 * (1 - lit)}} glow={0.6 + lit}
            limbs={{
              left: {to: mix3([-1.05, 0.15, 0.3], [-1.35, 2.35 + Math.sin(t * 14) * 0.15, 0.3], arms), bend: [-0.4, -0.1, 0.1], turn: 0.4, hand: arms > 0.5 ? 'fist' : 'open'},
              right: {to: mix3([1.1, 0.15, 0.3], [1.35, 2.35 + Math.cos(t * 14) * 0.15, 0.3], arms), bend: [0.4, -0.1, 0.1], turn: -0.4, hand: arms > 0.5 ? 'fist' : 'open'},
            }} />
          {t > HIT - 0.02 && <Box size={[0.34, 0.4, 0.2]} radius={0.06} color="#fff" at={[0, -0.24, 0]} outline={0.03} />}
          <Bolts t={t} power={power} />
        </group>
        {t <= HIT - 0.02 && <group position={plug} rotation={[-0.3, 0, wave * 0.5]}><Box size={[0.34, 0.4, 0.2]} radius={0.06} color="#fff" outline={0.03} /><Box size={[0.2, 0.16, 0.08]} radius={0.02} color="#c9ccd9" at={[0, 0.26, 0]} /></group>}
        <Tube color="#fff" radius={0.07} points={t <= HIT - 0.02
          ? [[plug[0], plug[1] - 0.2, plug[2]], [plug[0] + 0.5 + wave, plug[1] - 0.9, plug[2] + 0.5], [plug[0] + 0.4 - wave, plug[1] - 2, plug[2] + 0.8]]
          : [[0, y - 0.38, 0.4], [0.2 + Math.sin(t * 9) * 0.12, y * 0.35, 1.1], [0.8, 0.12, 1.75], [1.15, -0.5, 2.15], [1.3, -3, 2.4]]} />
        {lit > 0 && Array.from({length: 22}, (_, i) => {
          const r = (s: string) => random(`spark${i}${s}`), life = ((t - HIT) * (0.7 + r('v')) + r('p') * 0.3), a = r('a') * 6.28;
          return life < 1 && <mesh key={i} position={[Math.cos(a) * life * 3.2, 1.6 + y + Math.sin(a) * life * 3 - life * life, 0.6]} rotation={[0, 0, life * 9]} scale={(1 - life) * 0.16}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial color={i % 2 ? '#fff27a' : '#8dffe0'} toneMapped={false} /></mesh>;
        })}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#f4ffd6', opacity: t < HIT ? 0 : Math.exp(-(t - HIT) * 9) * 0.9}} />,
  };
};

/** 4. Забег внутри батареи: спринт до 80% и вальяжная прогулка. */
const sprint = ({scene, t, fps, end}: Context): Staged => {
  const [run, slow, proud] = scene.lines;
  const UNIT = 0.36, stop = run.end;
  const percent = keys(t, [[0, 12], [stop, 80], [slow.end, 81], [end, 82]], Easing.linear);
  const x = percent * UNIT + go(t, stop - 0.1, stop + 0.35, Easing.out(Easing.quad)) * 0.9 + go(t, slow.start, proud.start, Easing.linear) * 0.5;
  const running = t < stop, brake = go(t, stop - 0.1, stop + 0.05) * (1 - go(t, stop + 0.35, stop + 0.6));
  const still = go(t, proud.start - 0.15, proud.start + 0.1);
  const pace = running ? t * 17 : stop * 17 + (t - stop) * 4.2, swing = running ? 1 : 0.45 * (1 - brake) * (1 - still);
  const foot = (phase: number, base: number): V3 => [base, 0.12 + Math.max(0, Math.sin(pace + phase)) * 0.55 * swing, Math.cos(pace + phase) * 0.62 * swing + brake * 0.55];
  const shield = pop(t, proud.end - 0.8);
  const yaw = keys(t, [[0, 0.95], [stop, 0.95], [slow.start + 0.4, 0.55], [proud.start, 0.12]]);
  const face = faceAt(scene, 'phil', t, fps, [[0, 'joy'], [stop - 0.1, 'fear'], [stop + 0.4, 'tired'], [slow.start, 'sarcasm'], [proud.start, 'hurt'], [proud.start + (proud.end - proud.start) * 0.45, 'calm'], [proud.end - 0.8, 'joy']]);
  const armRun = (side: 1 | -1): Arm => ({to: [side * 1.05, 0.95 + Math.sin(pace) * 0.35 * side * swing, 0.35 + Math.cos(pace) * 0.6 * side * swing], bend: [side * 0.3, -0.25, -0.2], hand: 'fist', turn: 0});
  const left = running ? armRun(-1) : {to: mix3([-1.45, 1.7, 0.3], mix3([-0.82, 0.62, 0.35], [-0.35, 0.55, 0.5], still), go(t, stop + 0.2, stop + 0.6)), bend: [-0.45, 0, 0.1], hand: 'open', turn: mix(0.6, -1.2, still)} as Arm;
  const right = running ? armRun(1) : {to: mix3([1.45, 1.7, 0.3], mix3([1.15, 0.5 + Math.sin(pace) * 0.1, 0.4], [0.8, 0.72, 0.8], shield), go(t, stop + 0.2, stop + 0.6)), bend: [0.4, -0.1, 0.1], hand: shield > 0.2 ? 'fist' : 'open', turn: shield > 0.2 ? 0 : -2.4} as Arm;
  const zoom = go(t, proud.start - 0.2, proud.start + 0.5);
  const hud = percent >= 79.5 ? '#ffd23f' : '#3ce07f';
  return {
    sky: '#1a1b4b', ambient: ['#c8d0ff', 1.3], sun: ['#ffffff', 2.4, [x + 4, 9, 7]], fill: ['#59ff9a', 2.5, [x - 2, 1, 3]],
    camera: [x + mix(3.4, 0.5, go(t, stop - 0.2, slow.end)) , mix(1.2, 2, zoom), mix(9.4, 7.8, zoom)], look: [x + mix(0.35, 0, zoom), mix(1.35, 1.7, zoom), 0], roll: (running ? 0.045 : 0) + Math.sin(t * 34) * 0.006 * swing,
    node: (
      <>
        <Battery x={x} fill={x - 0.5} />
        {[20, 40, 60, 80].map((n) => <group key={n} position={[n * UNIT + 1.4, 0, -1.9]}><Box size={[0.14, 3.4, 0.14]} radius={0.05} color="#c8ccff" at={[0, 1.7, 0]} /><Sign at={[0, 3.6, 0.1]} text={`${n}%`} color={n === 80 ? '#ff8a1f' : '#7a5cff'} size={1.25} /></group>)}
        <group position={[x, (running ? Math.abs(Math.sin(pace)) * 0.16 : 0) - 0 , 0.2]} rotation={[running ? 0.2 : -0.28 * brake, yaw, running ? -0.06 : Math.sin(pace) * 0.05 * swing]}>
          <Phone face={face} screen={{percent, charging: true}} glow={0.4} limbs={{feet: [foot(0, -0.32), foot(Math.PI, 0.32)], footTurn: [0, Math.PI].map((p) => Math.sin(pace + p) * 0.6 * swing - brake * 0.5) as [number, number], left, right}} />
          {shield > 0 && <group position={[0.66, 1.35, 1.0]} scale={shield * 0.82} rotation={[0, 0, Math.sin(t * 6) * 0.05]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.66, 0.66, 0.1, 40]} /><meshBasicMaterial color="#1a1833" /></mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]}><cylinderGeometry args={[0.6, 0.6, 0.12, 40]} /><meshStandardMaterial color="#4a86e8" roughness={0.3} /></mesh>
            <Decal w={0.9} h={0.9} px={[200, 200]} at={[0, 0, 0.1]} draw={(c) => { c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#1a1833'; c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(118, 14); c.lineTo(52, 112); c.lineTo(94, 112); c.lineTo(78, 186); c.lineTo(150, 82); c.lineTo(106, 82); c.closePath(); c.fill(); c.stroke(); }} />
          </group>}
        </group>
        {/* пыль при торможении и капли пота на бегу */}
        {Array.from({length: 9}, (_, i) => {
          const life = (t - stop - i * 0.03) / 0.7;
          return life > 0 && life < 1 && <mesh key={i} position={[x + 0.6 - life * (0.4 + i * 0.15), 0.15 + life * 0.5 * random(`du${i}`), 0.9 + random(`dz${i}`) * 0.6]} scale={(0.12 + life * 0.3) * (1 - life * 0.6)}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#e8ecff" transparent opacity={1 - life} /></mesh>;
        })}
        {running && [0, 1, 2, 3].map((i) => {
          const life = (t * 2.4 + i / 4) % 1;
          return <mesh key={i} position={[x - 0.7 - life * 1.4, 3.2 + Math.sin(life * 3) * 0.4 + (i % 2) * 0.3, 0.4]} scale={[0.05, 0.09, 0.05]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#8fe3ff" toneMapped={false} /></mesh>;
        })}
      </>
    ),
    over: (
      <div style={{position: 'absolute', top: '6.5%', left: '10%', right: '10%', display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${1 + ring(t, stop, 20, 5) * 0.08})`}}>
        <div style={{flex: 1, height: 96, border: '12px solid #fff', borderRadius: 34, padding: 10, background: '#1a1833', boxSizing: 'content-box'}}>
          <div style={{width: `${percent}%`, height: '100%', borderRadius: 16, background: hud}} />
        </div>
        <div style={{width: 230, fontFamily: 'Rubik', fontWeight: 800, fontSize: 104, color: hud, WebkitTextStroke: '16px #1a1833', paintOrder: 'stroke fill'}}>{Math.round(percent)}%</div>
      </div>
    ),
  };
};

/** 5. Утро, Фил отчитывает зрителя с указкой. */
const lecture = ({scene, t, fps, end}: Context): Staged => {
  const [zero, who, toaster] = scene.lines;
  const lean = go(t, who.start - 0.15, who.start + 0.25) * (1 - go(t, toaster.start - 0.12, toaster.start + 0.05));
  const shock = go(t, toaster.start - 0.05, toaster.start + 0.1), jolt = ring(t, toaster.start, 20, 5);
  const wag = Math.sin(t * 11) * (1 - lean) * (1 - shock), stamp = zero.start + (zero.end - zero.start) * 0.72;
  const step = Math.sin(go(t, 0.2, zero.end) * Math.PI) * 0.45;
  const face = faceAt(scene, 'phil', t, fps, [[0, 'calm'], [zero.start - 0.1, 'anger'], [who.start - 0.1, 'sarcasm'], [toaster.start - 0.05, 'surprise'], [toaster.end + 0.05, 'sarcasm']],
    {look: t > toaster.end + 0.05 ? [1.1, 0] : t > stamp - 0.15 && t < stamp + 0.4 ? [0.9, -0.7] : undefined});
  const left: Arm = shock > 0 ? {to: mix3([-0.85, 0.6, 0.3], [-1.5, 1.7, 0.4], shock), bend: [-0.4, -0.3, 0], turn: 0.5} : {to: [-0.85, 0.58, 0.3], bend: [-0.6, 0.05, 0], hand: 'fist'};
  const right: Arm = {
    to: mix3(mix3([1.25 + wag * 0.12, 2.15, 0.55], [0.75, 1.2, 1.5], lean), [1.5, 1.7, 0.4], shock), bend: [0.4, -0.35, 0.1],
    hand: shock > 0.5 ? 'open' : 'point', turn: mix(-wag * 0.4, -0.5, shock),
  };
  return {
    ...DAY, camera: [mix(1.3, -0.25, go(t, 0, zero.end)) + shock * 0.35, mix(2.2, 2.1, lean), mix(9.3, 6.4, lean) - go(t, 0, zero.end) * 0.6 + shock * 0.2], look: [0, mix(1.6, 1.8, lean), 0], roll: lean * 0.1 - shock * 0.05 + jolt * 0.03,
    fill: ['#ffb48f', 1.2, [-5, 2, 4]],
    node: (
      <>
        <Bedroom day={1} />
        <group position={[step - 0.25 + lean * 0.2, Math.abs(Math.sin(t * 9)) * 0.06 * (1 - lean) * (t < zero.end ? 1 : 0) + Math.max(0, jolt) * 0.35, 0.3 + lean * 0.9]} rotation={[lean * 0.22 - shock * 0.12, Math.sin(t * 1.7) * 0.14 * (1 - lean), step * 0.15 + jolt * 0.06]} scale={[1 - jolt * 0.08, 1 + jolt * 0.12, 1]}>
          <Phone face={face} screen={{percent: 100}} glow={0.2} limbs={{left, right, feet: [[-0.36, 0.12, 0], [0.36, 0.12 + Math.max(0, Math.sin(t * 9)) * 0.14 * (t < zero.end ? 1 : 0), 0.05]]}} />
        </group>
        {t > stamp && lean < 0.9 && <group scale={pop(t, stamp) * (1 - lean)} position={[0.55, 4.05, 0.2]} rotation={[0, 0, -0.1]}>
          <Sign at={[0, 0, 0]} text="0%" color="#ff3b4e" size={0.95} />
          {t > stamp + 0.55 && [0.42].map((a) => <Box key={a} size={[1.9, 0.1, 0.1]} radius={0.04} color="#fff" at={[0, 0, 0.2]} turn={[0, 0, a * go(t, stamp + 0.55, stamp + 0.7)]} outline={0.03} />)}
        </group>}
        {t > toaster.end && <Sign at={[-0.75, 4.0, 0.4]} text="?" color="#7a5cff" w={0.8} size={pop(t, toaster.end) * 1.1} turn={0.15} />}
      </>
    ),
  };
};

/** 6. Тостер выглядывает из-за кастрюли. */
const toaster = ({scene, t, fps, end}: Context): Staged => {
  const [said] = scene.lines, ding = said.end + 0.3;
  const x = keys(t, [[0, -2.7], [0.3, -2.7], [0.55, -1.1], [said.start - 0.3, -1.1], [said.start - 0.02, 0.35]], Easing.out(Easing.back(1.4)));
  const peek = 1 - go(t, said.start - 0.3, said.start - 0.05), toast = t < ding ? 0 : Math.max(0.42, Math.sin(clamp((t - ding) / 0.5) * Math.PI) * 1.9 + 0.42 * go(t, ding, ding + 0.2));
  const turnAway = go(t, ding + 0.25, ding + 0.55), jolt = ring(t, said.start, 20, 5) + ring(t, ding, 28, 6);
  const nod = said.start < t && t < said.end ? Math.sin((t - said.start) * 14) : 0;
  const face = faceAt(scene, 'tony', t, fps, [[0, 'hurt'], [said.start - 0.2, 'anger'], [said.end + 0.02, 'special'], [ding, 'surprise'], [ding + 0.3, 'hurt']], t < said.start - 0.25 ? {look: [keys(t, [[0.5, 1.1], [0.75, 1.1], [0.85, -0.2]]), 0]} : {});
  const cross = go(t, said.start + 0.05, said.start + 0.3);
  return {
    sky: '#2f8f8a', ambient: ['#fff3e2', 1.35], sun: ['#fff2d6', 2.5, [4, 9, 7]], fill: ['#ff9f6b', 1.4, [-5, 2, 4]],
    camera: [mix(-0.9, 0.5, go(t, said.start - 0.35, said.start)), 1.9, mix(9.6, 8.4, go(t, said.start - 0.3, said.start)) - go(t, said.start, said.end) * 0.9], look: [mix(-0.7, 0.35, go(t, said.start - 0.35, said.start)), 1.05 + clamp(toast) * 0.12, 0], roll: jolt * 0.025,
    node: (
      <>
        <Kitchen />
        <group position={[x, Math.abs(Math.sin(clamp((t - said.start + 0.3) / 0.28) * Math.PI)) * 0.4, mix(-1.15, 0.7, 1 - peek)]} rotation={[nod * 0.04, turnAway * 0.75, peek * -0.2 * go(t, 0.3, 0.55) + nod * 0.03]} scale={[0.76 - jolt * 0.08, 0.76 + jolt * 0.12, 0.76]}>
          <Toaster face={face} toast={toast} limbs={cross > 0 ? {
            left: {to: mix3([-1.6, 0.4, 0.5], [-1.42, 0.32, 0.75], cross), bend: [-0.55, 0.1, 0], hand: 'fist'},
            right: {to: mix3([1.7, 0.5, 0.5], [1.5, 1.95 + nod * 0.12, 0.7], cross * (1 - turnAway)), bend: [0.4, -0.3, 0], hand: 'point', turn: 0.1 + nod * 0.2},
          } : {}} />
        </group>
        {t > ding && Array.from({length: 12}, (_, i) => {
          const life = (t - ding) / (0.5 + random(`cr${i}`) * 0.4);
          return life < 1 && <mesh key={i} position={[x + (random(`cx${i}`) - 0.5) * 3 * life, 1.8 + life * 2.6 - life * life * 2.6, 1]} scale={0.05}><dodecahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#8a5324" /></mesh>;
        })}
      </>
    ),
  };
};

const Pillow = ({at, squash}: {at: V3; squash: number}) => (
  <group position={at} scale={[1 + squash * 0.25, 1 - squash * 0.4, 1 + squash * 0.15]} rotation={[0.5, 0, 0.05]}>
    <mesh scale={[3, 1.05, 2]} castShadow><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color="#fff6ea" roughness={0.95} /></mesh>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a * 2.2, 0, b * 1.35]} rotation={[0, a * b * -0.7, 0]} scale={[0.85, 0.42, 0.6]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#fff6ea" roughness={0.95} /></mesh>)}
    {[-1.4, 0, 1.4].map((x) => <mesh key={x} position={[x, 0.05, 0.1]} rotation={[0, 0, Math.PI / 2]} scale={[1.02, 1, 1.88]}><torusGeometry args={[0.01, 0.01, 4, 8]} /><meshBasicMaterial color="#ffb9c8" /></mesh>)}
  </group>
);

/** 7. Фил охлаждается вентилятором, сверху летит подушка. */
const pillow = ({scene, t, fps, end}: Context): Staged => {
  const [cool, please] = scene.lines, hit = please.end;
  const dread = go(t, please.start + 0.3, please.start + 0.6), drop = go(t, please.start + 0.25, hit, Easing.in(Easing.cubic));
  const y = mix(9.5, 2.9, drop) - go(t, hit, hit + 0.12) * 1.5, crushed = go(t, hit - 0.03, hit + 0.1);
  const face = faceAt(scene, 'phil', t, fps, [[0, 'joy'], [cool.start + 0.3, 'calm'], [please.start, 'sad'], [please.start + 0.5, 'surprise'], [please.start + 0.95, 'fear']], {look: dread > 0.3 ? [0, -0.75] : undefined});
  const shake = Math.sin(t * 45) * 0.04 * dread * (1 - crushed), bounce = Math.sin(t * 4) * 0.05 * (1 - dread);
  const fan = 1 - go(t, please.start + 0.45, please.start + 0.7);
  return {
    ...NIGHT, ambient: ['#a9a4ff', 1.15 - drop * 0.35], fill: ['#ffb070', 1.6, [-3, 2, 4]],
    camera: [mix(-0.8, 0.3, go(t, 0, please.start)), mix(1.9, 1.1, dread), mix(9.2, 8.2, go(t, 0, end)) + dread * 0.7], look: [0, mix(1.2, 1.75, dread), 0], roll: ring(t, hit, 38, 6) * 0.05 + shake * 0.2,
    node: (
      <>
        <mesh position={[0, 3, -6]}><planeGeometry args={[34, 24]} /><meshStandardMaterial color="#5a4fb0" roughness={1} /></mesh>
        <Box size={[11, 4.6, 0.6]} radius={0.3} color="#8a5a44" at={[0, 1.2, -4.6]} />
        <Box size={[14, 1.6, 9]} radius={0.5} color="#dfe6ff" at={[0, -0.82, -0.5]} />
        <mesh position={[0, -0.55, 3.2]} scale={[8, 0.75, 1.6]}><sphereGeometry args={[1, 36, 18]} /><meshStandardMaterial color="#4a86e8" roughness={0.9} /></mesh>
        <group position={[shake, bounce + 0.02 - crushed * 0.3, 0]} rotation={[-0.06 - dread * 0.12, Math.sin(t * 1.5) * 0.12 * (1 - dread), bounce * 0.8]} scale={[1 + crushed * 0.1, 1 - crushed * 0.35, 1]}>
          <Phone face={face} screen={{percent: 80}} glow={0.6} limbs={{
            feet: [[-0.36, 0.12, 0], [0.36, 0.12, 0]],
            left: {to: mix3([-0.95, 1.95, 0.75], [-1.25, 3.1, 0.3], dread), bend: [-0.45, -0.2, 0.2], hand: dread > 0.5 ? 'open' : 'fist', turn: 0.2},
            right: {to: mix3([0.95, 0.5, 0.3], [1.25, 3.1, 0.3], dread), bend: [0.45, 0, 0.1], turn: -0.2},
          }} />
          {fan > 0 && <group position={[-1.0, 2.75, 0.85]} rotation={[0, 0.5, 0.15]} scale={fan}>
            <Box size={[0.16, 0.6, 0.16]} radius={0.05} color="#ffd23f" at={[0, -0.42, 0]} outline={0.03} />
            <group rotation={[0, 0, t * 23]}>{[0, 2.09, 4.19].map((a) => <mesh key={a} position={[Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.1]} rotation={[0, 0, a]} scale={[0.24, 0.12, 0.03]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#6fd3ff" /></mesh>)}</group>
            <mesh position={[0, 0, 0.12]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#ff5d73" /></mesh>
            <mesh><torusGeometry args={[0.52, 0.035, 8, 36]} /><meshStandardMaterial color="#fff" /></mesh>
          </group>}
        </group>
        {/* тень подушки */}
        <mesh position={[0, 0.02, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2 + drop * 2, 0.8 + drop * 1.2, 1]}><circleGeometry args={[1, 40]} /><meshBasicMaterial color="#1a1240" transparent opacity={0.45 * dread} /></mesh>
        <Pillow at={[0, y, 0.75]} squash={crushed + ring(t, hit + 0.08, 18, 5) * 0.4} />
        {t > hit && Array.from({length: 14}, (_, i) => {
          const life = (t - hit) * 1.1, a = random(`fe${i}`) * 6.28;
          return <mesh key={i} position={[Math.cos(a) * life * 4.4, 1.6 + Math.sin(a) * life * 2.5 + life, 2.2]} rotation={[0, 0, a + life * 3]} scale={[0.07, 0.17, 0.02]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>;
        })}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#03030c', opacity: go(t, hit + 0.22, end - 0.05)}} />,
  };
};

/** 8. Темнота под подушкой: видны только глаза. */
const dark = ({scene, t, fps, end}: Context): Staged => {
  const [night] = scene.lines, off = end - 0.5;
  const open = go(t, 0.45, 0.6), sigh = go(t, night.end + 0.1, night.end + 0.5);
  const face = faceAt(scene, 'phil', t, fps, [[0, 'tired'], [night.start - 0.3, 'calm'], [night.start, 'tired'], [night.end + 0.15, 'sarcasm']], {
    blink: Math.max(1 - open, 1 - clamp(Math.abs(t - 0.85) / 0.08), go(t, off - 0.12, off)),
    look: [keys(t, [[0.6, 0], [0.95, -0.8], [1.0, -0.8], [night.start, 0]]), keys(t, [[night.end, 0.1], [night.end + 0.3, -0.5]])],
  });
  return {
    sky: '#04040f', ambient: ['#5a5aff', 0.12], sun: ['#6a70ff', 0.25, [0, 6, 4]],
    camera: [0, 0.2, mix(7.4, 6.3, go(t, 0, end))], look: [0, -0.35, 0],
    node: (
      <>
        <mesh position={[0, 5.4, -2]} scale={[7, 4.2, 2.4]}><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color="#8d86c9" roughness={1} /></mesh>
        <mesh position={[0, -5.6, -2]} scale={[8, 4, 2.4]}><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color="#5a78c9" roughness={1} /></mesh>
        <group rotation={[0, 0, 0.06 + Math.sin(t * 1.4) * 0.015]} position={[0, 0.55 - sigh * 0.08, 0]}>
          <Decal w={3.3} h={3} px={[660, 600]} opacity={t > off ? 0 : 1} draw={(c) => {
            c.translate(330, 235); c.scale(1.15, 1.15);
            if (open > 0.05) drawFace(c, 'phil', face, '#0b2233', '#5fe6de');
          }} />
        </group>
        <pointLight position={[0, 0.4, 1.4]} intensity={t > off ? 0 : open * 5} distance={7} color="#4fd8d2" />
      </>
    ),
    over: t > off ? <div style={{position: 'absolute', top: '40%', width: '100%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 800, fontSize: 120, color: '#ff3b4e', opacity: (t - off) % 0.3 < 0.2 ? 1 : 0.15}}>1%</div> : undefined,
  };
};

export const SHOTS: Record<Shot, (c: Context) => Staged> = {dying, flashback, charge, sprint, lecture, toaster, pillow, dark, ...TONY, ...MIKE, ...ROWAN, ...WALTER, ...BELLA, ...WANDA} as Record<Shot, (c: Context) => Staged>;
