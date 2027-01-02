/** Ролик-знакомство: датчик дыма Стив. */
import type {ReactNode} from 'react';
import {Easing, random} from 'remotion';
import {Blob, Box, Decal, INK, LINE, Toaster, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, Rising, Smoke, talk} from './kit';
import {Jeans, Shirt, Towel} from './cloth';
import {Galley} from './frida';
import {Living} from './kevin';
import {Detector, Treadmill} from './newcomers';
import {Cylinder, Window} from './rooms';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {DAY, NIGHT, Sign, type Context, type Staged} from './shots';

type Face = Parameters<typeof faceAt>;
/** Стив не моргает никогда, поэтому моргание выключено. */
const stare = (scene: Face[0], t: number, fps: number, moods: Face[4], extra: Face[5] = {}) => ({...faceAt(scene, 'steve', t, fps, moods, extra), blink: 0});
const REST: {left: Arm; right: Arm} = {left: {to: [-1.75, -1.25, 0.35], bend: [-0.25, 0.05, 0.1], turn: 2.8}, right: {to: [1.75, -1.25, 0.35], bend: [0.25, 0.05, 0.1], turn: -2.8}};
export const panic = (t: number): {left: Arm; right: Arm} => ({
  left: {to: [-1.75, 1.25 + Math.sin(t * 24) * 0.25, 0.6], bend: [-0.45, -0.3, 0], turn: 0.3 + Math.sin(t * 24) * 0.4},
  right: {to: [1.75, 1.25 + Math.cos(t * 24) * 0.25, 0.6], bend: [0.45, -0.3, 0], turn: -0.3 - Math.cos(t * 24) * 0.4},
});
const siren = (t: number) => 0.5 + 0.5 * Math.sin(t * 20);
/** Расходящиеся круги звука. */
export const Waves = ({t, at, color = '#ff3b4e', power = 1}: {t: number; at: V3; color?: string; power?: number}) => <>{power > 0 && [0, 1, 2].map((i) => { const life = (t * 1.6 + i / 3) % 1; return <mesh key={i} position={at} scale={1 + life * 1.1}><ringGeometry args={[1.32, 1.42, 56]} /><meshBasicMaterial color={color} transparent opacity={(1 - life) * 0.8 * power} toneMapped={false} /></mesh>; })}</>;

