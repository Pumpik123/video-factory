/** Ролик-знакомство: лифт Отис. В финале в кабине собираются все. */
import type {ReactNode} from 'react';
import {random} from 'remotion';
import {Color} from 'three';
import {Blob, Box, Decal, INK, LINE, Phone, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, Rising, talk} from './kit';
import {drawFace, LOOKS, type FaceState} from './faces';
import {Vacuum} from './kevin';
import {Alarm, Laptop} from './models';
import {CallButton, Detector, Kettle, Lift, Mirror} from './newcomers';
import {clamp, faceAt, go, keys, mix, pop, ring, type V3} from './motion';
import {heat} from './dolores';
import {DAY, NIGHT, Sign, type Context, type Staged} from './shots';

type Pair = {left: Arm; right: Arm};
/** Локти на перемычке: руки спокойно сложены перед дверями или на косяках. */
const rest: Pair = {left: {to: [-2.3, 2.5, 0.6], bend: [-0.35, 0, 0.1], hand: 'fist'}, right: {to: [2.3, 2.5, 0.6], bend: [0.35, 0, 0.1], hand: 'fist'}};
const wise = (t: number): Pair => ({left: rest.left, right: {to: [2.35, 5.0 + Math.sin(t * 4) * 0.06, 0.7], bend: [0.35, -0.35, 0], hand: 'point', turn: 0}});
const wide = (t: number): Pair => ({left: {to: [-2.75, 4.3 + Math.sin(t * 5) * 0.08, 0.7], bend: [0.05, -0.45, 0], turn: 0.7}, right: {to: [2.75, 4.3 + Math.sin(t * 5) * 0.08, 0.7], bend: [-0.05, -0.45, 0], turn: -0.7}});
export const WALL = '#8fc1b5';
export const lobby = () => ({...DAY, sky: '#8fc1b5', ambient: ['#f6fff4', 1.35] as [string, number], fill: ['#ffd9a0', 1.7, [-2, 4, 6]] as [string, number, V3]});

/** Лестничная площадка: пол в шашечку, плинтус, фикус. Стену приносит сам лифт. */
export const Landing = ({children, plant = true}: {children?: ReactNode; plant?: boolean}) => (
  <group>
    {Array.from({length: 78}, (_, i) => { const a = i % 13, b = Math.floor(i / 13); return <Box key={i} size={[1.18, 0.1, 1.18]} radius={0.02} color={(a + b) % 2 ? '#f3ead6' : '#c56a55'} at={[(a - 6) * 1.2, -0.05, b * 1.2 + 0.55]} rough={0.4} />; })}
    {[-1, 1].map((s) => <Box key={s} size={[8, 0.34, 0.1]} radius={0.02} color="#f5efe0" at={[s * 5.5, 0.17, -0.02]} />)}
    {plant && <group position={[-1.95, 0, 0.55]} scale={0.8}>
      {Array.from({length: 7}, (_, i) => <Tube key={i} points={[[0, 0.6, 0], [Math.sin(i * 0.95 - 2.8) * 0.25, 1.2, 0.05], [Math.sin(i * 0.95 - 2.8) * 0.7, 1.35 + (i % 3) * 0.28, 0.12]]} radius={0.085} color={i % 2 ? '#2f9d63' : '#46b878'} outline={0.025} round />)}
      <Box size={[0.75, 0.66, 0.7]} radius={0.12} color="#e8716a" at={[0, 0.34, 0]} outline={LINE} />
    </group>}
    {children}
  </group>
);

/** Кнопка и палец хозяина, который жмёт на неё слева снизу. taps: моменты нажатий. */
const Pressing = ({t, taps, at, size = 1, lit = 0, show = 1}: {t: number; taps: number[]; at: V3; size?: number; lit?: number; show?: number}) => {
  const near = taps.reduce((m, x) => Math.max(m, 1 - Math.min(1, Math.abs(t - x) / 0.07)), 0);
  return (
    <group position={at} scale={size}>
      <CallButton at={[0, 0, 0]} press={near} lit={lit} />
      {show > 0 && <OwnerHand back pose="point" at={[mix(1.6, 0.16, show), mix(-2.6, -0.34, show), 1.2 - near * 0.1]} turn={[-1.02, 0, 0.16]} size={0.62} />}
    </group>
  );
};

