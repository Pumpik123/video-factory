/** Ролик-знакомство: беговая дорожка Грета. */
import type {ReactNode} from 'react';
import {Easing, random} from 'remotion';
import {Blob, Box, Decal, INK, LINE, Phone, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, Rising, Smoke, talk} from './kit';
import {Jeans, Shirt, Sock, Towel} from './cloth';
import {Living, Vacuum, cheer} from './kevin';
import {Alarm, Router} from './models';
import {Kettle, Label, Puck, Treadmill} from './newcomers';
import {Cylinder, Window} from './rooms';
import {faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {DAY, NIGHT, Sign, type Context, type Staged} from './shots';

const S = 0.78;
const hips: {left: Arm; right: Arm} = {left: {to: [-1.5, 1.75, 0.75], bend: [-0.75, 0.05, 0], hand: 'fist'}, right: {to: [1.5, 1.75, 0.75], bend: [0.75, 0.05, 0], hand: 'fist'}};
const clap = (t: number): {left: Arm; right: Arm} => { const d = Math.abs(Math.sin(t * 11)) * 0.32; return {left: {to: [-0.1 - d, 1.55, 1.3], bend: [-1.0, -0.2, 0.1], turn: -0.5}, right: {to: [0.1 + d, 1.55, 1.3], bend: [1.0, -0.2, 0.1], turn: 0.5}}; };
const point = (t: number): Arm => ({to: [2.05, 3.7, 0.7], bend: [0.35, -0.3, 0], hand: 'point', turn: -0.15 + Math.sin(t * 10) * 0.2});

/** Вешалка с рубашкой на пульте и вещи на поручнях. n: сколько уже повесили. */
export const Hung = ({n, t}: {n: number; t: number}) => {
  const items: [V3, ReactNode][] = [
    [[-1.27, 1.95, 0.95], <Towel key="a" at={[0, -0.86, 0]} size={0.86} color="#39c98a" />], [[1.27, 1.95, 0.95], <Jeans key="b" at={[0, -0.72, 0]} size={0.98} />],
    [[-1.5, 3.75, 0.32], <Sock key="c" at={[0, -0.85, 0]} size={0.8} />], [[1.3, 4.0, 0.34], <Towel key="d" at={[0, -0.8, 0]} size={0.8} color="#ff9f43" />],
    [[0, 4.05, 0.36], <Shirt key="e" at={[0, -0.72, 0]} size={1.12} />],
  ];
  return <>{items.map(([at, node], i) => { const k = go(n, i, i + 1, Easing.linear); return k > 0 && <group key={i} position={[at[0], at[1] + (1 - k) * 2.2, at[2] + (1 - k) * 0.6]} rotation={[0, 0, Math.sin(t * 3 + i) * 0.03 + (1 - k) * 0.6]}>{node}</group>; })}</>;
};

/** Белая кроссовка с носком, пятка в начале координат. */
const Sneaker = ({at, turn = 0, color = '#3f6fd1'}: {at: V3; turn?: number; color?: string}) => (
  <group position={at} rotation={[turn, 0, 0]}>
    <Blob at={[0, 0.2, -0.28]} scale={[0.2, 0.17, 0.36]} color={color} /><Blob at={[0, 0.3, 0]} scale={[0.19, 0.24, 0.2]} color={color} />
    <Box size={[0.42, 0.12, 0.98]} radius={0.05} color="#fff" at={[0, 0.05, -0.18]} outline={0.025} />
    <Cylinder top={0.17} bottom={0.16} h={0.4} color="#fff" at={[0, 0.62, 0.03]} /><mesh position={[0, 0.62, 0.03]}><cylinderGeometry args={[0.2, 0.19, 0.46, 24]} /><meshBasicMaterial color={INK} side={1} /></mesh>
    <mesh position={[0, 0.68, 0.03]}><cylinderGeometry args={[0.176, 0.176, 0.07, 24]} /><meshStandardMaterial color="#e0315c" /></mesh>
  </group>
);

/** Листок календаря. */
const Page = ({at, day, size, turn = 0}: {at: V3; day: string; size: number; turn?: number}) => (
  <group position={at} rotation={[0, 0, turn]} scale={size}>
    <Box size={[1.7, 1.75, 0.12]} radius={0.05} color="#fffaf0" outline={0.04} /><Box size={[1.7, 0.5, 0.14]} radius={0.05} color="#e0315c" at={[0, 0.63, 0]} />
    <Label text="JANUARY" at={[0, 0.63, 0.09]} w={1.5} h={0.36} color="#fff" /><Label text={day} at={[0, -0.24, 0.09]} w={1.5} h={1.05} />
  </group>
);

/** 1. Я не вешалка. */
const hanger = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [am] = scene.lines, {nod, bob} = talk(c, 'greta'), puff = am.start - 0.18, off = go(t, puff, puff + 0.45, Easing.out(Easing.quad)), more = go(t, am.end + 0.1, am.end + 0.38, Easing.in(Easing.quad));
  const face = faceAt(scene, 'greta', t, fps, [[0, 'anger'], [am.start, 'calm'], [inside(am, 0.56), 'anger'], [am.end, 'sarcasm'], [am.end + 0.36, 'surprise'], [am.end + 0.6, 'tired']]);
  return {
    ...DAY, camera: [mix(1.2, -0.2, go(t, 0, end)), 2.4, mix(10.2, 9.4, go(t, 0, am.end))], look: [0, 1.65, 0], roll: mix(0.04, 0, go(t, 0, end)), fill: ['#fff2d0', 1.4, [-3, 4, 6]],
    node: (
      <>
        <Living />
        <group position={[0, bob * 0.4, -0.6]} rotation={[nod * 0.4, 0, 0]} scale={S}>
          <Treadmill face={face} limbs={t > inside(am, 0.56) && t < am.end ? {left: hips.left, right: point(t)} : hips} />
          <Hung n={2} t={t} />
          {/* рубашку сдувает с лица */}
          {off < 1 && <Shirt at={[off * 4.2, 3.3 + Math.sin(off * Math.PI) * 1.1, 0.42 + off * 1.4]} turn={[0, 0, -off * 2.2 + (t > puff - 0.25 ? Math.sin(t * 45) * 0.03 : 0)]} size={1.2} />}
          {more > 0 && <Sock at={[0.25, mix(6.4, 3.85, more) - 0.55, 0.42]} turn={[0, 0, 0.5 + ring(t, am.end + 0.38, 16, 4) * 0.2]} size={0.95} />}
        </group>
        <Burst t={t} from={puff} at={[0, 2.2, 0.6]} color={['#fff', '#ffe0ec']} n={12} size={0.07} />
      </>
    ),
  };
};

