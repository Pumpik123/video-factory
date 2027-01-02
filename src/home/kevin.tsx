/** Ролик-знакомство: робот-пылесос Кевин, его первый день. */
import {useMemo, type ReactNode} from 'react';
import {Easing, random} from 'remotion';
import {BackSide, Vector2} from 'three';
import {Blob, Box, Decal, INK, Limb, LINE, Phone, Toaster, Tube, useCanvas, type Arm, type Limbs} from './Hero';
import {Burst, Icon, inside, OwnerHand, Rising, Smoke, talk} from './kit';
import {Sock} from './cloth';
import {drawFace, LOOKS, type FaceState} from './faces';
import {Fridge, Galley} from './frida';
import {Alarm, Laptop, Microwave, Router, Washer} from './models';
import {Cylinder, Window} from './rooms';
import {faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {DAY, Sign, type Context, type Staged} from './shots';
import {Hat, Laundry} from './wanda';

const SKIN = LOOKS.kevin.skin, DARK = '#2c2850';
export const R = 1.5, LOW = 0.12, TOP = 1.46, SOFT = 0.2;

/** Корпус-шайба: профиль вращения со скруглёнными краями. grow: на сколько раздуть, для контура. */
const profile = (grow: number) => {
  const p: Vector2[] = [new Vector2(0, LOW - grow)];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; p.push(new Vector2(R - SOFT / 2 + Math.cos(a) * (SOFT / 2 + grow), LOW + SOFT / 2 + Math.sin(a) * (SOFT / 2 + grow))); }
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push(new Vector2(R - SOFT + Math.cos(a) * (SOFT + grow), TOP - SOFT + Math.sin(a) * (SOFT + grow))); }
  p.push(new Vector2(0, TOP + grow));
  return p;
};

/** Лицо на выпуклом бампере. */
const CurvedFace = ({face, skin}: {face: FaceState; skin: string}) => {
  const map = useCanvas(810, 420, (c) => { c.translate(405, 160); c.scale(1.12, 1.12); drawFace(c, 'kevin', face, skin); });
  return <mesh position={[0, 0.88, 0]}><cylinderGeometry args={[R + 0.012, R + 0.012, 1.2, 48, 1, true, -0.771, 1.542]} /><meshBasicMaterial map={map} transparent toneMapped={false} /></mesh>;
};