/** Кабина в разрезе. Начало координат на полу по центру, на крыше лицо. */
const Car = ({face, children, gate = [0, 0], w = 2.3, h = 2.2}: {face: FaceState; children?: ReactNode; gate?: [number, number]; w?: number; h?: number}) => (
  <group>
    <mesh position={[0, h / 2, -0.75]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#ffe6b8" emissive="#ffcf8a" emissiveIntensity={0.4} /></mesh>
    <Box size={[w + 0.2, 0.18, 1.6]} radius={0.05} color="#b5524a" at={[0, -0.09, 0]} outline={LINE} />
    {/* боковая стенка поднимается, когда кто-то входит */}
    {gate.map((up, i) => { const tall = h * (1 - up * 0.88); return <group key={i} position={[(i ? 1 : -1) * (w / 2 + 0.03), h - tall / 2, 0]} scale={[1, tall / h, 1]}><Box size={[0.16, h, 1.6]} radius={0.05} color={LOOKS.otis.skin} outline={LINE} /></group>; })}
    <Tube points={[[-w / 2 + 0.1, 0.95, -0.68], [0, 0.95, -0.68], [w / 2 - 0.1, 0.95, -0.68]]} radius={0.04} color="#ffd23f" outline={0.02} />
    <Box size={[w + 0.5, 1.35, 1.7]} radius={0.2} color={LOOKS.otis.skin} at={[0, h + 0.67, 0]} outline={LINE} />
    <Decal w={1.85} h={1.3} px={[592, 416]} at={[0, h + 0.64, 0.87]} draw={(c) => { c.translate(296, 166); c.scale(0.97, 0.97); drawFace(c, 'otis', face, '#dba07b'); }} />
    <Box size={[0.5, 0.26, 0.5]} radius={0.06} color="#56508a" at={[0, h + 1.46, 0]} outline={LINE} />
    <pointLight position={[0, h - 0.3, 0.6]} intensity={5} distance={5} color="#ffe2a8" />
    {children}
  </group>
);

/** 1. Нажмите ещё раз. Нажатия совпадают со щелчками в файле ролика. */
const press = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [again] = scene.lines, taps = [...[0, 1, 2, 3, 4, 5].map((i) => 0.24 + i * 0.17), ...[0, 1, 2, 3, 4].map((i) => again.end + 0.14 + i * 0.12)], n = taps.filter((x) => t > x).length, {nod, bob} = talk(c, 'otis'), late = t > again.end + 0.1;
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [0.5, 'tired'], [again.start, 'sarcasm'], [again.end, 'tired'], [again.end + 0.7, 'special']], {look: t < again.start - 0.3 || (t > again.start && t < again.end) ? [0.95, 0.75] : undefined});
  return {
    ...lobby(), camera: [mix(-1.0, 0.4, go(t, 0, end)), 2.9, mix(10.9, 10.2, go(t, 0, end))], look: [0.15, 2.05, 0], roll: Math.sin(t * 36) * 0.006 * (n < 6 || late ? 1 : 0),
    node: (
      <Landing plant={false}>
        <group position={[-0.72, bob * 0.3, 0]} rotation={[nod * 0.2, 0, 0]} scale={0.66}><Lift face={face} floor="9" arrow={0} wall={WALL} limbs={{left: rest.left}} /></group>
        <Pressing t={t} taps={taps} at={[1.45, 2.15, 0.1]} size={0.82} lit={n > 0 ? 1 : 0} />
        {taps.map((x, i) => t > x && t < x + 0.3 && <mesh key={i} position={[1.45, 2.23, 0.3]} scale={0.3 + (t - x) * 3.2}><ringGeometry args={[0.85, 1, 36]} /><meshBasicMaterial color="#fff" transparent opacity={1 - (t - x) / 0.3} toneMapped={false} /></mesh>)}
        {n > 0 && <Sign at={[1.25, 3.75, 0.6]} text={`x${n}`} color="#e0315c" w={1.5} size={0.8 * pop(t, taps[n - 1], 1.6)} turn={0.08 * (n % 2 ? 1 : -1)} />}
      </Landing>
    ),
  };
};

/** Пижамы соседей: основной цвет, рисунок, фон карточки. */
const PJ = [['#7fb4ff', '#3f6fd1', '#fff3c4'], ['#ff9dbb', '#d9457c', '#d9f7ea'], ['#ffe08a', '#e09a1f', '#e6dcff'], ['#7a5cff', '#3b4a8c', '#fff']];

/** Карточка с пижамой: рубашка и штаны в рисунок. */
const Pyjamas = ({at, kind, size, turn}: {at: V3; kind: 0 | 1 | 2; size: number; turn: number}) => {
  const [main, dark, back] = PJ[kind];
  return (
    <group position={at} rotation={[0, 0, turn]} scale={Math.max(0.001, size)}>
      <Box size={[1.5, 2.0, 0.12]} radius={0.05} color={back} outline={LINE} />
      <Decal w={1.4} h={1.9} px={[350, 475]} at={[0, 0, 0.07]} draw={(x) => {
        x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = 8; x.strokeStyle = INK;
        const top = new Path2D('M130 60 L80 82 L28 170 L70 200 L98 168 L98 270 L252 270 L252 168 L280 200 L322 170 L270 82 L220 60 Q175 100 130 60 Z'), legs = new Path2D('M102 262 L88 442 L160 442 L175 325 L190 442 L262 442 L248 262 Z');
        for (const p of [legs, top]) {
          x.save(); x.clip(p); x.fillStyle = main; x.fillRect(0, 0, 350, 475); x.fillStyle = dark;
          if (kind === 0) for (let i = 0; i < 12; i++) x.fillRect(i * 34 - 6, 0, 12, 475);
          else if (kind === 1) for (let i = 0; i < 70; i++) { x.beginPath(); x.arc((i % 7) * 52 + (Math.floor(i / 7) % 2) * 26, Math.floor(i / 7) * 48 + 10, 10, 0, 7); x.fill(); }
          else for (let i = 0; i < 30; i++) { const a = (i % 5) * 74 + (Math.floor(i / 5) % 2) * 37 + 10, b = Math.floor(i / 5) * 78 + 40; x.beginPath(); x.ellipse(a, b, 17, 11, 0, 0, 7); x.arc(a + 14, b - 13, 9, 0, 7); x.fill(); x.fillStyle = '#e0315c'; x.fillRect(a + 21, b - 15, 9, 5); x.fillStyle = dark; }
          x.restore(); x.stroke(p);
        }
        x.lineWidth = 6; x.beginPath(); x.moveTo(175, 84); x.lineTo(175, 266); x.stroke(); x.fillStyle = '#fff';
        for (const y of [115, 160, 205, 245]) { x.beginPath(); x.arc(175, y, 8, 0, 7); x.fill(); x.stroke(); }
        x.fillStyle = main; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(175, 90); x.lineTo(175 + s * 45, 56); x.lineTo(175 + s * 58, 92); x.lineTo(175 + s * 24, 118); x.closePath(); x.fill(); x.stroke(); }
      }} />
    </group>
  );
};