/** 2. Первое января: две минуты бега. */
const january = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [first] = scene.lines, {nod, bob} = talk(c, 'greta'), ran = inside(first, 0.42), proud = inside(first, 0.84), stop = first.end - 0.1, pace = t < stop ? 1 : 0, run = Math.min(t, stop) * 3.2;
  const face = faceAt(scene, 'greta', t, fps, [[0, 'anger'], [first.start, 'calm'], [ran, 'joy'], [proud, 'special'], [first.end, 'joy']], {look: t > ran && t < proud ? [0, 0.9] : undefined});
  const step = (i: number): [V3, number] => { const a = run * 4 + i * Math.PI; return [[(i ? 0.36 : -0.36), 0.42 + Math.max(0, Math.sin(a)) * 0.42 * pace, 2.05 + Math.cos(a) * 0.55 * pace], pace * Math.sin(a - 0.6) * 0.4]; };
  const clock = t > proud ? '2:00' : `${Math.floor(go(t, 0.2, proud, Easing.linear) * 2)}:${String(Math.floor(go(t, 0.2, proud, Easing.linear) * 120) % 60).padStart(2, '0')}`;
  return {
    ...DAY, camera: [mix(-1.3, 0.5, go(t, 0, end)), 2.7, mix(10.6, 9.8, go(t, 0, end))], look: [0, 1.75, 0], roll: Math.sin(t * 13) * 0.008 * pace, fill: ['#fff27a', 1.6, [-3, 4, 6]],
    node: (
      <>
        <Living picture={false} />
        <Page at={[-1.5, 4.55, -2.2]} day="1" size={0.8 * pop(t, 0.12)} turn={0.06} />
        <group position={[0, bob * 0.4 + pace * Math.abs(Math.sin(run * 4)) * 0.03, -0.7]} rotation={[nod * 0.4, 0, 0]} scale={S}>
          <Treadmill face={face} run={run} limbs={t < proud ? clap(t) : {left: hips.left, right: {to: [0.5, 1.7, 1.15], bend: [1.0, -0.1, 0.1], turn: 0.9}}} />
          {[0, 1].map((i) => { const [at, turn] = step(i); return <Sneaker key={i} at={at} turn={turn} />; })}
          {pace > 0 && [0, 1].map((i) => <Icon key={i} name="sweat" color="#8fe3ff" at={[(i ? 0.8 : -0.8), 1.3 - ((t * 1.7 + i * 0.5) % 1) * 0.6, 2.2]} size={0.24} />)}
        </group>
        <Sign at={[1.25, 4.5, -1.6]} text={clock} color="#2fae6b" w={1.9} size={0.72} turn={-0.06} />
        <Burst t={t} from={proud} at={[0, 3.2, 1]} color={['#ffd23f', '#e0315c', '#3f6fd1', '#fff']} n={26} size={0.09} />
      </>
    ),
  };
};

