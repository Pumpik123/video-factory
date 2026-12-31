/** Ролик-знакомство: зеркало Винсент. */
import type {ReactNode} from 'react';
import {Box, INK, LINE, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, Rising, talk} from './kit';
import {Cup, GLASS, Lift, Mirror} from './newcomers';
import {Window} from './rooms';
import {faceAt, go, mix, mix3, pop, ring, type V3} from './motion';
import {DAY, NIGHT, Sign, type Context, type Staged} from './shots';

type Pair = {left: Arm; right: Arm};
/** Центр стекла в ванной. */
const C: V3 = [0, 3.05, 0];
const hips: Pair = {left: {to: [-1.72, -1.35, 0.5], bend: [-0.5, 0, 0.1], hand: 'fist'}, right: {to: [1.72, -1.35, 0.5], bend: [0.5, 0, 0.1], hand: 'fist'}};
/** Рука поправляет «причёску» на раме. */
export const groom = (t: number): Pair => ({left: hips.left, right: {to: [1.0 + Math.sin(t * 7) * 0.09, 2.45, 0.55], bend: [1.05, 0.2, 0.1], turn: 0.7}});
const hurt: Pair = {left: hips.left, right: {to: [0.55, -1.15, 0.7], bend: [0.75, -0.35, 0.2], turn: 1.2}};
const shrug: Pair = {left: {to: [-2.0, 0.15, 0.7], bend: [-0.15, -0.5, 0], turn: 0.7}, right: {to: [2.0, 0.15, 0.7], bend: [0.15, -0.5, 0], turn: -0.7}};

const TILE = 0.92;
/** Кусок кафельной стены от x0 до x1 и от y0 до y1. */
const Tiles = ({x0, x1, y0, y1}: {x0: number; x1: number; y0: number; y1: number}) => {
  const lines = (a: number, b: number) => Array.from({length: Math.floor(b / TILE) - Math.ceil(a / TILE) + 1}, (_, i) => (Math.ceil(a / TILE) + i) * TILE), w = x1 - x0, h = y1 - y0, x = (x0 + x1) / 2, y = (y0 + y1) / 2;
  return (
    <group position={[0, 0, -0.12]}>
      <mesh position={[x, y, 0]} receiveShadow><planeGeometry args={[w, h]} /><meshStandardMaterial color="#8fd6e8" roughness={0.7} /></mesh>
      {lines(x0, x1).map((k) => <mesh key={`v${k}`} position={[k, y, 0.006]}><planeGeometry args={[0.045, h]} /><meshBasicMaterial color="#e6fbff" /></mesh>)}
      {lines(y0, y1).map((k) => <mesh key={`h${k}`} position={[x, k, 0.006]}><planeGeometry args={[w, 0.045]} /><meshBasicMaterial color="#e6fbff" /></mesh>)}
    </group>
  );
};

/** Зубная щётка: щетина смотрит вверх, ручка вдоль -y. */
const Brush = ({paste = false}: {paste?: boolean}) => (
  <group>
    <Box size={[0.13, 1.7, 0.1]} radius={0.05} color="#ff5d93" at={[0, -0.6, 0]} outline={0.025} />
    <Box size={[0.17, 0.46, 0.1]} radius={0.05} color="#ff5d93" at={[0, 0.35, 0]} outline={0.025} />
    {[0, 1, 2, 3].map((i) => <Box key={i} size={[0.13, 0.085, 0.16]} radius={0.02} color={i % 2 ? '#fff' : '#8fe3ff'} at={[0, 0.2 + i * 0.1, 0.11]} />)}
    {paste && <Tube points={[[0, 0.18, 0.23], [0.02, 0.32, 0.25], [0, 0.5, 0.23]]} radius={0.05} color="#d9fff2" outline={0.02} round />}
  </group>
);