/** Верх комнаты: стена, карниз и потолок. */
const Upstairs = ({night = 0, wall = night ? '#4a4f9e' : '#ffc4a3', shelf = true, children}: {night?: number; wall?: string; shelf?: boolean; children?: ReactNode}) => (
  <group>
    <mesh position={[0, 0, -1.6]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>
    {Array.from({length: 11}, (_, i) => <mesh key={i} position={[(i - 5) * 1.35, 0, -1.58]}><planeGeometry args={[0.32, 24]} /><meshStandardMaterial color={night ? '#5359ad' : '#ffd0b4'} roughness={1} /></mesh>)}
    <Box size={[30, 0.45, 0.5]} radius={0.12} color={night ? '#a9a6e0' : '#fff4ea'} at={[0, 3.75, -1.4]} outline={LINE} />
    {/* потолок не бросает тень, иначе вся стена тёмная */}
    <mesh position={[0, 4.0, 2.6]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[30, 9]} /><meshStandardMaterial color={night ? '#7e7cc4' : '#fff0dd'} roughness={1} /></mesh>
    {/* полка с книгами и цветком */}
    {shelf && <group position={[0, -2.75, -1.1]}>
      <Box size={[4.4, 0.16, 0.9]} radius={0.06} color="#8a5a44" at={[0, 0, 0]} outline={LINE} />
      {[-1.75, -1.5, -1.22, -0.98, 0.35, 0.62].map((x, i) => <Box key={x} size={[0.21, 0.85 + (i % 3) * 0.14, 0.55]} radius={0.04} color={['#ff8f6b', '#7a5cff', '#39c98a', '#ffd23f', '#4aa8ff', '#ff5d93'][i]} at={[x, 0.5 + (i % 3) * 0.07, 0]} turn={[0, 0, i === 3 ? -0.13 : 0]} outline={0.025} />)}
      <Cylinder top={0.34} bottom={0.25} h={0.5} color="#e8716a" at={[1.5, 0.33, 0]} />{[-0.7, -0.35, 0, 0.35, 0.7].map((a) => <Blob key={a} at={[1.5 + Math.sin(a) * 0.45, 0.85 + Math.cos(a) * 0.22, 0]} scale={[0.13, 0.4, 0.08]} turn={[0, 0, -a]} color="#39b58a" />)}
    </group>}
    {children}
  </group>
);

/** 1. Пожар! А, тост. */
const toast = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [fire, its, oh] = scene.lines, {nod} = talk(c, 'steve'), tony = talk(c, 'tony'), alarm = t > fire.start - 0.1 && t < its.start ? 1 : 0, calm = go(t, its.end, oh.start);
  const face = stare(scene, t, fps, [[0, 'fear'], [fire.start - 0.1, 'special'], [its.start, 'surprise'], [oh.start - 0.15, 'hurt'], [oh.end, 'sarcasm']], {look: t < fire.start ? [0, 0.9] : t > its.start && t < its.end ? [0.1, 1] : undefined});
  const boss = faceAt(scene, 'tony', t, fps, [[0, 'joy'], [fire.start, 'surprise'], [fire.end - 0.2, 'tired'], [its.start, 'special'], [its.end, 'sarcasm']], {look: t > fire.start && t < its.start ? [-0.1, -1] : undefined});
  return {
    ...DAY, sky: '#ffd9a8', ambient: [alarm ? '#ffc0b0' : '#fff0e0', 1.4], fill: [alarm ? '#ff3b4e' : '#fff2d0', alarm ? 2 + siren(t) * 4 : 1.2, [0, 5, 4]], camera: [mix(-0.7, 0.4, go(t, 0, end)), 4.1, mix(11.8, 10.8, calm)], look: [0, mix(3.75, 3.9, calm), 0], roll: alarm * Math.sin(t * 40) * 0.012,
    node: (
      <>
        <Galley day={1} hour={8} pane={0.85} />
        <Box size={[3.5, 2.05, 2]} radius={0.08} color="#e8716a" at={[0, 1.03, -1.2]} /><Box size={[3.62, 0.24, 2.3]} radius={0.08} color="#fff4e0" at={[0, 2.16, -1.15]} outline={0.03} />
        <Waves t={t} at={[0.05, 5.6, -1.75]} power={alarm} />
        <group position={[0.05 + alarm * Math.sin(t * 60) * 0.03, 5.6, -1.65]} rotation={[0.12 + nod * 0.5, 0, 0]} scale={0.74}><Detector face={face} lit={alarm * siren(t)} limbs={alarm ? panic(t) : calm > 0 ? {left: REST.left, right: {to: mix3([1.75, -1.25, 0.35], [0.85, 1.25, 0.6], calm), bend: [0.8, 0.1, 0], turn: 0.9}} : REST} /></group>
        <group position={[0, 2.28 + tony.bob, -0.75]} rotation={[tony.nod - 0.05, 0, 0]} scale={0.74}>
          <Toaster face={boss} toast={keys(t, [[0.1, 0], [0.25, 0.9], [0.45, 0.6]])} limbs={t > its.start - 0.15 ? {left: {to: [-1.55, 0.4, 0.75], bend: [-0.4, 0, 0], hand: 'fist'}, right: {to: [1.75, 1.75, 0.6], bend: [0.3, -0.3, 0], hand: 'point', turn: 0.75 + Math.sin(t * 9) * 0.12}} : {}} />
        </group>
        <Smoke t={t} at={[0, 3.6, -0.9]} color="#efe6f2" power={0.62 * (1 - calm * 0.6)} n={7} spread={0.9} />
        {alarm > 0 && <Sign at={[1.25, 4.15, 0]} text="FIRE!" color="#e0315c" w={2.2} size={0.62 * pop(t, fire.start)} turn={0.12 + Math.sin(t * 26) * 0.04} />}
      </>
    ),
  };
};

