/** Ролик-знакомство со всеми: хозяин ушёл, и квартира ожила. Номера эмоций взяты из сценария. */
import type {ReactNode} from 'react';
import {Easing, random} from 'remotion';
import {Blob, Box, Decal, INK, LINE, Phone, Toaster, Tube, type Arm} from './Hero';
import {Rings} from './bella';
import {Crumple, Jeans, Sock, Towel} from './cloth';
import {heat, rage, Room, Steam, zen} from './dolores';
import {LOOKS, type FaceState, type HeroName} from './faces';
import {Fridge, Galley} from './frida';
import {Hung} from './greta';
import {Burst, Icon, inside, Rising, series, Smoke, talk} from './kit';
import {cheer, Crumb, Living, Vacuum} from './kevin';
import {Counter, Lasagna, Rays} from './mike';
import {Alarm, Laptop, Microwave, Router, Washer} from './models';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {Detector, Kettle, Lift, Mirror, Treadmill} from './newcomers';
import {Landing, lobby, Neighbor, WALL} from './otis';
import {Bedroom, Cylinder, Kitchen, Window} from './rooms';
import {blinkLights, Living as Lounge, movie} from './rowan';
import {DAY, NIGHT, type Context, type Staged} from './shots';
import {panic, Waves} from './steve';
import {Slice} from './tony';
import {groom} from './vincent';
import {Desk} from './walter';
import {Hat, Laundry} from './wanda';

type Pair = {left: Arm; right: Arm};
type Moods = Parameters<typeof faceAt>[4];

/** Крупная подпись с именем: наклейка у верхнего края, ниже кнопок приложения. until: когда улетает, чтобы открыть место. */
const Tag = ({t, at, until = 99, name, what, color, turn = -3}: {t: number; at: number; until?: number; name: string; what: string; color: string; turn?: number}) => (
  <div style={{position: 'absolute', top: 175, width: '100%', display: 'flex', justifyContent: 'center', fontFamily: 'Rubik', fontWeight: 800, transform: `translateY(${-700 * go(t, until, until + 0.2, Easing.in(Easing.quad))}px) scale(${pop(t, at, 1.4)}) rotate(${turn}deg)`, opacity: t > at ? 1 : 0}}>
    <div style={{background: color, border: `10px solid ${INK}`, borderRadius: 44, padding: '10px 48px 20px', textAlign: 'center', boxShadow: `0 14px 0 ${INK}`}}>
      <div style={{fontSize: 150, lineHeight: 1, color: '#fff', WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 4}}>{name}</div>
      <div style={{fontSize: 52, lineHeight: 1.1, color: INK}}>{what}</div>
    </div>
  </div>
);
/** Вопрос или пояснение большими буквами. */
const Shout = ({t, at, lines, top, size = 118}: {t: number; at: number; lines: string[]; top: number; size?: number}) => t < at ? null : (
  <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 800, fontSize: size, lineHeight: 1.08, color: '#ffd23f', transform: `scale(${pop(t, at, 1.3)}) rotate(-2deg)`, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill'}}>
    {lines.map((line, i) => <div key={line} style={{color: i === lines.length - 1 ? '#ffd23f' : '#fff'}}>{line}</div>)}
  </div>
);
/** Рывок камеры в начале сцены: она перелетает из комнаты в комнату. */
const whip = (t: number, side: 1 | -1 = 1) => side * 2.4 * (1 - go(t, 0, 0.24, Easing.out(Easing.cubic)));

const SHOE = '#ffd23f', DENIM = '#3f6fd1';
/** Ноги хозяина до пояса, остальное выше кадра. Идут вдоль z. walk: фаза шага. */
const Legs = ({walk = 0, moving = 1, jump = 0}: {walk?: number; moving?: number; jump?: number}) => (
  <group position={[0, jump, 0]}>
    {[-1, 1].map((s) => {
      const a = walk + (s > 0 ? Math.PI : 0), z = Math.cos(a) * 0.75 * moving, y = Math.max(0, Math.sin(a)) * 0.45 * moving;
      return (
        <group key={s}>
          <Tube points={[[s * 0.62, 10, 0], [s * 0.7, 4.6, 0.12 + z * 0.35], [s * 0.72, 1.15 + y, z]]} radius={0.56} color={DENIM} steps={30} />
          <group position={[s * 0.72, y, z]}>
            <Cylinder top={0.3} h={0.6} color="#fff" at={[0, 0.72, 0]} />
            <Cylinder top={0.64} bottom={0.66} h={0.38} color="#6d97ea" at={[0, 1.2, 0]} />
            <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.68, 0.7, 0.45, 28]} /><meshBasicMaterial color={INK} side={1} /></mesh>
            <Blob at={[0, 0.42, 0.05]} scale={[0.46, 0.4, 0.55]} color={SHOE} /><Blob at={[0, 0.34, 0.62]} scale={[0.45, 0.3, 0.62]} color={SHOE} />
            <Box size={[0.98, 0.2, 1.95]} radius={0.09} color="#fff" at={[0, 0.12, 0.38]} outline={LINE} />
            {[0, 1, 2].map((i) => <Tube key={i} points={[[-0.2, 0.7 - i * 0.05, 0.42 + i * 0.17], [0, 0.76 - i * 0.05, 0.45 + i * 0.17], [0.2, 0.7 - i * 0.05, 0.42 + i * 0.17]]} radius={0.035} color="#fff" outline={0.015} />)}
          </group>
        </group>
      );
    })}
  </group>
);