/** Ванная. Дыра в стене на месте стекла: за ней отражённый мир. both: то, что стоит перед зеркалом и отражается. */
const Bath = ({children, both, night = 0, brush = true}: {children?: ReactNode; both?: ReactNode; night?: number; brush?: boolean}) => {
  const [w, h] = [GLASS[0] / 2 + 0.04, GLASS[1] / 2 + 0.04];
  const counter = (
    <group>
      <Box size={[12, 0.24, 2.3]} radius={0.08} color="#fff4e6" at={[0, 0, 1.1]} outline={LINE} />
      {/* раковина, кран, стакан */}
      <mesh position={[0, 0.13, 1.25]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.72, 1]}><circleGeometry args={[1, 48]} /><meshStandardMaterial color="#b9d9ea" /></mesh>
      <mesh position={[0, 0.135, 1.25]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.72, 1]}><ringGeometry args={[0.95, 1.03, 48]} /><meshBasicMaterial color={INK} /></mesh>
      <Tube points={[[0, 0.1, 0.42], [0, 0.55, 0.42], [0, 0.66, 0.7], [0, 0.48, 0.92]]} radius={0.09} color="#d6deef" round />
      <group position={[-1.75, 0.12, 0.8]}>
        <Cup top={0.31} bottom={0.25} h={0.66} color="#ffd23f" inner="#b9861a" paint={(x) => {
          x.fillStyle = '#fff'; x.fillRect(0, 132, 480, 14); x.fillRect(0, 156, 480, 8); x.fillStyle = '#ffffff66'; x.beginPath(); x.roundRect(120, 24, 16, 92, 8); x.fill();
          x.save(); x.translate(240, 76); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); // зубик
          x.moveTo(-34, -30); x.quadraticCurveTo(-16, -46, 0, -32); x.quadraticCurveTo(16, -46, 34, -30); x.quadraticCurveTo(42, 0, 26, 20); x.quadraticCurveTo(22, 46, 12, 42); x.quadraticCurveTo(6, 14, 0, 14); x.quadraticCurveTo(-6, 14, -12, 42); x.quadraticCurveTo(-22, 46, -26, 20); x.quadraticCurveTo(-42, 0, -34, -30); x.closePath(); x.fill(); x.stroke();
          x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * 12, -14, 4.5, 0, 7); x.fill(); } x.lineWidth = 4; x.beginPath(); x.arc(0, -8, 8, 0.3, 2.84); x.stroke(); x.restore();
        }} />
        {/* щётка стоит на дне и опирается на край */}
        {brush && <group position={[-0.1, 0.1, 0]} rotation={[0, 0, -0.42]}><group position={[0, 1.16, 0]} rotation={[0, 0.5, 0]} scale={0.8}><Brush /></group></group>}
      </group>
      <group position={[1.75, 0.12, 0.8]}><Box size={[0.42, 0.6, 0.34]} radius={0.1} color="#7a5cff" at={[0, 0.3, 0]} outline={LINE} /><Box size={[0.12, 0.2, 0.12]} radius={0.03} color="#fff" at={[0, 0.68, 0]} outline={0.02} /><Box size={[0.3, 0.09, 0.13]} radius={0.03} color="#fff" at={[-0.07, 0.8, 0]} outline={0.02} /></group>
    </group>
  );
  return (
    <group>
      <Tiles x0={-10} x1={-w} y0={-4} y1={14} /><Tiles x0={w} x1={10} y0={-4} y1={14} /><Tiles x0={-w} x1={w} y0={C[1] + h} y1={14} /><Tiles x0={-w} x1={w} y0={-4} y1={C[1] - h} />
      {counter}
      <Box size={[12, 4, 2]} color="#ff9d7a" at={[0, -2.15, 1.05]} />
      {[-1.55, 1.55].map((x) => <group key={x} position={[x, -1.6, 2.08]}><Box size={[2.8, 2.3, 0.1]} radius={0.05} color="#ffb394" outline={0.02} /><Box size={[0.5, 0.1, 0.12]} radius={0.04} color="#ffd23f" at={[0, 0.8, 0.09]} outline={0.02} /></group>)}
      {both}
      {/* отражённый мир: та же комната, вывернутая по глубине */}
      <group scale={[1, 1, -1]}>
        {counter}{both}
        <mesh position={[0, 4, 7]} rotation={[0, Math.PI, 0]}><planeGeometry args={[30, 24]} /><meshBasicMaterial color={night ? '#5a63b8' : '#bfe9e4'} side={2} toneMapped={false} /></mesh>
      </group>
      {night === 0 && <group position={[0, 0, -6.8]} scale={0.8}><Window day={1} at={[2.6, 5.6, 0]} /></group>}
      {children}
    </group>
  );
};
const Me = ({c, face, limbs, glass = 0.5, y = 0.45, k = 1, over, tilt = 0}: {c: Context; face: ReturnType<typeof faceAt>; limbs: Pair; glass?: number; y?: number; k?: number; over?: (x: CanvasRenderingContext2D) => void; tilt?: number}) => {
  const {nod, bob} = talk(c, 'vincent');
  return <group position={[C[0], C[1] + bob * 0.4, 0]} rotation={[0, 0, tilt + nod * 0.25]}><Mirror face={face} limbs={limbs} glass={glass} faceY={y} faceScale={k} over={over} /></group>;
};
/** Правая рука хозяина, ладонью к зеркалу; left делает левую. */
/** Рука входит со стороны зрителя: сначала поднимается перед тумбой, потом тянется над столешницей, не проходя сквозь неё. */
const enter = (u: number, x: number, y: number, z: number): V3 => [x, mix(-2.6, y, go(u, 0, 0.6)), mix(4.6, z, go(u, 0.3, 1))];
const Hand = ({left = false, at, turn, reach = 1.0, ...p}: {left?: boolean; reach?: number; at: V3; turn: V3; pose: 'open' | 'point' | 'grab' | 'hold'; size?: number}) => (
  <group scale={[left ? -1 : 1, 1, 1]}><OwnerHand back detail reach={reach} at={at} turn={turn} size={0.6} {...p} /></group>
);
/** Объёмная стрелка вдоль +y. */
const Arrow = ({at, turn = [0, 0, 0], color, size = 1}: {at: V3; turn?: V3; color: string; size?: number}) => (
  <group position={at} rotation={turn} scale={Math.max(0.001, size)}>
    <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0, 0.4, 0.56, 28]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} /></mesh>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0, 0.47, 0.67, 28]} /><meshBasicMaterial color={INK} side={1} /></mesh>
    <mesh position={[0, -0.36, 0]}><cylinderGeometry args={[0.15, 0.15, 0.74, 20]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} /></mesh>
    <mesh position={[0, -0.36, 0]}><cylinderGeometry args={[0.19, 0.19, 0.82, 20]} /><meshBasicMaterial color={INK} side={1} /></mesh>
  </group>
);
const shine = () => ({...DAY, sky: '#a8e4f0', ambient: ['#f2fbff', 1.5] as [string, number], fill: ['#ffe9c0', 1.5, [-3, 5, 5]] as [string, number, V3]});