/** Кевин. Начало координат на полу. spin: угол щёток; light: цвет кнопки. */
export const Vacuum = ({face, limbs = {}, spin = 0, light = '#fff27a', children}: {face: FaceState; limbs?: Limbs; spin?: number; light?: string; children?: ReactNode}) => {
  const [body, hull] = useMemo(() => [profile(0), profile(LINE)], []);
  return (
    <group>
      <mesh castShadow receiveShadow><latheGeometry args={[body, 64]} /><meshStandardMaterial color={SKIN} roughness={0.4} /></mesh>
      <mesh><latheGeometry args={[hull, 64]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
      {/* тёмный бампер снизу и обводка крышки */}
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[R + 0.02, R + 0.02, 0.13, 64, 1, true]} /><meshStandardMaterial color={DARK} roughness={0.5} /></mesh>
      <mesh position={[0, TOP + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.02, 1.07, 64]} /><meshBasicMaterial color="#4fb77a" /></mesh>
      <CurvedFace face={face} skin="#98d5a5" />
      {/* башенка с датчиком и кнопка */}
      <Cylinder top={0.42} h={0.2} color={DARK} at={[0, TOP + 0.1, -0.1]} />
      <Cylinder top={0.46} h={0.07} color="#e9fff1" at={[0, TOP + 0.235, -0.1]} />
      <mesh position={[0, TOP + 0.235, -0.1]}><cylinderGeometry args={[0.49, 0.49, 0.13, 40]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
      <Cylinder top={0.12} h={0.05} color={light} at={[0, TOP + 0.02, 0.72]} glow={0.8} />
      {/* боковые щётки */}
      {[-1, 1].map((s) => <group key={s} position={[s * 1.06, 0.06, 1.14]} rotation={[0, -s * spin, 0]}>
        {[0, 1, 2].map((i) => <group key={i} rotation={[0, i * Math.PI * 2 / 3, 0]}><Box size={[0.5, 0.05, 0.09]} radius={0.02} color="#ffd23f" at={[0.27, 0, 0]} outline={0.02} /></group>)}
        <Cylinder top={0.1} h={0.1} color={DARK} at={[0, 0.02, 0]} />
      </group>)}
      {limbs.left && <Limb from={[-1.42, 0.8, 0.35]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[1.42, 0.8, 0.35]} arm={limbs.right} side={1} sleeve={DARK} />}
      {children}
    </group>
  );
};

export const cheer = (t: number): {left: Arm; right: Arm} => ({
  left: {to: [-1.95, 1.95 + Math.sin(t * 13) * 0.12, 0.7], bend: [-0.25, -0.35, 0], turn: 0.35 + Math.sin(t * 13) * 0.3},
  right: {to: [1.95, 1.95 + Math.cos(t * 13) * 0.12, 0.7], bend: [0.25, -0.35, 0], turn: -0.35 - Math.cos(t * 13) * 0.3},
});
const WOOD = ['#d99a63', '#cf8e57', '#e0a56f', '#c98650'];

/** Гостиная: деревянный пол на высоте 0. */
export const Living = ({night = 0, window: win = true, picture = true, children}: {night?: number; window?: boolean; picture?: boolean; children?: ReactNode}) => (
  <group>
    <mesh position={[0, 5, -4]} receiveShadow><planeGeometry args={[40, 24]} /><meshStandardMaterial color={night ? '#4a4f9e' : '#ffb7a0'} roughness={1} /></mesh>
    {Array.from({length: 9}, (_, i) => <mesh key={i} position={[(i - 4) * 1.7, 5, -3.98]}><planeGeometry args={[0.5, 24]} /><meshStandardMaterial color={night ? '#5157ab' : '#ffc4ae'} roughness={1} /></mesh>)}
    <Box size={[40, 0.5, 0.2]} color="#fff4ea" at={[0, 0.25, -3.9]} />
    {Array.from({length: 78}, (_, i) => { const row = i % 13, k = Math.floor(i / 13); return <Box key={i} size={[3.94, 0.1, 0.9]} radius={0.03} color={WOOD[Math.floor(random(`fl${i}`) * 4)]} at={[(k - 2.5) * 4 + (row % 2) * 2 - 1, -0.05, row * 0.94 - 3.5]} rough={0.55} />; })}
    {win && <group scale={0.72} position={[1.35, 4.6, -3.7]}><Window day={night ? 0 : 1} at={[0, 0, 0]} /></group>}
    {picture && <group position={[-1.75, 4.75, -3.85]} rotation={[0, 0, 0.04]}><Box size={[1.7, 1.35, 0.12]} radius={0.05} color="#7a5cff" outline={0.04} /><Box size={[1.4, 1.05, 0.05]} radius={0.02} color="#bfeefa" at={[0, 0, 0.06]} /><mesh position={[0.32, 0.2, 0.1]}><circleGeometry args={[0.18, 24]} /><meshBasicMaterial color="#ffd23f" /></mesh>{[[-0.3, 0.55], [0.25, 0.42]].map(([x, s]) => <mesh key={x} position={[x, -0.5 + s * 0.5, 0.095]} rotation={[0, 0, Math.PI / 2]}><circleGeometry args={[s, 3]} /><meshBasicMaterial color={x < 0 ? '#39b58a' : '#5cc99f'} /></mesh>)}</group>}
    {children}
  </group>
);

/** Крошка хлеба: светлый мякиш и полоска корочки. */
export const Crumb = ({at, size = 1, seed}: {at: V3; size?: number; seed: number}) => (
  <group position={at} rotation={[seed * 0.4, seed * 2, seed * 0.3]} scale={size}>
    <Box size={[0.27, 0.19, 0.22]} radius={0.07} color="#ffe0a0" outline={0.025} rough={0.95} />
    <Box size={[0.285, 0.08, 0.235]} radius={0.035} color="#b8692c" at={[0, 0.075, 0]} rough={0.95} />
  </group>
);

/** Лицо носка. Глаза следят в сторону look, tears включает слёзы радости. */
const SockFace = ({at, look = 0, mood, t}: {at: V3; look?: number; mood: 'sad' | 'flat' | 'joy'; t: number}) => (
  <Decal w={0.56} h={0.56} px={[160, 160]} at={at} draw={(x) => {
    const shut = t % 2.1 > 2.0; x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = INK;
    for (const s of [-1, 1]) {
      const cx = 80 + s * 29;
      if (shut) { x.beginPath(); x.moveTo(cx - 18, 62); x.lineTo(cx + 18, 62); x.stroke(); continue; }
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, 62, 25, 30, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = INK; x.beginPath(); x.arc(cx + look * 10, 64, mood === 'joy' ? 15 : 11, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + look * 10 - 4, 58, 4.5, 0, 7); x.fill();
      if (mood === 'sad') { x.beginPath(); x.moveTo(cx - s * 16, 20); x.lineTo(cx + s * 18, 29); x.stroke(); }
    }
    x.beginPath(); if (mood === 'joy') { x.fillStyle = '#5c1230'; x.arc(80, 112, 20, 0, Math.PI); x.closePath(); x.fill(); } else if (mood === 'sad') x.arc(80, 134, 17, Math.PI * 1.15, Math.PI * 1.85); else { x.moveTo(66, 118); x.lineTo(94, 118); } x.stroke();
  }} />
);

/** 1. Коробка открывается: первый день. */
const box = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi] = scene.lines, {nod, bob} = talk(c, 'kevin'), open = go(t, 0.5, 0.78, Easing.in(Easing.quad)), out = go(t, 0.78, 1.3, Easing.out(Easing.back(1.2))), shake = t < 0.5 ? Math.sin(t * 46) * 0.03 : 0;
  const wow = inside(hi, 0.55);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [hi.start, 'joy'], [inside(hi, 0.3), 'calm'], [wow, 'special']], {look: t > hi.start && t < wow ? [Math.sin(t * 5) * 0.4, -0.2] : undefined});
  const card = '#d9a066', inner = '#b98049', W = 3.5, H = 2.2, D = 3.3;
  return {
    ...DAY, camera: [mix(-1.4, 0.35, go(t, 0, end)), mix(2.4, 2.1, out), mix(11, 10.3, go(t, 0.7, end))], look: [0, 0.75, 0], roll: ring(t, 0.78, 24, 6) * 0.03, fill: ['#fff2a8', 1.6, [-4, 3, 5]],
    node: (
      <>
        <Living />
        <group position={[shake, 0, -1.1]} rotation={[0, 0, shake * 0.6]}>
          <Box size={[W, 0.1, D]} radius={0.03} color={inner} at={[0, 0.06, 0]} />
          <Box size={[W, H, 0.1]} radius={0.03} color={inner} at={[0, H / 2, -D / 2]} outline={LINE} />
          {[-1, 1].map((s) => <group key={s}><Box size={[0.1, H, D]} radius={0.03} color={card} at={[s * W / 2, H / 2, 0]} outline={LINE} />
            <group position={[s * W / 2, H, 0]} rotation={[0, 0, -s * mix(-1.45, 0.75, open)]}><Box size={[0.08, 1.35, D - 0.1]} radius={0.03} color={card} at={[0, 0.68, 0]} outline={LINE} /></group></group>)}
          {/* передняя стенка падает вперёд */}
          <group position={[0, 0.06, D / 2]} rotation={[open * (Math.PI / 2 - 0.01), 0, 0]}>
            <Box size={[W, H, 0.1]} radius={0.03} color={card} at={[0, H / 2, 0]} outline={LINE} />
            <Decal w={2.6} h={1.2} px={[520, 240]} at={[0, 1.1, 0.06]} draw={(x) => { x.fillStyle = '#7a4a22'; x.font = '800 116px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ROBOT', 260, 80); x.font = '800 62px Rubik'; x.fillText('HANDLE WITH JOY', 260, 184, 500); }} />
          </group>
        </group>
        <group position={[0, 0.13 + bob * 0.8 + (out > 0 && out < 1 ? 0.1 : 0) + Math.max(0, ring(t, wow, 14, 2.5)) * 0.35, mix(-1.2, 1.9, out)]} rotation={[nod * 0.6, Math.sin(t * 2.2) * 0.14 * out, Math.sin(t * 9) * 0.02]} scale={0.88}>
          <Vacuum face={face} spin={t * 9} limbs={out > 0.8 ? t > wow ? cheer(t) : {left: {to: [-1.95, 0.7, 0.8], bend: [-0.2, -0.1, 0], hand: 'open', turn: 1.2}, right: {to: [1.9, 1.9, 0.75], bend: [0.25, -0.35, 0], turn: Math.sin(t * 15) * 0.45}} : {}} />
        </group>
        <Burst t={t} from={0.62} at={[0, 1.9, 0.6]} color={['#ffd23f', '#7a5cff', '#ff5d73', '#39c98a', '#4aa8ff']} n={26} size={0.09} speed={1.15} />
        <Rising t={t} from={hi.end - 0.3} at={[0, 2, 1.6]} name="star" color="#ffd23f" n={5} size={0.42} spread={3} />
      </>
    ),
  };
};