/** 3. Второе января: одна рубашка, потом десять. */
const shirts = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [second, had] = scene.lines, {nod} = talk(c, 'greta'), one = inside(second, 0.52), ten = inside(second, 0.78), dream = go(t, second.end, had.start);
  const n = keys(t, [[one, 0], [one + 0.3, 1], [ten, 1], [second.end, 4]], Easing.linear);
  const face = faceAt(scene, 'greta', t, fps, [[0, 'joy'], [one + 0.15, 'surprise'], [ten, 'hurt'], [second.end, 'sad'], [had.start - 0.1, 'special']], {look: t > one && t < ten ? [-0.9, 0.7] : undefined});
  return {
    ...DAY, ambient: [dream > 0.5 ? '#d9c8ff' : '#fff0e0', 1.3], sun: ['#ffe3c4', mix(2.5, 1.3, dream), [5, 9, 6]], fill: ['#ffb0d0', 1.3, [-3, 4, 6]], camera: [mix(0.8, -0.2, go(t, 0, end)), 2.5, mix(10.4, 8.7, dream)], look: [0, mix(1.75, 2.0, dream), 0], roll: mix(0, 0.03, dream),
    node: (
      <>
        <Living picture={false} night={dream > 0.5 ? 1 : 0} />
        <Page at={[-1.5, 4.6, -2.2]} day={t > second.end ? '31' : t > ten ? '9' : '2'} size={0.78} turn={0.06 + ring(t, ten, 20, 6) * 0.15} />
        <group position={[0, 0, -0.7]} rotation={[nod * 0.3, 0, 0]} scale={S}><Treadmill face={face} limbs={{left: {to: [-1.75, 1.2, 0.45], bend: [-0.2, 0, 0], turn: 2.9}, right: {to: [1.75, 1.2, 0.45], bend: [0.2, 0, 0], turn: -2.9}}} /><Hung n={n} t={t} /></group>
        {/* мечта: пьедестал в облачке */}
        {dream > 0 && <group position={[0.85, 4.55, -1.4]} scale={0.85 * pop(t, second.end + 0.05, 0.9)}>
          {[[-0.7, 0, 0.55], [-0.15, 0.25, 0.68], [0.5, 0.15, 0.62], [0.15, -0.2, 0.7]].map(([x, y, r]) => <mesh key={x} position={[x, y, 0]} scale={[r, r * 0.85, 0.2]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>)}
          {[0.16, 0.1].map((r, i) => <mesh key={r} position={[-0.75 - i * 0.18, -0.75 - i * 0.28, 0]} scale={r}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>)}
          <Puck r={0.36} h={0.1} at={[0, 0.0, 0.3]} color="#ffd23f" outline={0.03} /><Label text="1" at={[0, 0, 0.4]} w={0.5} h={0.5} color="#a3621a" /><Box size={[0.16, 0.4, 0.05]} radius={0.02} color="#e0315c" at={[-0.14, 0.48, 0.25]} turn={[0, 0, 0.35]} outline={0.02} /><Box size={[0.16, 0.4, 0.05]} radius={0.02} color="#3f6fd1" at={[0.14, 0.48, 0.25]} turn={[0, 0, -0.35]} outline={0.02} />
        </group>}
      </>
    ),
  };
};