/** 1. Доброе утро, красавец. Это он себе. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [good, oh] = scene.lines, on = t > 0.2 ? 1 : 0, wake = t > 0.42 ? 1 : 0;
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'calm'], [0.45, 'joy'], [good.start, 'special'], [oh.start - 0.15, 'surprise'], [inside(oh, 0.5), 'tired']], {look: t > good.start - 0.2 && t < oh.start - 0.2 ? [-0.5, -0.8] : t > oh.start - 0.15 ? [0.55, 0.6] : undefined, blink: wake ? 0 : 1});
  const rise = go(t, oh.start - 0.45, oh.start + 0.15);
  return {
    ...(on ? shine() : {...NIGHT, fill: ['#8fa8ff', 0.8, [0, 4, 5]] as [string, number, V3]}), camera: [mix(-1.2, 0.5, go(t, 0, end)), 3.1, mix(9.2, 11.4, go(t, 0.1, good.end))], look: [0, mix(3.2, 2.55, go(t, 0.1, good.end)), 0], roll: mix(-0.04, 0, go(t, 0, good.start)),
    node: (
      <>
        <Bath night={on ? 0 : 1} brush={false} both={rise > 0 && <group position={enter(rise, 1.25, 0.95, 2.0)} rotation={[0, 0, 0.12 + Math.sin(t * 9) * 0.05 * rise]}><OwnerHand back detail reach={1.0} pose="grab" at={[0, 0, 0]} turn={[0, 0, -0.62]} size={0.6}><group position={[0, 0.53, 0.35]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} scale={1.1}><group position={[0, 0.62, 0]}><Brush paste /></group></group></OwnerHand></group>} />
        <Me c={c} face={face} limbs={t < oh.start - 0.15 ? groom(t) : hips} tilt={ring(t, oh.start - 0.15, 16, 5) * 0.03} />
        {on > 0 && t < oh.start && [[-0.95, 4.4], [1.0, 3.3], [-0.8, 1.9], [0.75, 4.75]].map(([x, y], i) => <Icon key={i} name="star" color="#fff" at={[x, y, 0.35]} size={0.5 * Math.max(0, Math.sin(t * 4 + i * 1.7))} turn={t * 2} />)}
        <Rising t={t} from={good.end - 0.5} at={[0, 3.6, 0.6]} name="heart" color="#ff5d93" n={4} size={0.4} />
      </>
    ),
  };
};

/** Клякса зубной пасты со стекающими каплями на холсте лица. */
const splat = (at: number, t: number) => (x: CanvasRenderingContext2D) => {
  if (t < at) return;
  const k = 1 + ring(t, at, 26, 9) * 0.4, drip = Math.min(70, (t - at) * 26);
  x.translate(545, 130); x.scale(k, k); x.fillStyle = '#eafff8'; x.strokeStyle = INK; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath();
  for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = 54 + Math.sin(a * 5) * 8 + Math.sin(a * 3 + 1) * 6; x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85); }
  x.closePath(); x.stroke(); x.fill();
  for (const [dx, l] of [[-22, 1], [18, 0.6]]) { x.beginPath(); x.roundRect(dx - 11, 20, 22, 34 + drip * l, 11); x.stroke(); x.fill(); }
  x.beginPath(); x.ellipse(0, 6, 46, 34, 0, 0, 7); x.fill(); x.fillStyle = '#7fe0c4'; x.beginPath(); x.ellipse(-8, -6, 18, 7, -0.4, 0, 7); x.fill();
};