/** 2. Крошки под Тони. */
const crumb = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [crumbs, more] = scene.lines, {nod, bob} = talk(c, 'kevin'), tony = talk(c, 'tony');
  const spots = [-0.72, 0.72, -0.05], eat = spots.map((_, i) => inside(crumbs, (i + 0.55) / 3)), rain = more.end - 0.05;
  const x = keys(t, [[0, 0.7], [0.15, 0.7], [eat[0] - 0.05, spots[0]], [eat[0] + 0.16, spots[0]], [eat[1] - 0.05, spots[1]], [eat[1] + 0.16, spots[1]], [eat[2], spots[2]]]);
  const dash = keys(t + 0.06, [[0, 0.7], [0.15, 0.7], [eat[0] - 0.05, spots[0]], [eat[0] + 0.16, spots[0]], [eat[1] - 0.05, spots[1]], [eat[1] + 0.16, spots[1]], [eat[2], spots[2]]]) - x;
  const gulp = eat.reduce((s, e) => s + ring(t, e, 22, 8), 0), up = go(t, more.start, more.start + 0.25), dump = go(t, rain, rain + 0.15);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [crumbs.start, 'special'], [more.start, 'surprise'], [inside(more, 0.7), 'joy'], [rain, 'special']], {look: up > 0 ? [0.1, -0.95] : [dash * 4, 0.25]});
  const boss = faceAt(scene, 'tony', t, fps, [[0, 'tired'], [eat[0], 'surprise'], [eat[1], 'hurt'], [more.start, 'sarcasm'], [rain, 'special']], {look: t < rain ? [x * 0.5, 0.95] : undefined});
  return {
    ...DAY, sky: '#ffd9a8', fill: ['#ffb48f', 1.1, [-5, 3, 5]], camera: [mix(-0.7, 0.5, go(t, 0, end)), 2.6, mix(11.2, 10.5, go(t, 0, end))], look: [0, 1.0, 0], roll: Math.sin(t * 1.4) * 0.015,
    node: (
      <>
        <Galley day={1} hour={8} />
        <Box size={[3.5, 2.05, 2]} radius={0.08} color="#e8716a" at={[0, 1.03, -1.2]} /><Box size={[3.62, 0.24, 2.3]} radius={0.08} color="#fff4e0" at={[0, 2.16, -1.15]} outline={0.03} />
        {[-0.82, 0.82].map((d) => <group key={d} position={[d, 1.05, -0.17]}><Box size={[1.45, 1.6, 0.1]} radius={0.05} color="#f28b7d" /><mesh position={[-d * 0.65, 0.4, 0.12]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#ffd23f" /></mesh></group>)}
        <group position={[0, 2.28 + tony.bob, -0.85]} rotation={[0.1 + tony.nod + dump * 0.12, 0, ring(t, rain, 26, 6) * 0.06]} scale={0.72}>
          <Toaster face={boss} toast={dump > 0 ? Math.sin(Math.min(1, (t - rain) / 0.45) * Math.PI) * 0.9 + 0.25 : 0} limbs={up > 0 ? {left: {to: [-1.55, 0.35, 0.75], bend: [-0.4, 0, 0], hand: 'fist'}, right: {to: [1.6, 0.5 + tony.nod * 3, 1.0], bend: [0.35, 0, 0], hand: 'point', turn: Math.PI - 0.35}} : {}} />
        </group>
        {eat.map((e, i) => t < e && <Crumb key={i} at={[spots[i], 0.13, 3.05]} size={1.15} seed={i + 1} />)}
        <group position={[x, bob * 0.5 + Math.max(0, gulp) * 0.14, 1.75]} rotation={[nod * 0.5 - up * 0.1, dash * 1.6, -dash * 0.35]} scale={[0.7 * (1 + gulp * 0.05), 0.7 * (1 - gulp * 0.07), 0.7]}>
          <Vacuum face={face} spin={t * 16} limbs={t > rain ? cheer(t) : {}} />
        </group>
        {/* Тони вытряхивает поддон */}
        {dump > 0 && Array.from({length: 30}, (_, i) => { const d = t - rain - random(`cr${i}`) * 0.35, px = (random(`cx${i}`) - 0.5) * 3.2, y = 2.7 - d * d * 6; return d > 0 && <Crumb key={i} at={[px, Math.max(0.1, y), 0.35 + random(`cz${i}`) * 0.25 + Math.min(1, d * 1.6) * (0.2 + random(`cy${i}`) * 2.6)]} size={0.5 + random(`cs${i}`) * 0.5} seed={i} />; })}
      </>
    ),
  };
};

/** 3. Стена оказалась холодильником. */
const fridge = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [wall, am, hi] = scene.lines, {nod, bob} = talk(c, 'kevin'), her = talk(c, 'frida'), HIT = 0.55, bonk = ring(t, HIT, 20, 5);
  const back = go(t, HIT, HIT + 0.3), turn = go(t, HIT + 0.15, wall.start + 0.05), see = go(t, am.start, am.start + 0.3);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [wall.start - 0.1, 'joy'], [am.start, 'surprise'], [hi.start - 0.1, 'special']], {look: see > 0 && t < hi.start ? [-0.35, -0.9] : undefined});
  const cold = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [HIT, 'surprise'], [wall.start, 'hurt'], [am.start - 0.1, 'special'], [hi.start, 'tired'], [hi.end, 'sarcasm']], {look: t > HIT ? [0.25, 0.95] : undefined});
  return {
    sky: '#ffd9a8', ambient: ['#fff3e6', 1.35], sun: ['#fff0cf', 2.3, [5, 9, 7]], fill: ['#ffb48f', 1.1, [-5, 3, 5]],
    camera: [mix(1.6, 0.1, go(t, 0.2, am.start)), mix(3.0, 2.7, see), mix(12, 11.3, go(t, 0, end))], look: [0.1, 1.25, 0], roll: bonk * 0.04,
    node: (
      <>
        <Galley day={1} hour={9} />
        <group position={[-0.15, 0, -0.55 - Math.abs(bonk) * 0.05]} rotation={[her.nod * 0.5 + see * 0.03, 0, bonk * 0.025]} scale={0.84}><Fridge face={cold} left={{to: [-1.55, 1.1, 0.35], bend: [-0.3, 0, 0.1], turn: 2.9}} right={{to: mix3([1.55, 1.1, 0.35], [1.45, 1.95, 0.9], see), bend: [0.6, 0, 0], hand: see > 0.5 ? 'fist' : 'open'}} /></group>
        <group position={[mix(0.9, 0.55, back) , bob * 0.5 + Math.max(0, bonk) * 0.12, mix(mix(6.5, 1.62, go(t, 0, HIT, Easing.in(Easing.quad))), 2.35, back)]} rotation={[nod * 0.5 - see * 0.08, mix(Math.PI, -0.22, turn), bonk * 0.08]} scale={[0.7, 0.7 * (1 - bonk * 0.1), 0.7]}>
          <Vacuum face={face} spin={t * 12} limbs={t > hi.start ? cheer(t) : {}} />
        </group>
        {t > HIT && t < HIT + 0.8 && [0, 1, 2, 3].map((i) => { const a = t * 6 + i * 1.57; return <Icon key={i} name="star" color="#ffd23f" at={[0.6 + Math.cos(a) * 0.9, 1.6 + Math.sin(a) * 0.2, 2.3 + Math.sin(a) * 0.9]} size={0.34} />; })}
        <Rising t={t} from={hi.start} at={[1.25, 1.2, 2.6]} name="heart" color="#ff5d93" n={4} size={0.42} spread={1} />
      </>
    ),
  };
};

