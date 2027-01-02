/** Серия 2, «Rule Number One»: Кевин чуть не выдал всех, и Фрида устраивает суд. */
import {useMemo, type ReactNode} from 'react';
import {CanvasTexture, SRGBColorSpace, Vector2} from 'three';
import {Easing, random} from 'remotion';
import {Carton, Hall, Legs, Mat, Scared, Shout} from './alive';
import {Blob, Box, Decal, INK, LINE, Phone, Toaster, Tube, type Arm} from './Hero';
import {Sock} from './cloth';
import {drawFace, type FaceState, type HeroName} from './faces';
import {Fridge, Galley} from './frida';
import {Burst, Icon, inside, OwnerHand, Rising, series, Smoke, talk} from './kit';
import {cheer, Crumb, Vacuum} from './kevin';
import {Counter, Rays} from './mike';
import {Laptop, Microwave, Router, Washer} from './models';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {Kettle, Lift, Mirror} from './newcomers';
import {Landing, lobby, Neighbor, WALL} from './otis';
import {Bedroom, Cylinder} from './rooms';
import {blinkLights, Living as Lounge, movie} from './rowan';
import {DAY, type Context, type Staged} from './shots';
import {Desk} from './walter';
import {Hat, Laundry} from './wanda';

type Pair = {left: Arm; right: Arm};
export const HIPS = (w: number, y: number): Pair => ({left: {to: [-w, y, 0.7], bend: [-0.55, 0.05, 0], hand: 'fist'}, right: {to: [w, y, 0.7], bend: [0.55, 0.05, 0], hand: 'fist'}});
/** Начало каждого слова реплики. */
const words = (c: Context, line: {start: number; end: number}) => c.scene.words.filter((w) => w.start >= line.start - 0.01 && w.start < line.end).map((w) => w.start);

/** Прихожая: Кевин у ног хозяина. kevin: что с лицом и позой, step: поворот корпуса. */
const atFeet = (face: FaceState, opts: {limbs?: Partial<Pair>; turn?: number; x?: number; z?: number; bob?: number; light?: string; spin?: number; jump?: number; vin?: FaceState}) => (
  <Hall open={1} x={-0.8}>
    <Mat x={-0.8} />
    <group position={[2.45, 4.7, -3.75]} scale={0.6}><Mirror face={opts.vin ?? {...face, off: true}} faceY={0.4} /></group>
    <group position={[-0.8, 0, -1.5]}><Legs walk={9.4} moving={0.12} jump={opts.jump ?? 0} /></group>
    <group position={[opts.x ?? 0.72, 0.13 + (opts.bob ?? 0), opts.z ?? 1.35]} rotation={[0, opts.turn ?? -0.35, 0]} scale={0.68}><Vacuum face={face} spin={opts.spin ?? 0} light={opts.light} limbs={opts.limbs ?? {}} /></group>
  </Hall>
);
const hall = () => ({...DAY, sky: '#f0c987', ambient: ['#fff0e0', 1.3] as [string, number], fill: ['#ffe2a8', 1.4, [-4, 7, 7]] as [string, number, V3]});

/** 1. Повтор финала: «Hi!», и хозяин замер. */
const hi = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hey, huh] = scene.lines, {bob} = talk(c, 'kevin'), up = go(t, hey.end + 0.25, hey.end + 0.75), oops = inside(huh, 0.72), back = go(t, oops - 0.15, oops + 0.15);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [hey.end + 0.5, 'calm'], [oops, 'fear']], {look: [-0.35, -0.7]});
  const lift = up * (1 - back);
  return {
    ...hall(), camera: [mix(0.4, -0.1, lift), mix(2.4, 3, lift), mix(9.6, 8.7, lift)], look: [mix(0.25, -0.4, lift), mix(1.45, 3.1, lift), 0], roll: ring(t, oops, 22, 6) * 0.03,
    node: <>
      {atFeet(face, {bob, vin: faceAt(scene, 'vincent', t, fps, [[0, 'fear']]), limbs: t < oops ? {left: {to: [-1.9, 0.75, 0.8], bend: [-0.2, -0.1, 0]}, right: {to: [1.85, 1.95 + Math.sin(t * 14) * 0.1 * (1 - up), 0.8], bend: [0.3, -0.35, 0], turn: -0.2 + Math.sin(t * 14) * 0.3 * (1 - up)}} : {left: {to: [-0.5, 0.42, 1.75], bend: [-0.7, -0.1, 0.2]}, right: {to: [0.5, 0.42, 1.75], bend: [0.7, -0.1, 0.2]}}})}
      <Rising t={t} from={hey.start} at={[0.72, 1.4, 1.85]} name="heart" color="#ff5d93" n={4} size={0.4} spread={1.6} />
    </>,
    over: t < hey.end + 0.55 ? <Shout t={t} at={-0.3} lines={['EPISODE 2', 'RULE NUMBER ONE']} top={230} size={92} /> : undefined,
  };
};

/** 2. Роуэн подсказывает шёпотом. */
const psst = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hey, say] = scene.lines, {nod, bob} = talk(c, 'rowan');
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'fear']], {look: t < say.start ? [-0.9, 0.2] : [-0.5, 0.5]});
  return {
    sky: '#2c5a8c', ambient: ['#fff0f4', 1.2], sun: ['#fff0dc', 2.2, [4, 9, 7]], fill: ['#b79bff', 1.4, [-5, 2, 4]], camera: [mix(0.9, 0.2, go(t, 0, end)), 2.1, mix(8.6, 7.4, go(t, 0, say.end))], look: [0, 1.75, 0], roll: -0.05,
    node: <>
      <Lounge screen={movie(0.4, t)} />
      <group position={[0.25 + Math.sin(t * 41) * 0.012, bob, 0.7]} rotation={[0.08 + nod, -0.22, 0.12]} scale={0.84}>
        <Router face={face} light="#ffb52e" on={blinkLights(t)} ears={[0.35 + Math.sin(t * 9) * 0.05, 0.45]} limbs={{left: {to: [-1.15, 0.98 + Math.sin(t * 10) * 0.02, 1.0], bend: [-0.5, -0.25, 0.1], turn: -0.5}, right: {to: [1.5, 0.35, 0.7], bend: [0.3, -0.1, 0], hand: 'fist'}, feet: [[-0.45, 0.1, 0.1], [0.45, 0.1, 0.1]]}} />
      </group>
      {t > hey.start && [0, 1, 2].map((i) => { const k = ((t - hey.start) * 1.5 + i / 3) % 1; return <mesh key={i} position={[-1.5 - k * 0.9, 1.5, 1.7]} rotation={[0, 0, Math.PI - 0.55]} scale={0.4 + k}><ringGeometry args={[0.62, 0.7, 24, 1, 0, 1.1]} /><meshBasicMaterial color="#fff" transparent opacity={(1 - k) * 0.9} toneMapped={false} /></mesh>; })}
      <Icon name="sweat" color="#8fe3ff" at={[1.55, 2.5 - (t * 0.9 % 1) * 0.5, 1.4]} size={0.34} opacity={1 - (t * 0.9 % 1)} />
    </>,
  };
};