/** 2. Я только отражаю. И да, это зубная паста. */
const honest = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, HIT = inside(me, 0.86), fly = go(t, HIT - 0.22, HIT);
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'sarcasm'], [me.start, 'joy'], [inside(me, 0.3), 'calm'], [HIT, 'surprise'], [HIT + 0.35, 'tired'], [me.end, 'hurt']], {look: t > HIT ? [0.8, -0.9] : undefined, blink: t > HIT && t < HIT + 0.14 ? 1 : undefined});
  const scrub = Math.sin(t * 26) * 0.12 * (t > inside(me, 0.25) && t < HIT ? 1 : 0);
  return {
    ...shine(), camera: [mix(1.0, -0.4, go(t, 0, end)), 3.0, mix(11.4, 9.4, go(t, HIT - 0.3, end))], look: [0, mix(2.6, 2.9, go(t, HIT, end)), 0], roll: ring(t, HIT, 24, 7) * 0.03,
    node: (
      <>
        <Bath brush={false} both={<group position={[1.3 + scrub, 0.95, 2.0]} rotation={[0, 0, 0.12]}><OwnerHand back detail reach={1.0} pose="grab" at={[0, 0, 0]} turn={[0, 0, -0.62]} size={0.6}><group position={[0, 0.53, 0.35]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} scale={1.1}><group position={[0, 0.62, 0]}><Brush paste={t < HIT - 0.2} /></group></group></OwnerHand></group>} />
        <Me c={c} face={face} limbs={t < HIT ? shrug : hips} over={splat(HIT, t)} tilt={ring(t, HIT, 18, 5) * 0.03} />
        {fly > 0 && fly < 1 && <mesh position={mix3([1.2, 1.7, 1.8], [0.75, 4.35, 0.1], fly)} scale={[0.16, 0.24, 0.16]}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#eafff8" /></mesh>}
        <Burst t={t} from={HIT} at={[0.7, 4.35, 0.3]} color={['#eafff8', '#7fe0c4']} n={12} size={0.06} speed={0.7} />
      </>
    ),
  };
};