/** Портрет дедушки: ступальное колесо с усами. */
const Portrait = () => (
  <group>
    <Box size={[2.3, 2.7, 0.2]} radius={0.09} color="#b07a2e" outline={LINE} /><Box size={[1.95, 2.35, 0.1]} radius={0.04} color="#7a4f1c" at={[0, 0, 0.08]} />
    <Decal w={1.85} h={2.25} px={[370, 450]} at={[0, 0, 0.14]} draw={(x) => {
      x.fillStyle = '#e6cfa3'; x.fillRect(0, 0, 370, 450); x.strokeStyle = '#4a3216'; x.lineWidth = 9; x.lineCap = 'round';
      x.translate(185, 205); x.fillStyle = '#c49a5e'; x.beginPath(); x.arc(0, 0, 140, 0, 7); x.fill(); x.stroke();
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; x.beginPath(); x.moveTo(Math.cos(a) * 140, Math.sin(a) * 140); x.lineTo(Math.cos(a) * 166, Math.sin(a) * 166); x.stroke(); }
      for (const s of [-1, 1]) { x.fillStyle = '#fff6e0'; x.beginPath(); x.ellipse(s * 46, -26, 30, 26, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#4a3216'; x.beginPath(); x.arc(s * 46 + 4, -20, 11, 0, 7); x.fill(); x.lineWidth = 15; x.beginPath(); x.moveTo(s * 18, -62); x.lineTo(s * 78, -78); x.stroke(); x.lineWidth = 9;
        x.beginPath(); x.moveTo(0, 32); x.bezierCurveTo(s * 30, 8, s * 74, 34, s * 104, 6); x.bezierCurveTo(s * 86, 66, s * 34, 68, 0, 42); x.fill(); }
      x.beginPath(); x.moveTo(-20, 88); x.quadraticCurveTo(0, 80, 20, 88); x.stroke();
      x.fillStyle = '#4a3216'; x.font = '800 40px Rubik'; x.textAlign = 'center'; x.fillText('GRANDPA', 0, 218);
    }} />
  </group>
);

/** 4. Мой дедушка работал в тюрьме. */
const prison = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [cruel] = scene.lines, {nod, bob} = talk(c, 'greta'), grand = inside(cruel, 0.56), show = go(t, grand - 0.15, grand + 0.3), drop = cruel.end - 0.05, bars = go(t, drop - 0.22, drop, Easing.in(Easing.quad)), bang = ring(t, drop, 26, 6);
  const face = faceAt(scene, 'greta', t, fps, [[0, 'sarcasm'], [cruel.start, 'anger'], [grand - 0.1, 'special'], [inside(cruel, 0.7), 'calm'], [drop, 'sarcasm']], {look: show > 0.3 && t < inside(cruel, 0.78) ? [0.9, -0.6] : undefined});
  return {
    ...DAY, ambient: ['#ffe9d6', mix(1.35, 0.95, show)], sun: ['#ffe0b0', mix(2.4, 1.5, show), [5, 9, 6]], fill: ['#ffb46b', 2, [2, 5, 3]], camera: [mix(-1.0, 0.35, go(t, 0, end)), 2.6, mix(10, 11, show)], look: [0.05, 2.15, 0], roll: bang * 0.03,
    node: (
      <>
        <Living picture={false} window={false} />
        <group position={[-0.62, bob * 0.4, -0.9]} rotation={[nod * 0.4, 0.14, 0]} scale={0.7}><Treadmill face={face} limbs={{left: hips.left, right: show > 0.3 ? {to: [1.95, 3.85, 0.7], bend: [0.3, -0.35, 0], hand: 'point', turn: -0.75 + Math.sin(t * 9) * 0.08} : hips.right}} /></group>
        <group position={[1.15, mix(8.6, 4.75, show), -3.0]} rotation={[0, -0.08, Math.sin(t * 3) * 0.02 * (1 - bars) + ring(t, grand + 0.3, 12, 4) * 0.06]} scale={0.92}><Portrait /></group>
        {/* решётка */}
        {bars > 0 && <group position={[0, mix(8, 0, bars), 1.9]}>{[-1.8, -1.04, 0.06, 1.5].map((x) => <Tube key={x} points={[[x, -1.2, 0], [x, 7.5, 0]]} radius={0.075} color="#5a5f86" steps={4} />)}<Box size={[6, 0.2, 0.2]} radius={0.05} color="#5a5f86" at={[0, 3.05, 0]} outline={LINE} /><Box size={[6, 0.2, 0.2]} radius={0.05} color="#5a5f86" at={[0, 0.1, 0]} outline={LINE} /></group>}
      </>
    ),
  };
};

/** Полосатая тюремная шапочка. */
const Cap = ({at, size = 1}: {at: V3; size?: number}) => (
  <group position={at} scale={size}>{[0, 1, 2, 3].map((i) => <Cylinder key={i} top={0.62 - i * 0.02} h={0.15} color={i % 2 ? '#fff' : '#2c2850'} at={[0, i * 0.15, 0]} />)}<mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.63, 0.67, 0.67, 40]} /><meshBasicMaterial color={INK} side={1} /></mesh></group>
);