/** 2. Я Отис, я знаю всех соседей и все их пижамы. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, {nod, bob} = talk(c, 'otis'), open = go(t, 0.2, 0.8), pj = inside(me, 0.84), up = go(t, pj - 0.25, pj + 0.2), cards = [0, 0.14, 0.28].map((d) => pj + d);
  const face = faceAt(scene, 'otis', t, fps, [[0, 'tired'], [0.4, 'calm'], [inside(me, 0.3), 'sarcasm'], [pj, 'joy'], [me.end, 'special']], {look: t > pj && t < me.end ? [0, -0.9] : undefined});
  return {
    ...lobby(), camera: [mix(1.0, -0.4, go(t, 0, end)), 3.0, mix(10.2, 12.2, up)], look: [0, mix(2.4, 2.9, up), 0],
    node: (
      <Landing>
        <group position={[0.1, bob * 0.3, 0]} rotation={[nod * 0.2, 0, 0]} scale={0.74}><Lift face={face} open={open} floor="1" wall={WALL} limbs={t > pj ? wide(t) : t > me.start ? wise(t) : rest} /></group>
        {([[-1.35, 5.45], [0.08, 5.75], [1.5, 5.45]] as const).map(([x, y], i) => t > cards[i] && <Pyjamas key={x} kind={i as 0 | 1 | 2} at={[x, y + Math.sin(t * 3 + i) * 0.05, 0.9]} size={0.72 * pop(t, cards[i])} turn={(1 - i) * 0.12} />)}
      </Landing>
    ),
  };
};

/** 3. Первое нажатие зовёт меня, остальные одиннадцать: зарядка. */
const count = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [your] = scene.lines, first = your.start + 0.4, rest11 = Array.from({length: 11}, (_, i) => your.start + 2.7 + i * 0.14), taps = [first, ...rest11], n = taps.filter((x) => t > x).length, {nod, bob} = talk(c, 'otis'), gym = inside(your, 0.88);
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [first, 'joy'], [rest11[0], 'tired'], [rest11[5], 'sarcasm'], [your.end, 'special']], {look: t > rest11[0] && t < your.end ? [-0.95, 0.7] : undefined});
  return {
    ...lobby(), camera: [mix(0.9, -0.5, go(t, 0, end)), 2.9, 10.8], look: [0, 2.05, 0], roll: Math.sin(t * 40) * 0.006 * (n > 1 && n < 12 ? 1 : 0),
    node: (
      <Landing plant={false}>
        <group position={[0.8, bob * 0.3, 0]} rotation={[nod * 0.2, 0, 0]} scale={0.62}><Lift face={face} floor={t > first ? '8' : '9'} arrow={t > first ? -1 : 0} wall={WALL} limbs={{right: rest.right}} /></group>
        <Pressing t={t} taps={taps} at={[-1.3, 1.95, 0.1]} size={0.95} lit={n > 0 ? 1 : 0} show={go(t, first - 0.4, first - 0.05)} />
        {t > first && t < rest11[0] && <Sign at={[-1.05, 3.55, 0.6]} text="OK!" color="#39a86b" w={1.9} size={0.85 * pop(t, first)} turn={0.06} />}
        {n > 1 && <Sign at={[-1.15, 3.55, 0.6]} text={`x${n}`} color="#e0315c" w={1.9} size={0.85 * pop(t, taps[n - 1], 1.8)} turn={n % 2 ? 0.07 : -0.07} />}
        {n > 3 && [0, 1, 2].map((i) => { const k = (t * 1.6 + i / 3) % 1; return <Icon key={i} name="sweat" color="#8fe3ff" at={[-0.95 + i * 0.1 + k * 0.3, 1.75 - k * 0.6 + Math.sin(k * 3.1) * 0.55, 1.7]} size={0.24} opacity={1 - k} turn={0.5} />; })}
        {/* гантель за старание */}
        {t > gym && <group position={[-1.0, 4.65, 0.7]} rotation={[0, 0.3, 0.15 + Math.sin(t * 12) * 0.12]} scale={0.8 * pop(t, gym)}><Tube points={[[-0.7, 0, 0], [0, 0, 0], [0.7, 0, 0]]} radius={0.08} color="#d6deef" />{[-1, 1].map((s) => <group key={s}><Box size={[0.24, 0.95, 0.95]} radius={0.1} color="#7a5cff" at={[s * 0.62, 0, 0]} outline={LINE} /><Box size={[0.2, 0.66, 0.66]} radius={0.08} color="#ff5d93" at={[s * 0.86, 0, 0]} outline={LINE} /></group>)}</group>}
      </Landing>
    ),
  };
};