/** 3. Вы напрягаете бицепс и репетируете споры. */
const flex = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [you] = scene.lines, argue = inside(you, 0.37), win = inside(you, 0.78), a = go(t, argue - 0.15, argue + 0.2), w = go(t, win - 0.1, win + 0.25), pump = Math.abs(Math.sin(t * 7)) * (1 - a);
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'calm'], [you.start, 'sarcasm'], [argue, 'surprise'], [inside(you, 0.5), 'tired'], [win, 'joy']], {look: t < argue ? [0.7, 0.8] : t < win ? [Math.sin(t * 5) * 0.6, 0.7] : undefined});
  const up = go(t, 0, 0.35), jab = Math.sin(t * 17) * 0.13 * a * (1 - w);
  const hands = w > 0.5 ? (
    <>{[false, true].map((left) => <Hand key={String(left)} left={left} pose="open" at={[1.35, 1.75 + Math.sin(t * 12) * 0.12, 1.7]} turn={[0, 0, -0.25 + Math.sin(t * 12) * 0.08]} />)}</>
  ) : a > 0.5 ? (
    <Hand pose="point" at={[1.2 + jab, 1.35 + jab * 0.6, 1.7]} turn={[-0.2, 0, 0.35 + jab]} />
  ) : (
    <>{[false, true].map((left) => <Hand key={String(left)} left={left} pose="grab" at={enter(up, 1.5 - pump * 0.1, 1.35 + pump * 0.22, 1.7)} turn={[0, 0, 0.18 + pump * 0.12]} size={0.6 + pump * 0.05} />)}</>
  );
  return {
    ...shine(), camera: [mix(-1.6, 1.4, go(t, 0, end)), 3.0, 11.4], look: [0, 2.55, 0], roll: Math.sin(t * 7) * 0.012,
    node: (
      <>
        <Bath both={hands} />
        <Me c={c} face={face} limbs={w > 0.5 ? {left: {to: [-1.9, 2.2, 0.5], bend: [-0.2, -0.2, 0], turn: 0.3}, right: {to: [1.9, 2.2, 0.5], bend: [0.2, -0.2, 0], turn: -0.3}} : hips} y={0.75} k={0.85} />
        {a > 0.5 && w < 0.5 && <Sign at={[-0.95, 5.55, 0.7]} text={['BLAH!', 'AND ALSO!', 'EXACTLY!'][Math.min(2, Math.floor((t - argue) / Math.max(0.2, (win - argue) / 3)))]} color="#7a5cff" w={3.3} size={0.6} turn={0.08} />}
        {w > 0 && <Sign at={[0, 5.6, 0.7]} text="YOU WIN!" color="#39a86b" w={3.2} size={0.9 * pop(t, win)} turn={-0.05} />}
        <Burst t={t} from={win} at={[0, 4.6, 0.9]} color={['#ffd23f', '#ff5d93', '#7a5cff', '#3ce07f']} n={26} size={0.08} />
      </>
    ),
  };
};

/** 4. А потом говорите, что я меняю лево и право. */
const myth = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [and] = scene.lines, swap = go(t, inside(and, 0.42), inside(and, 0.68)), dare = inside(and, 0.84), a = swap * Math.PI, gone = go(t, dare, dare + 0.25);
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'tired'], [and.start, 'sarcasm'], [inside(and, 0.68), 'surprise'], [dare, 'anger'], [and.end, 'hurt']], {look: t > inside(and, 0.3) && t < dare ? [Math.cos(a) * 0.9, 0.3] : undefined});
  const plate = (side: 1 | -1, text: string, color: string) => <Sign at={[side * Math.cos(a) * 1.15, 1.75 + side * Math.sin(a) * 0.55 - gone * 5, 1.3 + side * Math.sin(a) * 0.3]} text={text} color={color} w={2.5} size={0.62 * pop(t, 0.15)} turn={side * 0.06 + gone * side * 2} />;
  return {
    ...shine(), camera: [mix(0.9, -0.3, go(t, 0, end)), 3.0, mix(11.4, 8.8, go(t, dare - 0.1, dare + 0.35))], look: [0, mix(2.6, 3.0, go(t, dare - 0.1, dare + 0.35)), 0], roll: ring(t, dare, 20, 6) * 0.03, fill: [t > dare ? '#ff9d8a' : '#ffe9c0', 1.6, [-3, 5, 5]],
    node: (
      <>
        <Bath />
        <Me c={c} face={face} limbs={t > dare ? hurt : shrug} y={0.7} k={0.95} tilt={ring(t, dare, 18, 5) * 0.03} />
        {plate(-1, 'LEFT', '#3f6fd1')}{plate(1, 'RIGHT', '#e0315c')}
      </>
    ),
  };
};