/** 2. Я слежу, нюхаю и не моргаю. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, {nod} = talk(c, 'steve'), watch = inside(me, 0.32), sniff = inside(me, 0.57), never = inside(me, 0.8), near = go(t, never, me.end), nose = t > sniff && t < never ? Math.abs(Math.sin((t - sniff) * 16)) : 0;
  const face = stare(scene, t, fps, [[0, 'fear'], [me.start, 'calm'], [watch, 'surprise'], [sniff, 'hurt'], [never, 'surprise'], [me.end + 0.05, 'special']], {look: t > watch && t < sniff ? [Math.sin((t - watch) * 9) * 1.1, 0.4] : t > never ? [0, 0.1] : undefined});
  return {
    ...DAY, camera: [mix(-1.3, 0, go(t, 0, never)), mix(0.4, 1.2, go(t, 0, end)), mix(10.2, 6.9, near)], look: [0, mix(0.55, 0.85, near), -1], roll: mix(-0.08, 0, go(t, 0, never)), fill: ['#fff2d0', 1.4, [-3, 3, 5]],
    node: (
      <>
        <Upstairs>
          <group position={[2.35, 2.9, 0.4]}><Tube points={[[0, 1.2, 0], [0, 0, 0]]} radius={0.04} color={INK} outline={0} /><Cylinder top={0.18} bottom={0.75} h={0.75} color="#7a5cff" at={[0, -0.2, 0]} open glow={0.15} /></group>
        </Upstairs>
        <group position={[0, 1.55, -1.25]} rotation={[0.1 + nod, Math.sin(t * 1.3) * 0.12 * (1 - near), Math.sin(t * 34) * 0.012]} scale={[0.92 * (1 + nose * 0.05), 0.92 * (1 - nose * 0.04), 0.92]}>
          <Detector face={face} lit={t % 1.4 < 0.12 ? 1 : 0} limbs={t > watch && t < sniff ? {left: {to: [-1.0, 0.75, 0.75], bend: [-0.8, 0.1, 0], turn: -1.1}, right: {to: [1.0, 0.75, 0.75], bend: [0.8, 0.1, 0], turn: 1.1}} : t > never ? {left: {to: [-1.72, 0.1, 0.8], bend: [-0.3, -0.35, 0], hand: 'point', turn: -0.9}, right: {to: [1.72, 0.1, 0.8], bend: [0.3, -0.35, 0], hand: 'point', turn: 0.9}} : REST} />
        </group>
        {t > sniff && t < never && <Smoke t={(t - sniff) * 2} at={[0, -0.9, -0.2]} color="#dff3c8" power={0.5} n={5} spread={1.6} />}
        {t > me.end && <Icon name="sweat" color="#8fe3ff" at={[1.05, 2.35 - (t - me.end) * 0.8, 0]} size={0.3} />}
      </>
    ),
  };
};

/** Торт со свечами. */
const Cake = ({t}: {t: number}) => (
  <group>
    <Cylinder top={1.0} h={0.12} color="#e8e0f5" at={[0, 0, 0]} /><Cylinder top={0.82} h={0.62} color="#ff9fc0" at={[0, 0.36, 0]} />
    <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.855, 0.855, 0.69, 40]} /><meshBasicMaterial color={INK} side={1} /></mesh>
    <Cylinder top={0.845} h={0.16} color="#fff6ea" at={[0, 0.63, 0]} />{Array.from({length: 9}, (_, i) => { const a = i / 9 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.83, 0.5, Math.sin(a) * 0.83]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#fff6ea" /></mesh>; })}
    {[-0.5, -0.17, 0.17, 0.5].map((x, i) => <group key={x} position={[x, 0.95, i % 2 ? 0.2 : -0.1]}><Cylinder top={0.055} h={0.5} color={['#7a5cff', '#39c98a', '#4aa8ff', '#ffd23f'][i]} at={[0, 0, 0]} /><mesh position={[0, 0.4, 0]} scale={[0.09, 0.17 + Math.sin(t * 21 + i) * 0.03, 0.09]}><sphereGeometry args={[1, 14, 12]} /><meshBasicMaterial color="#ffc531" toneMapped={false} /></mesh></group>)}
  </group>
);

/** 3. Душ? Пожар! Торт? Пожар! */
const alarms = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [shower, cake] = scene.lines, yell1 = inside(shower, 0.62), yell2 = inside(cake, 0.62), {nod} = talk(c, 'steve'), swap = go(t, shower.end, cake.start), loud = (t > yell1 && t < shower.end + 0.15) || t > yell2 ? 1 : 0;
  const face = stare(scene, t, fps, [[0, 'surprise'], [yell1, 'special'], [shower.end + 0.2, 'hurt'], [cake.start, 'surprise'], [yell2, 'special']], {look: loud ? undefined : t < shower.end ? [-0.8, 0.8] : [0.8, 0.8]});
  return {
    ...DAY, ambient: [loud ? '#ffc0b0' : '#fff0e0', 1.4], fill: [loud ? '#ff3b4e' : '#fff2d0', loud ? 2 + siren(t) * 4 : 1.3, [0, 3, 4]], camera: [mix(-0.8, 0.8, swap), 0.9, 10.6], look: [0, 0.75, 0], roll: loud * Math.sin(t * 40) * 0.014 + mix(0.04, -0.04, swap),
    node: (
      <>
        <Upstairs wall={swap > 0.5 ? '#ffc4a3' : '#9fdcd6'} shelf={swap > 0.5} />
        <Waves t={t} at={[0, 2.0, -1.3]} power={loud} />
        <group position={[loud * Math.sin(t * 60) * 0.04, 2.0, -1.1]} rotation={[0.14 + nod, 0, loud * Math.sin(t * 34) * 0.05]} scale={0.82}><Detector face={face} lit={loud * siren(t)} limbs={loud ? panic(t) : REST} /></group>
        {/* душ с паром */}
        {swap < 1 && <group position={[-1.05 - swap * 4, 0, 0.5]}>
          <Tube points={[[-1.2, -2.6, 0], [-1.2, -0.1, 0], [-0.9, 0.25, 0], [-0.35, 0.2, 0]]} radius={0.09} color="#b9c6e6" round />
          <Cylinder top={0.18} bottom={0.55} h={0.35} color="#b9c6e6" at={[-0.2, 0.02, 0]} turn={[0, 0, 0.35]} />
          {Array.from({length: 16}, (_, i) => { const d = (t * 1.6 + random(`dr${i}`)) % 1, x = -0.1 + (random(`dx${i}`) - 0.5) * 0.8; return <Box key={i} size={[0.05, 0.28, 0.05]} radius={0.02} color="#6fd3ff" glow={0.4} at={[x + d * 0.7, -0.2 - d * 2.3, 0]} turn={[0, 0, 0.3]} />; })}
          <Smoke t={t * 1.3} at={[0.7, -1.0, 0.1]} color="#ffffff" power={0.95} n={10} spread={1.8} />
        </group>}
        {swap > 0 && <group position={[mix(4.6, 0.62, swap), -1.0, 0.7]} rotation={[0.12, 0, 0]}><Cake t={t} /><Smoke t={t} at={[0, 1.4, 0]} color="#efe6f2" power={0.35} n={5} spread={0.7} /></group>}
        {[[yell1, 1.15], [yell2, -1.15]].map(([at, x], i) => t > at && (i || t < cake.start - 0.1) && <Sign key={at} at={[x, 0.35, 0.8]} text="FIRE!" color="#e0315c" w={2.2} size={0.62 * pop(t, at)} turn={i ? 0.12 : -0.12} />)}
      </>
    ),
  };
};