const STEP = 3.0;
/** 4. Одного нажатия хватит: дальше я собираю всех по пути. */
const shaft = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [one] = scene.lines, {nod} = talk(c, 'otis'), a = one.start + 2.3, b = Math.max(a + 1.1, one.end - 0.4), k = keys(t, [[0, 0], [a - 1.0, 0.25], [a, 1], [a + 0.5, 1], [b, 2], [b + 0.45, 2], [end + 0.6, 2.7]]), y = k * STEP;
  const kevinIn = go(t, a + 0.08, a + 0.5), philIn = go(t, b + 0.05, b + 0.45);
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [one.start, 'calm'], [a, 'joy'], [a + 0.6, 'sarcasm'], [b, 'joy']], {look: t > a && t < a + 0.5 ? [0.9, 0.7] : t > b ? [-0.9, 0.7] : undefined});
  const kevin = faceAt(scene, 'kevin', t, fps, [[0, 'calm'], [a - 0.3, 'joy']]), phil = faceAt(scene, 'phil', t, fps, [[0, 'tired'], [b - 0.3, 'surprise'], [b + 0.3, 'calm']]), bella = faceAt(scene, 'bella', t, fps, [[0, 'tired']]);
  const bump = (from: number, to: number) => go(t, from, from + 0.14) * (1 - go(t, to, to + 0.16));
  const wave: Arm = {to: [1.9, 1.9 + Math.sin(t * 13) * 0.12, 0.7], bend: [0.25, -0.35, 0], turn: -0.35};
  return {
    ...DAY, sky: '#4a4478', ambient: ['#fff0e0', 1.3], fill: ['#ffd9a0', 1.6, [0, y + 3, 6]], camera: [mix(-0.9, 0.9, go(t, 0, end)), y + 2.0, 12], look: [0, y + 1.0, 0],
    node: (
      <>
        <mesh position={[0, 6, -1.6]}><planeGeometry args={[40, 50]} /><meshStandardMaterial color="#5d5594" roughness={1} /></mesh>
        <mesh position={[0, 6, -1.2]}><planeGeometry args={[2.9, 50]} /><meshStandardMaterial color="#332d5e" roughness={1} /></mesh>
        {/* направляющие, тросы, перекрытия и двери этажей */}
        {[-1.1, 1.1].map((x) => <Box key={x} size={[0.1, 50, 0.1]} radius={0.02} color="#7f78b8" at={[x, 6, -1.1]} />)}
        {[-0.16, 0, 0.16].map((x) => <Tube key={x} points={[[x, y * 1 + 3.3, 0], [x, y + 9, 0], [x, y + 16, 0]]} radius={0.028} color="#c9d5ee" outline={0.018} />)}
        {Array.from({length: 7}, (_, i) => <group key={i} position={[0, (i - 1) * STEP * 1.0, 0]}>
          {[-1, 1].map((s) => <group key={s}>
            <mesh position={[s * 3.55, STEP / 2, -1.15]}><planeGeometry args={[4.1, STEP]} /><meshStandardMaterial color={['#ffb7a0', '#9fd8c0', '#ffd98a', '#b9a8f0'][(i + (s > 0 ? 1 : 0)) % 4]} roughness={1} /></mesh>
            <Box size={[4.2, 0.24, 2.4]} radius={0.05} color="#f3ead6" at={[s * 3.6, -0.12, 0]} outline={LINE} />
          </group>)}
          <Label3 text={String(i + 1)} at={[-1.72, 2.35, -1.1]} />
        </group>)}
        <group position={[0, y, 0]} rotation={[nod * 0.2, 0, 0]} scale={0.88}><Car face={face} gate={[bump(b - 0.12, b + 0.55), bump(a - 0.12, a + 0.6)]}>
          <group visible={kevinIn > 0} position={[mix(2.1, 0.42, kevinIn), 0, 0.2]} scale={0.4}><Vacuum face={kevin} spin={t * 9} limbs={kevinIn > 0.9 ? {left: {to: [-1.75, 0.5, 0.9], bend: [-0.2, -0.1, 0]}, right: wave} : {left: {to: [-1.75, 0.5, 0.9], bend: [-0.2, -0.1, 0]}, right: wave}} /></group>
          <group visible={philIn > 0} position={[mix(-2.2, -0.62, philIn), Math.abs(Math.sin(philIn * 9)) * 0.08, -0.15]} scale={0.5}><Phone face={phil} screen={{percent: 9}} glow={0} limbs={{left: {to: [-1.1, 0.7, 0.3], bend: [-0.2, 0, 0]}, right: {to: [1.1, 0.7, 0.3], bend: [0.2, 0, 0]}, feet: [[-0.32, 0.1 + Math.max(0, Math.sin(philIn * 14)) * 0.15, 0], [0.32, 0.1 + Math.max(0, -Math.sin(philIn * 14)) * 0.15, 0]]}} /></group>
        </Car></group>
        {/* соседи ждут на своих этажах */}
        {kevinIn === 0 && <group position={[1.95, STEP, 0.25]} scale={0.36}><Vacuum face={kevin} spin={t * 5} limbs={{left: {to: [-1.75, 0.5, 0.9], bend: [-0.2, -0.1, 0]}, right: wave}} /></group>}
        {philIn === 0 && <group position={[-1.95, STEP * 2, 0]} scale={0.44}><Phone face={phil} screen={{percent: 9}} glow={0} limbs={{left: {to: [-1.1, 0.7, 0.3], bend: [-0.2, 0, 0]}, right: {to: [1.1, 0.7, 0.3], bend: [0.2, 0, 0]}, feet: [[-0.32, 0.1, 0], [0.32, 0.1, 0]]}} /></group>}
        <group position={[1.95, STEP * 3, 0.1]} scale={0.42}><Alarm face={bella} t={t} limbs={{left: {to: [-1.6, 0.9, 0.4], bend: [-0.3, 0, 0]}, right: {to: [1.6, 0.9, 0.4], bend: [0.3, 0, 0]}, feet: [[-0.5, 0.1, 0.2], [0.5, 0.1, 0.2]]}} /></group>
        {[a, b].map((x, i) => t > x && t < x + 0.9 && <Sign key={x} at={[i ? 1.35 : -1.35, STEP * (i + 1) + 3.55, 1.2]} text="DING!" color="#e88a2e" w={2.2} size={0.55 * pop(t, x)} turn={i ? -0.1 : 0.1} />)}
      </>
    ),
  };
};
/** Номер этажа на табличке. */
const Label3 = ({text, at}: {text: string; at: V3}) => <group position={at}><Box size={[0.46, 0.46, 0.05]} radius={0.02} color="#3a3560" /><Decal w={0.42} h={0.42} px={[96, 96]} at={[0, 0, 0.035]} draw={(x) => { x.fillStyle = '#ffd23f'; x.font = '800 78px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 48, 52); }} /></group>;

/** Сосед со спины, в пижаме. Начало координат на полу между тапками. gaze: насколько голова задрана к табло, walk: фаза шага. */
export const Neighbor = ({kind, skin, hair, style, gaze = 0, lean = 0, tap = 0, walk}: {kind: 0 | 1 | 2 | 3; skin: string; hair: string; style: 'short' | 'bun' | 'curly'; gaze?: number; lean?: number; tap?: number; walk?: number}) => {
  const [main, dark] = PJ[kind];
  // шаг от зрителя: стопа ходит вдоль z, рука качается навстречу
  const stride = (s: number) => { const a = (walk ?? 0) + (s > 0 ? Math.PI : 0), on = walk === undefined ? 0 : 1; return {z: Math.cos(a) * 0.34 * on, y: Math.max(0, Math.sin(a)) * 0.2 * on}; };
  return (
    <group rotation={[0, 0, lean]}>
      {[-1, 1].map((s) => <group key={s}>
        <Tube points={[[s * 0.24, 0.95, 0], [s * 0.25, 0.5 + stride(s).y * 0.6, stride(s).z * 0.35 - stride(s).y * 0.5], [s * 0.25, 0.14 + stride(s).y, stride(s).z]]} radius={0.17} color={kind === 3 ? '#3f6fd1' : main} />
        <Box size={[0.36, 0.17, 0.52]} radius={0.08} color={kind === 3 ? '#ffd23f' : dark} at={[s * 0.26, 0.09 + stride(s).y + (s > 0 ? tap * 0.05 : 0), -0.06 + stride(s).z]} turn={[(s > 0 ? tap * 0.3 : 0) - stride(s).y * 1.6, 0, 0]} outline={LINE} />
        {/* рукава отдельно от спины */}
        <Tube points={[[s * 0.47, 2.0, 0], [s * 0.62, 1.6, 0.02 - stride(s).z * 0.3], [s * 0.6, 1.16, 0.02 - stride(s).z * 0.9]]} radius={0.13} color={main} round />
        <Blob at={[s * 0.6, 1.0, 0.03 - stride(s).z * 1.1]} scale={[0.12, 0.14, 0.12]} color={skin} />
      </group>)}
      <Box size={[0.98, 1.36, 0.52]} radius={0.2} color={main} at={[0, 1.5, 0]} outline={LINE} />
      <Decal w={0.86} h={1.24} px={[215, 310]} at={[0, 1.5, 0.265]} draw={(x) => {
        x.beginPath(); x.roundRect(0, 0, 215, 310, 34); x.clip(); x.fillStyle = dark;
        if (kind === 0) for (let i = 0; i < 6; i++) x.fillRect(10 + i * 38, 0, 11, 310);
        else if (kind === 1) for (let i = 0; i < 35; i++) { x.beginPath(); x.arc((i % 5) * 50 + (Math.floor(i / 5) % 2) * 25, Math.floor(i / 5) * 46 + 18, 10, 0, 7); x.fill(); }
        else if (kind === 2) for (let i = 0; i < 15; i++) { const a = (i % 3) * 74 + (Math.floor(i / 3) % 2) * 34 + 16, b = Math.floor(i / 3) * 64 + 36; x.fillStyle = dark; x.beginPath(); x.ellipse(a, b, 18, 12, 0, 0, 7); x.fill(); x.beginPath(); x.arc(a + 15, b - 13, 10, 0, 7); x.fill(); x.fillStyle = '#e0315c'; x.fillRect(a + 23, b - 16, 10, 6); }
        x.strokeStyle = '#1a183355'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(26, 40); x.quadraticCurveTo(107, 66, 189, 40); x.stroke(); // шов кокетки
      }} />
      <Tube points={[[0, 2.1, 0], [0, 2.24, 0], [0, 2.36, 0]]} radius={0.17} color={skin} />
      <Box size={[0.52, 0.17, 0.44]} radius={0.08} color={dark} at={[0, 2.17, 0]} outline={LINE} />
      <group position={[0, 2.36, 0]} rotation={[gaze * 0.35, 0, 0]}>
        <Blob at={[0, 0.34, -0.03]} scale={[0.41, 0.44, 0.38]} color={skin} />
        {[-1, 1].map((s) => <Blob key={s} at={[s * 0.44, 0.3, 0]} scale={[0.075, 0.13, 0.07]} color={skin} />)}
        <Blob at={[0, 0.42, 0.05]} scale={[0.43, 0.42, 0.39]} color={hair} />
        {style === 'short' && [-0.2, 0.02, 0.22].map((x, i) => <Blob key={x} at={[x, 0.82 - Math.abs(x) * 0.35, 0.04]} scale={[0.11, 0.15, 0.11]} turn={[0, 0, -x * 1.6 + i * 0.1]} color={hair} />)}
        {style === 'bun' && <><Blob at={[0, 0.92, 0.04]} scale={[0.21, 0.19, 0.2]} color={hair} /><Box size={[0.3, 0.07, 0.3]} radius={0.03} color="#ff5d93" at={[0, 0.8, 0.04]} outline={0.02} /></>}
        {style === 'curly' && Array.from({length: 9}, (_, i) => { const a = -0.35 + i / 8 * (Math.PI + 0.7); return <Blob key={i} at={[Math.cos(a) * 0.38, 0.44 + Math.sin(a) * 0.38, 0.06]} scale={[0.15, 0.15, 0.15]} color={hair} />; })}
        {style === 'curly' && <Blob at={[0, 0.46, 0.16]} scale={[0.36, 0.36, 0.34]} color={hair} />}
      </group>
    </group>
  );
};

/** 5. Внутри все молчат и любуются цифрами. */
const silence = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [quiet] = scene.lines, {bob} = talk(c, 'otis'), n = 3 + Math.floor(t / end * 5.99), peek = go(t, quiet.end - 0.1, quiet.end + 0.15);
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [quiet.start, 'tired'], [inside(quiet, 0.63), 'sarcasm'], [quiet.end, 'special']], {look: t > inside(quiet, 0.63) && t < quiet.end ? [Math.sin(t * 2.4) * 0.8, 0.9] : undefined});
  const crowd = [
    {x: -1.22, z: 2.3, size: 0.77, kind: 0, skin: '#f0b48c', hair: '#5b3426', style: 'short'},
    {x: 0, z: 2.5, size: 0.68, kind: 1, skin: '#ffd2b0', hair: '#d9d4e6', style: 'bun'},
    {x: 1.22, z: 2.3, size: 0.8, kind: 2, skin: '#a86b48', hair: '#2c2036', style: 'curly'},
  ] as const;
  return {
    ...DAY, sky: '#d9a066', ambient: ['#fff0d6', 1.3], fill: ['#ffe2a8', 2.2, [0, 6, 4]], sun: ['#fff0cf', 1.5, [1, 9, 6]], camera: [mix(-0.35, 0.35, go(t, 0, end)), 2.7, mix(11.6, 11, go(t, 0, end))], look: [0, 2.75, 0],
    node: (
      <>
        <Box size={[20, 0.1, 10]} color="#b5524a" at={[0, -0.05, 4.5]} />
        <group position={[0, bob * 0.2 + Math.sin(t * 22) * 0.006, 0]} scale={0.86}><Lift face={face} floor={String(n)} arrow={1} wall="#e0b07a" /></group>
        {[-1, 1].map((s) => <group key={s}><mesh position={[s * 2.75, 4, 3]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[7, 14]} /><meshStandardMaterial color="#c98f58" roughness={0.9} /></mesh></group>)}
        {crowd.map(({x, z, size, ...who}, i) => <group key={x} position={[x, 0, z]} scale={size}><Neighbor {...who} gaze={0.6 + Math.sin(t * 1.3 + i * 2) * 0.2} lean={Math.sin(t * 1.1 + i * 2.1) * 0.012 + (i === 1 ? peek * 0.05 : 0)} tap={i === 2 ? Math.max(0, Math.sin(t * 9)) : 0} /></group>)}
        {t < quiet.start && <Sign at={[0, 3.0, 3.0]} text=". . ." color="#7a5cff" w={1.7} size={0.6 * pop(t, 0.2)} />}
      </>
    ),
  };
};