/** Прихожая глазами вещей: дверь такая высокая, что верх не виден. open: дверь открывается внутрь; x: где она стоит. */
const Hall = ({open = 0, x = 0, front = true, children}: {open?: number; x?: number; front?: boolean; children?: ReactNode}) => {
  const W = 4.2, H = 10.4, wall = '#f0c987';
  return (
    <group>
      {front ? <>
        <mesh position={[x - W / 2 - 10, 6, -4]} receiveShadow><planeGeometry args={[20, 24]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>
        <mesh position={[x + W / 2 + 10, 6, -4]} receiveShadow><planeGeometry args={[20, 24]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>
        <mesh position={[x, H + 5, -4]}><planeGeometry args={[W, 10]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>
        {/* площадка за дверью */}
        <mesh position={[x, 6, -8]}><planeGeometry args={[16, 20]} /><meshStandardMaterial color="#fff0c4" emissive="#ffe6a8" emissiveIntensity={0.5} /></mesh>
        <Box size={[12, 0.1, 5]} color="#b9c4d8" at={[x, -0.06, -6.6]} />
        {[-1, 1].map((s) => <Box key={s} size={[0.4, H, 0.4]} radius={0.06} color="#fff4e4" at={[x + s * (W / 2 + 0.2), H / 2, -3.95]} outline={LINE} />)}
        <group position={[x - W / 2, 0, -3.95]} rotation={[0, -open * 1.62, 0]}>
          <Box size={[W, H, 0.24]} radius={0.05} color="#d2553c" at={[W / 2, H / 2, 0]} outline={LINE} />
          {[2.3, 6.6].map((y) => <Box key={y} size={[W - 1.3, 3.2, 0.1]} radius={0.04} color="#e26a4e" at={[W / 2, y, 0.12]} outline={0.025} />)}
          <Box size={[0.24, 0.9, 0.08]} radius={0.03} color="#ffd23f" at={[W - 0.38, 4.45, 0.16]} outline={0.025} />
          <Tube points={[[W - 0.38, 4.6, 0.2], [W - 0.38, 4.6, 0.42], [W - 0.95, 4.6, 0.42]]} radius={0.09} color="#ffd23f" round />
        </group>
      </> : <mesh position={[0, 6, -4]} receiveShadow><planeGeometry args={[40, 24]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>}
      {(front ? [-12.5, 12.5] : [0]).map((k) => <Box key={k} size={[front ? 20 : 40, 0.6, 0.2]} radius={0.03} color="#fff4e4" at={[x + k, 0.3, -3.9]} />)}
      {Array.from({length: 72}, (_, i) => { const row = i % 12, k = Math.floor(i / 12); return <Box key={i} size={[3.94, 0.1, 0.96]} radius={0.03} color={['#b9774a', '#c28252', '#ad6c42'][Math.floor(random(`ha${i}`) * 3)]} at={[(k - 2.5) * 4 + (row % 2) * 2 - 1, -0.05, row - 3.4]} rough={0.5} />; })}
      {children}
    </group>
  );
};
const Mat = ({x = 0}: {x?: number}) => <group position={[x, 0.05, -1.9]}><Box size={[3.4, 0.08, 1.7]} radius={0.03} color="#4f9a78" outline={0.03} /><Decal w={3} h={1.3} px={[480, 208]} at={[0, 0.05, 0]} turn={[-Math.PI / 2, 0, 0]} draw={(c) => { c.fillStyle = '#dff7e8'; c.font = '800 120px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOME', 240, 112); }} /></group>;

/** 1. Дверь захлопнулась, Белла распахивает глаза. */
const bella = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [gone, me] = scene.lines, CUT = 1.5, SLAM = 1.2;
  if (t < CUT) {
    const shut = go(t, 0.72, SLAM, Easing.in(Easing.quad)), out = go(t, 0, 1, Easing.linear);
    return {
      ...DAY, sky: '#f0c987', fill: ['#ffe2a8', 1.8, [0, 5, 0]], camera: [1.1, 3, 14.5], look: [0, 3.7, -3], roll: ring(t, SLAM, 40, 7) * 0.05,
      node: <Hall open={1 - shut}><Mat />{t < SLAM && <group position={[0.1, Math.abs(Math.sin(t * 11)) * 0.1, mix(-3.4, -6.6, out)]} scale={2.35}><Neighbor kind={3} skin="#f0b48c" hair="#5b3426" style="short" walk={t * 11} lean={Math.sin(t * 11) * 0.03} /></group>}<Burst t={t} from={SLAM} at={[0, 0.4, -3.4]} color={['#fff', '#ffe9c0']} n={16} size={0.08} /></Hall>,
      over: <Shout t={t} at={-0.3} lines={['WHEN YOU', 'LEAVE HOME...']} top={1400} />,
    };
  }
  const wake = CUT + 0.25, loud = t > wake ? 1 : 0, {nod} = talk(c, 'bella'), hop = Math.abs(Math.sin(t * 8)) * 0.35 * loud, ruin = inside(me, 0.42), on = t > gone.start - 0.1 && t < gone.end + 0.05 ? 1 : 0;
  const face = faceAt(scene, 'bella', t, fps, [[0, 'surprise'], [gone.start - 0.1, 'special'], [me.start, 'joy'], [ruin, 'special'], [me.end, 'joy']], {blink: 1 - go(t, wake, wake + 0.08)});
  const up = (s: 1 | -1): Arm => ({to: [s * 1.7, 2.35 + Math.sin(t * 17 + s) * 0.15, 0.4], bend: [s * 0.35, -0.25, 0]});
  const step = (s: number): V3 => [s * 0.55, 0.12 + Math.max(0, Math.sin(t * 11) * s) * 0.32 * loud, 0.1];
  return {
    ...DAY, camera: [Math.sin(t * 2) * 0.4, 2, mix(9.2, 8.6, go(t, wake, end)) - Math.exp(-Math.max(0, t - wake) * 7) * loud], look: [0, 2.05, 0], roll: Math.sin(t * 34) * 0.012 * on + ring(t, wake, 24, 5) * 0.05,
    node: (
      <>
        <Bedroom day={1} />
        {on > 0 && <Rings t={t} at={[0, 2.2 + hop, -0.7]} />}
        <group position={[0, hop, 0.4]} rotation={[nod, 0, Math.sin(t * 8) * 0.1 * loud]} scale={0.73}>
          <Alarm face={face} t={t} ringing={on} time={8.5} limbs={loud ? {left: t > ruin ? {to: [-1.2, 0.85, 0.6], bend: [-0.7, 0.05, 0], hand: 'fist'} : up(-1), right: t > me.start && t < ruin ? {to: [0.55, 1.0, 0.85], bend: [0.95, -0.2, 0.2], hand: 'point', turn: 1.3} : up(1), feet: [step(-1), step(1)]} : {}} />
        </group>
        <Burst t={t} from={wake} at={[0, 2.4, 1]} color={['#ffd23f', '#e0402e', '#fff']} n={20} size={0.07} />
      </>
    ),
    over: <Tag t={t} at={me.start - 0.05} name="BELLA" what="the alarm clock" color="#ffc531" />,
  };
};

/** Кровать: одеяло на высоте 0, сзади подушки и окно. */
const Bed = () => (
  <group>
    <mesh position={[0, 3, -7]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color="#ffcf9e" roughness={1} /></mesh>
    <Window day={1} at={[1.7, 5.2, -6.8]} />
    <Box size={[9, 4.6, 0.5]} radius={0.3} color="#8a5a44" at={[0, 0.6, -3.6]} outline={LINE} />
    <Box size={[14, 1.6, 9]} radius={0.4} color="#6f9bf0" at={[0, -0.8, 0.6]} />
    {[-2.4, -0.8, 0.9, 2.5].map((x, i) => <Tube key={x} points={[[x, -0.02, 4.6], [x + 0.3, 0.02, 2.5], [x - 0.15 + i * 0.1, -0.02, 0.2]]} radius={0.09} color="#84adf7" outline={0} />)}
    <Box size={[12, 0.5, 1.5]} radius={0.22} color="#fff4e6" at={[0, 0, -0.9]} outline={LINE} />
    {[-1.75, 1.75].map((x) => <Box key={x} size={[3.4, 1.9, 0.95]} radius={0.44} color="#fff" at={[x, 0.95, -1.75]} turn={[-0.32, 0, x * 0.02]} outline={LINE} />)}
  </group>
);

/** 2. Забытый телефон на кровати, один процент. */
const phil = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, die] = scene.lines, one = inside(me, 0.55), {nod} = talk(c, 'phil'), swoon = go(t, inside(die, 0.45), die.end + 0.1, Easing.in(Easing.quad));
  const face = faceAt(scene, 'phil', t, fps, [[0, 'fear'], [me.start, 'surprise'], [one, 'fear'], [die.start - 0.1, 'special']]);
  const brow: Arm = {to: [0.35, 2.75, 0.55], bend: [0.95, 0.3, 0.2], turn: 0.9};
  return {
    ...DAY, ambient: ['#ffe6da', 1.3], fill: ['#ff4d63', 2 + Math.sin(t * 9) * 1.2, [-3, 2, 4]], camera: [mix(-1.3, 0.3, go(t, 0, end)) + whip(t), 2.6, mix(9.4, 8, go(t, 0, end))], look: [whip(t), 1.75, 0], roll: mix(0.04, -0.03, go(t, 0, end)),
    node: (
      <>
        <Bed />
        <group position={[0, 0.14 + Math.sin(t * 31) * 0.01, 0.55]} rotation={[-0.16 - swoon * 0.1, 0, swoon * 0.42 + nod]} scale={0.84}>
          <Phone face={face} screen={{percent: 1, color: '#58a9b5', dim: swoon * 0.35, blink: t % 0.5 > 0.32}} glow={0.4} limbs={t > die.start - 0.1 ? {left: {to: [-1.45, 0.5 + swoon * 0.3, 0.5], bend: [-0.2, 0, 0]}, right: brow} : t > one ? {left: {to: [-1.15, 2.2 + Math.sin(t * 25) * 0.08, 0.5], bend: [-0.5, -0.2, 0]}, right: {to: [0.55, 2.55 + Math.sin(t * 9) * 0.05, 0.6], bend: [0.95, 0, 0.1], hand: 'point', turn: 0.5}} : {left: {to: [-1.3, 0.7, 0.4], bend: [-0.3, 0, 0]}, right: {to: [1.6, 2.1 + Math.sin(t * 14) * 0.12, 0.5], bend: [0.3, -0.3, 0]}}} />
        </group>
        {[0, 1].map((i) => { const k = (t * 1.3 + i / 2) % 1; return <Icon key={i} name="sweat" color="#8fe3ff" at={[1.15 + k * 0.5, 2.6 + Math.sin(k * 3.1) * 0.5, 1]} size={0.36} opacity={1 - k} turn={-0.6} />; })}
      </>
    ),
    over: <Tag t={t} at={me.start} name="PHIL" what="the phone" color="#38c6c0" turn={2} />,
  };
};

/** 3. Фрида показывает на себе: открыл, посмотрел, ушёл. */
const frida = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [you, saw] = scene.lines, a = inside(you, 0.3), b = inside(you, 0.86), door = 0.75 * go(t, a, a + 0.25) * (1 - go(t, b, b + 0.16, Easing.in(Easing.quad))), jolt = ring(t, b + 0.16, 26, 7), near = go(t, saw.start - 0.15, saw.start + 0.2);
  const face = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [you.start, 'sarcasm'], [b, 'tired'], [saw.start - 0.1, 'sarcasm']], {look: t > saw.start - 0.1 ? [0, 0] : undefined});
  return {
    sky: '#ffb98a', ambient: ['#dcecff', 1.25], sun: ['#e6f3ff', 2, [5, 9, 7]], fill: ['#7ad7ff', 1.8 + door * 3, [-2, 4, 6]], camera: [mix(1.3, 0, go(t, 0, end)) + whip(t, -1), 3, mix(11.4, 10.6, go(t, 0, b)) - near * 1.1], look: [whip(t, -1), mix(3.15, 3.45, near), 0], roll: jolt * 0.025,
    node: (
      <>
        <Galley day={1} hour={8.5} pane={0.85} />
        <group rotation={[near * 0.05, 0, jolt * 0.03]}>
          <Fridge face={face} door={door} inside={<><Cylinder top={0.3} h={0.6} color="#ffd23f" at={[0.5, 2.75, 0]} /><Blob at={[-0.4, 2.62, 0]} scale={[0.24, 0.17, 0.17]} color="#fff06a" /><Cylinder top={0.42} h={0.45} color="#e8716a" at={[0.3, 1.72, 0]} /></>}
            left={{to: [-1.75, 1.75, 0.9], bend: [-0.55, 0, 0.1], hand: 'fist'}} right={near > 0.3 ? {to: [1.05, 2.55 + Math.sin(t * 8) * 0.04, 1.9], bend: [0.6, -0.25, 0], hand: 'point', turn: 0.15} : {to: [1.75, 1.75, 0.9], bend: [0.55, 0, 0.1], hand: 'fist'}} />
        </group>
        <Smoke t={t} at={[0.5, 1.2, 1.7]} color="#e6fbff" power={door * 1.1} n={8} spread={1.8} />
      </>
    ),
    over: <Tag t={t} at={you.start} name="FRIDA" what="the fridge" color="#9adcfa" />,
  };
};