/** 4. Полотенцем по лицу. */
const towel = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [thanks] = scene.lines, {nod} = talk(c, 'steve'), come = inside(thanks, 0.5), k = go(t, come, come + 0.3, Easing.out(Easing.back(1.3))), w = k * Math.sin((t - come) * 9.5), hit = k * Math.max(0, -w), stuck = go(t, thanks.end + 0.15, thanks.end + 0.3);
  const face = stare(scene, t, fps, [[0, 'surprise'], [thanks.start, 'sarcasm'], [come, 'fear'], [come + 0.5, 'hurt'], [thanks.end, 'anger']], {look: t < come ? undefined : [w * 0.8, 0.4]});
  const x = mix(3.6, 1.0, k) + w * 0.6;
  return {
    ...DAY, camera: [mix(0.9, -0.3, go(t, 0, end)), 0.8, mix(10.4, 9.6, go(t, 0, end))], look: [0.05, 0.75, 0], roll: w * 0.03, fill: ['#fff2d0', 1.4, [-3, 3, 5]],
    node: (
      <>
        <Upstairs />
        <group position={[-0.45 - hit * 0.12, 1.7, -1.15]} rotation={[0.1 + nod, hit * 0.25, hit * 0.16]} scale={[0.86 * (1 - hit * 0.06), 0.86, 0.86]}><Detector face={face} limbs={t > come ? {left: {to: [-1.7, 0.7, 0.7], bend: [-0.3, -0.3, 0], turn: 0.3}, right: {to: [1.35, 0.85, 0.85], bend: [0.4, -0.5, 0], turn: -0.2}} : {left: REST.left, right: {to: [1.75, 0.1, 0.7], bend: [0.3, -0.35, 0], turn: -1.1}}} /></group>
        {/* полотенце висит на пальцах и отстаёт от взмаха */}
        {k > 0 && <group position={[x, 1.75 + Math.abs(w) * 0.12, 1.0]} rotation={[0, 0, -w * 0.35]}>
          <OwnerHand pose="hold" at={[0.56, 0.02, -0.14]} turn={[0, 0, 1.15]} size={0.6} />
          <Towel at={[0, -0.6, 0]} turn={[0, 0, -Math.cos((t - come) * 9.5) * 0.4 * k]} size={0.82} color="#4aa8ff" />
        </group>}
        {t > come && [0, 1, 2].map((i) => { const life = (t * 3 + i / 3) % 1; return <Box key={i} size={[0.5, 0.04, 0.02]} radius={0.01} color="#ffffff" glow={0.5} at={[0.9 - life * 1.6, 0.35 + i * 0.6, 1.2]} />; })}
        {stuck > 0 && <Icon name="bolt" color="#ff5d73" at={[-1.35, 2.75, 0.2]} size={0.55 * pop(t, thanks.end + 0.15)} />}
      </>
    ),
  };
};