/** 3. Кевин изображает бездушную технику: дёргается рывками и тыкается в кроссовок. */
const beep = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [line] = scene.lines, OFF = 0.22, w = words(c, line), on = t > OFF;
  const snap = (i: number) => go(t, w[i] ?? line.end, (w[i] ?? line.end) + 0.12, Easing.out(Easing.quad)), hit = (w[2] ?? line.end) + 0.14;
  const face = {...faceAt(scene, 'kevin', t, fps, [[0, 'fear']]), off: on}, lamp = t > line.start && t < line.end ? Math.floor(t * 9) % 2 : Math.floor(t * 2.5) % 2;
  return {
    ...hall(), camera: [mix(0.9, 0.3, go(t, 0, end)), 2.5, mix(8.8, 8, go(t, 0, end))], look: [0.15, 1.35, 0], roll: ring(t, hit, 30, 9) * 0.02,
    node: <>
      {atFeet(face, {turn: -0.35 + snap(0) * 0.75 - snap(1) * 1.15 + snap(2) * 0.2, x: 0.72 - snap(2) * 0.16 + ring(t, hit, 26, 8) * 0.05, z: 1.35 - snap(2) * 0.1, spin: on ? t * 14 : 0, light: lamp ? '#7dff9a' : '#ff5d5d', limbs: on ? {} : {left: {to: [-1.3, 1.1, 1.4], bend: [-0.5, -0.2, 0]}, right: {to: [1.3, 1.1, 1.4], bend: [0.5, -0.2, 0]}}})}
      <pointLight position={[0.72, 1.9, 2]} intensity={lamp * 3} distance={3} color="#7dff9a" />
      <Burst t={t} from={hit} at={[-0.35, 0.5, 1]} color={['#fff', '#ffd23f']} n={9} size={0.05} speed={0.5} />
    </>,
  };
};

/** Подставка-зарядка на тумбочке. on: горит ли огонёк. Телефон стоит на полочке, наклон -0.2. */
const DOCK: V3 = [0, 0.3, 0.3];
const Dock = ({on}: {on: number}) => (
  <group>
    <Box size={[1.9, 0.2, 1.35]} radius={0.09} color="#fff" at={[0, 0.1, 0.25]} outline={LINE} />
    <Box size={[1.35, 2.0, 0.16]} radius={0.08} color="#dfe6f7" at={[0, 1.1, -0.28]} turn={[-0.2, 0, 0]} outline={LINE} />
    <Box size={[1.5, 0.16, 0.16]} radius={0.06} color="#fff" at={[0, 0.27, 0.62]} outline={0.025} />
    <mesh position={[0, 0.11, 0.94]}><boxGeometry args={[0.5, 0.06, 0.02]} /><meshBasicMaterial color={on ? '#5dff9a' : '#ff7a7a'} toneMapped={false} /></mesh>
    <Tube points={[[0.9, 0.1, 0.1], [1.5, 0.08, 0.5], [2.1, 0.07, 0], [3.4, 0.07, -0.6]]} radius={0.06} color="#fff" />
  </group>
);

/** 4. Рука ставит Фила на зарядку. */
const charge = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [fancy, one, fine] = scene.lines, enter = go(t, 0, 0.55, Easing.out(Easing.cubic)), put = go(t, inside(fine, 0.35), inside(fine, 0.8)), ON = inside(fine, 0.82), leave = go(t, fine.end + 0.02, fine.end + 0.42, Easing.in(Easing.quad)), shock = ring(t, one.start + 0.05, 30, 5);
  const held = mix3([3.8, 2.7, 2.6], [0.1, 1.5 + Math.sin(t * 2) * 0.04 + shock * 0.12, 1.9], enter), at = mix3(held, DOCK, put), tilt = mix(0, -0.2, put), peek = t > fine.end + 0.45;
  const face: FaceState = {...faceAt(scene, 'phil', t, fps, [[0, 'sarcasm']], {look: [0.9, 0]}), off: !peek};
  const near = go(t, one.start - 0.1, one.start + 0.15) * (1 - put);
  return {
    ...DAY, camera: [mix(-0.7, 0.3, go(t, 0, end)), 2.5, 9.6 - near * 1.5], look: [0, mix(1.6, 1.9, near), 0], roll: shock * 0.02, fill: [t > ON ? '#8dffb8' : '#fff2d0', 1.3, [-3, 3, 5]],
    node: <>
      <Bedroom day={1} /><Dock on={t > ON ? 1 : 0} />
      <group position={at} rotation={[tilt, (1 - put) * -0.12, (1 - put) * (0.06 + shock * 0.08)]} scale={0.8}>
        <Phone face={face} screen={{percent: t > ON ? 2 : 1, charging: t > ON, color: t > ON ? '#38c6c0' : '#58a9b5', blink: t < ON && t % 0.5 > 0.3}} glow={0.3} />
        {leave < 1 && <OwnerHand back={false} pose="hold" detail size={1.35} at={[1.42 + leave * 5, 1.35 + leave * 1.2, -0.18 + Math.min(leave * 6, 1) * 0.1]} turn={[0, 0, Math.PI / 2 - 0.12]} />}
      </group>
      {t > ON && t < ON + 0.9 && <Icon name="bolt" color="#ffd23f" at={[-1.3, 2.9 + (t - ON) * 0.5, 1]} size={0.7 * pop(t, ON, 1.5)} opacity={clamp((ON + 0.9 - t) * 4)} turn={0.15} />}
    </>,
  };
};

/** 5. Отис увозит хозяина и даёт отмашку. */
const otis = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [say] = scene.lines, w = words(c, say), {nod, bob} = talk(c, 'otis'), shut = go(t, 0.05, 0.75), may = w[2] ?? inside(say, 0.45), n = clamp(Math.floor((t - 0.9) / 0.42), 0, 4);
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm'], [end - 0.3, 'sarcasm']], {look: t > may - 0.1 ? [0, 0] : [0.1, 0.9]});
  return {
    ...lobby(), camera: [mix(-0.8, 0, go(t, 0, end)), 3.1, mix(11.4, 9.9, go(t, may - 0.2, may + 0.5))], look: [0, mix(2.5, 2.8, go(t, may - 0.2, may + 0.5)), 0],
    node: <Landing plant={false}>
      <group position={[0, bob * 0.2 + (shut === 1 ? Math.sin(t * 40) * 0.005 : 0), 0]} rotation={[nod * 0.15, 0, 0]} scale={0.74}>
        <Lift face={face} open={1 - shut} floor={String(5 - n)} arrow={shut === 1 ? -1 : 0} wall={WALL} inside={<group position={[0, 0.05, -1.45]}><Neighbor kind={3} skin="#f0b48c" hair="#5b3426" style="short" /></group>}
          limbs={{left: {to: [-2.3, 2.5, 0.6], bend: [-0.35, 0, 0.1], hand: 'fist'}, right: t > may - 0.1 ? {to: [2.45, 4.1, 0.9], bend: [0.3, -0.5, 0], turn: -0.6} : {to: [2.3, 2.5, 0.6], bend: [0.35, 0, 0.1], hand: 'fist'}}} />
      </group>
    </Landing>,
  };
};