/** 6. Тросов несколько, и каждый удержит меня один. */
const cables = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [fear] = scene.lines, {nod} = talk(c, 'otis'), but = inside(fear, 0.36), each = inside(fear, 0.73), sway = Math.sin(t * 2.2) * 0.035 * (1 - go(t, each, end) * 0.6), solo = go(t, each, each + 0.4), xs = [-0.62, -0.31, 0, 0.31, 0.62], who = Math.floor(clamp((t - each) / Math.max(0.3, fear.end - each)) * 4.99), strong = t > fear.end - 0.1;
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [0.3, 'surprise'], [fear.start, 'sad'], [but, 'calm'], [each, 'sarcasm'], [fear.end - 0.1, 'joy']], {look: t > but && t < fear.end ? [0, -0.95] : undefined});
  const phil = faceAt(scene, 'phil', t, fps, [[0, 'fear'], [each, 'surprise'], [fear.end - 0.1, 'calm']], {look: [0.2, t > but ? -0.9 : 0.9]});
  return {
    ...NIGHT, sky: '#241f4a', ambient: ['#c9c0ff', 1.3], sun: ['#fff0cf', 1.9, [4, 10, 7]], fill: ['#ffcf8a', 2.2, [0, 6, 5]], camera: [mix(1.2, -1.0, go(t, 0, end)), mix(2.2, 3.4, go(t, but, each)), mix(10.4, 12.4, go(t, but, each))], look: [0, mix(1.55, 2.1, go(t, but, each)), 0], roll: Math.sin(t * 2.2) * 0.015,
    node: (
      <>
        <mesh position={[0, 4, -2.4]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#3a3468" roughness={1} /></mesh>
        {Array.from({length: 9}, (_, i) => <Box key={i} size={[14, 0.12, 0.1]} radius={0.02} color="#4d4688" at={[0, i * 1.7 - 5, -2.3]} />)}
        {[-1.95, 1.95].map((x) => <Box key={x} size={[0.16, 40, 0.2]} radius={0.02} color="#7f78b8" at={[x, 4, -1.4]} />)}
        <group position={[0, 9, 0]} rotation={[0, 0, sway]}><group position={[0, -9, 0]}>
          {xs.map((x, i) => { const main = strong ? i === 2 : i === who, k = strong ? (i === 2 ? 1 : 0) : solo * (main ? 1 : 0); return <Tube key={x} points={[[x * 0.5, 3.35, 0], [x, 4.2, 0], [x, 13, 0]]} radius={0.045 + k * 0.05} color={k > 0.3 ? '#ffd23f' : `#${new Color('#c9d5ee').lerp(new Color('#6a639c'), solo).getHexString()}`} glow={k * 0.6} outline={0.022} />; })}
          <group rotation={[nod * 0.2, 0, 0]} scale={0.95}><Car face={face}>
            <group position={[0, 0, 0.1]} scale={0.56}><Phone face={phil} screen={{percent: 50}} glow={0} limbs={t < each ? {left: {to: [-1.75, 1.3, -0.9], bend: [-0.1, 0, 0.2], hand: 'grip'}, right: {to: [1.75, 1.3, -0.9], bend: [0.1, 0, 0.2], hand: 'grip'}, feet: [[-0.4 + Math.sin(t * 40) * 0.02, 0.1, 0], [0.4 + Math.sin(t * 40) * 0.02, 0.1, 0]]} : {left: {to: [-1.15, 0.8, 0.3], bend: [-0.2, 0, 0]}, right: {to: [1.15, 0.8, 0.3], bend: [0.2, 0, 0]}, feet: [[-0.32, 0.1, 0], [0.32, 0.1, 0]]}} /></group>
          </Car></group>
        </group></group>
        {t > but && t < each && <Sign at={[1.25, 4.1, 0.9]} text="x5" color="#3f6fd1" w={1.4} size={0.8 * pop(t, but + 0.15)} turn={-0.08} />}
        {strong && <Sign at={[0, 5.2, 0.9]} text="1 IS ENOUGH" color="#39a86b" w={4.0} size={0.82 * pop(t, fear.end - 0.1)} turn={0.04} />}
        <Burst t={t} from={fear.end - 0.1} at={[0, 4.6, 0.6]} color={['#ffd23f', '#fff']} n={16} size={0.07} />
      </>
    ),
  };
};