/** Спальня ночью: кровать, под одеялом кто-то спит. */
const Sleepy = ({t, awake = 0, hour = '3:00', glow = 0}: {t: number; awake?: number; hour?: string; glow?: number}) => (
  <group>
    <Living night={1} window={false} picture={false}><group scale={0.62} position={[-2.8, 4.7, -3.7]}><Window day={0} at={[0, 0, 0]} /></group></Living>
    <Box size={[4.6, 2.4, 0.3]} radius={0.12} color="#8a5a44" at={[0, 1.2, -3.1]} outline={LINE} />
    <Box size={[4.3, 0.8, 4.2]} radius={0.25} color="#f3ecff" at={[0, 0.65, -0.9]} outline={LINE} />
    <Box size={[2.1, 0.5, 1.0]} radius={0.22} color="#fff" at={[0, 1.25, -2.3]} outline={LINE} />
    {/* затылок на подушке и одеяло, которое дышит */}
    <Blob at={[0, 1.55 + awake * 0.25, -2.0]} scale={[0.5, 0.42, 0.42]} color="#5b3426" />
    <Blob at={[0, 0.95, -0.7]} scale={[2.05, 0.72 + Math.sin(t * 1.8) * 0.035, 1.45]} color="#4a86e8" />
    <Box size={[3.5, 0.24, 0.6]} radius={0.1} color="#dfe8ff" at={[0, 1.36, -1.62]} outline={LINE} />
    <Box size={[1.1, 1.0, 1.0]} radius={0.08} color="#9a5c36" at={[2.85, 0.5, -2.6]} outline={LINE} />
    <Box size={[0.95, 0.45, 0.3]} radius={0.08} color="#2c2850" at={[2.0, 2.85, -3.0]} outline={LINE} /><Decal w={0.85} h={0.38} px={[255, 114]} at={[2.0, 2.85, -2.83]} draw={(x) => { x.font = '800 92px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff5d73'; x.fillText(hour, 127, 62); }} />
    {glow > 0 && <pointLight position={[0.4, 4.4, -1.5]} intensity={glow} distance={9} color="#9dffcf" />}
  </group>
);

/** 5. Три часа ночи, батарейка садится. */
const weak = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [three] = scene.lines, {nod} = talk(c, 'steve'), beep = 0.35, on = t > beep && t < beep + 0.2 ? 1 : 0, low = inside(three, 0.55), droop = go(t, low, three.end);
  const face = stare(scene, t, fps, [[0, 'tired'], [beep, 'surprise'], [three.start, 'fear'], [low, 'sad'], [three.end, 'tired']]);
  return {
    ...NIGHT, ambient: ['#a3a2ff', 1.0], fill: [on ? '#ff3b4e' : '#9db4ff', on ? 6 : 1.6, [0.5, 5, 0]], camera: [mix(-0.7, 0.4, go(t, 0, end)), mix(2.8, 3.4, go(t, 0, three.start)), mix(12.6, 11, go(t, 0.5, end))], look: [0, mix(2.6, 3.25, go(t, 0, three.start)), -1], roll: 0,
    node: (
      <>
        <Sleepy t={t} awake={Math.max(0, ring(t, beep, 14, 4))} />
        <group position={[1.0, 5.15, -3.3]} rotation={[0.16 + nod, 0, droop * 0.12 + Math.sin(t * 40) * 0.006]} scale={0.8}><Detector face={face} lit={on} limbs={droop > 0 ? {left: {to: [-1.45, -1.45 - droop * 0.1, 0.35], bend: [-0.1, 0, 0.1], turn: 3}, right: {to: mix3([1.75, -1.25, 0.35], [0.75, 1.2, 0.6], droop), bend: [0.85, 0, 0], turn: 0.9}} : REST} /></group>
        {t > beep && t < beep + 0.8 && <Sign at={[-0.85, 3.9, -1.5]} text="BEEP!" color="#e0315c" w={2.2} size={0.66 * pop(t, beep)} turn={0.1} />}
        {/* севшая батарейка */}
        {t > low && <group position={[-1.15, 4.0, -1.2]} scale={0.8 * pop(t, low)}><Box size={[1.5, 0.75, 0.2]} radius={0.09} color="#fff6ea" outline={LINE} /><Box size={[0.14, 0.34, 0.2]} radius={0.04} color="#fff6ea" at={[0.84, 0, 0]} outline={LINE} /><Box size={[1.28, 0.54, 0.05]} radius={0.02} color="#3a3560" at={[0, 0, 0.1]} />{Math.sin(t * 13) > -0.3 && <Box size={[0.2, 0.44, 0.06]} radius={0.02} color="#ff3b4e" glow={0.8} at={[-0.5, 0, 0.12]} />}</group>}
        {t < beep && <Icon name="z" color="#cdd8ff" at={[0.7, 2.6 + t, -1.2]} size={0.4} />}
      </>
    ),
  };
};