/** 5. Ступальное колесо, Англия, 1818 год. */
const wheel = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [eng, die] = scene.lines, R = 3.0, spin = t * 0.75, puff = talk(c, 'phil'), long = go(t, inside(eng, 0.75), eng.end);
  const fp = faceAt(scene, 'phil', t, fps, [[0, 'fear'], [eng.start, 'tired'], [inside(eng, 0.6), 'sad'], [die.start - 0.1, 'special']], {look: t < die.start ? [0, 0.7] : undefined});
  const fb = faceAt(scene, 'bella', t, fps, [[0, 'anger'], [inside(eng, 0.54), 'hurt'], [die.start, 'surprise']]), fr = faceAt(scene, 'rowan', t, fps, [[0, 'sad'], [die.start, 'special']]);
  const spot = (a: number): [V3, V3] => [[Math.sin(a) * (R - 0.03), Math.cos(a) * (R - 0.03), 0.25], [0, 0, -a * 0.55]];
  const feet = (i: number): [V3, V3] => [[-0.42, 0.14 + Math.max(0, Math.sin(t * 7 + i)) * 0.4, 0.1], [0.42, 0.14 + Math.max(0, -Math.sin(t * 7 + i)) * 0.4, 0.1]];
  const arms = (i: number): {left: Arm; right: Arm} => ({left: {to: [-1.15, 1.3 + Math.sin(t * 7 + i) * 0.3, 0.5], bend: [-0.2, -0.2, 0]}, right: {to: [1.15, 1.3 - Math.sin(t * 7 + i) * 0.3, 0.5], bend: [0.2, -0.2, 0]}});
  return {
    sky: '#3a3550', ambient: ['#c9bfe6', 1.1], sun: ['#ffe0a8', 2.2, [-4, 9, 6]], fill: ['#ffb46b', 2.2, [3, 4, 4]], camera: [mix(-1.1, 0.7, go(t, 0, end)), 2.2, mix(11.8, 10.4, go(t, eng.end - 0.3, die.start + 0.1))], look: [0, mix(1.7, 1.95, go(t, eng.end - 0.3, die.start)), 0], roll: Math.sin(t * 1.5) * 0.02,
    node: (
      <>
        <mesh position={[0, 3, -3.4]} receiveShadow><planeGeometry args={[34, 26]} /><meshStandardMaterial color="#4d4766" roughness={1} /></mesh>
        {Array.from({length: 70}, (_, i) => { const row = Math.floor(i / 7); return <Box key={i} size={[1.5, 0.72, 0.2]} radius={0.09} color={['#6b6488', '#625b7e', '#746d92'][Math.floor(random(`st${i}`) * 3)]} at={[(i % 7 - 3) * 1.58 + (row % 2) * 0.79 - 0.4, row * 0.8 - 1.6, -3.3]} rough={1} />; })}
        <group position={[1.35, 5.05, -3.1]}><mesh><planeGeometry args={[1.3, 1.5]} /><meshBasicMaterial color="#9fd8ff" toneMapped={false} /></mesh>{[-0.4, 0, 0.4].map((x) => <Tube key={x} points={[[x, -0.8, 0.08], [x, 0.8, 0.08]]} radius={0.055} color="#2c2850" outline={0} steps={3} />)}<Box size={[1.6, 0.18, 0.4]} radius={0.05} color="#8a83a8" at={[0, -0.82, 0.1]} outline={LINE} /></group>
        {/* колесо со ступенями */}
        <group position={[0, -1.7, -0.7]}>
          <group rotation={[0, 0, -spin]}>
            <Puck r={R - 0.22} h={0.9} color="#8a5a34" /><Puck r={R - 0.75} h={1.0} color="#a8703f" outline={0} /><Puck r={0.45} h={1.2} color="#5a3a20" />
            {Array.from({length: 18}, (_, i) => { const a = i / 18 * Math.PI * 2; return <Box key={i} size={[0.16, 0.5, 1.5]} radius={0.05} color="#d9a066" at={[Math.sin(a) * (R - 0.1), Math.cos(a) * (R - 0.1), 0]} turn={[0, 0, -a]} outline={0.025} />; })}
            {Array.from({length: 6}, (_, i) => <Box key={i} size={[0.22, 2 * R - 0.6, 0.12]} radius={0.04} color="#6e4526" at={[0, 0, 0.52]} turn={[0, 0, i * Math.PI / 6]} />)}
          </group>
          {([[-0.47, 'r'], [0, 'p'], [0.47, 'b']] as const).map(([a, who], i) => { const [at, turn] = spot(a); return (
            <group key={who} position={[at[0], at[1] + Math.abs(Math.sin(t * 7 + i)) * 0.06, at[2]]} rotation={turn} scale={who === 'p' ? 0.5 : 0.41}>
              {who === 'p' && <><Phone face={fp} screen={{percent: 3}} glow={0.2} limbs={{...(t > die.start ? {left: {to: [-1.15, 2.6, 0.4], bend: [-0.2, -0.2, 0], turn: 0.5}, right: {to: [0.5, 3.2, 0.6], bend: [0.85, 0.1, 0], turn: 1}} : arms(i)), feet: feet(i)}} /><Cap at={[0, 3.45 + puff.bob, 0]} /></>}
              {who === 'r' && <><Router face={fr} limbs={{...arms(i), feet: feet(i)}} /><Cap at={[0, 2.42, 0]} /></>}
              {who === 'b' && <><Alarm face={fb} limbs={{...arms(i), feet: feet(i)}} /><Cap at={[0, 3.0, 0.3]} size={0.95} /></>}
            </group>); })}
        </group>
        <Sign at={[-1.3, 5.0, -1]} text="1818" color="#8a5a34" w={2.0} size={0.8 * pop(t, eng.start + 0.5)} turn={0.07} />
        {long > 0 && t < die.start && <Sign at={[1.2, 3.95, 0]} text="6 HOURS" color="#e0315c" w={2.8} size={0.55 * pop(t, inside(eng, 0.78))} turn={-0.08} />}
      </>
    ),
  };
};