/** Луна, которая оказывается тостом. */
const MoonToast = ({t, at, flip}: {t: number; at: number; flip: number}) => {
  const k = go(t, flip, flip + 0.35), a = k * Math.PI;
  return t > at && (
    <group position={[0.1, 3.75 + Math.sin(t * 3) * 0.06, 0.1]} rotation={[0, a, 0.08]} scale={pop(t, at)}>
      {k < 0.5 ? <group>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.85, 0.85, 0.2, 48]} /><meshStandardMaterial color="#fff1b8" emissive="#ffe58a" emissiveIntensity={0.45} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.89, 0.89, 0.27, 48]} /><meshBasicMaterial color={INK} side={1} /></mesh>
        {[[-0.3, 0.25, 0.2], [0.32, 0.38, 0.12], [0.18, -0.25, 0.25], [-0.42, -0.32, 0.12]].map(([x, y, r]) => <mesh key={x} position={[x, y, 0.105]}><circleGeometry args={[r, 28]} /><meshBasicMaterial color="#e3c777" /></mesh>)}
      </group> : <group rotation={[0, Math.PI, 0]}><Slice at={[0, 0, 0]} size={1.1} /></group>}
    </group>
  );
};

/** 4. Тони знает всё. */
const tony = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, moon] = scene.lines, {nod, bob} = talk(c, 'tony'), POP = 0.08, big = inside(moon, 0.49), know = inside(me, 0.35);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'surprise'], [me.start, 'sarcasm'], [know, 'special'], [moon.start, 'calm'], [big, 'special']], {look: t > moon.start && t < big ? [0.1, -0.9] : undefined});
  const hop = Math.sin(clamp((t - POP) / 0.5) * Math.PI);
  return {
    ...DAY, sky: '#2f8f8a', fill: ['#ff9f6b', 1.5, [-5, 2, 4]], camera: [mix(-1.3, 0.5, go(t, 0, end)) + whip(t), 2.3, mix(9.2, 9.8, go(t, moon.start - 0.2, moon.start + 0.2))], look: [whip(t), mix(1.75, 2.15, go(t, moon.start - 0.2, moon.start + 0.2)), 0], roll: ring(t, POP, 24, 6) * 0.03,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[0, bob + hop * 0.12, 0.7]} rotation={[nod, Math.sin(t * 1.6) * 0.08, nod * 0.6]} scale={0.84}>
          <Toaster face={face} toast={0.55 + hop * 1.3} limbs={{left: {to: [-1.45, 0.3, 0.7], bend: [-0.6, 0.1, 0], hand: 'fist'}, right: t > know && t < me.end ? {to: [0.95, 2.0, 0.9], bend: [0.95, 0.1, 0.1], hand: 'point', turn: 0.7} : t > moon.start - 0.1 ? {to: [1.75, 2.15, 0.6], bend: [0.35, -0.3, 0], hand: 'point', turn: 0.35 + Math.sin(t * 9) * 0.1} : {to: [1.45, 0.3, 0.7], bend: [0.6, 0.1, 0], hand: 'fist'}}} />
        </group>
        <MoonToast t={t} at={moon.start - 0.05} flip={big - 0.1} />
        <Burst t={t} from={POP} at={[0, 2.1, 1]} color={['#d9984f', '#ffe2a8']} n={16} size={0.06} />
        {t > big + 0.2 && [0, 1, 2].map((i) => <Icon key={i} name="star" color="#fff27a" at={[0.1 + Math.cos(t * 2 + i * 2.1) * 1.35, 3.75 + Math.sin(t * 2 + i * 2.1) * 0.9, 0.4]} size={0.34} turn={t} />)}
      </>
    ),
    over: <Tag t={t} at={me.start} until={moon.start - 0.25} name="TONY" what="the toaster" color="#ff8a5c" turn={3} />,
  };
};