/** Тёмная кухня суда. lit: насколько открыт холодильник, из него бьёт свет. */
export const NIGHTISH = {sky: '#1c1f52', ambient: ['#9aa0ff', 0.62] as [string, number], sun: ['#a9b8ff', 0.75, [4, 9, 6]] as [string, number, V3]};
export const Court = ({t, lit}: {t: number; lit: number}) => <>
  <Galley bare day={0} hour={9} pane={0.85} />
  {/* присяжные на столешницах */}
  <group position={[-2.45, 2.74, -0.75]} rotation={[0, 0.35, 0]} scale={0.42}><Microwave face={jury('mike', t)} /></group>
  <group position={[2.35, 2.74, -0.75]} rotation={[0, -0.35, 0]} scale={0.42}><Kettle face={jury('dolores', t)} lid={0.1 * Math.abs(Math.sin(t * 9)) * lit} /></group>
</>;
export const jury = (who: HeroName, t: number): FaceState => ({from: 'anger', to: 'anger', k: 1, mouth: 'X', before: 'X', blink: 1 - clamp(Math.abs((t + who.length * 0.37) % 2.3 - 1.1) / 0.09), look: [who === 'mike' ? 0.6 : -0.6, 0.6]});
export const Chill = () => <><Cylinder top={0.3} h={0.6} color="#ffd23f" at={[0.5, 2.75, 0]} /><Blob at={[-0.4, 2.62, 0]} scale={[0.24, 0.17, 0.17]} color="#fff06a" /><Cylinder top={0.42} h={0.45} color="#e8716a" at={[0.3, 1.72, 0]} /></>;
/** Луч: от точки from до круга на полу at. */
export const Beam = ({from, at, r, power}: {from: V3; at: V3; r: number; power: number}) => {
  const d = Math.hypot(from[0] - at[0], from[1] - at[1], from[2] - at[2]), mid = mix3(from, at, 0.5);
  return power > 0.01 && <>
    <group position={mid} rotation={[0, Math.atan2(from[0] - at[0], from[2] - at[2]), 0]}><mesh rotation={[Math.acos((from[1] - at[1]) / d), 0, 0]}><cylinderGeometry args={[0.25, r, d, 40, 1, true]} /><meshBasicMaterial color="#dff6ff" transparent opacity={0.13 * power} side={2} depthWrite={false} toneMapped={false} /></mesh></group>
    <mesh position={[at[0], 0.02, at[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 48]} /><meshBasicMaterial color="#e4f8ff" transparent opacity={0.42 * power} depthWrite={false} toneMapped={false} /></mesh>
    <pointLight position={[at[0], 3.2, at[2] + 1.4]} intensity={11 * power} distance={5.5} color="#e4f8ff" />
  </>;
};

/** 6. Дверца открывается, и свет ловит Кевина. */
const one = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [rule, never] = scene.lines, OPEN = 0.4, lit = go(t, OPEN, OPEN + 0.25), close = go(t, rule.start - 0.15, rule.start + 0.25), {nod} = talk(c, 'frida');
  const face = faceAt(scene, 'frida', t, fps, [[0, 'special']], {look: t < never.start ? [0.15, 0.8] : undefined}), kev = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [OPEN, 'fear'], [never.end, 'calm']], {look: [0, -0.9], blink: lit > 0 && t < OPEN + 0.45 ? 0.75 : 0});
  const K: V3 = [0.15, 0.1, 2.4];
  return {
    ...NIGHTISH, ambient: ['#9aa0ff', mix(0.28, 0.7, lit)], camera: [mix(1.0, -0.1, go(t, 0, end)), mix(2.4, 3.1, close), mix(14.6, 13.0, close)], look: [0, mix(2.2, 2.5, close), 0], roll: ring(t, OPEN, 24, 6) * 0.02,
    node: <>
      <Court t={t} lit={lit} />
      <group rotation={[nod * 0.4, 0, 0]}><Fridge face={face} door={lit * 0.62} inside={<Chill />} {...HIPS(1.75, 1.75)} /></group>
      <Smoke t={t} at={[0.4, 1, 1.6]} color="#e6fbff" power={lit * 0.5} n={7} spread={2} />
      <Beam from={[0.5, 3.4, 0.8]} at={K} r={1.15} power={lit} />
      <group position={K} scale={0.56}><Vacuum face={kev} limbs={lit ? {left: {to: [-1.5, 0.5, 1.2], bend: [-0.5, -0.1, 0]}, right: {to: [1.5, 0.5, 1.2], bend: [0.5, -0.1, 0]}} : {}} /></group>
    </>,
    over: <Shout t={t} at={rule.start + 0.02} lines={['RULE', 'NUMBER ONE']} top={130} size={112} />,
  };
};

/** 7. Кевин тянет руку, как на уроке. */
const two = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [q] = scene.lines, {nod, bob} = talk(c, 'kevin');
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'calm'], [q.end, 'joy']], {look: [0, -0.85]});
  return {
    ...NIGHTISH, camera: [0.2, 5.2, mix(7.6, 7.0, go(t, 0, end))], look: [0, 0.75, 0.3],
    node: <>
      <Galley bare /><Beam from={[0.5, 7, -3]} at={[0, 0, 0.5]} r={2.5} power={0.9} />
      <group position={[-0.15, 0.1 + bob, 0.5]} rotation={[-0.12 + nod, 0, 0]} scale={0.74}><Vacuum face={face} limbs={{left: {to: [-1.7, 0.4, 0.9], bend: [-0.3, 0, 0]}, right: {to: [1.62, 2.75 + Math.sin(t * 9) * 0.08, 0.5], bend: [0.35, -0.3, 0], hand: 'point', turn: 0}}} /></group>
    </>,
  };
};

/** 8. Тони врёт, Фрида даже не смотрит. */
const wrote = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, no] = scene.lines, {nod, bob} = talk(c, 'tony'), fr = talk(c, 'frida'), POP = 0.05, hop = Math.sin(clamp((t - POP) / 0.5) * Math.PI), cut = go(t, no.start - 0.2, no.start + 0.1), wrong = go(t, inside(no, 0.7), no.end);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'surprise'], [me.start, 'special'], [no.end - 0.1, 'hurt']]), fri = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [no.start - 0.05, 'sarcasm']], {look: [1.1, -0.1]});
  return {
    ...NIGHTISH, ambient: ['#c9c6ff', 0.95], fill: ['#ffd9a8', 2, [-3, 5, 6]], camera: [mix(-0.9, 0.35, cut), 3.9, mix(9.2, 8.6, cut)], look: [mix(-0.75, 0.55, cut), mix(3.35, 3.5, cut), 0], roll: ring(t, POP, 24, 6) * 0.025,
    node: <>
      <Galley bare />
      <group position={[1.25, 0, -0.7]} rotation={[fr.nod * 0.5, 0.12, 0]} scale={0.95}><Fridge face={fri} left={{to: [0.35, 2.05, 1.5], bend: [-0.9, -0.2, 0.5], hand: 'fist'}} right={{to: [-0.35, 1.8, 1.5], bend: [0.9, -0.2, 0.5], hand: 'fist'}} /></group>
      <Box size={[2.7, 2.3, 1.9]} radius={0.08} color="#e8716a" at={[-1.6, 1.15, 0.9]} /><Box size={[2.9, 0.24, 2.2]} radius={0.08} color="#fff4e0" at={[-1.6, 2.42, 0.95]} outline={0.03} />
      <group position={[-1.45, 2.54 + bob + hop * 0.1, 1.05]} rotation={[nod, 0.14, nod * 0.6]} scale={0.74}>
        <Toaster face={face} toast={0.55 + hop * 1.2 - wrong * 0.5} limbs={t > me.start && t < no.end - 0.1 ? {left: HIPS(1.5, 0.3).left, right: {to: [0.75, 0.3, 1.2], bend: [0.75, -0.25, 0.2], hand: 'point', turn: 1.1}} : HIPS(1.5, 0.3)} />
      </group>
      <Burst t={t} from={POP} at={[-1.45, 4.1, 1.3]} color={['#d9984f', '#ffe2a8']} n={14} size={0.05} speed={0.7} />
    </>,
  };
};