/** 4. Полка с остальными героями. */
const friends = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [wow, hey, broom, own] = scene.lines, {nod, bob} = talk(c, 'kevin'), bella = talk(c, 'bella'), walter = talk(c, 'walter'), phil = talk(c, 'phil');
  const look: [number, number] = t < hey.start ? [Math.sin(t * 4) * 0.6, -0.9] : t < broom.start ? [0, -1] : t < own.start ? [-0.6, -0.8] : [0.6, -1];
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [wow.start, 'special'], [broom.start, 'surprise'], [own.start, 'joy']], {look});
  const eye = (x: number): [number, number] => [x, 0.9];
  const fb = faceAt(scene, 'bella', t, fps, [[0, 'surprise'], [wow.end, 'joy'], [hey.start, 'special'], [hey.end, 'joy']], {look: t < hey.start ? eye(0) : undefined});
  const fw = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [broom.start - 0.1, 'special'], [inside(broom, 0.5), 'sarcasm'], [broom.end, 'tired']], {look: eye(0.4)});
  const fp = faceAt(scene, 'phil', t, fps, [[0, 'surprise'], [wow.end, 'joy'], [own.start - 0.15, 'hurt'], [own.start, 'fear'], [inside(own, 0.7), 'special']], {look: t < own.start ? eye(-0.4) : undefined});
  const fm = faceAt(scene, 'mike', t, fps, [[0, 'surprise'], [wow.end, 'joy'], [broom.end, 'special']], {look: t < broom.end ? eye(-0.5) : undefined});
  const fr = faceAt(scene, 'rowan', t, fps, [[0, 'fear'], [wow.end, 'surprise'], [hey.start, 'special'], [broom.start, 'calm']], {look: t > hey.start && t < broom.start ? undefined : eye(0.5)});
  const LOW_Y = 1.75, HIGH = 3.72, zoom = go(t, wow.end - 0.1, hey.start + 0.1), k2 = go(t, hey.end, broom.start + 0.1), k3 = go(t, broom.end, own.start + 0.1);
  const focus = mix3(mix3([0, 1.75, 0], [0.05, 1.45, 0], zoom), mix3([-0.3, 1.35, 0], [0.4, 1.35, 0], k3), k2);
  return {
    ...DAY, camera: [mix(-0.9, 0.6, go(t, 0, end)), 2.9, mix(13, 11.6, zoom)], look: focus, roll: ring(t, hey.start, 30, 5) * 0.015, fill: ['#fff2d0', 1.4, [-3, 4, 6]],
    node: (
      <>
        <Living window={false} picture={false} />
        {/* стеллаж */}
        <Box size={[4.7, 6.6, 0.15]} radius={0.04} color="#5b4aa8" at={[0, 3.2, -2.35]} />
        {[-2.3, 2.3].map((x) => <Box key={x} size={[0.18, 6.6, 1.9]} radius={0.05} color="#7a5cd6" at={[x, 3.2, -1.45]} outline={LINE} />)}
        {[LOW_Y, HIGH].map((y) => <Box key={y} size={[4.5, 0.16, 1.9]} radius={0.05} color="#8f72ea" at={[0, y - 0.08, -1.45]} outline={LINE} />)}
        {[-1.6, -1.35, -1.12, 1.3, 1.6].map((x, i) => <Box key={x} size={[0.2, 1.0 + (i % 3) * 0.15, 0.8]} radius={0.03} color={['#ff8f6b', '#ffd23f', '#39c98a', '#4aa8ff', '#ff5d93'][i]} at={[x, 0.55 + (i % 3) * 0.07, -1.7]} />)}
        <group position={[-1.12, LOW_Y + walter.bob * 0.5, -1.2]} rotation={[walter.nod * 0.5, 0.12, 0]} scale={0.56}><Laptop face={fw} limbs={t > broom.start - 0.1 ? {right: {to: [1.35, 1.5, 1.6], bend: [0.35, -0.35, 0], hand: 'point', turn: Math.sin(t * 8) * 0.2}} : {}} /></group>
        <group position={[1.12, LOW_Y, -1.2]} rotation={[0, -0.1, 0]} scale={0.58}><Microwave face={fm} time="HI" lit={0.3} /></group>
        <group position={[-1.5, HIGH, -1.15]} rotation={[0, 0.12, Math.sin(t * 40) * 0.008]} scale={0.46}><Router face={fr} ears={[Math.sin(t * 7) * 0.1 + 0.12, Math.sin(t * 7 + 1) * 0.1 + 0.12]} limbs={{left: {to: [-0.75, 0.75, 0.75], bend: [-0.35, 0, 0], hand: 'fist'}, right: {to: [0.75, 0.75, 0.75], bend: [0.35, 0, 0], hand: 'fist'}}} /></group>
        <group position={[0.05, HIGH + bella.bob, -1.1]} rotation={[bella.nod, 0, 0]} scale={0.45}><Alarm face={fb} t={t} time={10} ringing={t > hey.start - 0.1 && t < hey.end ? 0.7 : 0} limbs={{feet: [[-0.5, 0.12, 0.1], [0.5, 0.12, 0.1]], left: {to: [-1.4, 0.9, 0.3], bend: [-0.1, 0, 0], hand: 'fist'}, right: t > hey.start - 0.2 ? {to: [1.0, 2.3, 0.8], bend: [0.5, -0.1, 0], turn: 0.8} : {to: [1.5, 0.9, 0.3], bend: [0.2, 0, 0], hand: 'fist'}}} /></group>
        <group position={[1.6, HIGH + phil.bob, -1.05]} rotation={[phil.nod, -0.12, 0]} scale={0.48}><Phone face={fp} screen={{percent: 9}} glow={0.2} limbs={{feet: [[-0.36, 0.12, 0], [0.36, 0.12, 0]], left: {to: k3 > 0 ? [-0.6, 2.6, 0.5] : [-0.98, 1.2, 0.3], bend: [-0.2, 0, 0]}, right: {to: k3 > 0 ? [0.6, 2.6, 0.5] : [1.0, 1.2, 0.3], bend: [0.3, 0, 0]}}} /></group>
        <group position={[0.05, bob * 0.5, 1.5]} rotation={[-0.1 + nod * 0.5, mix(0.35, -0.3, k3) * (0.4 + zoom * 0.6), 0]} scale={0.66}><Vacuum face={face} spin={t * 9} limbs={t < hey.start || t > own.start ? cheer(t) : {}} /></group>
      </>
    ),
  };
};