/** Батарейка-крона с лицом. power от 0 до 1. */
const Battery9 = ({power, t}: {power: number; t: number}) => (
  <group>
    {[-0.32, 0.32].map((x, i) => <group key={x}><Cylinder top={i ? 0.19 : 0.15} h={0.18} color="#c9d5ee" at={[x, 1.28, 0]} /><mesh position={[x, 1.28, 0]}><cylinderGeometry args={[i ? 0.225 : 0.185, i ? 0.225 : 0.185, 0.25, 28]} /><meshBasicMaterial color={INK} side={1} /></mesh></group>)}
    <Box size={[1.45, 2.35, 0.8]} radius={0.12} color="#56508a" outline={LINE} /><Box size={[1.47, 0.62, 0.82]} radius={0.1} color="#ffb52e" at={[0, 0.88, 0]} />
    <Box size={[1.05, 0.3, 0.06]} radius={0.02} color="#1f1c38" at={[0, -0.82, 0.4]} /><Box size={[Math.max(0.06, 0.96 * power), 0.2, 0.06]} radius={0.02} color={power > 0.3 ? '#3ce07f' : '#ff3b4e'} glow={0.7} at={[-0.48 + 0.48 * Math.max(0.06, power), -0.82, 0.43]} />
    <Decal w={1.3} h={1.1} px={[260, 220]} at={[0, 0.0, 0.41]} draw={(x) => {
      x.lineCap = 'round'; x.lineWidth = 11; x.strokeStyle = INK;
      for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(130 + s * 46, 80, 36, 40, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(130 + s * 46, 88, power > 0.3 ? 16 : 10, 0, 7); x.fill(); x.beginPath(); x.moveTo(130 + s * 20, power > 0.3 ? 20 : 14); x.lineTo(130 + s * 76, power > 0.3 ? 20 : 32); x.stroke(); }
      x.beginPath(); if (power > 0.3) x.arc(130, 146, 26, 0.15 * Math.PI, 0.85 * Math.PI); else for (let i = 0; i <= 8; i++) x.lineTo(98 + i * 8, 172 + (i % 2 ? 7 : -7) * Math.sin(t * 30 > 0 ? 1.5 : 1)); x.stroke();
    }} />
  </group>
);

/** 6. Ночью прохладнее, и слабая батарейка слабеет ещё больше. */
const cold = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [why] = scene.lines, {nod} = talk(c, 'steve'), cool = go(t, why.start, inside(why, 0.45)), weaker = go(t, inside(why, 0.65), why.end), shiver = Math.sin(t * 50) * 0.02 * cool;
  const face = stare(scene, t, fps, [[0, 'calm'], [inside(why, 0.2), 'surprise'], [inside(why, 0.45), 'fear'], [inside(why, 0.7), 'sad']], {look: t < inside(why, 0.42) ? [0.9, 0.6] : t < why.end ? [-0.8, 0.9] : undefined});
  const level = mix(0.85, 0.24, cool), power = mix(0.3, 0.05, weaker);
  return {
    ...NIGHT, sky: '#171a4d', ambient: [cool > 0.5 ? '#9ec4ff' : '#c9b8ff', 1.15], fill: ['#8fd0ff', 1.5 + cool, [-2, 2, 5]], camera: [mix(0.7, -0.5, go(t, 0, end)), 0.8, mix(11.2, 10.4, go(t, 0, end))], look: [0, 0.85, 0], roll: mix(0.03, -0.03, go(t, 0, end)),
    node: (
      <>
        <Upstairs night={1} />
        <group position={[-0.1 + shiver, 2.35, -1.1]} rotation={[0.12 + nod, 0, shiver]} scale={0.72}><Detector face={face} limbs={cool > 0.4 ? {left: {to: [0.25, -0.95, 0.75], bend: [-0.95, -0.2, 0.2], turn: -1.3}, right: {to: [-0.25, -1.15, 0.85], bend: [0.95, -0.2, 0.2], turn: 1.3}} : REST} /></group>
        <group position={[-0.95 - shiver * 1.5, 0.1, 0.4]} rotation={[0, 0.15, weaker * 0.1]} scale={0.82}><Battery9 power={power} t={t} /></group>
        {/* градусник: столбик падает */}
        <group position={[1.25, 0.05, 0.4]}>
          <Box size={[0.72, 2.6, 0.3]} radius={0.13} color="#fff6ea" outline={LINE} /><Blob at={[0, -0.92, 0.18]} scale={[0.22, 0.22, 0.12]} color={cool > 0.6 ? '#4aa8ff' : '#ff4d5e'} />
          <Box size={[0.16, 1.75, 0.08]} radius={0.03} color="#c9c4e8" at={[0, 0.15, 0.16]} /><Box size={[0.13, 0.25 + 1.45 * level, 0.1]} radius={0.03} color={cool > 0.6 ? '#4aa8ff' : '#ff4d5e'} glow={0.4} at={[0, -0.72 + (0.25 + 1.45 * level) / 2, 0.18]} />
          {[0, 1, 2, 3, 4].map((i) => <Box key={i} size={[0.13, 0.03, 0.03]} radius={0.01} color={INK} at={[0.23, -0.4 + i * 0.32, 0.16]} />)}
        </group>
        {Array.from({length: 22}, (_, i) => { const d = (t * (0.12 + random(`sv${i}`) * 0.12) + random(`sn${i}`)) % 1; return <mesh key={i} position={[(random(`sx${i}`) - 0.5) * 5 + Math.sin(t + i) * 0.2, 4 - d * 6, 0.6 + random(`sz${i}`)]} rotation={[0, 0, t + i]} scale={(0.05 + random(`ss${i}`) * 0.05) * cool}><circleGeometry args={[1, 6]} /><meshBasicMaterial color="#e6f6ff" transparent opacity={0.9} toneMapped={false} /></mesh>; })}
      </>
    ),
  };
};