/** 9. Фил умирает на зарядке. */
const phil = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [he, me] = scene.lines, {nod} = talk(c, 'phil'), swoon = go(t, inside(me, 0.35), me.end, Easing.in(Easing.quad)), shake = Math.sin(t * 38) * 0.012 * (1 - swoon);
  const face = faceAt(scene, 'phil', t, fps, [[0, 'fear'], [he.start, 'anger'], [me.start - 0.05, 'special']]);
  return {
    ...DAY, ambient: ['#ffe6da', 1.3], fill: ['#ff4d63', 2 + Math.sin(t * 9) * 1.2, [-3, 2, 4]], camera: [mix(0.9, -0.2, go(t, 0, end)), 2.5, mix(8.8, 7.5, go(t, 0, end))], look: [0, 1.9, 0], roll: mix(-0.04, 0.04, go(t, 0, end)),
    node: <>
      <Bedroom day={1} /><Dock on={1} />
      <group position={[DOCK[0] + shake, DOCK[1], DOCK[2]]} rotation={[-0.2, 0, nod + swoon * 0.13]} scale={0.86}>
        <Phone face={face} screen={{percent: 3, charging: true, color: '#38c6c0'}} glow={0.4} limbs={t < me.start - 0.05 ? {left: {to: [-1.25, 0.75, 0.5], bend: [-0.45, 0, 0], hand: 'fist'}, right: {to: [1.75, 1.95 + Math.sin(t * 17) * 0.1, 0.9], bend: [0.25, -0.25, 0], hand: 'point', turn: -0.9}} : {left: {to: [-1.4, 0.6 - swoon * 0.2, 0.5], bend: [-0.25, 0, 0]}, right: {to: [0.35, 2.72, 0.55], bend: [0.95, 0.3, 0.2], turn: 0.9}}} />
      </group>
      {[0, 1].map((i) => { const k = (t * 1.3 + i / 2) % 1; return <Icon key={i} name="sweat" color="#8fe3ff" at={[-0.85 - k * 0.3, 2.55 + Math.sin(k * 3.1) * 0.5, 1]} size={0.34} opacity={1 - k} turn={0.6} />; })}
    </>,
  };
};

/** 10. Тони требует вернуть новичка в коробку. */
const box = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [cry] = scene.lines, {nod} = talk(c, 'tony'), on = t > cry.start - 0.05 && t < cry.end ? 1 : 0;
  return {
    ...DAY, sky: '#d2382c', ambient: ['#ffd9c9', 1.3], fill: ['#ff3b2e', 3, [-3, 3, 5]], camera: [0, 1.9, 8.9 - go(t, cry.start - 0.05, cry.end) * 1.2], look: [0, 1.6, 0], roll: Math.sin(t * 40) * 0.018 * on,
    node: <>
      <Rays t={t * 2} colors={['#d2382c', '#e8563f']} /><Counter color="#8b2f1c" />
      <group position={[Math.sin(t * 60) * 0.03 * on, Math.abs(Math.sin(t * 13)) * 0.1 * on, 0.3]} rotation={[nod, 0, nod]} scale={0.95}>
        <Toaster face={faceAt(scene, 'tony', t, fps, [[0, 'anger']])} toast={0.5 + on * Math.abs(Math.sin(t * 13)) * 0.3} limbs={{left: HIPS(1.5, 0.35).left, right: {to: [1.0, 1.0 + Math.sin(t * 18) * 0.06, 1.7], bend: [0.7, -0.2, 0.2], hand: 'point', turn: -0.4}}} />
      </group>
      {[-1, 1].map((s) => <Smoke key={s} t={t * 1.5 + s} at={[s * 0.6, 2.2, 0.3]} color="#fff" power={0.5 + on * 0.3} n={5} spread={0.4} />)}
    </>,
  };
};

/** 11. Только не в коробку. */
const dark = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [not, its] = scene.lines, {nod} = talk(c, 'kevin'), turn = go(t, its.start - 0.2, its.start + 0.2), tear = (t - its.end + 0.3) / 0.9;
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'sad']], {look: t < its.start - 0.1 ? [0, 0.75] : t < its.end ? [0.85, -0.3] : [0, 0.8]});
  return {
    ...NIGHTISH, ambient: ['#9aa0ff', 0.5], camera: [mix(-0.5, 0.1, go(t, 0, end)), 4.3, mix(11.2, 9.6, go(t, 0, end))], look: [0, 1.5, 0], fill: ['#8fa8ff', 1, [-4, 4, 4]],
    node: <>
      <Galley bare /><Beam from={[-1.5, 8, 0]} at={[-0.65, 0, 2.2]} r={1.45} power={0.8} />
      <group position={[0.75, 0, -0.9]} rotation={[0, -0.16, 0]} scale={0.92}><Carton open={0} /></group>
      <group position={[-0.65, 0.08, 2.2]} rotation={[nod * 0.4 + 0.05, turn * 0.15, 0]} scale={0.68}><Vacuum face={face} light="#8a86a8" limbs={{left: {to: [-0.32, 0.34, 1.75], bend: [-0.8, -0.15, 0.2], hand: 'fist'}, right: {to: [0.32, 0.34, 1.75], bend: [0.8, -0.15, 0.2], hand: 'fist'}}} /></group>
      {tear > 0 && tear < 1 && <Icon name="sweat" color="#8fe3ff" at={[-1.05, 0.8 - tear * tear * 0.6, 3.45]} size={0.24} opacity={clamp((1 - tear) * 4)} />}
    </>,
  };
};

/** 12. Фрида смягчается. */
const can = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [what] = scene.lines, {nod} = talk(c, 'frida'), soft = what.start - 0.3, sigh = Math.sin(clamp((t - 0.35) / 0.7) * Math.PI);
  const face = faceAt(scene, 'frida', t, fps, [[0, 'hurt'], [soft, 'calm']], {look: t < soft ? [0.9, -0.1] : [-0.1, 0.75]});
  return {
    ...NIGHTISH, ambient: ['#d9ccff', 1.0], fill: ['#ffd9b0', mix(1.4, 2.6, go(t, soft, soft + 0.4)), [-2, 4, 6]], camera: [mix(0.6, 0, go(t, 0, end)), 3.3, mix(8.6, 7.7, go(t, 0, end))], look: [0, 3.35, 0],
    node: <>
      <Galley bare pane={0.85} />
      <group position={[0, sigh * 0.06, 0]} rotation={[nod * 0.5 + go(t, soft, soft + 0.3) * 0.05, 0, 0]} scale={[1, 1 + sigh * 0.012, 1]}><Fridge face={face} {...(t < soft ? {left: {to: [0.35, 2.05, 1.5], bend: [-0.9, -0.2, 0.5], hand: 'fist'} as Arm, right: {to: [-0.35, 1.8, 1.5], bend: [0.9, -0.2, 0.5], hand: 'fist'} as Arm} : HIPS(1.75, 1.75))} /></group>
    </>,
  };
};