/** 5. Ванда предупреждает про носок. */
const wanda = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [kid, okay] = scene.lines, {nod, bob} = talk(c, 'kevin'), her = talk(c, 'wanda'), nothing = inside(kid, 0.6), ask = inside(okay, 0.4);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [kid.start, 'surprise'], [okay.start, 'joy'], [ask, 'calm'], [okay.end, 'special']], {look: t < okay.start ? [-0.6, -0.9] : t < okay.end ? [-0.3, -0.4] : undefined});
  const boss = faceAt(scene, 'wanda', t, fps, [[0, 'sarcasm'], [kid.start, 'calm'], [inside(kid, 0.3), 'sarcasm'], [nothing, 'anger'], [kid.end, 'sarcasm'], [ask, 'tired'], [okay.end, 'hurt']], {look: t < ask ? [0.75, 0.9] : t < okay.end ? [Math.sin(t * 8) * 0.8, 0] : undefined});
  return {
    sky: '#2b1f45', ambient: ['#d6c2ff', 1.15], sun: ['#ffe2c0', 2.2, [4, 9, 7]], fill: ['#ff7ad0', 1.6, [-5, 3, 4]],
    camera: [mix(-1.0, 0.4, go(t, 0, end)), 2.4, mix(11.4, 10.6, go(t, 0, end))], look: [0, 1.15, 0], roll: mix(0.05, -0.02, go(t, 0, end)),
    node: (
      <>
        <Laundry />
        <group position={[-0.55, her.bob * 0.4, -0.35]} rotation={[0.07 + her.nod * 0.5, 0.18, -0.03]} scale={0.7}>
          <Washer face={boss} spin={t * 1.2} time="00:59" limbs={{left: {to: [-1.75, 0.95, 0.6], bend: [-0.4, 0, 0]}, right: {to: t < okay.start ? [1.75, 2.1 + her.nod * 4, 1.6] : [1.7, 0.95, 0.6], bend: [0.45, -0.1, 0], hand: t < okay.start ? 'point' : 'open', turn: t < okay.start ? -0.6 : 0}}}><Hat tilt={0.05} /></Washer>
        </group>
        <group position={[0.92, bob * 0.5, 1.75]} rotation={[-0.08 + nod * 0.5, -0.3, t > ask ? Math.sin((t - ask) * 5) * 0.06 : 0]} scale={0.6}><Vacuum face={face} spin={t * 7} limbs={t > ask ? {right: {to: [1.75, 1.55, 1.0], bend: [0.3, -0.2, 0], hand: 'open', turn: -0.4}} : {}} /></group>
        {t > okay.end - 0.15 && <Sign at={[0.95, 1.95, 1.6]} text="?" color="#7a5cff" w={0.8} size={0.75 * pop(t, okay.end - 0.15)} turn={0.12} />}
      </>
    ),
  };
};

/** 6. Чёрный ковёр кажется обрывом. */
const rug = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [stop, that, see] = scene.lines, {nod, bob} = talk(c, 'kevin'), old = talk(c, 'walter'), brake = 0.4, skid = ring(t, brake, 16, 4), scan = go(t, see.start - 0.15, see.start + 0.2);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [brake, 'fear'], [that.start, 'surprise'], [see.start, 'calm'], [inside(see, 0.6), 'fear'], [see.end + 0.1, 'joy']], {look: t > brake && t < that.start ? [0.7, 0.9] : t < see.start && t > that.start ? [0.3, -0.9] : t > inside(see, 0.5) && t < see.end ? [0.7, 0.9] : undefined});
  const grump = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [stop.start, 'surprise'], [that.start, 'special'], [see.start, 'tired'], [see.end, 'sarcasm']], {look: [-0.2, 0.9]});
  return {
    ...DAY, camera: [mix(0.9, -0.3, go(t, 0, end)), mix(4.3, 5.2, scan), mix(11.4, 10.8, go(t, 0, end))], look: [0.05, mix(0.75, 0.45, scan), 0.3], roll: skid * 0.03, fill: [scan > 0.5 ? '#ff6b7d' : '#fff2d0', 1.4, [-3, 3, 6]],
    node: (
      <>
        <Living />
        {/* столик с Уолтером */}
        <Box size={[3.1, 0.18, 1.7]} radius={0.07} color="#8a5a44" at={[0.35, 1.45, -2]} outline={LINE} />{[-1.35, 1.35].map((x) => <Box key={x} size={[0.16, 1.4, 0.16]} radius={0.05} color="#6e4535" at={[0.35 + x, 0.7, -1.4]} outline={LINE} />)}
        <group position={[0.35, 1.54 + old.bob * 0.5, -1.9]} rotation={[old.nod * 0.5, -0.1, 0]} scale={0.6}><Laptop face={grump} limbs={t > that.start - 0.1 && t < see.start ? {left: {to: [-1.95, 0.75, 1.4], bend: [-0.2, 0.1, 0], hand: 'point', turn: 2.6}} : {}} /></group>
        {/* ковёр: чёрный овал с бахромой */}
        <group position={[0.95, 0, 2.5]}>
          {Array.from({length: 40}, (_, i) => { const a = i / 40 * Math.PI * 2; return <Box key={i} size={[0.2, 0.03, 0.05]} radius={0.01} color="#f0e6d6" at={[Math.cos(a) * 1.5, 0.02, Math.sin(a) * 1.02]} turn={[0, -Math.atan2(Math.sin(a) * 1.02, Math.cos(a) * 1.5), 0]} />; })}
          <mesh position={[0, 0.03, 0]} scale={[1.42, 1, 0.94]} receiveShadow><cylinderGeometry args={[1, 1, 0.06, 56]} /><meshStandardMaterial color="#17141f" roughness={1} /></mesh>
          {/* взгляд датчиков: пропасть с убывающими кольцами */}
          {scan > 0 && [0, 1, 2, 3, 4].map((i) => { const r = 1 - ((i / 5 + t * 0.35) % 1); return <mesh key={i} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.42 * r, 0.94 * r, 1]}><ringGeometry args={[0.93, 1, 48]} /><meshBasicMaterial color="#ff4d6d" transparent opacity={scan * r} toneMapped={false} /></mesh>; })}
        </group>
        <group position={[mix(-3.6, -0.78, go(t, 0, brake, Easing.out(Easing.quad))) - go(t, stop.end, stop.end + 0.25) * 0.12, bob * 0.4 + Math.abs(skid) * 0.06, 0.75]} rotation={[nod * 0.4, mix(1.0, 0.35, go(t, brake, brake + 0.3)), -skid * 0.14 + Math.sin(t * 40) * 0.012 * (t > brake && t < that.start ? 1 : 0)]} scale={0.68}>
          <Vacuum face={face} spin={t < brake ? t * 14 : 5.6} light={scan > 0.5 ? '#ff4d6d' : undefined} limbs={t > brake && t < that.start ? {left: {to: [-1.9, 1.75, 0.6], bend: [-0.2, -0.3, 0], turn: 0.6}, right: {to: [1.9, 1.75, 0.6], bend: [0.2, -0.3, 0], turn: -0.6}} : t > see.start ? {right: {to: [1.6, 0.65, 1.7], bend: [0.35, 0.1, 0], hand: 'point', turn: -2.3}} : {}} />
        </group>
        {t > brake && t < brake + 0.7 && <Smoke t={(t - brake) * 1.4} at={[-1.5, 0.05, 1.4]} color="#f2e2cc" power={0.8 * (1 - (t - brake) / 0.7)} n={6} />}
        {t > inside(see, 0.6) && <Sign at={[1.15, 1.25, 1.7]} text="CLIFF!" color="#e0315c" w={2.2} size={0.66 * pop(t, inside(see, 0.6))} turn={0.08} />}
      </>
    ),
  };
};