/** 7. Все мы едем вниз. А потом снова вверх. */
const down = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [we] = scene.lines, turn = inside(we, 0.48), {nod} = talk(c, 'otis'), fall = go(t, 0, turn), rise = go(t, turn + 0.15, end), y = mix(mix(2.2, 0, fall), 3.2, rise), dawn = rise, hex = (a: string, b: string) => `#${new Color(a).lerp(new Color(b), dawn).getHexString()}`;
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [we.start, 'sad'], [turn, 'calm'], [we.end - 0.2, 'joy']], {look: t < turn ? [0, 0.8] : t < we.end ? [0, -0.8] : undefined});
  const old = faceAt(scene, 'walter', t, fps, [[0, 'sad'], [turn, 'surprise'], [turn + 0.5, 'calm'], [we.end - 0.2, 'joy']]);
  return {
    ...DAY, sky: hex('#2a2466', '#ffb98a'), ambient: [hex('#9c98ff', '#fff0dc'), 1.35], sun: [hex('#a9b8ff', '#ffd9a0'), 2.2, [5, 6, 7]], fill: [hex('#8fa8ff', '#ffb070'), 1.6, [-3, y + 3, 5]], camera: [mix(-1.4, 1.0, go(t, 0, end)), mix(3, 4.4, rise), 13], look: [0, mix(1.75, 3.5, rise) + (1 - fall) * 0.9, 0],
    node: (
      <>
        <Decal w={34} h={30} px={[16, 256]} at={[0, 6, -9]} draw={(x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, hex('#1c1950', '#7fc4f0')); g.addColorStop(0.6, hex('#4a3f9e', '#ffd3a0')); g.addColorStop(1, hex('#7a5cc0', '#ff9d7a')); x.fillStyle = g; x.fillRect(0, 0, 16, 256); }} />
        {Array.from({length: 26}, (_, i) => <mesh key={i} position={[(random(`ox${i}`) - 0.5) * 14, 3 + random(`oy${i}`) * 9, -8.8]} scale={(0.03 + random(`os${i}`) * 0.05) * (1 - dawn)}><circleGeometry args={[1, 8]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>)}
        <mesh position={[2.0, mix(-2, 6.6, rise), -8.6]}><circleGeometry args={[1.25, 40]} /><meshBasicMaterial color="#ffe08a" toneMapped={false} /></mesh>
        {/* город */}
        {Array.from({length: 11}, (_, i) => { const h = 2.5 + random(`bh${i}`) * 3.4; return <group key={i} position={[(i - 5) * 1.5, h / 2 - 1.5, -6 + (i % 2) * 0.6]}><Box size={[1.35, h, 0.6]} radius={0.04} color={hex(i % 2 ? '#2f2a66' : '#3a3478', i % 2 ? '#c77a72' : '#dd9482')} />{Array.from({length: 8}, (_, k) => random(`bw${i}-${k}`) > 0.35 && <Box key={k} size={[0.24, 0.3, 0.02]} radius={0.005} color={hex('#ffd98a', '#ffe9cf')} glow={0.6 * (1 - dawn)} at={[(k % 2 - 0.5) * 0.6, h / 2 - 0.45 - Math.floor(k / 2) * 0.6, 0.31]} />)}</group>; })}
        {/* стеклянная шахта снаружи дома */}
        {[-1.55, 1.55].map((x) => <Box key={x} size={[0.2, 30, 0.2]} radius={0.04} color="#8f88c9" at={[x, 8, -0.9]} outline={LINE} />)}
        {Array.from({length: 8}, (_, i) => <Box key={i} size={[3.1, 0.12, 0.12]} radius={0.03} color="#8f88c9" at={[0, i * 2.6 - 1.8, -0.95]} outline={0.02} />)}
        <Tube points={[[0, y + 3.3, 0], [0, y + 8, 0], [0, y + 16, 0]]} radius={0.05} color="#c9d5ee" />
        <Box size={[30, 1, 8]} color={hex('#35508a', '#6fb87a')} at={[0, -0.85, 0]} outline={LINE} />
        <group position={[0, y, 0]} rotation={[nod * 0.2, 0, 0]} scale={0.9}><Car face={face}><group position={[0, 0, -0.1]} scale={0.46}><Laptop face={old} faceScale={0.95} limbs={rise > 0.3 ? {left: {to: [-1.75, 2.5 + Math.sin(t * 9) * 0.1, 0.6], bend: [-0.4, -0.2, 0]}, right: {to: [1.75, 2.5 + Math.cos(t * 9) * 0.1, 0.6], bend: [0.4, -0.2, 0]}} : {left: {to: [-1.85, 0.25, 1.2], bend: [-0.3, 0.1, 0.2]}, right: {to: [1.85, 0.25, 1.2], bend: [0.3, 0.1, 0.2]}}} /></group></Car></group>
        <Rising t={t} from={we.end - 0.3} at={[0, y + 3.2, 1.2]} name="heart" color="#ff5d93" n={5} size={0.42} spread={3} />
      </>
    ),
  };
};