/** 7. Пищу, чтобы вы поменяли батарейку. */
const chirp = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [so] = scene.lines, beep = 0.25, {nod} = talk(c, 'steve'), give = go(t, inside(so, 0.55), so.end + 0.1, Easing.out(Easing.cubic)), IN = so.end + 0.18, full = go(t, IN, IN + 0.2), away = go(t, IN + 0.12, IN + 0.5), on = t > beep && t < beep + 0.2 ? 1 : 0;
  const face = stare(scene, t, fps, [[0, 'tired'], [beep, 'surprise'], [so.start, 'sad'], [inside(so, 0.6), 'surprise'], [IN, 'special'], [IN + 0.25, 'joy']], {look: give > 0 && t < IN ? [0.5, 0.9] : undefined});
  return {
    ...(full > 0.5 ? DAY : NIGHT), ambient: [full ? '#fff0e0' : '#b9b4ff', 1.25], fill: [full ? '#fff27a' : '#ffb070', 1.6 + full * 2, [2, 1, 5]], camera: [mix(-0.8, 0.3, go(t, 0, end)), 0.4, mix(10.6, 10, go(t, 0, end))], look: [0, 0.35, 0], roll: ring(t, IN, 22, 6) * 0.03,
    node: (
      <>
        <Upstairs night={full > 0.5 ? 0 : 1} />
        <group position={[0, 1.7 + Math.max(0, ring(t, IN, 14, 3)) * 0.15, -1.15]} rotation={[0.1 + nod, 0, Math.sin(t * 7) * 0.04 * full]} scale={0.88 * (1 + ring(t, IN, 20, 6) * 0.06)}>
          {/* дверца отсека снизу корпуса */}
          <Box size={[0.95, 0.3, 0.42]} radius={0.06} color="#56508a" at={[0, -1.3, 0.12]} outline={LINE} />
          <Detector face={face} lit={on} limbs={full ? {left: {to: [-1.8, 1.0 + Math.sin(t * 13) * 0.12, 0.6], bend: [-0.35, -0.35, 0], turn: 0.4}, right: {to: [1.8, 1.0 + Math.cos(t * 13) * 0.12, 0.6], bend: [0.35, -0.35, 0], turn: -0.4}} : t > so.start ? {left: {to: [-1.65, -0.9, 0.8], bend: [-0.3, -0.1, 0], turn: 1.6}, right: {to: [1.65, -0.9, 0.8], bend: [0.3, -0.1, 0], turn: -1.6}} : REST} />
        </group>
        {give > 0 && <group position={[mix(3.2, 0, give) + away * 3.4, mix(-1.6, -0.25, give) - away * 1.4, -0.72 + (1 - give) * 1.2]}>
          <group visible={away < 0.02}><group scale={0.36}><Battery9 power={1} t={t} /></group></group>
          <OwnerHand pose="hold" at={[0.62, -0.42, -0.12]} turn={[0, 0, 0.85]} size={0.58} />
        </group>}
        {on > 0 && <Sign at={[-1.2, 0.0, 0.2]} text="BEEP!" color="#e0315c" w={2.2} size={0.6 * pop(t, beep)} turn={0.1} />}
        <Burst t={t} from={IN} at={[0, 0.6, 0.4]} color={['#ffd23f', '#3ce07f', '#fff']} n={20} size={0.08} />
        <Rising t={t} from={IN + 0.1} at={[0, 0.4, 0.6]} name="bolt" color="#ffd23f" n={4} size={0.42} spread={3} />
      </>
    ),
  };
};