/** Диван. Низ сиденья на высоте 1.02. */
export const Sofa = ({lift = 0}: {lift?: number}) => (
  <group position={[0, 0, -1.9]} rotation={[-lift, 0, 0]}>
    <group position={[0, 0, 1.9]}>
      {[-2.1, 2.1].map((x) => [0.7, -1.7].map((z) => <Cylinder key={`${x}${z}`} top={0.15} bottom={0.1} h={1.02} color="#6e4535" at={[x, 0.51, z]} />))}
      <Box size={[5.2, 0.75, 2.9]} radius={0.16} color="#4a6fd6" at={[0, 1.4, -0.45]} outline={LINE} />
      {[-1.12, 1.12].map((x) => <Box key={x} size={[2.16, 0.5, 2.3]} radius={0.2} color="#6b8ff0" at={[x, 1.98, -0.25]} outline={LINE} />)}
      <Box size={[5.0, 2.4, 0.8]} radius={0.3} color="#4a6fd6" at={[0, 2.7, -1.75]} outline={LINE} />
      {[-2.45, 2.45].map((x) => <Box key={x} size={[0.65, 1.7, 2.9]} radius={0.28} color="#5b80e4" at={[x, 2.0, -0.42]} outline={LINE} />)}
      <Box size={[1.15, 1.1, 0.4]} radius={0.18} color="#ffd23f" at={[-1.2, 2.75, -0.95]} turn={[-0.25, 0.1, 0.15]} outline={LINE} />
      <Box size={[1.1, 1.05, 0.4]} radius={0.18} color="#ff8f6b" at={[1.25, 2.72, -0.95]} turn={[-0.25, -0.1, -0.12]} outline={LINE} />
    </group>
  </group>
);

/** 7. Застрял под диваном и рад этому. */
const stuck = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [ooh, im, live] = scene.lines, {nod, bob} = talk(c, 'kevin'), IN = ooh.end + 0.45, drive = go(t, ooh.end, IN, Easing.in(Easing.quad)), jam = ring(t, IN, 24, 5), wedged = t > IN ? 1 : 0;
  const strain = wedged * (t < im.start ? 1 : t < live.start ? 0.4 : 0) * Math.sin(t * 55);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [ooh.start, 'special'], [IN, 'surprise'], [IN + 0.35, 'fear'], [im.start, 'sad'], [im.end + 0.15, 'calm'], [live.start - 0.05, 'special']], {look: t < ooh.end ? [-0.5, -0.5] : t > im.end && t < live.start ? [0.7, -0.2] : undefined});
  return {
    ...DAY, camera: [mix(1.3, -0.2, go(t, 0, IN)), mix(2.7, 1.9, drive), mix(12.2, 9.8, go(t, ooh.end, im.start)) + go(t, live.start, end) * 0.7], look: [0, mix(0.55, 0.95, drive), 0], roll: jam * 0.04, fill: ['#fff2d0', 1.4, [-3, 2, 6]],
    node: (
      <>
        <Living />
        <Sofa lift={wedged * (0.03 + jam * 0.03 + strain * 0.004)} />
        <group position={[strain * 0.02, wedged ? 0 : bob * 0.5, mix(2.75, 1.15, drive)]} rotation={[wedged ? 0 : nod * 0.5, mix(-0.55, 0, go(t, ooh.end - 0.2, ooh.end + 0.1)), strain * 0.012]} scale={0.7}>
          <Vacuum face={face} spin={t < im.start ? t * 20 : im.start * 20} limbs={t > live.start ? {left: {to: [-1.95, 0.7, 1.2], bend: [-0.2, 0.1, 0], turn: 0.9 + Math.sin(t * 13) * 0.3}, right: {to: [1.95, 0.7, 1.2], bend: [0.2, 0.1, 0], turn: -0.9 - Math.sin(t * 13) * 0.3}} : wedged ? {left: {to: [-1.9, 0.35, 1.1], bend: [-0.2, 0.2, 0], hand: 'fist'}, right: {to: [1.9, 0.35, 1.1], bend: [0.2, 0.2, 0], hand: 'fist'}} : {}} />
        </group>
        {wedged > 0 && t < im.start && [-1.2, 1.2].map((x) => <Smoke key={x} t={t * 1.6} at={[x, 0.05, 2]} color="#f2e2cc" power={0.6} n={5} spread={0.5} />)}
        {t > live.start + 0.25 && <Sign at={[0, 1.52, 1.45]} text="HOME" color="#39a86b" w={2.0} size={0.62 * pop(t, live.start + 0.25)} turn={-0.05} />}
        <Rising t={t} from={live.end - 0.2} at={[0, 1.6, 2]} name="heart" color="#ff5d93" n={5} size={0.4} spread={2.8} />
      </>
    ),
  };
};