/** 5. Майк рекламирует ужин: снаружи пар, внутри лёд. */
const mike = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, hot] = scene.lines, {nod, bob} = talk(c, 'mike'), two = inside(me, 0.55), ice = inside(hot, 0.32), wel = inside(hot, 0.74), gate = keys(t, [[0, 0.62], [0.32, 0]]);
  const face = faceAt(scene, 'mike', t, fps, [[0, 'joy'], [ice, 'surprise'], [wel, 'special']]), serve = go(t, hot.start - 0.2, hot.start + 0.1);
  return {
    ...DAY, sky: '#ffd23f', fill: ['#8fb4ff', 1.2, [-5, 2, 4]], camera: [Math.sin(t * 0.9) * 0.6 + whip(t, -1), 1.9, mix(9.8, 9.4, go(t, 0.2, end))], look: [whip(t, -1), 1.75, 0], roll: Math.sin(t * 1.4) * 0.025,
    node: (
      <>
        <Rays t={t} colors={['#ffb52e', '#ffd95e']} />
        <Counter color="#ff7a5c" />
        <group position={[mix(-0.05, -0.4, serve), bob * 1.4, 0]} rotation={[nod, Math.sin(t * 2.6) * 0.08, nod]} scale={0.72}>
          <Microwave face={face} open={gate} lit={gate > 0 ? 1 : 0} time={t > two ? '2:00' : '0:00'} limbs={{left: t > wel ? {to: [-2.15, 2.4 + Math.sin(t * 10) * 0.1, 0.6], bend: [-0.3, -0.35, 0], turn: 0.3} : {to: [-1.85, 0.45, 0.7], bend: [-0.6, 0.1, 0], hand: 'fist'}, right: serve > 0 ? {to: mix3([2.05, 1.9, 0.7], [1.98, 0.95, 1.2], serve), bend: [0.35, -0.1, 0], turn: 0.9} : t > two ? {to: [2.05, 1.9, 0.7], bend: [0.25, -0.35, 0], hand: 'point', turn: Math.sin(t * 10) * 0.1} : {to: [2.15 + Math.sin(t * 8) * 0.12, 2.1, 0.6], bend: [0.3, -0.35, 0], turn: -0.2}}} />
        </group>
        {serve > 0 && <group position={[0.72, 0.01 + (1 - serve) * 0.7, 1.4]} rotation={[0, -0.15, 0]} scale={0.7 * pop(t, hot.start - 0.2)}><Lasagna hot={1} ice={go(t, ice, ice + 0.18)} /></group>}
        <Smoke t={t * 1.4} at={[0.2, 1.2, 1.2]} color="#fff" power={1 - go(t, 0.3, 1.1)} n={10} spread={2} />
        {serve > 0 && <Smoke t={t} at={[0.72, 0.6, 1.4]} color="#fff" power={0.45 * (1 - go(t, ice, ice + 0.3))} n={6} spread={0.9} />}
        <Burst t={t} from={ice} at={[0.72, 0.8, 1.7]} color={['#bfe9ff', '#fff']} n={14} size={0.06} speed={0.6} />
      </>
    ),
    over: <Tag t={t} at={me.start} name="MIKE" what="the microwave" color="#7aa0ff" />,
  };
};

/** 6. Долорес спокойна, пока не закипит. */
const dolores = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [soft, loud] = scene.lines, {nod, bob} = talk(c, 'dolores'), build = go(t, soft.start, loud.start, Easing.in(Easing.quad)), blow = t > loud.start - 0.04 ? 1 : 0, shake = blow * Math.exp(-Math.max(0, t - loud.end) * 4), k = blow || build * 0.6;
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'calm'], [loud.start - 0.04, 'special']], {look: t > soft.end && t < loud.start ? [Math.sin(t * 16) * 0.3, 0] : undefined});
  return {
    ...DAY, ambient: [blow ? '#ffc0b0' : '#fff0e0', 1.45], fill: [blow ? '#ff4d3a' : '#fff2d0', 1.4 + shake * 4, [-3, 3, 5]], camera: [mix(-0.7, 0.1, go(t, 0, loud.start)) + whip(t), 2.2, mix(9.4, 7.6, go(t, 0, loud.start)) + blow * 1.6], look: [whip(t), 1.8, 0], roll: shake * Math.sin(t * 46) * 0.025,
    node: (
      <>
        <Room />
        <group position={[(shake * 0.05 + build * (1 - blow) * 0.025) * Math.sin(t * 70), bob * 0.3 + shake * 0.14, 0.2]} rotation={[nod * 0.4, 0, Math.sin(t * 34) * 0.03 * k]} scale={[0.72 * (1 + shake * 0.06), 0.72 * (1 + shake * 0.06), 0.72]}>
          <Kettle face={face} skin={heat(k)} on lid={blow ? shake * (0.7 + Math.sin(t * 38) * 0.3) : build * Math.abs(Math.sin(t * 19)) * 0.2} limbs={blow ? rage(t) : zen} />
          <Steam t={t} power={blow ? 0.4 + shake * 0.7 : build * 0.8} />
        </group>
      </>
    ),
    over: <Tag t={t} at={soft.start} name="DOLORES" what="the kettle" color="#ffb39e" turn={2} />,
  };
};

/** 7. Камера взлетает от тоста к Стиву под потолок. */
const steve = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, fire, oh] = scene.lines, {nod} = talk(c, 'steve'), up = go(t, 0.04, 0.34, Easing.inOut(Easing.cubic)), on = t > fire.start - 0.06 && t < oh.start - 0.32 ? 1 : 0, calm = go(t, oh.start - 0.32, oh.start);
  const face = {...faceAt(scene, 'steve', t, fps, [[0, 'special'], [oh.start - 0.32, 'surprise'], [oh.start, 'calm']], {look: t > inside(me, 0.3) && t < fire.start ? [0, 0.9] : t > oh.start ? [0.5, 0.8] : undefined}), blink: 0};
  const lamp = 0.5 + 0.5 * Math.sin(t * 20);
  return {
    ...DAY, sky: '#ffd9a8', ambient: [on ? '#ffc0b0' : '#fff0e0', 1.4], fill: [on ? '#ff3b4e' : '#fff2d0', on ? 2 + lamp * 4 : 1.2, [0, 5, 4]], camera: [mix(-0.4, 0.3, go(t, 0, end)), mix(3, 6.6, up), mix(8.5, 9.6, up) - on * 0.9], look: [0, mix(3, 7.75, up), -1], roll: on * Math.sin(t * 40) * 0.016,
    node: (
      <>
        <Galley day={1} hour={8.5} pane={0.85} />
        <Box size={[3.5, 2.05, 2]} radius={0.08} color="#e8716a" at={[0, 1.03, -1.2]} /><Box size={[3.62, 0.24, 2.3]} radius={0.08} color="#fff4e0" at={[0, 2.16, -1.15]} outline={0.03} />
        <Waves t={t} at={[0.05, 7.2, -1.75]} power={on} />
        <group position={[0.05 + on * Math.sin(t * 60) * 0.03, 7.2, -1.65]} rotation={[0.12 + nod * 0.5, 0, 0]} scale={0.8}><Detector face={face} lit={on * lamp} limbs={calm > 0 ? {left: {to: [-1.75, -1.25, 0.35], bend: [-0.25, 0.05, 0.1], turn: 2.8}, right: {to: mix3([1.75, 0.6, 0.6], [0.95, 1.2, 0.6], calm), bend: [0.8, 0.1, 0], turn: 0.9}} : panic(t * (on ? 1 : 0.6))} /></group>
        <group position={[0, 2.28, -0.75]} scale={0.74}><Toaster face={faceAt(scene, 'tony', t, fps, [[0, 'surprise'], [0.3, 'sarcasm']], {look: [0, -0.9]})} toast={0.6} /></group>
        <Smoke t={t} at={[0, 3.5, -0.6]} color="#efe6f2" power={0.6} n={7} spread={0.9} /><Smoke t={t + 0.7} at={[-0.7, 4.9, -0.9]} color="#efe6f2" power={0.6 * (1 - calm * 0.6)} n={6} spread={1.2} />
        {/* потолок и карниз */}
        <Box size={[30, 0.4, 0.5]} radius={0.1} color="#fff4ea" at={[0, 9.9, -2.2]} outline={LINE} />
        <mesh position={[0, 10.1, 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[30, 9]} /><meshStandardMaterial color="#fff0dd" roughness={1} /></mesh>
        {/* виновник взлетает к нему сам */}
        {calm > 0 && <Slice at={[1.0, mix(3.6, 5.75, go(t, oh.start - 0.32, oh.start, Easing.out(Easing.back(1.8)))) + Math.sin(t * 4) * 0.05, -0.4]} turn={[0, 0, -0.12 + Math.sin(t * 3) * 0.06]} size={0.6} />}
      </>
    ),
    over: <Tag t={t} at={me.start} name="STEVE" what="the smoke alarm" color="#ffe0a8" />,
  };
};