/** Светящаяся карта квартиры. k: насколько нарисована, warn: мигает ли место под диваном. */
const Plan = ({k, warn}: {k: number; warn: number}) => (
  <Decal w={5.4} h={4.9} px={[810, 735]} at={[0, 0.03, 0]} turn={[-Math.PI / 2, 0, 0]} draw={(c) => {
    c.save(); c.beginPath(); c.arc(405, 60, k * 860, 0, 7); c.clip();
    c.fillStyle = 'rgba(40,150,255,.28)'; c.fillRect(20, 20, 770, 695);
    c.strokeStyle = 'rgba(140,235,255,.28)'; c.lineWidth = 2; for (let i = 1; i < 16; i++) { c.beginPath(); c.moveTo(20 + i * 48, 20); c.lineTo(20 + i * 48, 715); c.moveTo(20, 20 + i * 43); c.lineTo(790, 20 + i * 43); c.stroke(); }
    c.strokeStyle = '#a8f4ff'; c.lineWidth = 11; c.lineJoin = 'round'; c.strokeRect(20, 20, 770, 695);
    c.beginPath(); c.moveTo(330, 20); c.lineTo(330, 190); c.moveTo(330, 270); c.lineTo(330, 330); c.lineTo(20, 330); c.moveTo(330, 330); c.lineTo(440, 330); c.moveTo(540, 330); c.lineTo(790, 330); c.moveTo(560, 20); c.lineTo(560, 200); c.moveTo(560, 280); c.lineTo(560, 330); c.stroke();
    c.fillStyle = '#eaffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 40px Rubik';
    for (const [text, x, y] of [['KITCHEN', 175, 240], ['HALL', 445, 250], ['BATH', 676, 250], ['LIVING ROOM', 250, 420]] as const) c.fillText(text, x, y);
    c.lineWidth = 6; c.strokeRect(60, 50, 66, 66); c.strokeRect(140, 50, 130, 50); c.strokeRect(610, 50, 72, 72); c.beginPath(); c.arc(646, 86, 24, 0, 7); c.stroke();
    // диван
    c.fillStyle = warn ? 'rgba(255,60,80,.75)' : 'rgba(10,20,70,.75)'; c.strokeStyle = warn ? '#ffd0d4' : '#a8f4ff'; c.lineWidth = 9; c.beginPath(); c.roundRect(430, 365, 300, 150, 26); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = '800 118px Rubik'; c.fillText('?', 580, 447);
    c.restore();
  }} />
);

/** 13. Карта всех комнат. */
const map = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [all, but] = scene.lines, {nod, bob} = talk(c, 'kevin'), k = go(t, 0.1, all.end, Easing.out(Easing.quad)), red = t > but.start - 0.05;
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [all.start, 'special'], [but.start - 0.05, 'calm'], [but.end, 'fear']], {look: red ? [0.45, 0.9] : [0, 0.6]});
  return {
    ...NIGHTISH, ambient: ['#9aa8ff', 0.7], fill: [red ? '#ff7a8a' : '#6fe0ff', 3 * k, [0, 1.5, 4.5]], camera: [mix(-0.5, 0.2, go(t, 0, end)), 6.0, mix(10.4, 9.8, go(t, 0, end))], look: [0, 1.25, 1.2], roll: ring(t, but.start, 20, 7) * 0.02,
    node: <>
      <Galley bare pane={0.85} />
      <group position={[0, 0, 2.3]} scale={0.8}><Plan k={k} warn={red && Math.floor(t * 6) % 2 ? 1 : 0} /></group>
      <group position={[0, 0.12 + bob, -0.45]} rotation={[nod * 0.5, 0, 0]} scale={0.8}><Vacuum face={face} light="#8ff4ff" spin={t * 5} limbs={red ? {left: {to: [-1.7, 0.5, 1], bend: [-0.35, 0, 0], hand: 'fist'}, right: {to: [1.55, 0.5, 1.5], bend: [0.4, 0, 0.1], hand: 'point', turn: 2.7}} : cheer(t)} /></group>
      {Array.from({length: 14}, (_, i) => { const l = (t * 0.6 + random(`m${i}`)) % 1; return <mesh key={i} position={[(random(`mx${i}`) - 0.5) * 5, l * 2, 0.4 + random(`mz${i}`) * 4.3]} scale={0.04 * Math.sin(l * 3.1) * k}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color={red ? '#ff9aa6' : '#a8f4ff'} toneMapped={false} /></mesh>; })}
    </>,
  };
};

const GASP: [HeroName, string, string][] = [['mike', '#3a2a7a', '#4a3690'], ['dolores', '#7a2340', '#90304f'], ['phil', '#1f5a6e', '#2a6d84']], GAP = 0.27;
/** 14. Все ахают, и Уолтер рассказывает страшилку. */
const gasp = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [no] = scene.lines, n = Math.floor(t / GAP), T = t - n * GAP;
  if (n < GASP.length) {
    const [who, a, b] = GASP[n], face: FaceState = {from: 'fear', to: 'surprise', k: 0.4, mouth: 'O', before: 'O', blink: 0};
    return {...DAY, sun: ['#fff4e0', 1.1, [0, 2.5, 9]], ambient: ['#d6d0ff', 1.1], camera: [0, 0.4, (who === 'dolores' ? 8.3 : 7) - T * 2.4], look: [0, -0.1, 0], roll: (n % 2 ? 1 : -1) * 0.06, node: <><group position={[0, -1.4, 0]}><Rays t={t * 2} colors={[a, b]} /></group><Scared who={who} face={face} t={t} /></>};
  }
  const {nod, bob} = talk(c, 'walter'), flick = Math.max(Math.exp(-Math.max(0, t - no.start + 0.25) * 7), Math.exp(-Math.max(0, t - no.end - 0.02) * 7) * (t > no.end ? 1 : 0)), under = inside(no, 0.55);
  const face = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [no.start, 'fear'], [under, 'special']]);
  return {
    sky: '#141a48', ambient: ['#8f95ff', 0.35 + flick * 1.6], sun: ['#c9d2ff', 0.3 + flick * 3, [-4, 8, 7]], fill: ['#ffc07a', 3.2, [0, 0.4, 4.2]], camera: [mix(0.8, 0, go(t, GASP.length * GAP, end)), 2.1, mix(9.6, 7.6, go(t, GASP.length * GAP, end))], look: [0, 1.9, 0], roll: mix(0.05, 0, go(t, 0.8, end)),
    node: <>
      <Desk />
      <group position={[0, bob * 0.3, 0.2]} rotation={[0, 0, nod * 0.3 + Math.sin(t * 47) * 0.004]} scale={0.8}>
        <Laptop face={face} faceScale={0.95} faceAtY={230} limbs={{left: {to: [-1.75, 1.35 + Math.sin(t * 5) * 0.05, 1.5], bend: [-0.45, -0.1, 0], turn: 0.5}, right: {to: [1.75, 1.35 + Math.cos(t * 5) * 0.05, 1.5], bend: [0.45, -0.1, 0], turn: -0.5}}} />
      </group>
    </>,
    over: <div style={{position: 'absolute', inset: 0, background: '#e8ecff', opacity: flick * 0.45}} />,
  };
};