/** 8. Вы спите, потому что не сплю я. */
const sleep = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [all] = scene.lines, {nod} = talk(c, 'steve'), but = inside(all, 0.45), soft = go(t, but, all.end);
  const face = stare(scene, t, fps, [[0, 'surprise'], [all.start, 'hurt'], [but, 'calm'], [all.end, 'joy']], {look: t > but && t < all.end + 0.25 ? [-0.2, 0.9] : undefined});
  return {
    ...NIGHT, ambient: ['#a8a6ff', 1.05], fill: ['#9dffcf', 1.6 + soft, [0.6, 4.6, 0]], camera: [mix(0.8, -0.3, go(t, 0, end)), mix(3.6, 3.1, soft), mix(10.6, 12.4, soft)], look: [0, mix(3.7, 2.85, soft), -1],
    node: (
      <>
        <Sleepy t={t} hour="4:12" glow={3 + soft * 3} />
        <group position={[1.0, 5.15, -3.3]} rotation={[0.2 + nod, 0, Math.sin(t * 1.4) * 0.03]} scale={0.8}><Detector face={face} limbs={soft > 0.2 ? {left: {to: [0.15, -1.0, 0.8], bend: [-0.9, -0.25, 0.2], turn: -1.2}, right: {to: [-0.05, -1.05, 0.95], bend: [0.9, -0.25, 0.2], turn: 1.2}} : REST} /></group>
        {[0, 1, 2].map((i) => { const life = (t * 0.45 + i / 3) % 1; return <Icon key={i} name="z" color="#cdd8ff" at={[-0.75 - life * 0.5 + Math.sin(life * 6) * 0.1, 2.2 + life * 1.9, -1.4]} size={0.3 + life * 0.22} opacity={clamp((1 - life) * 3) * soft} />; })}
        <Rising t={t} from={all.end - 0.1} at={[0.75, 4.3, -2.4]} name="heart" color="#ff5d93" n={3} size={0.36} spread={1.4} />
      </>
    ),
  };
};

/** 9. Кто-то вздыхает в углу под одеждой: намёк на Грету. */
const next = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [had, who] = scene.lines, fire = inside(who, 0.64), {nod} = talk(c, 'steve'), up = go(t, had.end, who.start), on = t > fire ? 1 : 0, sigh = talk(c, 'greta');
  const face = stare(scene, t, fps, [[0, 'calm'], [had.start, 'surprise'], [who.start - 0.1, 'fear'], [fire, 'special']], {look: t < fire ? [-0.7, 0.9] : undefined});
  return {
    ...NIGHT, ambient: [on ? '#ff9aa8' : '#8d8cff', on ? 0.9 + siren(t) * 0.4 : 0.75], fill: [on ? '#ff3b4e' : '#8fa8ff', on ? 3 + siren(t) * 5 : 1.4, [0.6, 4, 1]], camera: [mix(-0.4, 0.3, go(t, 0, end)), 2.9, mix(11.6, 12.4, up)], look: [mix(-0.2, 0.05, up), mix(2.5, 2.95, up), -1], roll: on * Math.sin(t * 40) * 0.012,
    node: (
      <>
        <Living night={1} window={false} picture={false} />
        <Waves t={t} at={[0.9, 5.3, -3.5]} power={on} />
        <group position={[0.9, 5.3, -3.35]} rotation={[0.2 + nod, -0.12, on * Math.sin(t * 34) * 0.05]} scale={0.74}><Detector face={face} lit={on * siren(t)} limbs={on ? panic(t) : t > who.start - 0.2 ? {left: {to: [-1.75, -0.7, 0.9], bend: [-0.3, -0.1, 0], hand: 'point', turn: 2.3}, right: {to: [0.95, 0.55, 0.85], bend: [0.8, -0.1, 0], turn: 1.1}} : REST} /></group>
        {/* дорожка целиком под одеждой */}
        <group position={[-0.75, sigh.bob * 0.6, -2.2]} rotation={[0, 0.22, sigh.on * Math.sin(t * 5) * 0.015]} scale={0.8}>
          <Treadmill band={false}>
            <Shirt at={[-0.35, 0.1, 0.34]} turn={[0.06, 0, 0.1]} size={1.15} /><Jeans at={[0.95, -0.55, 0.42]} turn={[0.05, 0, -0.08]} size={0.95} /><Towel at={[-1.2, -0.75, 0.42]} turn={[0.05, 0, 0.05]} size={1.0} color="#39c98a" />
          </Treadmill>
        </group>
        {t > had.end && t < fire && <Sign at={[0.95, 3.6, -1.5]} text="?" color="#7a5cff" w={0.8} size={0.75 * pop(t, had.end + 0.1)} turn={0.12} />}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#04040f', opacity: go(t, end - 0.25, end)}} />,
  };
};

const SCENES = {toast, hello, false: alarms, towel, weak, cold, chirp, sleep, next};
export const STEVE = Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`steve-${name}`, shot])) as Record<`steve-${keyof typeof SCENES}`, (c: Context) => Staged>;