/** 8. Роуэн уверен, что виноват он. */
const rowan = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [slow, isit] = scene.lines, {nod, bob} = talk(c, 'rowan'), its = inside(isit, 0.55), hang = go(t, its - 0.1, its + 0.25);
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'fear']], {look: t < slow.end ? [Math.sin(t * 7) * 0.8, -0.3] : t > its ? [0, 0.7] : undefined});
  return {
    sky: '#2c5a8c', ambient: ['#fff0f4', 1.25], sun: ['#fff0dc', 2.4, [4, 9, 7]], fill: ['#b79bff', 1.4, [-5, 2, 4]], camera: [mix(1, -0.3, go(t, 0, end)) + whip(t, -1), 2, mix(9.7, 8.7, go(t, 0, end))], look: [whip(t, -1), 2.05, 0], roll: 0.03 - hang * 0.05,
    node: (
      <>
        <Lounge screen={movie(0.4, t)} />
        <group position={[Math.sin(t * 43) * 0.015, bob, 0.5]} rotation={[nod + hang * 0.06, 0, hang * -0.05]} scale={0.8}>
          <Router face={face} light={hang > 0.5 ? '#ff5d5d' : '#ffb52e'} on={blinkLights(t)} ears={[hang * 0.8 + Math.sin(t * 9) * 0.05, hang * 0.95]} limbs={{...(t > isit.start - 0.05 && t < its ? {left: {to: [-1.75, 0.8, 0.6], bend: [-0.2, -0.2, 0]}, right: {to: [0.5, 0.45, 0.85], bend: [0.95, -0.2, 0.2], hand: 'point' as const, turn: 1.3}} : t > its ? {left: {to: [-0.16, 0.42, 0.85], bend: [-0.75, -0.1, 0.2], hand: 'fist' as const}, right: {to: [0.16, 0.42, 0.85], bend: [0.75, -0.1, 0.2], hand: 'fist' as const}} : {left: {to: [-1.25 + Math.sin(t * 21) * 0.05, 1.75, 0.5], bend: [-0.6, -0.1, 0]}, right: {to: [1.25 + Math.cos(t * 21) * 0.05, 1.75, 0.5], bend: [0.6, -0.1, 0]}}), feet: [[-0.45, 0.1, 0.1], [0.45, 0.1, 0.1]]}} />
        </group>
        {[0, 1].map((i) => { const k = (t * 1.2 + i / 2) % 1; return <Icon key={i} name="sweat" color="#8fe3ff" at={[(i ? 1 : -1) * (1.15 + k * 0.35), 2.2 + Math.sin(k * 3.1) * 0.35, 1]} size={0.32} opacity={1 - k} />; })}
      </>
    ),
    over: <Tag t={t} at={slow.start} name="ROWAN" what="the Wi-Fi router" color="#c9b6f2" turn={3} />,
  };
};

const Disc = ({at, size, spin}: {at: V3; size: number; spin: number}) => (
  <group position={at} rotation={[0, Math.sin(spin * 0.7) * 0.5, 0]} scale={Math.max(0.001, size)}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.95, 0.95, 0.06, 56]} /><meshStandardMaterial color="#dfe6f7" roughness={0.2} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.99, 0.99, 0.12, 56]} /><meshBasicMaterial color={INK} side={1} /></mesh>
    <Decal w={1.9} h={1.9} px={[380, 380]} at={[0, 0, 0.035]} turn={[0, 0, spin]} draw={(c) => {
      c.beginPath(); c.arc(190, 190, 186, 0, 7); c.clip(); const g = c.createConicGradient(0, 190, 190);
      ['#e8eefc', '#ff9fd0', '#ffe08a', '#a8f0c0', '#9fd8ff', '#d0b8ff', '#e8eefc', '#ffb0a0', '#a8f0e0', '#e8eefc'].forEach((x, i) => g.addColorStop(i / 9, x)); c.fillStyle = g; c.fillRect(0, 0, 380, 380);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(190, 190, 66, 0, 7); c.fill(); c.fillStyle = '#6f8f7c'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(190, 190, 30, 0, 7); c.fill(); c.stroke();
    }} />
  </group>
);