/** 6. Англия это запретила. А вы платите. */
const gym = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [then] = scene.lines, {nod, bob} = talk(c, 'greta'), ban = inside(then, 0.28), now = inside(then, 0.6), card = go(t, now, inside(then, 0.85), Easing.out(Easing.back(1.2))), beep = then.end - 0.1;
  const face = faceAt(scene, 'greta', t, fps, [[0, 'calm'], [ban, 'joy'], [now, 'sarcasm'], [beep, 'special'], [beep + 0.35, 'sarcasm']], {look: t > now && t < beep ? [0.7, 0.8] : undefined});
  return {
    ...DAY, camera: [mix(-0.9, 0.5, go(t, 0, end)), 2.6, mix(10.4, 9.7, go(t, 0, end))], look: [0, 1.95, 0], roll: ring(t, ban, 24, 6) * 0.03, fill: ['#fff27a', 1.6, [-3, 4, 6]],
    node: (
      <>
        <Living picture={false} />
        <group position={[mix(0, -0.45, card), bob * 0.4, -0.8]} rotation={[nod * 0.4, mix(-0.1, 0.12, card), 0]} scale={0.74}><Treadmill face={face} limbs={{left: t > ban && t < now ? {to: [-1.95, 3.7, 0.7], bend: [-0.35, -0.35, 0], hand: 'point', turn: 0.15} : hips.left, right: card > 0.4 ? {to: [1.75, 1.55, 1.35], bend: [0.35, -0.2, 0], turn: -1.2} : hips.right}} /></group>
        {t > ban - 0.05 && <group position={[-1.2, 4.7, -0.8]} rotation={[0, 0, 0.12]} scale={0.72 * pop(t, ban)}>
          <Puck r={0.95} h={0.14} color="#fff6ea" /><group scale={0.52} position={[0, 0, 0.14]}><Puck r={0.95} h={0.1} color="#a8703f" />{Array.from({length: 8}, (_, i) => <Box key={i} size={[0.12, 2.2, 0.06]} radius={0.02} color="#6e4526" at={[0, 0, 0.05]} turn={[0, 0, i * Math.PI / 8]} />)}</group>
          <mesh position={[0, 0, 0.27]}><torusGeometry args={[0.85, 0.12, 12, 48]} /><meshBasicMaterial color="#e0315c" /></mesh><Box size={[1.7, 0.22, 0.1]} radius={0.04} color="#e0315c" at={[0, 0, 0.27]} turn={[0, 0, 0.78]} />
        </group>}
        {/* карта в спортзал */}
        {card > 0 && <group position={[mix(3.2, 1.0, card), mix(-1.5, 2.2, card), 1.0]} rotation={[0, 0, 0.1 + Math.sin(t * 6) * 0.03]}>
          <group rotation={[0, 0, 0]}><Box size={[1.35, 0.9, 0.05]} radius={0.02} color="#7a5cff" outline={0.03} /><Box size={[1.35, 0.18, 0.055]} radius={0.02} color="#2c2850" at={[0, 0.24, 0]} /><Label text="GYM" at={[-0.24, -0.02, 0.04]} w={0.8} h={0.38} color="#fff" /><Label text="EVERY MONTH" at={[-0.02, -0.3, 0.04]} w={1.2} h={0.22} color="#ffd23f" /></group>
          <OwnerHand pose="hold" at={[0.42, -0.78, -0.13]} turn={[0, 0, 0.22]} size={0.55} />
        </group>}
        <Rising t={t} from={beep} at={[1.2, 2.7, 1.1]} name="star" color="#ffd23f" n={4} size={0.36} spread={1.5} />
      </>
    ),
  };
};