/** Кухонный молоток вместо судейского. Ручка идёт вдоль x, боёк на конце. */
/** Дерево: волокна вдоль доски, пара сучков. ring: торец с годовыми кольцами. */
const grain = (w: number, h: number, base: string, dark: string, ring = false) => {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d')!; c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = dark; c.lineCap = 'round';
  if (ring) for (let r = 12; r < w * 0.5; r += 17) { c.globalAlpha = 0.75; c.lineWidth = 4 + random(`r${r}`) * 4; c.beginPath(); c.ellipse(w / 2 + 6, h / 2 - 4, r, r * 0.94, 0.4, 0, 7); c.stroke(); }
  else for (let i = 0; i < 17; i++) {
    const x = (i + 0.5) * w / 17 + (random(`g${i}`) - 0.5) * 9, a = 5 + random(`a${i}`) * 7; c.globalAlpha = 0.35 + random(`o${i}`) * 0.4; c.lineWidth = 2.5 + random(`w${i}`) * 5;
    c.beginPath(); for (let y = -10; y <= h + 10; y += 10) c.lineTo(x + Math.sin(y / h * 5 + i * 0.5) * a, y); c.stroke();
  }
  const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; return map;
};
const turned = (points: [number, number][], grow = 0) => points.map(([r, y], i) => new Vector2(r ? r + grow : 0, y + (i < 2 ? -grow : i > points.length - 3 ? grow : 0)));
/** Точёные детали молотка: радиус и высота. */
const HEAD: [number, number][] = [[0, -0.6], [0.35, -0.6], [0.4, -0.55], [0.4, -0.4], [0.33, -0.34], [0.31, 0], [0.33, 0.34], [0.4, 0.4], [0.4, 0.55], [0.35, 0.6], [0, 0.6]];
const GRIP: [number, number][] = [[0, -0.52], [0.09, -0.52], [0.145, -0.45], [0.145, -0.38], [0.1, -0.3], [0.115, 0], [0.085, 0.5], [0.1, 0.72], [0.1, 0.9]];
/** Судейский молоток. Рукоять лежит вдоль x, кулак в нуле, пальцы обхватывают её спереди. */
export const Mallet = () => {
  const [side, end, stick] = useMemo(() => [grain(512, 256, '#c67a3e', '#7f4220'), grain(256, 256, '#dc9a5a', '#94552a', true), grain(128, 512, '#d99a5c', '#9a5c30')], []);
  return (
    <group>
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow><latheGeometry args={[turned(GRIP), 28]} /><meshStandardMaterial map={stick} roughness={0.45} /></mesh>
        <mesh><latheGeometry args={[turned(GRIP, LINE), 28]} /><meshBasicMaterial color={INK} side={1} /></mesh>
      </group>
      <group position={[-1.12, 0, 0]}>
        <mesh castShadow rotation={[0, 1, 0]}><latheGeometry args={[turned(HEAD), 44]} /><meshStandardMaterial map={side} roughness={0.4} /></mesh>
        <mesh><latheGeometry args={[turned(HEAD, LINE), 44]} /><meshBasicMaterial color={INK} side={1} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, s * 0.603, 0]} rotation={[-s * Math.PI / 2, 0, 0]}><circleGeometry args={[0.345, 40]} /><meshStandardMaterial map={end} roughness={0.5} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={s} position={[0, s * 0.2, 0]} castShadow><cylinderGeometry args={[0.345, 0.345, 0.1, 44]} /><meshStandardMaterial color="#ffcf4a" roughness={0.25} metalness={0.2} emissive="#b87400" emissiveIntensity={0.25} /></mesh>)}
        {[-0.26, -0.14, 0.14, 0.26].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.338, 0.016, 8, 44]} /><meshBasicMaterial color={INK} /></mesh>)}
      </group>
      {[-0.21, -0.07, 0.07, 0.21].map((x, i) => <Blob key={x} at={[x, -0.015, 0.1]} scale={[0.075, i === 3 ? 0.15 : 0.175, 0.095]} color="#fff" />)}
    </group>
  );
};

/** 15. Приговор. */
const verdict = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [clean] = scene.lines, {nod} = talk(c, 'frida'), A = 0.22, B = clean.end + 0.06, near = (h: number) => Math.exp(-Math.abs(t - h) * (t < h ? 13 : 7)), down = Math.max(near(A), near(B)), hit = ring(t, A, 26, 8) + ring(t, B, 26, 8);
  const hand: V3 = [mix(1.42, 1.32, down), mix(2.6, 2.2, down), 1.75], swing = mix(-1.5, 0, down);
  return {
    ...NIGHTISH, ambient: ['#d9ccff', 0.95], fill: ['#ffd9b0', 2.4, [-2, 5, 6]], camera: [mix(-0.4, 0.15, go(t, 0, end)), 3.5, mix(10.7, 10.1, go(t, 0, end))], look: [0.34, 2.95, 0], roll: hit * 0.02,
    node: <>
      <Galley bare pane={0.85} />
      <group rotation={[nod * 0.4, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'special'], [clean.start, 'calm'], [B, 'sarcasm']], {look: [0, 0.35]})} left={HIPS(1.75, 1.75).left} right={{to: hand, bend: [0.5, -0.1, 0.1], hand: 'fist', turn: swing}} /></group>
      <group position={[hand[0], hand[1], hand[2] + 0.2]} rotation={[0, 0, swing]} scale={0.78}><Mallet /></group>
      <Box size={[3.6, 1.45, 1.2]} radius={0.08} color="#a8683c" at={[0, 0.72, 2.25]} outline={LINE} /><Box size={[3.9, 0.2, 1.45]} radius={0.07} color="#c98a55" at={[0, 1.5, 2.25]} outline={LINE} />
      <Cylinder top={0.5} h={0.16} color="#7d4a2c" at={[0.45, 1.68, 2.1]} />
      {[A, B].map((h) => <Burst key={h} t={t} from={h} at={[0.45, 1.8, 2.6]} color={['#fff', '#ffd23f']} n={12} size={0.06} speed={0.7} seed={`v${h}`} />)}
    </>,
    over: t > B ? <Shout t={t} at={B} lines={['LAST', 'CHANCE']} top={140} size={130} /> : undefined,
  };
};