/** 9. Уолтер, пыль и воспоминание о дисководе. */
const walter = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, {nod, bob} = talk(c, 'walter'), cd = inside(me, 0.66), puff = 0.06;
  const face = faceAt(scene, 'walter', t, fps, [[0, 'tired']], {look: t > cd ? [0.35, -0.8] : undefined});
  return {
    sky: '#3f6b57', ambient: ['#ffeeda', 1.2], sun: ['#ffe2b8', 2.3, [-4, 8, 7]], fill: ['#ffc07a', 1.6, [4, 2, 4]], camera: [mix(1.2, -0.2, go(t, 0, end)) + whip(t), 2.4, mix(9.4, 9, go(t, 0, end))], look: [whip(t), 1.85, 0],
    node: (
      <>
        <Desk day={1} />
        <group position={[0, bob * 0.3, 0.2]} rotation={[0, Math.sin(t) * 0.06, nod * 0.3 + Math.sin(t * 47) * 0.004]} scale={0.78}>
          <Laptop face={face} faceScale={0.95} faceAtY={230} limbs={{left: {to: [-1.85, 0.25, 1.4], bend: [-0.35, 0.3, 0], hand: 'fist'}, right: t > cd ? {to: [1.95, 2.3, 0.7], bend: [0.35, -0.3, 0], hand: 'point', turn: -0.05} : {to: [1.85, 0.25, 1.4], bend: [0.35, 0.3, 0], hand: 'fist'}}} />
        </group>
        <Disc at={[0.55, 3.45 + Math.sin(t * 2) * 0.06, 0.2]} size={0.72 * pop(t, cd)} spin={t * 2} />
        {t > cd && [0, 1].map((i) => <Icon key={i} name="star" color="#fff" at={[i ? 1.35 : -0.25, i ? 3.95 : 3.0, 0.6]} size={0.4 * Math.abs(Math.sin(t * 4 + i))} turn={t} />)}
        <Burst t={t} from={puff} at={[0, 1.8, 0.6]} color={['#d9d2c2', '#b8b0a0']} n={26} size={0.05} />
        <Smoke t={t * 0.8} at={[0, 0.3, 1.1]} color="#cfc7b4" power={0.55 * (1 - go(t, 0.6, 2.2) * 0.6)} spread={3.4} n={10} />
        {Array.from({length: 20}, (_, i) => { const k = (t * 0.12 + random(`du${i}`)) % 1; return <mesh key={i} position={[(random(`dx${i}`) - 0.5) * 5, 0.2 + k * 4, 0.5 + random(`dz${i}`) * 1.5]} scale={0.035 * Math.sin(k * 3.1)}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#fff3d6" toneMapped={false} /></mesh>; })}
      </>
    ),
    over: <Tag t={t} at={me.start} until={cd - 0.25} name="WALTER" what="the old laptop" color="#d9cfb8" />,
  };
};

/** 10. Допрос: два носка зашли, вышел один. */
const wanda = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [two, what] = scene.lines, {nod, bob} = talk(c, 'wanda'), a = inside(two, 0.26), b = inside(two, 0.72), S = 0.61, swing = Math.sin(t * 2.6) * 0.16, near = go(t, what.start - 0.2, what.start + 0.15);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'tired'], [two.start, 'calm'], [b, 'sarcasm'], [what.start - 0.12, 'special']]), DRUM: V3 = [0, 1.02 * S, 1.45];
  const fly = [0, 0.16].map((d) => clamp((t - a - d) / 0.45)), out = clamp((t - b) / 0.45), gate = go(t, a - 0.25, a) * (1 - go(t, b + 0.4, b + 0.6));
  return {
    sky: '#170f28', ambient: ['#b39cff', 0.6], sun: ['#ffe2a8', 0.5, [1, 9, 6]], fill: ['#ffe08a', 3.4, [swing * 4, 5, 3.4]], camera: [mix(-1.5, 0, go(t, 0, end)) + whip(t, -1), 2.3, 9.4 - near * 0.9], look: [whip(t, -1), mix(2.0, 2.1, near), 0], roll: mix(0.05, 0, go(t, 0, end)),
    node: (
      <>
        <Laundry blinds={0.6} />
        <group position={[0, bob * 0.5, 0]} rotation={[nod * 0.5, 0, 0]} scale={S}>
          <Washer face={face} open={gate * 0.8} spin={t * 1.5} load={3} limbs={t > what.start - 0.15 ? {left: {to: [-2.2, 2.2, 0.7], bend: [-0.15, -0.4, 0], turn: 0.9}, right: {to: [2.2, 2.2, 0.7], bend: [0.15, -0.4, 0], turn: -0.9}} : {left: {to: [-1.75, 0.95, 0.6], bend: [-0.4, 0, 0]}, right: {to: [1.75, 0.95, 0.6], bend: [0.4, 0, 0]}}}><Hat tilt={-0.06} /></Washer>
        </group>
        {fly.map((k, i) => k > 0 && k < 1 && <group key={i} position={[mix(i ? 2.3 : -2.3, DRUM[0], k), mix(2.4, DRUM[1], k) + Math.sin(k * 3.1) * 0.9, mix(2.6, DRUM[2], k)]} rotation={[0, 0, k * 6 * (i ? -1 : 1)]} scale={mix(0.75, 0.3, k)}><Sock /></group>)}
        {out > 0 && <group position={[mix(DRUM[0], 0.95, out), mix(DRUM[1], 0.3, out) + Math.sin(out * 3.1) * 1.1, mix(DRUM[2], 2.2, out)]} rotation={[0, 0, (1 - out) * 6 + 0.25]} scale={mix(0.3, 0.72, out)}><Sock /></group>}
        {/* лампа допроса */}
        <group position={[0, 8.6, 0.9]} rotation={[0, 0, swing]}>
          <Tube points={[[0, 0, 0], [0, -1.5, 0], [0, -3, 0]]} radius={0.04} color="#2a1b3d" />
          <Cylinder top={0.18} bottom={0.95} h={0.6} color="#2f8f6a" at={[0, -3.2, 0]} open /><mesh position={[0, -3.4, 0]}><sphereGeometry args={[0.26, 18, 14]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>
          <mesh position={[0, -6.2, 0]}><cylinderGeometry args={[0.85, 2.9, 5.6, 40, 1, true]} /><meshBasicMaterial color="#ffe9a0" transparent opacity={0.1} side={2} depthWrite={false} toneMapped={false} /></mesh>
        </group>
      </>
    ),
    over: <Tag t={t} at={two.start} name="WANDA" what="the washing machine" color="#d3a3e6" turn={2} />,
  };
};

/** 11. Грета мечтала о чемпионах, а держит штаны. */
const greta = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [champ, pants] = scene.lines, {nod, bob} = talk(c, 'greta'), hit = inside(pants, 0.62), sag = go(t, pants.start - 0.1, pants.start + 0.3);
  const face = faceAt(scene, 'greta', t, fps, [[0, 'sad']], {look: t > inside(champ, 0.3) && t < champ.end ? [-0.3, -0.8] : t > hit - 0.1 ? [0.75, 0.6] : undefined});
  return {
    ...DAY, fill: ['#fff2d0', 1.4, [-3, 4, 6]], camera: [mix(-1.1, 0.4, go(t, 0, end)) + whip(t), 2.6, mix(10.6, 9.8, go(t, 0, end))], look: [whip(t), 2.05, 0], roll: ring(t, hit, 20, 6) * 0.02,
    node: (
      <>
        <Living />
        <group position={[0, bob * 0.4 - sag * 0.03, -0.6]} rotation={[nod * 0.4 + sag * 0.04, 0, 0]} scale={0.72}>
          <Treadmill face={face} limbs={{left: {to: [-1.75, 1.35, 0.6], bend: [-0.3, 0, 0], turn: 2.8}, right: t < champ.end && t > inside(champ, 0.3) ? {to: [2.05, 3.7, 0.7], bend: [0.35, -0.3, 0], hand: 'fist'} : {to: [1.95, 1.35, 0.6], bend: [0.35, 0, 0], turn: -2.8}}} />
          <Hung n={1 + go(t, hit - 0.3, hit, Easing.in(Easing.quad))} t={t} />
          <group position={[-1.5, 3.75, 0.32]} rotation={[0, 0, Math.sin(t * 3) * 0.04]}><Sock at={[0, -0.85, 0]} size={0.8} /></group>
          {([[-0.45, 0.72, 2.7, '#ffd23f', 0], [0.5, 0.7, 2.3, '#4aa8ff', 1], [0.05, 1.12, 2.35, '#ff6b6b', 2], [0.45, 0.66, 3.15, '#39c98a', 1], [-0.4, 0.68, 1.8, '#fff', 0]] as const).map(([x, y, z, color, kind]) => <Crumple key={color} at={[x, y, z]} scale={[0.55, 0.34, 0.46]} color={color} kind={kind} turn={[0, x * 2, x * 0.4]} />)}
        </group>
      </>
    ),
    over: <Tag t={t} at={champ.start} name="GRETA" what="the treadmill" color="#ffa3c0" />,
  };
};

/** 12. Винсент в прихожей: блик бежит по стеклу. */
const vincent = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, you] = scene.lines, {nod, bob} = talk(c, 'vincent'), glint = go(t, 0.05, 0.6, Easing.linear), re = go(t, inside(me, 0.4), me.end + 0.1, Easing.linear);
  const face = faceAt(scene, 'vincent', t, fps, [[0, 'special'], [you.start, 'sarcasm'], [inside(you, 0.4), 'special']], {look: t > you.start - 0.05 && t < inside(you, 0.5) ? [0, 0.2] : undefined});
  const flash = (k: number) => (x: CanvasRenderingContext2D) => { if (k <= 0 || k >= 1) return; x.save(); x.translate(mix(-250, 950, k), 0); x.fillStyle = '#ffffffcc'; x.beginPath(); x.moveTo(0, 720); x.lineTo(110, 720); x.lineTo(330, 0); x.lineTo(220, 0); x.fill(); x.fillStyle = '#ffffff88'; x.beginPath(); x.moveTo(150, 720); x.lineTo(185, 720); x.lineTo(405, 0); x.lineTo(370, 0); x.fill(); x.restore(); };
  return {
    ...DAY, sky: '#f0c987', fill: ['#ffe9c0', 1.6, [-3, 5, 5]], camera: [mix(1.2, -0.3, go(t, 0, end)) + whip(t, -1), 3.9, mix(8.6, 7.7, go(t, 0, end))], look: [whip(t, -1), 4.0, -3.5], roll: mix(-0.03, 0.01, go(t, 0, end)),
    node: (
      <Hall front={false}>
        <group position={[0, 3.65 + bob * 0.4, -3.7]} rotation={[0, 0, nod * 0.25]} scale={0.84}><Mirror face={face} faceY={0.45} limbs={t > you.start - 0.1 ? {left: {to: [-1.72, -1.35, 0.5], bend: [-0.5, 0, 0.1], hand: 'fist'}, right: {to: [1.35, -0.75 + Math.sin(t * 6) * 0.05, 1.3], bend: [0.7, -0.3, 0.1], hand: 'point', turn: 0.1}} : groom(t)} over={(x) => { flash(glint)(x); x.setTransform(1, 0, 0, 1, 0, 0); flash(re)(x); }} /></group>
        {/* комод и вешалка с пальто */}
        <Box size={[4.4, 1.35, 1.1]} radius={0.08} color="#7a4a35" at={[0, 0.6, -3.35]} outline={LINE} />
        {[-1, 1].map((s) => <Box key={s} size={[1.9, 0.75, 0.08]} radius={0.03} color="#95604a" at={[s * 1.02, 0.62, -2.78]} outline={0.02} />)}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 1.02, 0.62, -2.68]}><sphereGeometry args={[0.1, 14, 10]} /><meshStandardMaterial color="#ffd23f" /></mesh>)}
        {[[-1.35, 5.3], [1.45, 4.6], [-1.4, 2.6], [1.2, 5.6]].map(([x, y], i) => <Icon key={i} name="star" color="#fff" at={[x, y, -3.2]} size={0.55 * Math.max(0, Math.sin(t * 4 + i * 1.7))} turn={t * 2} />)}
      </Hall>
    ),
    over: <Tag t={t} at={me.start} name="VINCENT" what="the mirror" color="#f0c04a" turn={3} />,
  };
};