/** 5. Поднимите правую руку: отражение поднимается с той же стороны. */
const hand = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [raise] = scene.lines, up = go(t, raise.start + 0.35, inside(raise, 0.36)), see = inside(raise, 0.46), wave = Math.sin(t * 9) * 0.12 * go(t, see, see + 0.2);
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'calm'], [raise.start, 'calm'], [see, 'joy'], [raise.end, 'special']], {look: t > see - 0.4 && t < raise.end ? [0.8, 0.7] : undefined});
  return {
    ...shine(), camera: [mix(-1.2, -3.6, go(t, 0, see)), 3.0, 11], look: [0.05, 2.6, 0], roll: mix(-0.02, 0.01, go(t, 0, end)),
    node: (
      <>
        <Bath both={<Hand pose="open" at={enter(up, 1.0, 1.95, 1.2)} turn={[0, 0, -0.06 + wave]} size={0.58} />} />
        <Me c={c} face={face} limbs={hips} glass={0.3} y={0.95} k={0.72} />
        {t > see && <>
          <Arrow at={[1.75, 2.75 + Math.sin(t * 6) * 0.08, 1.2]} color="#ffd23f" size={0.62 * pop(t, see)} />
          <group scale={[1, 1, -1]}><Arrow at={[1.0, 3.35 + Math.sin(t * 6) * 0.08, 1.2]} color="#ff5d93" size={0.5 * pop(t, see + 0.25)} /></group>
          <Sign at={[0, 5.6, 0.7]} text="SAME SIDE" color="#39a86b" w={3.6} size={0.72 * pop(t, inside(raise, 0.87))} turn={-0.04} />
        </>}
      </>
    ),
  };
};

/** 6. Покажите на меня, и я покажу на вас: меняются перёд и зад. */
const front = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [but, swap] = scene.lines, come = go(t, but.start + 0.2, inside(but, 0.4)), back = inside(but, 0.62), jab = Math.max(0, ring(t, back, 16, 5)) * 0.12;
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'calm'], [but.start, 'sarcasm'], [back, 'surprise'], [swap.start, 'joy'], [swap.end, 'special']], {look: t > inside(but, 0.3) && t < swap.start ? [0.4, 0.9] : undefined});
  return {
    ...shine(), camera: [mix(-2.6, -7.0, go(t, 0, back)), mix(3.2, 3.7, go(t, 0, back)), mix(10.8, 8.7, go(t, 0, back))], look: [0.1, 2.6, 0], roll: ring(t, back, 20, 6) * 0.025,
    node: (
      <>
        <Bath both={<Hand reach={0} pose="point" at={enter(come, 0.75, 1.95, 1.25 - jab)} turn={[-1.12, 0, 0]} size={0.6} />} />
        <Me c={c} face={face} limbs={hips} glass={0.26} y={0.95} k={0.72} tilt={ring(t, back, 18, 5) * 0.025} />
        {t > back && <Arrow at={[0.75, 2.95, 1.5 - Math.sin(t * 6) * 0.1]} turn={[-Math.PI / 2, 0, 0]} color="#ffd23f" size={0.62 * pop(t, back - 0.2)} />}
        {t > back && <group scale={[1, 1, -1]}><Arrow at={[0.75, 2.95, 1.5 - Math.sin(t * 6) * 0.1]} turn={[-Math.PI / 2, 0, 0]} color="#ff5d93" size={0.62 * pop(t, back)} /></group>}
        {t > swap.start && <Sign at={[0, 5.6, 0.7]} text="FRONT + BACK" color="#7a5cff" w={4.6} size={0.68 * pop(t, inside(swap, 0.55))} turn={-0.04} />}
      </>
    ),
  };
};