/** Пространство под диваном. */
export const Below = ({t, springs = [-1.75, -0.65, 0.6, 1.7], children}: {t: number; springs?: number[]; children: ReactNode}) => <>
  <mesh position={[0, 3, -4]}><planeGeometry args={[24, 14]} /><meshStandardMaterial color="#171a45" roughness={1} /></mesh>
  {Array.from({length: 36}, (_, i) => <Box key={i} size={[3.9, 0.1, 0.9]} radius={0.03} color={['#6e5a86', '#65527e', '#76628e'][i % 3]} at={[(i % 3 - 1) * 4 + (Math.floor(i / 3) % 2) * 1.6 - 0.8, -0.05, Math.floor(i / 3) * 0.94 - 3.6]} />)}
  <Box size={[12, 4, 6]} radius={0.2} color="#2b3680" at={[0, 5.3, -1.2]} outline={LINE} />
  {springs.map((x, k) => <Tube key={x} points={Array.from({length: 33}, (_, i): V3 => [x + Math.cos(i * 0.8) * 0.2, 3.35 - i * (0.021 + (k % 2) * 0.005), 0.3 + Math.sin(i * 0.8) * 0.2])} radius={0.025} color="#aeb6e8" outline={0.015} steps={110} />)}
  {[[-2.1, -1.5, 0.34], [-0.6, -2.3, 0.3], [2.1, -1.9, 0.3]].map(([x, z, r], i) => <group key={x} position={[x + Math.sin(t * 1.5 + i) * 0.05, r * 0.85, z]}>{[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.26) * r * 0.55, Math.sin(k * 2.3) * r * 0.25, Math.sin(k * 1.26) * r * 0.5]}><sphereGeometry args={[r * 0.62, 14, 10]} /><meshStandardMaterial color="#a7a3c4" roughness={1} /></mesh>)}</group>)}
  {children}
</>;
export const DEEP = {sky: '#0a0c26', ambient: ['#8f95ff', 0.5] as [string, number], sun: ['#a9b8ff', 0.45, [-3, 5, 8]] as [string, number, V3]};
/** Фара: светлое пятно на полу и конус к нему. */
export const Lamp = ({x, z, to}: {x: number; z: number; to: number}) => <>
  <mesh position={[to, 0.02, z + 1.55]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.05, 0.75, 1]}><circleGeometry args={[1, 40]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.42} depthWrite={false} toneMapped={false} /></mesh>
  <pointLight position={[mix(x, to, 0.6), 1.5, z + 2.2]} intensity={9} distance={5} color="#ffe9a8" />
</>;

/** 16. Крошка, монетка, крошка... носок? */
const under = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [a, b, d, sock] = scene.lines, spots = [-1.0, 0.95, -0.55, 0.7], eat = [a.end, b.end, d.end];
  const x = keys(t, [[0, 0], [a.start - 0.35, 0], [a.start - 0.05, spots[0]], [a.end, spots[0]], [b.start, spots[1]], [b.end, spots[1]], [d.start, spots[2]], [d.end + 0.1, spots[2]], [sock.start - 0.25, spots[3] - 1.3]]), {bob} = talk(c, 'kevin'), found = go(t, sock.start - 0.4, sock.start - 0.1), z = mix(-2.6, 0.2, go(t, 0, a.start - 0.1));
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [a.start - 0.1, 'special'], [sock.start - 0.3, 'surprise']], {look: [clamp((found ? 0.9 : 0), 0, 1), 0.75]});
  const near = (i: number) => t < eat[i] ? 1 : 0;
  return {
    ...DEEP, camera: [x * 0.2, 2.0, mix(9.4, 8.2, found)], look: [x * 0.3 + found * 0.45, 1.25, 0], roll: Math.sin(t * 6) * 0.012,
    node: <Below t={t}>
      <Lamp x={x} z={z} to={mix(x, spots[3] + 0.1, found)} />
      <group position={[x, 0.05 + bob * 0.5, z]} rotation={[0, found * 0.3, Math.sin(t * 11) * 0.02]} scale={0.66}><Vacuum face={face} spin={t * 14} light="#fff27a" limbs={found > 0.5 ? {left: {to: [-1.6, 0.6, 1.1], bend: [-0.4, 0, 0]}, right: {to: [1.6, 0.9, 1.3], bend: [0.3, -0.2, 0], hand: 'point', turn: -1.3}} : {left: {to: [-1.85, 1.3, 0.9], bend: [-0.3, -0.3, 0], turn: 0.4}, right: {to: [1.85, 1.3, 0.9], bend: [0.3, -0.3, 0], turn: -0.4}}} /></group>
      {near(0) > 0 && <Crumb at={[spots[0], 0.14, 1.75]} size={1.5} seed={1} />}
      {near(1) > 0 && <group position={[spots[1], 0.36, 1.75]} rotation={[0, t * 4, 0]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.08, 36]} /><meshStandardMaterial color="#ffd23f" roughness={0.3} emissive="#ffb300" emissiveIntensity={0.25} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.36, 0.13, 36]} /><meshBasicMaterial color={INK} side={1} /></mesh></group>}
      {near(2) > 0 && t > b.start && <Crumb at={[spots[2], 0.14, 1.75]} size={1.5} seed={3} />}
      {eat.map((h, i) => <Burst key={i} t={t} from={h} at={[spots[i], 0.4, 2]} color={i === 1 ? ['#ffd23f', '#fff6c8'] : ['#ffe0a0', '#b8692c']} n={12} size={0.06} speed={0.6} seed={`u${i}`} />)}
      {t > d.end && <group position={[spots[3] + 0.15, 0.05, 1.5]} rotation={[0, -0.2, 0.06]} scale={0.78 * pop(t, d.end, 2)}><Sock at={[0, 0.28, 0]} size={0.98} /></group>}
      {found > 0 && <Icon name="star" color="#fff" at={[1.7, 1.35, 2]} size={0.4 * Math.abs(Math.sin(t * 5))} turn={t} />}
    </Below>,
  };
};

/** 17. Ванда чует носок через всю квартиру. */
const wanda = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [put] = scene.lines, w = words(c, put), WAKE = 0.28, punch = w.reduce((s, x) => s + go(t, x - 0.03, x + 0.07, Easing.out(Easing.quad)), 0), kick = w.reduce((s, x) => s + ring(t, x, 34, 9), 0);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'fear'], [put.start - 0.12, 'anger']], {blink: t < WAKE ? 1 - go(t, WAKE - 0.07, WAKE) : 0, look: t > put.start - 0.12 ? [0, 0] : undefined}), on = t > WAKE ? 1 : 0;
  return {
    sky: '#170f28', ambient: ['#b39cff', mix(0.25, 0.7, on)], sun: ['#ffe2a8', 0.45, [0.5, 2.6, 9]], fill: [t > put.start ? '#ff5a4a' : '#ffe08a', mix(0.4, 3.2, on), [0, 4.5, 4]], camera: [0, 2.3, 9.8 - on * 0.5 - punch * 1.05], look: [0, mix(1.9, 2.15, clamp(punch / 3)), 0], roll: kick * 0.03,
    node: <>
      <Laundry blinds={0.35 * on} />
      <group position={[Math.sin(t * 60) * 0.015 * (t > put.start ? 1 : 0), 0, 0]} scale={0.66}><Washer face={face} spin={t > put.start ? t * 9 : t} load={3} limbs={t > put.start - 0.1 ? {left: HIPS(1.9, 1.1).left, right: {to: [0.95, 1.5, 2.3], bend: [0.8, -0.2, 0.2], hand: 'point', turn: -0.3}} : {left: {to: [-1.75, 0.5, 0.6], bend: [-0.35, 0, 0]}, right: {to: [1.75, 0.5, 0.6], bend: [0.35, 0, 0]}}}><Hat tilt={-0.06} /></Washer></group>
      <Rising t={t < WAKE ? t : 9} from={-0.6} at={[1.2, 2.9, 1]} name="z" color="#d9ccff" n={3} size={0.5} spread={0.6} />
    </>,
  };
};