/** Коробка робота: крышка и передняя стенка раскрываются. */
const Carton = ({open}: {open: number}) => {
  const card = '#d9a066', inner = '#b98049', W = 3.5, H = 2.2, D = 3.3;
  return (
    <group>
      <Box size={[W, 0.1, D]} radius={0.03} color={inner} at={[0, 0.06, 0]} /><Box size={[W, H, 0.1]} radius={0.03} color={inner} at={[0, H / 2, -D / 2]} outline={LINE} />
      {[-1, 1].map((s) => <group key={s}><Box size={[0.1, H, D]} radius={0.03} color={card} at={[s * W / 2, H / 2, 0]} outline={LINE} /><group position={[s * W / 2, H, 0]} rotation={[0, 0, -s * mix(-1.45, 0.75, open)]}><Box size={[0.08, 1.35, D - 0.1]} radius={0.03} color={card} at={[0, 0.68, 0]} outline={LINE} /></group></group>)}
      <group position={[0, 0.06, D / 2]} rotation={[open * (Math.PI / 2 - 0.01), 0, 0]}><Box size={[W, H, 0.1]} radius={0.03} color={card} at={[0, H / 2, 0]} outline={LINE} /><Decal w={2.6} h={0.8} px={[520, 160]} at={[0, 1.1, 0.06]} draw={(x) => { x.fillStyle = '#7a4a22'; x.font = '800 130px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ROBOT', 260, 88); }} /></group>
    </group>
  );
};

/** 13. Кевин выезжает из коробки прямо к первой крошке. */
const kevin = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi, crumb] = scene.lines, {nod, bob} = talk(c, 'kevin'), open = go(t, 0.1, 0.32, Easing.in(Easing.quad)), out = go(t, 0.28, 0.7, Easing.out(Easing.back(1.2))), see = crumb.start - 0.12, near = go(t, see, see + 0.3);
  const face = faceAt(scene, 'kevin', t, fps, [[0, 'surprise'], [hi.start, 'joy'], [inside(hi, 0.4), 'special'], [see, 'surprise'], [crumb.start, 'special']], {look: t > see ? [0.45, 0.9] : undefined});
  return {
    ...DAY, sky: '#f0c987', fill: ['#fff2a8', 1.6, [-4, 3, 5]], camera: [mix(-1.2, 0.3, go(t, 0, end)), 2.6, mix(10.8, 9.9, near)], look: [0, mix(1.7, 1.35, near), 0], roll: ring(t, 0.3, 24, 6) * 0.03,
    node: (
      <Hall x={0.4}>
        <group position={[0, 0, -1.1]} rotation={[0, 0, t < 0.1 ? Math.sin(t * 60) * 0.02 : 0]}><Carton open={open} /></group>
        <group position={[0, 0.13 + bob * 0.8 + (t > crumb.start ? Math.abs(Math.sin((t - crumb.start) * 11)) * 0.22 : 0), mix(-1.2, 1.7, out)]} rotation={[nod * 0.6 + near * 0.1, Math.sin(t * 2.2) * 0.12 * out, 0]} scale={0.88}>
          <Vacuum face={face} spin={t * 9} limbs={out > 0.8 ? t > see ? {left: {to: [-1.75, 2.0 + Math.sin(t * 15) * 0.1, 0.7], bend: [-0.25, -0.35, 0], turn: 0.3}, right: {to: [1.75, 2.0 + Math.cos(t * 15) * 0.1, 0.7], bend: [0.25, -0.35, 0], turn: -0.3}} : cheer(t) : {}} />
        </group>
        <group position={[0.8, 0.16, 3.75]}><Crumb at={[0, 0, 0]} size={1.35 + near * (0.25 + Math.sin(t * 14) * 0.12)} seed={1.4} />{t > see && <Icon name="star" color="#fff27a" at={[0.35, 0.4, 0.1]} size={0.38 * Math.abs(Math.sin(t * 7))} turn={t * 2} />}</group>
        <Burst t={t} from={0.24} at={[0, 1.9, 0.6]} color={['#ffd23f', '#7a5cff', '#ff5d73', '#39c98a', '#4aa8ff']} n={26} size={0.09} speed={1.15} />
      </Hall>
    ),
    over: <Tag t={t} at={hi.start} name="KEVIN" what="the robot vacuum" color="#7fe3a4" />,
  };
};

/** 14. Двери закрываются за спиной хозяина, лифт едет наверх. */
const otis = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, back] = scene.lines, {nod, bob} = talk(c, 'otis'), shut = go(t, inside(me, 0.45), me.end), up = inside(back, 0.45), n = Math.max(0, Math.min(4, Math.floor((t - me.end - 0.1) / 0.45) + 1));
  const face = faceAt(scene, 'otis', t, fps, [[0, 'calm']], {look: t > up ? [0, 0] : t > me.end ? [0.2, 0.8] : undefined});
  return {
    ...lobby(), camera: [mix(1.0, 0, go(t, 0, end)) + whip(t), 3.1, mix(11.6, 10.1, go(t, me.end, end))], look: [whip(t), mix(2.55, 2.75, go(t, me.end, end)), 0],
    node: (
      <Landing plant={false}>
        <group position={[0, bob * 0.2 + (t > me.end ? Math.sin(t * 40) * 0.006 : 0), 0]} rotation={[nod * 0.15, 0, 0]} scale={0.74}>
          <Lift face={face} open={1 - shut} floor={String(1 + n)} arrow={n > 0 ? 1 : 0} wall={WALL} inside={<group position={[0, 0.05, -1.45]} scale={1.0}><Neighbor kind={3} skin="#f0b48c" hair="#5b3426" style="short" /></group>}
            limbs={{left: {to: [-2.3, 2.5, 0.6], bend: [-0.35, 0, 0.1], hand: 'fist'}, right: t > back.start ? {to: [2.35, 5.0 + Math.sin(t * 4) * 0.06, 0.7], bend: [0.35, -0.35, 0], hand: 'point', turn: 0} : {to: [2.3, 2.5, 0.6], bend: [0.35, 0, 0.1], hand: 'fist'}}} />
        </group>
      </Landing>
    ),
    over: <Tag t={t} at={me.start} until={back.start - 0.3} name="OTIS" what="the elevator" color="#e8ab82" turn={-2} />,
  };
};