/** 7. Вы ищете изъяны, а я вижу того, кто приходит каждый день. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [you] = scene.lines, i = inside(you, 0.5), touch = go(t, inside(you, 0.1), i), days = go(t, inside(you, 0.72), you.end), n = Math.max(1, Math.round(days * 365)), cycle = days > 0 && days < 1 ? 0.5 + 0.5 * Math.sin(days * 40) : 0;
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'calm'], [you.start, 'sad'], [i, 'calm'], [you.end - 0.2, 'joy']], {look: t < i ? [0.6, 0.8] : undefined});
  return {
    ...shine(), sky: '#ffd9b0', ambient: [cycle > 0.5 ? '#c4c0ff' : '#fff0dc', 1.45], fill: [cycle > 0.5 ? '#8fa8ff' : '#ffcf8a', 2, [-3, 5, 5]], camera: [mix(-2.4, -1.0, go(t, 0, end)), 3.0, mix(10.8, 9.8, go(t, 0, end))], look: [0.05, 2.65, 0],
    node: (
      <>
        <Bath night={cycle > 0.5 ? 1 : 0} both={<Hand reach={1.35} pose="open" at={enter(touch, 0.72, 1.7, 0.24)} turn={[mix(-0.3, 0.05, touch), 0, -0.1]} size={0.6} />} />
        <Me c={c} face={face} limbs={t > i ? {left: hips.left, right: {to: [1.55, -0.25, 0.75], bend: [0.45, -0.1, 0.1], turn: 1.0}} : hips} glass={0.34} y={0.9} k={0.8} />
        {/* придирчивые кружки вокруг «изъянов» */}
        {t > you.start && t < i && [[0.45, 2.2], [1.0, 1.9], [0.75, 2.6]].map(([x, y], k) => <mesh key={k} position={[x, y, 0.5]} scale={0.3 * pop(t, mix(you.start, i, 0.25 + k * 0.2))}><ringGeometry args={[0.82, 1, 32]} /><meshBasicMaterial color="#ff3b4e" toneMapped={false} /></mesh>)}
        {days > 0 && <Sign at={[0, 5.6, 0.7]} text={`DAY ${n}`} color="#e88a2e" w={3} size={0.8 * pop(t, inside(you, 0.72))} turn={-0.03} />}
        <Rising t={t} from={you.end - 0.3} at={[-0.55, 1.2, 0.9]} name="heart" color="#ff5d93" n={5} size={0.44} spread={1.2} />
      </>
    ),
  };
};

/** 8. Вниз? Лифт с зеркалом внутри: намёк на Отиса. */
const next = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [down, an] = scene.lines, open = go(t, 0.4, 0.95), rage = inside(an, 0.86), {nod, bob} = talk(c, 'vincent'), him = talk(c, 'otis');
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'special'], [0.3, 'surprise'], [down.end, 'calm'], [an.start, 'surprise'], [inside(an, 0.4), 'hurt'], [rage, 'anger']], {look: t > 0.3 ? [0.95, 0.15] : undefined});
  const old = faceAt(scene, 'otis', t, fps, [[0, 'tired'], [down.start, 'calm'], [down.end, 'sarcasm'], [rage, 'special']], {look: t > down.start ? [-0.8, 0.2] : undefined, blink: t < 0.5 ? 1 : undefined});
  return {
    ...DAY, sky: '#8fa8d9', ambient: ['#f0ecff', 1.35], fill: ['#ffd9a0', 1.8, [1.5, 3, 5]], camera: [mix(-0.8, 0.5, go(t, 0, end)), 2.5, 12], look: [0, 1.95, 0], roll: ring(t, rage, 22, 6) * 0.03,
    node: (
      <>
        <Box size={[24, 0.2, 10]} color="#c98d6a" at={[0, -0.1, 4.6]} />
        {Array.from({length: 7}, (_, i) => <Box key={i} size={[24, 0.21, 0.05]} radius={0.01} color="#a86d50" at={[0, -0.1, 0.8 + i * 1.2]} />)}
        <group position={[1.14, 0, 0]} scale={0.6}><Lift face={old} open={open} floor="1" arrow={-1} wall="#a9b8e6" inside={<group position={[0, 2.05, -2.8]} scale={0.46}><Mirror /></group>}><group position={[0, him.bob, 0]} /></Lift></group>
        <Box size={[24, 0.4, 0.1]} radius={0.02} color="#f5efe0" at={[-12.3, 0.2, -0.05]} />
        <group position={[-1.3, 2.3 + bob * 0.3, 0.12]} rotation={[nod * 0.2, mix(0, 0.22, open), ring(t, rage, 18, 5) * 0.05]} scale={0.52}><Mirror face={face} limbs={t > rage ? {left: hips.left, right: {to: [2.05, 0.3, 0.7], bend: [0.1, -0.35, 0], hand: 'point', turn: -1.45}} : hips} /></group>
        {t > rage && <Icon name="bolt" color="#ff5d5d" at={[-0.3, 3.95, 0.8]} size={0.55 * pop(t, rage)} turn={0.3} />}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#04040f', opacity: go(t, end - 0.25, end)}} />,
  };
};

const SCENES = {hello, honest, flex, myth, hand, front, people, next};
export const VINCENT = Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`vincent-${name}`, shot])) as Record<`vincent-${keyof typeof SCENES}`, (c: Context) => Staged>;