/** 7. И всё равно жду. */
const wait = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [you] = scene.lines, {nod} = talk(c, 'greta'), dress = inside(you, 0.46), still = inside(you, 0.77), soft = go(t, still - 0.2, you.end);
  const face = faceAt(scene, 'greta', t, fps, [[0, 'tired'], [you.start, 'calm'], [dress, 'hurt'], [still, 'special'], [you.end + 0.1, 'calm']], {look: soft > 0.6 ? [0.35, 0.9] : undefined});
  return {
    ...NIGHT, ambient: ['#a8a2ff', 1.05], fill: ['#ffb8d6', 1.5 + soft * 1.2, [2, 2.5, 4]], camera: [mix(1.2, -0.2, go(t, 0, end)), 2.3, mix(11.2, 9.6, go(t, 0, end))], look: [0, mix(1.9, 1.7, soft), 0],
    node: (
      <>
        <Living night={1} picture={false} />
        <group position={[-0.1, 0, -0.9]} rotation={[nod * 0.3, 0.05, 0]} scale={0.76}><Treadmill face={face} limbs={{left: {to: [-1.75, 1.2, 0.45], bend: [-0.2, 0, 0], turn: 2.9}, right: {to: mix3([1.75, 1.2, 0.45], [1.6, 1.0, 1.6], soft), bend: [0.25, 0, 0.1], turn: -2.6}}} /><Hung n={4} t={t * 0.6} /></group>
        {/* кроссовки ждут рядом */}
        <group position={[1.2, 0, 1.5]} rotation={[0, 0.5, 0]} scale={0.7}><Sneaker at={[-0.27, 0, 0]} /><Sneaker at={[0.27, 0, 0.06]} /></group>
        {soft > 0 && [0, 1, 2].map((i) => <Icon key={i} name="star" color="#fff6d6" at={[1.05 + i * 0.35, 0.95 + (i % 2) * 0.35, 1.8]} size={0.2 * soft * Math.abs(Math.sin(t * 3 + i))} turn={t} />)}
      </>
    ),
  };
};

/** 8. Кевин бежит по полотну. */
const kevin = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [ooh, fin] = scene.lines, {nod, bob} = talk(c, 'greta'), kid = talk(c, 'kevin'), on = go(t, 0.1, ooh.start + 0.15, Easing.out(Easing.quad)), go1 = fin.start, speed = t < go1 ? 0 : 1, run = Math.max(0, t - go1) * 4 + Math.pow(Math.max(0, t - go1), 2) * 1.2, fly = go(t, go1, go1 + 0.55, Easing.out(Easing.quad));
  const face = faceAt(scene, 'greta', t, fps, [[0, 'tired'], [ooh.start, 'surprise'], [fin.start - 0.1, 'joy'], [inside(fin, 0.4), 'special'], [inside(fin, 0.6), 'joy']], {look: t < fin.end ? [0, 0.95] : undefined});
  const boy = faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [ooh.start, 'special'], [go1 + 0.1, 'surprise'], [go1 + 0.6, 'special']]);
  return {
    ...DAY, camera: [mix(-1.1, 0.7, go(t, 0, end)), 3.0, mix(10.6, 9.9, go(t, 0, end))], look: [0, 1.75, 0], roll: speed * Math.sin(t * 22) * 0.008, fill: ['#fff27a', 1.7, [-3, 4, 6]],
    node: (
      <>
        <Living picture={false} />
        <group position={[0, bob * 0.4, -0.9]} rotation={[nod * 0.4, 0, 0]} scale={S}>
          <Treadmill face={face} run={run} limbs={t > go1 ? {left: {to: [-1.9, 3.7 + Math.sin(t * 15) * 0.2, 0.6], bend: [-0.35, -0.35, 0], hand: 'fist'}, right: {to: [1.9, 3.7 + Math.cos(t * 15) * 0.2, 0.6], bend: [0.35, -0.35, 0], hand: 'fist'}} : {left: hips.left, right: hips.right}} />
          {fly < 1 && <group position={[0, fly * 2.2, fly * 1.5]}><group position={[-fly * 3.5, 0, 0]} rotation={[0, 0, fly * 1.2]}><Hung n={1} t={t} /></group><group position={[1.27 + fly * 3.5, 1.23, 0.95]} rotation={[0, 0, -fly * 1.2]}><Jeans size={0.98} /></group></group>}
          <group position={[0, 0.42 + kid.bob * 0.6 + speed * Math.abs(Math.sin(t * 17)) * 0.08, mix(5.6, 2.3, on) + speed * Math.sin(t * 5) * 0.12]} rotation={[-0.05, speed * Math.sin(t * 9) * 0.1, 0]} scale={0.56}><Vacuum face={boy} spin={t * 14} limbs={cheer(t)} /></group>
        </group>
        {speed > 0 && [0, 1, 2, 3].map((i) => { const life = (t * 2.6 + i / 4) % 1; return <Box key={i} size={[0.05, 0.05, 0.9]} radius={0.02} color="#fff" glow={0.6} at={[(i % 2 ? 1 : -1) * 1.15, 0.6 + (i % 3) * 0.25, mix(-0.5, 2.6, life)]} />; })}
        {speed > 0 && <Smoke t={t * 1.5} at={[0, 0.3, 0.2]} color="#f2e2cc" power={0.55} n={6} spread={1.6} />}
        {t > fin.end - 0.1 && <Sign at={[0, 4.95, -0.6]} text="0:07" color="#2fae6b" w={1.9} size={0.75 * pop(t, fin.end - 0.1)} turn={0.05} />}
      </>
    ),
  };
};