const PANIC: [HeroName, string, string][] = [['phil', '#ff8a5c', '#ffa27a'], ['tony', '#2f8f8a', '#3fa8a0'], ['frida', '#7a5cff', '#8f75ff'], ['mike', '#ffb52e', '#ffd95e'], ['dolores', '#3f6fd1', '#5a86e4'], ['rowan', '#e0315c', '#f04c75'], ['greta', '#39a86b', '#4fc082'], ['steve', '#7a3fb0', '#9355c8'], ['vincent', '#d2553c', '#e26a4e']];
const CUTS = 0.17;
/** Руки у щёк. w: полширины корпуса, y: высота ладоней. */
const cheeks = (w: number, y: number, t: number): Pair => ({left: {to: [-w + Math.sin(t * 60) * 0.03, y, 0.7], bend: [-0.55, -0.2, 0], turn: 0.2}, right: {to: [w + Math.sin(t * 60) * 0.03, y, 0.7], bend: [0.55, -0.2, 0], turn: -0.2}});
const Scared = ({who, face, t}: {who: HeroName; face: FaceState; t: number}) => {
  switch (who) {
    case 'phil': return <group position={[0, -1.3, 0]}><Phone face={face} screen={{percent: 1}} glow={0} limbs={cheeks(1.0, 1.7, t)} /></group>;
    case 'tony': return <group position={[0, -1.0, 0]}><Toaster face={face} toast={0.7} limbs={cheeks(1.6, 1.2, t)} /></group>;
    case 'frida': return <group position={[0, -2.35, 0]} scale={0.85}><Fridge face={face} /></group>;
    case 'mike': return <group position={[0, -0.7, 0]} scale={0.62}><Microwave face={face} limbs={cheeks(2.0, 1.4, t)} /></group>;
    case 'dolores': return <group position={[0, -1.3, 0]}><Kettle face={face} lid={0.5} limbs={cheeks(1.5, 1.5, t)} /></group>;
    case 'rowan': return <group position={[0, -1.0, 0]}><Router face={face} light="#ff5d5d" ears={[0, 0]} limbs={cheeks(1.55, 1.2, t)} /></group>;
    case 'greta': return <group position={[0, -2.9, 0]}><Treadmill face={face} limbs={cheeks(1.7, 2.9, t)} /></group>;
    case 'steve': return <Detector face={face} lit={1} limbs={cheeks(1.6, 0.2, t)} />;
    default: return <group position={[0, -0.3, 0]} scale={0.8}><Mirror face={face} faceY={0.4} limbs={cheeks(1.75, 0.2, t)} /></group>;
  }
};
/** 15. Замри! Испуганные лица одно за другим. */
const freeze = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [cry] = scene.lines, n = Math.floor((t - cry.end - 0.03) / CUTS), T = t - cry.end - 0.03 - Math.max(0, n) * CUTS;
  if (n < 0) return {
    ...DAY, camera: [0, 2, 7.2 - go(t, 0, cry.end) * 0.7], look: [0, 1.95, 0], roll: Math.sin(t * 44) * 0.02, fill: ['#ff3b4e', 3, [-3, 3, 5]],
    node: <><Bedroom day={1} /><Rings t={t} at={[0, 1.8, -0.7]} /><group position={[Math.sin(t * 60) * 0.03, 0, 0.4]} scale={0.88}><Alarm face={faceAt(scene, 'bella', t, fps, [[0, 'fear']])} t={t} ringing={1} time={8.6} limbs={{left: {to: [-1.75, 1.9, 1], bend: [-0.3, -0.3, 0]}, right: {to: [1.75, 1.9, 1], bend: [0.3, -0.3, 0]}, feet: [[-0.55, 0.12, 0], [0.55, 0.12, 0]]}} /></group></>,
  };
  const [who, a, b] = PANIC[Math.min(PANIC.length - 1, n)], face: FaceState = {from: 'fear', to: 'fear', k: 1, mouth: 'X', before: 'X', blink: 0};
  return {
    ...DAY, camera: [0, 0.4, 6.9 - T * 2.4 + (end - t < 0 ? 0 : 0)], look: [0, -0.1, 0], roll: (n % 2 ? 1 : -1) * 0.06,
    node: <><group position={[0, -1.4, 0]}><Rays t={t * 2} colors={[a, b]} /></group><group position={[Math.sin(t * 70) * 0.03, 0, 0]}><Scared who={who} face={face} t={t} /></group></>,
  };
};

/** 16. Хозяин вернулся. Все притворяются вещами, кроме Кевина. */
const owner = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [huh, hi] = scene.lines, OFF = 0.3, door = go(t, 0.62, 1.15), walk = go(t, 0.85, 1.55, Easing.linear), roll = go(t, huh.end + 0.2, hi.start - 0.3, Easing.inOut(Easing.quad)), awake = t > hi.start - 0.28, near = go(t, hi.start - 0.35, hi.start + 0.1), scare = hi.end + 0.12, ask = hi.end + 0.45;
  const vin = {...faceAt(scene, 'vincent', t, fps, [[0, 'fear']]), off: t > OFF};
  const kev = {...faceAt(scene, 'kevin', t, fps, [[0, 'fear'], [OFF, 'joy']], {blink: awake ? 1 - go(t, hi.start - 0.28, hi.start - 0.18) : 0, look: awake ? [-0.35, -0.7] : undefined}), off: t > OFF && !awake};
  const {bob} = talk(c, 'kevin'), jump = t > scare ? Math.max(0, Math.sin(clamp((t - scare) / 0.35) * Math.PI)) * 0.9 : 0;
  const wave: Pair = {left: {to: [-1.9, 0.75, 0.8], bend: [-0.2, -0.1, 0]}, right: {to: [1.85, 1.95 + Math.sin(t * 14) * 0.1, 0.8], bend: [0.3, -0.35, 0], turn: -0.2 + Math.sin(t * 14) * 0.3}};
  const at: V3 = [mix(1.3, 0.72, roll), 0.13 + bob, mix(2.3, 1.35, roll)];
  return {
    ...DAY, sky: '#f0c987', ambient: ['#fff0e0', 1.3], fill: ['#ffe2a8', 1.4, [-4, 7, 7]], camera: [mix(0.9, 0.4, go(t, 0, end)), mix(2.7, 2.4, near), mix(11.8, 9.6, near)], look: [mix(0.1, 0.25, near), mix(1.85, 1.45, near), 0], roll: ring(t, scare + 0.35, 24, 6) * 0.03,
    node: (
      <Hall open={door} x={-0.8}>
        <Mat x={-0.8} />
        <group position={[2.45, 4.7, -3.75]} scale={0.6}><Mirror face={vin} faceY={0.4} /></group>
        {t > 0.8 && <group position={[-0.8, 0, mix(-6.2, -1.5, walk)]}><Legs walk={walk * 9.4} moving={walk < 1 ? 1 : 0.12} jump={jump} /></group>}
        <group position={at} rotation={[0, mix(-0.1, -0.35, near) * (awake || roll > 0 ? 1 : 0.3), 0]} scale={0.68}><Vacuum face={kev} spin={roll > 0 && roll < 1 ? t * 5 : 0} light={awake ? '#fff27a' : '#ff8a8a'} limbs={t < OFF ? cheeks(1.75, 1.2, t) : awake ? wave : {}} /></group>
        <Rising t={t} from={hi.start} at={[at[0], 1.4, at[2] + 0.5]} name="heart" color="#ff5d93" n={4} size={0.4} spread={1.6} />
      </Hall>
    ),
    over: <Shout t={t} at={ask} lines={['WHO LIVES', 'IN YOUR HOME?']} top={290} size={106} />,
  };
};

const SCENES = {bella, phil, frida, tony, mike, dolores, steve, rowan, walter, wanda, greta, vincent, kevin, otis, freeze, owner};
export const ALIVE = series('alive', SCENES, {vincent: 0.6, freeze: 0.3, owner: 0.4, otis: 0.8, steve: 0.6});