/** 8. Под диваном живёт пропавший носок. */
const sock = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [oh, you] = scene.lines, {nod, bob} = talk(c, 'kevin'), lamp = go(t, 0.15, 0.4), no = t > oh.end + 0.1 && t < you.start ? Math.sin((t - oh.end) * 17) : 0, joy = go(t, inside(you, 0.6), inside(you, 0.8));
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [oh.start, 'joy'], [oh.end, 'calm'], [you.start - 0.15, 'surprise'], [inside(you, 0.5), 'special']], {look: t < inside(you, 0.5) ? [0.85, 0] : undefined});
  return {
    sky: '#0d0f2c', ambient: ['#8f95ff', 0.75], sun: ['#a9b8ff', 0.7, [-3, 5, 8]], fill: ['#ffe9a8', 2.6 * lamp + joy, [0.2, 1.5, 3]],
    camera: [mix(-0.5, 0.3, go(t, 0, end)), 1.35, mix(10.2, 9.5, go(t, 0, end))], look: [0.28, 0.75, 0], roll: Math.sin(t * 1.3) * 0.02,
    node: (
      <>
        <mesh position={[0, 3, -3]}><planeGeometry args={[20, 14]} /><meshStandardMaterial color="#262a66" roughness={1} /></mesh>
        {Array.from({length: 24}, (_, i) => <Box key={i} size={[3.9, 0.1, 0.9]} radius={0.03} color={['#6e5a86', '#65527e', '#76628e'][i % 3]} at={[(i % 3 - 1) * 4 + (Math.floor(i / 3) % 2) * 1.6 - 0.8, -0.05, Math.floor(i / 3) * 0.94 - 2.6]} />)}
        {/* дно дивана с пружинами */}
        <Box size={[12, 4, 5]} radius={0.2} color="#33408f" at={[0, 4.75, -0.8]} outline={LINE} />
        {[-1.55, -0.5, 0.55, 1.6].map((x, k) => <Tube key={x} points={Array.from({length: 33}, (_, i): V3 => [x + Math.cos(i * 0.8) * 0.2, 2.8 - i * (0.021 + (k % 2) * 0.004), 0.6 + Math.sin(i * 0.8) * 0.2])} radius={0.025} color="#aeb6e8" outline={0.015} steps={120} />)}
        {/* пыльные зайцы, монета и карандаш */}
        {[[-1.75, -0.9, 0.3], [0.35, -1.5, 0.36], [1.75, -1.1, 0.26]].map(([x, z, r], i) => <group key={x} position={[x + Math.sin(t * 1.5 + i) * 0.05, r * 0.85, z]}>{[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.26) * r * 0.55, Math.sin(k * 2.3) * r * 0.25, Math.sin(k * 1.26) * r * 0.5]}><sphereGeometry args={[r * 0.62, 14, 10]} /><meshStandardMaterial color="#a7a3c4" roughness={1} /></mesh>)}{[-1, 1].map((s) => <mesh key={s} position={[s * r * 0.3, r * 0.2, r * 1.12]}><circleGeometry args={[r * 0.13, 14]} /><meshBasicMaterial color={INK} /></mesh>)}</group>)}
        <Cylinder top={0.2} h={0.05} color="#ffd23f" at={[0.3, 0.03, 2.1]} glow={0.2} />
        <Tube points={[[-1.7, 0.07, 2.35], [-0.85, 0.07, 2.6]]} radius={0.06} color="#ff9f43" />
        <group position={[-0.6, bob * 0.4, 0.5]} rotation={[nod * 0.4, 0.38, Math.max(0, joy) * Math.sin(t * 12) * 0.03]} scale={0.53}><Vacuum face={face} spin={0.4} limbs={joy > 0.2 ? cheer(t) : t > you.start - 0.1 ? {right: {to: [1.75, 1.3, 1.2], bend: [0.2, -0.2, 0], hand: 'point', turn: -1.1}} : {}} />
        </group>
        {/* свет фары */}
        {lamp > 0 && <mesh position={[1.1, 0.03, 0.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.95, 0.6, 1]}><circleGeometry args={[1, 40]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.35 * lamp} depthWrite={false} /></mesh>}
        <group position={[1.02 + no * 0.02, Math.abs(Math.sin(t * 9)) * 0.22 * joy, 0.95]} rotation={[0, no * 0.35 - 0.1, Math.sin(t * 9) * 0.08 * joy]}>
          <Sock at={[0, 0.28, 0]} size={0.98} />
          <SockFace at={[0, 0.92, 0.26]} look={-0.8} mood={joy > 0.3 ? 'joy' : t > oh.end ? 'flat' : 'sad'} t={t} />
        </group>
        <Rising t={t} from={inside(you, 0.6)} at={[0.6, 1.4, 1.4]} name="heart" color="#ff5d93" n={5} size={0.36} spread={2} />
      </>
    ),
  };
};