/** 9. На кухне кто-то кипит: намёк на Долорес. */
const next = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [calm, loud, one] = scene.lines, {nod} = talk(c, 'greta'), rage = go(t, loud.start - 0.05, loud.start + 0.1) * (1 - go(t, loud.end + 0.2, loud.end + 0.6)), quiver = talk(c, 'dolores').on;
  const face = faceAt(scene, 'greta', t, fps, [[0, 'tired'], [calm.start, 'calm'], [loud.start, 'surprise'], [one.start - 0.1, 'sarcasm']], {look: t < one.start ? [1, -0.1] : t < inside(one, 0.6) ? [0.6, 0] : undefined});
  return {
    ...NIGHT, ambient: ['#9a95ff', 0.95], fill: [rage > 0.3 ? '#ff4d3a' : '#ffb46b', 2 + rage * 6, [2.2, 3, 0]], camera: [mix(-0.5, 0.3, go(t, 0, end)), 2.6, 11.4], look: [0.05, 2.0, 0], roll: rage * Math.sin(t * 42) * 0.012,
    node: (
      <>
        <Living night={1} window={false} picture={false} />
        <group position={[-0.72, 0, -0.6]} rotation={[nod * 0.4, 0.2, 0]} scale={0.66}><Treadmill face={face} limbs={t > one.start - 0.1 ? {left: hips.left, right: {to: [2.05, 2.9, 0.7], bend: [0.2, -0.35, 0], hand: 'point', turn: -1.2 + Math.sin(t * 9) * 0.08}} : hips} /></group>
        {/* освещённый проём кухни и силуэт чайника */}
        <group position={[1.62, 0, -3.8]}>
          <Box size={[2.3, 5.0, 0.12]} radius={0.05} color="#8a5a44" at={[0, 2.5, 0]} outline={LINE} /><mesh position={[0, 2.35, 0.08]}><planeGeometry args={[1.95, 4.7]} /><meshBasicMaterial color={rage > 0.3 ? '#ff7a4a' : '#ffc27a'} toneMapped={false} /></mesh>
          <Box size={[1.95, 1.75, 0.2]} radius={0.03} color="#3a2048" at={[0, 0.88, 0.16]} />
          <group position={[-0.05 + quiver * Math.sin(t * 60) * 0.025, 1.76, 0.3]} scale={[0.44 * (1 + rage * 0.12), 0.44 * (1 + rage * 0.16), 0.06]}><Kettle skin="#2a1638" lid={rage * (0.6 + Math.sin(t * 40) * 0.4)} /></group>
        </group>
        <Smoke t={t * (1 + rage)} at={[0.95, 2.95, -3.3]} color="#fff" power={0.4 + rage * 0.7} n={7} spread={0.5} />
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#04040f', opacity: go(t, end - 0.25, end)}} />,
  };
};

const SCENES = {hanger, january, shirts, prison, wheel, gym, wait, kevin, next};
export const GRETA = Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`greta-${name}`, shot])) as Record<`greta-${keyof typeof SCENES}`, (c: Context) => Staged>;