/** 18. В темноте кто-то проснулся. */
const eyes = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [movieOver] = scene.lines, OPEN = 0.95, CUT = end - 2.5, LIGHT = CUT - 0.42, open = go(t, OPEN, OPEN + 0.5), turn = go(t, LIGHT - 0.1, LIGHT + 0.08), down = go(t, 0.15, 0.6);
  const remy = faceAt(scene, 'remy', t, fps, [[0, 'calm'], [LIGHT, 'special']], {look: t < LIGHT ? [0.1, 0.25] : undefined, blink: Math.max(1 - open, 1 - clamp(Math.abs(t - OPEN - 0.72) / 0.13))});
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'fear'], [OPEN + 0.25, 'surprise'], [movieOver.start, 'fear']], {look: t < OPEN + 0.25 ? [0.3, 0.8] : [0.95, -0.45], blink: 0});
  if (t >= CUT) return {...DEEP, sky: '#000', ambient: ['#000', 0], camera: [0, 0, 10], look: [0, 0, 0], node: <></>, over: <div style={{position: 'absolute', inset: 0, background: '#05040f'}}><Shout t={t} at={CUT + 0.12} lines={['WHO IS', 'UNDER', 'THE SOFA?']} top={640} size={150} /></div>};
  return {
    ...DEEP, ambient: ['#8f95ff', 0.42], camera: [mix(0, 0.35, go(t, 0, CUT)), 2.3, mix(8.9, 8.1, go(t, 0, CUT))], look: [0.2, 1.6, 0], roll: 0.02,
    node: <Below t={t} springs={[-1.75, -0.8]}>
      <Lamp x={-0.6} z={0.5} to={mix(-0.5, 0.2, turn)} />
      <group position={[-0.65 + Math.sin(t * 50) * 0.012 * open, 0.05, 0.6]} rotation={[0, turn * 0.5, 0]} scale={0.62}><Vacuum face={face} light="#fff27a" limbs={{left: {to: [-1.3, 0.9, 1.3], bend: [-0.5, -0.2, 0]}, right: {to: [1.7, mix(1.5, 0.75, down), 1.3], bend: [0.3, -0.2, 0], hand: 'fist'}}} /></group>
      <group position={[0.55, mix(0.7, 0.1, down), 1.75]} rotation={[0, -0.2, mix(0.3, 0.06, down)]} scale={0.8}><Sock at={[0, 0.28, 0]} size={0.98} /></group>
      {/* глаза: рот скрыт темнотой */}
      {t > OPEN && <Decal w={3.0} h={2.2} px={[750, 550]} at={[0.68, 2.3, -1.4]} draw={(x) => { x.beginPath(); x.rect(0, 0, 750, 420); x.clip(); x.translate(375, 308); x.scale(1.7, 1.7); drawFace(x, 'remy', remy, turn > 0.5 ? '#5b5690' : '#343a80', '#07081c'); }} />}
      {turn > 0 && <mesh position={[0.68, 2.08, -1.6]} scale={[1.45, 1.0, 1]}><circleGeometry args={[1, 48]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.3 * turn} depthWrite={false} toneMapped={false} /></mesh>}
    </Below>,
  };
};

/** Фрида берёт решение на себя: удар молотком. */
const decide = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [mine] = scene.lines, {nod} = talk(c, 'frida'), A = mine.end + 0.24, down = Math.exp(-Math.abs(t - A) * (t < A ? 13 : 7)), hit = ring(t, A, 26, 8), k = go(t, 0, end);
  const hand: V3 = [mix(1.42, 1.32, down), mix(2.6, 2.2, down), 1.75], swing = mix(-1.5, 0, down);
  return {
    ...NIGHTISH, ambient: ['#c4baff', 0.8], fill: ['#ffd9b0', 2.4, [-2, 5, 6]], camera: [mix(0.9, 0.2, k), 2.6, mix(11, 9.9, k)], look: [0.34, 3.05, 0], roll: mix(0.05, 0.02, k) + hit * 0.03,
    node: <>
      <Galley bare pane={0.85} />
      <group position={[-0.3, 0, 0]} rotation={[nod * 0.4, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'sarcasm'], [mine.start - 0.1, 'special']], {look: [0, 0]})} left={HIPS(1.75, 1.75).left} right={{to: [hand[0] + 0.3, hand[1], hand[2]], bend: [0.5, -0.1, 0.1], hand: 'fist', turn: swing}} /></group>
      <group position={[hand[0], hand[1], hand[2] + 0.2]} rotation={[0, 0, swing]} scale={0.78}><Mallet /></group>
      <Box size={[3.6, 1.45, 1.2]} radius={0.08} color="#a8683c" at={[0, 0.72, 2.25]} outline={LINE} /><Box size={[3.9, 0.2, 1.45]} radius={0.07} color="#c98a55" at={[0, 1.5, 2.25]} outline={LINE} /><Cylinder top={0.5} h={0.16} color="#7d4a2c" at={[0.45, 1.68, 2.1]} />
      <Burst t={t} from={A} at={[0.45, 1.8, 2.6]} color={['#fff', '#ffd23f']} n={12} size={0.06} speed={0.7} seed="decide" />
    </>,
  };
};

/** Начало второй части: Кевин сам пересказывает, что случилось. */
const recap = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi, human, box] = scene.lines, {nod, bob} = talk(c, 'kevin'), sad = t > box.start - 0.1, k = go(t, 0, end), wave = t < human.start - 0.1;
  return {
    ...NIGHTISH, ambient: ['#c4c0ff', 0.85], fill: ['#ffe0b8', 2, [-2, 4, 6]], camera: [mix(-0.5, 0.1, k), 3.2, mix(11.4, 10.2, k)], look: [0, 1.7, 0],
    node: <>
      <Galley bare /><Beam from={[-1.5, 8, 0]} at={[-0.4, 0, 1.9]} r={1.6} power={0.7} />
      <group position={[0.75, 0, -0.9]} rotation={[0, -0.16, 0]} scale={0.92}><Carton open={0} /></group>
      <group position={[-0.4, 0.08 + bob, 1.9]} rotation={[nod * 0.5, 0, 0]} scale={0.66}><Vacuum face={faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [human.start, 'calm'], [box.start - 0.1, 'fear']], {look: t > box.start + 0.2 && t < box.end - 0.1 ? [0.7, 0.4] : [0, 0]})} spin={t * 2} limbs={{left: {to: [-1.8, 0.7, 0.9], bend: [-0.3, -0.2, 0]}, right: wave ? {to: [1.75 + Math.sin(t * 13) * 0.15, 2.0, 0.8], bend: [0.35, -0.3, 0], turn: Math.sin(t * 13) * 0.3} : sad ? {to: [1.5, 2.1, 0.6], bend: [0.45, -0.1, 0], hand: 'point'} : {to: [1.85, 1.0, 0.9], bend: [0.3, -0.2, 0]}}} /></group>
    </>,
  };
};

const SCENES = {hi, psst, beep, charge, otis, one, two, wrote, phil, box, dark, can, map, gasp, verdict, under, wanda, eyes, decide, recap};
export const RULES = series('rules', SCENES, {hi: 0.4, beep: 0.5, charge: 0.7, otis: 0.8, one: 1.25, two: 0.4, wrote: 0.9, dark: 1.1, can: 1, map: 1.25, gasp: 0.6, verdict: 0.8, under: 0.5, eyes: 0.5, decide: 0.9, recap: 0.9});