/** 9. Носок найден, Ванда ни при чём. */
const found = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [found_, what] = scene.lines, {nod, bob} = talk(c, 'kevin'), her = talk(c, 'wanda'), show = go(t, 0.15, found_.start + 0.1, Easing.out(Easing.back(1.3))), turn = go(t, found_.end + 0.05, what.start - 0.1), grab = go(t, inside(found_, 0.55), found_.end), away = go(t, found_.end, found_.end + 0.45) ;
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [found_.start, 'special'], [found_.end + 0.2, 'joy'], [what.start, 'surprise'], [what.end + 0.1, 'joy']], {look: turn > 0.5 ? [-0.7, -0.7] : [0, -0.6]});
  const boss = faceAt(scene, 'wanda', t, fps, [[0, 'tired'], [found_.start, 'surprise'], [inside(found_, 0.6), 'fear'], [found_.end + 0.1, 'hurt'], [what.start - 0.1, 'special']], {look: t < found_.end ? [0.6, 0.8] : t < what.start ? [Math.sin(t * 11), 0] : undefined});
  const held: V3 = [0.98, mix(2.4, 3.05, away) + Math.sin(t * 6) * 0.03, 2.05];
  return {
    sky: '#2b1f45', ambient: ['#dccaff', 1.2], sun: ['#ffe2c0', 2.2, [4, 9, 7]], fill: ['#ff7ad0', 1.6, [-5, 3, 4]],
    camera: [mix(0.7, -0.35, turn), 2.3, mix(11.4, 10.6, turn)], look: [mix(0.1, 0.05, turn), mix(1.25, 1.3, turn), 0], roll: ring(t, what.start, 18, 6) * 0.02,
    node: (
      <>
        <Laundry />
        <group position={[-0.6, her.bob * 0.4, -0.4]} rotation={[her.nod * 0.5, 0.1 - turn * 0.1, turn * 0.03]} scale={0.7}>
          <Washer face={boss} spin={t * 1.2} limbs={turn > 0.5 ? {left: {to: [-1.95, 2.3, 0.7], bend: [-0.15, -0.4, 0], turn: 0.9}, right: {to: [1.95, 2.3, 0.7], bend: [0.15, -0.4, 0], turn: -0.9}} : {left: {to: [-1.75, 0.95, 0.6], bend: [-0.4, 0, 0]}, right: {to: [1.75, 0.95, 0.6], bend: [0.4, 0, 0]}}}><Hat tilt={-0.05 + ring(t, found_.start, 14, 4) * 0.08} /></Washer>
        </group>
        <group position={[mix(3.6, 0.85, show), bob * 0.5, 1.7]} rotation={[-0.05 + nod * 0.4, -0.22, 0]} scale={0.62}><Vacuum face={face} spin={t * 10} limbs={cheer(t)} /></group>
        {/* носок лежит на башенке, потом его забирает хозяин */}
        <group position={mix3([mix(3.6, 0.85, show) + 0.12, 2.12 + bob * 0.5, 1.75], held, grab)} rotation={[0, 0, Math.sin(t * 7) * 0.05 * grab]}><Sock at={[0, -0.92, 0]} size={0.86} /><SockFace at={[0, -0.36, 0.24]} look={0} mood="joy" t={t} /></group>
        {grab > 0 && <group position={mix3([3.6, 3.6, 2.05], held, grab)}><OwnerHand pose="hold" at={[0.52, 0.02, -0.13]} turn={[0, 0, 1.4]} size={0.55} /></group>}
        {t > what.end && [0, 1].map((i) => <Icon key={i} name="sweat" color="#8fe3ff" at={[-0.6 + (i ? 1.0 : -1.0), 2.75 - ((t - what.end + i * 0.3) % 0.8), 1]} size={0.26} />)}
      </>
    ),
  };
};

/** 10. Ночь на зарядке. Кто-то пищит под потолком. */
const night = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [best, who] = scene.lines, {nod, bob} = talk(c, 'kevin'), beep1 = best.end + 0.6, beep2 = who.end + 0.45, up = go(t, beep1 + 0.1, beep1 + 0.45), on = (b: number) => t > b && t < b + 0.22;
  const flash = on(beep1) || on(beep2) ? 1 : 0, jump = ring(t, beep1, 18, 6);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'tired'], [best.start, 'joy'], [best.end, 'tired'], [beep1, 'surprise'], [who.start, 'joy'], [who.end, 'calm'], [beep2, 'special']], {look: t > beep1 ? [0.3, -1] : undefined, blink: t > best.end + 0.15 && t < beep1 ? 1 : 0});
  return {
    sky: '#171a4d', ambient: ['#9a9aff', 1.0], sun: ['#a9b8ff', 1.5, [4, 8, 5]], fill: [flash ? '#ff3b4e' : '#8dffb8', flash ? 6 : 1.3, flash ? [0.4, 4.6, -1.5] : [-1.5, 1.2, 3]],
    camera: [mix(-0.8, 0.2, go(t, 0, end)), mix(1.9, 2.5, up), mix(8.8, 11, up)], look: [0, mix(0.95, 2.0, up), 0], roll: 0.02 * Math.sin(t),
    node: (
      <>
        <Living night={1} window={false} picture={false}><group scale={0.62} position={[-1.8, 3.9, -3.7]}><Window day={0} at={[0, 0, 0]} /></group></Living>
        {/* зарядная станция */}
        <Box size={[1.9, 1.75, 0.45]} radius={0.12} color="#e9e6ff" at={[0, 0.88, -0.85]} outline={LINE} /><Box size={[2.1, 0.1, 1.6]} radius={0.04} color="#b9b4e6" at={[0, 0.05, 0]} outline={LINE} />
        <Icon name="bolt" color="#ffd23f" at={[0, 1.5, -0.6]} size={0.42} />
        <Tube points={[[0.9, 0.2, -1.05], [1.9, 0.08, -1.6], [2.6, 0.08, -2.8], [2.75, 0.3, -3.8]]} radius={0.05} color={DARK} />
        <group position={[0, 0.1 + bob * 0.4 + Math.max(0, jump) * 0.2, 0.6]} rotation={[-up * 0.14 + nod * 0.4, up * 0.1, 0]} scale={0.72}><Vacuum face={face} spin={0.4} light="#5dff9a" limbs={t > who.start - 0.1 && t < end ? {right: {to: [1.9, 1.95, 0.7], bend: [0.25, -0.35, 0], turn: Math.sin(t * 14) * 0.45}} : {}} /></group>
        {t > best.end && t < beep1 && [0, 1].map((i) => <Icon key={i} name="z" color="#cdd8ff" at={[0.75 + i * 0.35, 1.5 + i * 0.45 + (t - best.end) * 0.4, 1]} size={0.36 + i * 0.1} />)}
        {/* датчик дыма: намёк на следующего героя */}
        <group position={[1.45, 5.05, -3.7]} rotation={[Math.PI / 2, 0, 0]}>
          <Cylinder top={0.72} bottom={0.78} h={0.26} color="#fff6ea" at={[0, 0, 0]} /><mesh><cylinderGeometry args={[0.81, 0.81, 0.32, 40]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
          <Cylinder top={0.42} h={0.1} color="#d8d3ee" at={[0, 0.16, 0]} />
          <mesh position={[0, 0.24, 0]}><sphereGeometry args={[flash ? 0.17 : 0.1, 16, 12]} /><meshBasicMaterial color={flash ? '#ff2d44' : '#7a2436'} toneMapped={false} /></mesh>
        </group>
        {[beep1, beep2].map((b) => t > b && t < b + 0.75 && <Sign key={b} at={[-0.35, 4.2, -2.4]} text="BEEP!" color="#e0315c" w={2.2} size={0.72 * pop(t, b)} turn={0.1} />)}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#04040f', opacity: go(t, end - 0.25, end)}} />,
  };
};

const SCENES = {box, crumb, fridge, friends, wanda, rug, stuck, sock, found, night};
export const KEVIN = Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`kevin-${name}`, shot])) as Record<`kevin-${keyof typeof SCENES}`, (c: Context) => Staged>;