/** 8. Все герои в одной кабине. Следующий этаж: неприятности. */
const all = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi, charger, mad, floor] = scene.lines, open = go(t, 0.2, 0.75), boom = t > mad.start - 0.04 ? Math.exp(-Math.max(0, t - mad.end) * 4) : 0, k = talk(c, 'kevin'), p = talk(c, 'phil'), {nod} = talk(c, 'otis'), trouble = inside(floor, 0.62), late = t > trouble, jolt = Math.sin(t * 40) * 0.03 * boom;
  const look = (x: number, y: number): [number, number] | undefined => t > floor.start && t < floor.end ? [x, y] : undefined;
  const otis = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [hi.start, 'joy'], [charger.start, 'tired'], [mad.start, 'surprise'], [floor.start, 'calm'], [trouble, 'sarcasm']], {look: t > hi.start && t < floor.start ? [0, 0.9] : undefined});
  const kevin = faceAt(scene, 'kevin', t, fps, [[0, 'special'], [hi.start, 'joy'], [charger.start, 'calm'], [mad.start, 'surprise'], [trouble, 'joy']], {look: look(0, -0.8)});
  const phil = faceAt(scene, 'phil', t, fps, [[0, 'surprise'], [charger.start, 'fear'], [mad.start, 'surprise'], [trouble, 'special']], {look: t > mad.start && t < floor.start ? [0.8, 0.1] : look(0.1, -0.9)});
  const dolores = faceAt(scene, 'dolores', t, fps, [[0, 'calm'], [charger.start, 'tired'], [charger.end - 0.1, 'special'], [mad.start - 0.04, 'anger'], [mad.end + 0.15, 'hurt'], [trouble, 'anger']]);
  const vincent = faceAt(scene, 'vincent', t, fps, [[0, 'special'], [mad.start, 'surprise'], [floor.start, 'sarcasm']]), steve = faceAt(scene, 'steve', t, fps, [[0, 'surprise'], [mad.start, 'fear'], [trouble, 'special']]);
  return {
    ...lobby(), fill: [boom > 0.3 ? '#ff4d3a' : late ? '#ffd23f' : '#ffd9a0', 1.7 + boom * 3, [0, 3, 6]], camera: [mix(-0.7, 0.35, go(t, 0, end)), 3.1, mix(12.8, 11.6, go(t, 0.2, floor.end))], look: [0, 1.75, 0], roll: jolt * 0.5 + ring(t, trouble, 20, 6) * 0.03,
    node: (
      <Landing plant={false}>
        <group scale={0.88} rotation={[nod * 0.1, 0, 0]}><Lift face={otis} open={open} floor={late ? '!' : '1'} arrow={late ? 0 : 1} wall={WALL} inside={
          <>
            <group position={[0.1, 2.35, -2.75]} scale={0.36}><Mirror face={vincent} /></group>
            <group position={[-1.0, 2.8, -1.5]} rotation={[0.35, 0.15, 0]} scale={0.31}><Detector face={steve} lit={late ? 0.5 + 0.5 * Math.sin(t * 20) : 0} /></group>
            <group position={[-0.98, 0.05 + p.bob, -1.95]} rotation={[p.nod, 0.12, p.on * Math.sin(t * 24) * 0.02]} scale={0.55}><Phone face={phil} screen={{percent: 1, blink: Math.sin(t * 14) > 0.6}} glow={0} limbs={{left: {to: p.on ? [-0.75, 2.35, 0.4] : [-0.98, 0.9, 0.4], bend: [-0.35, 0, 0]}, right: {to: p.on ? [0.8, 2.35, 0.4] : [1.05, 0.9, 0.4], bend: [0.35, 0, 0]}, feet: [[-0.32, 0.1, 0], [0.32, 0.1, 0]]}} /></group>
            <group position={[0.74 + jolt, 0.05, -1.55]} rotation={[0, -0.12, 0]} scale={0.46}><Kettle face={dolores} skin={heat(boom || (late ? 0.35 : 0.15))} lid={boom * (0.7 + Math.sin(t * 38) * 0.3)} limbs={boom > 0.3 ? {left: {to: [-1.6, 2.9, 0.6], bend: [-0.4, -0.3, 0], hand: 'fist'}, right: {to: [1.7, 2.9, 0.6], bend: [0.4, -0.3, 0], hand: 'fist'}} : {left: {to: [-1.15, 0.95, 1.15], bend: [-0.5, 0, 0.1], hand: 'fist'}, right: {to: [1.15, 0.95, 1.15], bend: [0.5, 0, 0.1], hand: 'fist'}}} /></group>
            <group position={[-0.42, 0.05 + k.bob, -1.02]} rotation={[-k.on * 0.12, 0, 0]} scale={0.36}><Vacuum face={kevin} spin={t * 6} limbs={{left: {to: [-1.75, 0.5, 0.9], bend: [-0.2, -0.1, 0]}, right: k.on || late ? {to: [1.3, 1.5 + Math.sin(t * 14) * 0.12, 0.95], bend: [0.45, -0.2, 0.1], turn: -0.2} : {to: [1.75, 0.5, 0.9], bend: [0.2, -0.1, 0]}}} /></group>
          </>
        } /></group>
        {late && <Sign at={[0, 0.42, 4.5]} text="TROUBLE!" color="#e0315c" w={3.5} size={0.6 * pop(t, floor.end - 0.05) || 0.001} turn={-0.05 + Math.sin(t * 24) * 0.02} />}
        <Burst t={t} from={floor.end - 0.05} at={[0, 0.2, 2.2]} color={['#ffd23f', '#ff5d93', '#7a5cff', '#3ce07f']} n={30} size={0.09} />
      </Landing>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#04040f', opacity: go(t, end - 0.25, end)}} />,
  };
};

const SCENES = {press, hello, count, shaft, silence, cables, down, all};
export const OTIS = Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`otis-${name}`, shot])) as Record<`otis-${keyof typeof SCENES}`, (c: Context) => Staged>;
