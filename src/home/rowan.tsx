/** Ролик-знакомство: роутер Роуэн. */
import {Easing, random} from 'remotion';
import type {ReactNode} from 'react';
import {Blob, Box, Decal, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, OwnerHead, part, Rising, series, talk} from './kit';
import {Laptop, Router} from './models';
import {PhoneHand} from './OwnerHand';
import {Cylinder} from './rooms';
import {faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {Sign, type Context, type Staged} from './shots';

const LIGHT = {
  sky: '#2c5a8c', ambient: ['#fff0f4', 1.25] as [string, number], sun: ['#fff0dc', 2.4, [4, 9, 7]] as [string, number, V3],
  fill: ['#b79bff', 1.4, [-5, 2, 4]] as [string, number, V3],
};
const S = 0.86;
const shy = (k = 1): {left: Arm; right: Arm} => ({ // мнёт пальцы
  left: {to: [-0.16, 0.42, 0.75 * k + 0.1], bend: [-0.75, -0.1, 0.2], hand: 'fist', turn: -0.5}, right: {to: [0.16, 0.42, 0.75 * k + 0.1], bend: [0.75, -0.1, 0.2], hand: 'fist', turn: 0.5},
});
const panic = (t: number): {left: Arm; right: Arm} => ({
  left: {to: [-1.25 + Math.sin(t * 21) * 0.05, 1.75, 0.5], bend: [-0.6, -0.1, 0]}, right: {to: [1.25 + Math.cos(t * 21) * 0.05, 1.75, 0.5], bend: [0.6, -0.1, 0]},
});
export const blinkLights = (t: number) => [0, 1, 2, 3].map((i) => (random(`l${i}${Math.floor(t * 9)}`) > 0.35 ? 1 : 0));

/** Гостиная: полка на высоте 0, над ней телевизор с картинкой screen. */
export const Living = ({screen, tv = 1, night = 0}: {screen?: (c: CanvasRenderingContext2D) => void; tv?: number; night?: number}) => (
  <group>
    <mesh position={[0, 3, -4]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color={night ? '#33407f' : '#5b8fd1'} roughness={1} /></mesh>
    {Array.from({length: 12}, (_, i) => <mesh key={i} position={[(i - 5.5) * 1.5, 3, -3.98]}><planeGeometry args={[0.5, 24]} /><meshStandardMaterial color={night ? '#3b4a90' : '#6a9ddb'} roughness={1} /></mesh>)}
    {tv > 0 && <group position={[0, 4.1, -2.9]}>
      <Box size={[4.3, 2.55, 0.2]} radius={0.08} color="#1d1b38" outline={0.04} />
      <Decal w={4.05} h={2.3} px={[810, 460]} at={[0, 0, 0.12]} draw={(c) => { c.fillStyle = '#9fe0ff'; c.fillRect(0, 0, 810, 460); screen?.(c); }} />
    </group>}
    <Box size={[16, 0.4, 4.2]} radius={0.12} color="#e9b872" at={[0, -0.2, -0.6]} rough={0.5} />
    <Box size={[15.4, 6, 3.7]} color="#b87345" at={[0, -3.3, -0.6]} />
    {[-2.6, 2.6].map((x) => <Box key={x} size={[4.9, 2.3, 0.1]} radius={0.05} color="#c98a55" at={[x, -1.75, 1.28]} />)}
    {/* цветок и книги */}
    <Cylinder top={0.42} bottom={0.3} h={0.6} color="#ff8f6b" at={[-2.2, 0.3, -1.3]} />
    {[-0.5, 0, 0.5].map((a) => <Blob key={a} at={[-2.2 + a * 0.75, 1.05 - Math.abs(a) * 0.25, -1.3]} scale={[0.16, 0.55, 0.1]} turn={[0, 0, -a]} color="#39a86b" />)}
    {[0, 1, 2].map((i) => <Box key={i} size={[0.3, 1.2 + (i % 2) * 0.25, 0.9]} radius={0.04} color={['#ffd23f', '#e8567c', '#39b58a'][i]} at={[1.95 + i * 0.33, 0.62 + (i % 2) * 0.12, -1.4]} />)}
  </group>
);

/** Кадр фильма: погоня. frozen: момент, на котором картинка встала. */
export const movie = (t: number, spinner: number) => (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#ffcf7a'; c.fillRect(0, 0, 810, 460); c.fillStyle = '#ff8f5a'; c.beginPath(); c.arc(610, 210, 90, 0, 7); c.fill();
  c.fillStyle = '#8a5ab5'; for (let i = -1; i < 6; i++) { const x = i * 190 - ((t * 160) % 190); c.beginPath(); c.moveTo(x, 330); c.lineTo(x + 100, 170); c.lineTo(x + 210, 330); c.fill(); }
  c.fillStyle = '#4a3b78'; c.fillRect(0, 330, 810, 130); c.fillStyle = '#fff'; for (let i = -1; i < 7; i++) c.fillRect(i * 150 - ((t * 700) % 150), 390, 80, 12);
  const y = 320 + Math.sin(t * 20) * 5; c.fillStyle = '#e0315c'; c.beginPath(); c.roundRect(270, y, 230, 60, 24); c.fill(); c.beginPath(); c.roundRect(320, y - 42, 120, 60, 24); c.fill(); c.fillStyle = '#1a1833'; for (const x of [320, 450]) { c.beginPath(); c.arc(x, y + 62, 25, 0, 7); c.fill(); }
  if (spinner >= 0) { c.fillStyle = 'rgba(10,8,30,.55)'; c.fillRect(0, 0, 810, 460); c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.beginPath(); c.arc(405, 230, 74, spinner * 6, spinner * 6 + 4.4); c.stroke(); }
};

/** 1. Застенчивое приветствие из-за книги. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi] = scene.lines, {nod, bob} = talk(c, 'rowan'), step = go(t, inside(hi, 0.12), inside(hi, 0.4)), sorry = go(t, inside(hi, 0.8), inside(hi, 0.9));
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'fear'], [inside(hi, 0.35), 'calm'], [inside(hi, 0.55), 'joy'], [inside(hi, 0.8), 'hurt'], [hi.end, 'sad']], {look: t < inside(hi, 0.3) ? [keys(t, [[0.1, -1], [0.45, 0.9], [0.7, 0]]), 0] : undefined});
  const waveK = go(t, inside(hi, 0.4), inside(hi, 0.5)) * (1 - sorry);
  return {
    ...LIGHT, camera: [mix(1, -0.2, go(t, 0, end)), 1.9, mix(9.6, 7.9, go(t, 0, end))], look: [0, 1.6, 0], roll: 0.03 - sorry * 0.05,
    node: (
      <>
        <Living screen={movie(t, -1)} />
        <group position={[mix(1.1, 0, step), Math.abs(Math.sin(step * Math.PI * 3)) * 0.12 + bob * 0.6, mix(-0.9, 0.6, step)]} rotation={[nod, mix(-0.3, 0, step), Math.sin(step * Math.PI * 3) * 0.06 + sorry * 0.05]} scale={[S, S * (1 - sorry * 0.05), S]}>
          <Router face={face} on={blinkLights(t)} ears={[0.15 + sorry * 0.6, 0.15 + sorry * 0.6 + Math.sin(t * 5) * 0.05]} limbs={{
            left: shy().left, right: waveK > 0.05 ? {to: mix3([0.16, 0.42, 0.85], [1.75, 1.75, 0.5], waveK), bend: [0.5, -0.3, 0], turn: Math.sin(t * 13) * 0.35} : shy().right, feet: [[-0.45, 0.12, 0], [0.45, 0.12, 0]],
          }} />
        </group>
      </>
    ),
  };
};

/** 2. Видео зависло, и все посмотрели на Роуэна. */
const freeze = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [stop, me] = scene.lines, {nod, bob} = talk(c, 'rowan'), stuck = inside(stop, 0.25), turn = go(t, inside(stop, 0.62), inside(stop, 0.8)), near = go(t, me.start - 0.3, me.start + 0.1);
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'joy'], [stuck, 'surprise'], [inside(stop, 0.62), 'fear'], [me.start, 'special'], [inside(me, 0.55), 'sad']], t > stuck && t < inside(stop, 0.6) ? {look: [0.1, -1]} : {});
  return {
    ...LIGHT, fill: ['#ff4d63', turn * (2 + Math.sin(t * 9)), [0, 3, 4]], camera: [mix(-0.5, 0, near), mix(2.3, 1.8, near), mix(10.6, 7.8, near)], look: [0, mix(2.3, 1.45, near), 0], roll: near * 0.05,
    node: (
      <>
        <Living screen={movie(Math.min(t, stuck), t > stuck ? t : -1)} />
        <group position={[Math.sin(t * 43) * 0.015 * turn, bob * 0.6, 0.4]} rotation={[nod, 0, 0]} scale={[S, S * (1 - turn * 0.06), S]}>
          <Router face={face} light={t > stuck ? '#ff9f1f' : '#3ce07f'} on={blinkLights(t)} ears={[turn * 0.5, turn * 0.5]} limbs={{...(turn > 0.4 ? panic(t) : {left: {to: [-1.55, 0.6, 0.3]}, right: {to: [1.55, 0.6, 0.3]}}), feet: [[-0.45, 0.12, 0], [0.45, 0.12, 0]]}} />
        </group>
        {/* затылки зрителей; потом все пальцы показывают на роутер */}
        {[-1.25, 1.2].map((x, i) => <OwnerHead key={x} at={[x * (1 + near * 1.2), -1.35 - near + Math.sin(t * 2 + i) * 0.04, 3.4]} turn={(i ? 1 : -1) * 0.1 * turn} size={0.72} />)}
        {turn > 0 && [[-3.4, 0.6, -1.2], [3.4, 0.7, 1.2], [2.6, 3.2, 2.2]].map(([x, y, a], i) => <OwnerHand key={i} pose="point" at={[mix(x, x * 0.52, turn), mix(y - 1, y, turn) + Math.sin(t * 12 + i) * 0.05, 1.9]} turn={[0, 0, a]} size={0.5} sleeve={['#2fae6b', '#7a5cff', '#ff7a3d'][i]} />)}
      </>
    ),
  };
};

/** 3. Шкаф, телевизор, аквариум. */
const cabinet = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [put, ask] = scene.lines, {nod, bob} = talk(c, 'rowan'), tvAt = inside(put, 0.42), fishAt = inside(put, 0.66), cross = go(t, ask.start, ask.start + 0.3);
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'surprise'], [0.7, 'sad'], [tvAt, 'fear'], [fishAt, 'hurt'], [ask.start, 'tired'], [inside(ask, 0.6), 'special']], t > fishAt && t < ask.start ? {look: [1.1, 0]} : {});
  const drop = (at: number) => mix(5.5, 0, go(t, at - 0.15, at + 0.12, Easing.in(Easing.quad))), jolt = ring(t, tvAt + 0.12, 24, 6) + ring(t, fishAt + 0.12, 24, 6);
  const wall = go(t, 0.1, 0.5);
  return {
    ...LIGHT, ambient: ['#c9c4ff', 0.95], sun: ['#fff0dc', 1.7, [2, 6, 9]], camera: [mix(-0.8, 0.5, go(t, 0, end)), 1.9, mix(9, 9.9, go(t, 0, fishAt))], look: [0, 1.6, 0], roll: jolt * 0.03,
    node: (
      <>
        {/* шкаф изнутри */}
        <Box size={[4.4, 5.6, 0.2]} radius={0.05} color="#6e4228" at={[0, 2.4, -2.2]} />
        {[-1, 1].map((s) => <Box key={s} size={[0.3, 5.8, 3]} radius={0.06} color="#8f5836" at={[s * mix(4, 2.15, wall), 2.4, -0.8]} />)}
        <Box size={[5, 0.3, 3.6]} radius={0.06} color="#8f5836" at={[0, 5.2, -0.6]} /><Box size={[16, 0.4, 5]} radius={0.1} color="#a5673f" at={[0, -0.2, -0.2]} /><Box size={[15, 6, 4.5]} color="#7d4a2c" at={[0, -3.3, -0.2]} />
        <group position={[-0.45, bob * 0.6, 0.1]} rotation={[nod, 0.08, nod * 0.5 + jolt * 0.04]} scale={[S * 0.88, S * 0.88 * (1 - jolt * 0.1), S * 0.88]}>
          <Router face={face} light="#ff9f1f" on={blinkLights(t)} ears={[0.35 + cross * 0.4, 0.35 + cross * 0.4]} limbs={shy()} />
        </group>
        {/* телевизор спиной к нам прижимает сверху */}
        {t > tvAt - 0.2 && <group position={[-0.1, 3.55 + drop(tvAt), 0.35]} rotation={[0, 0, 0.04]}>
          <Box size={[3.7, 1.75, 0.3]} radius={0.1} color="#26244a" outline={0.04} /><Box size={[1.7, 0.8, 0.2]} radius={0.06} color="#3a3768" at={[0, -0.1, 0.2]} />{[0, 1, 2, 3].map((i) => <Box key={i} size={[1.2, 0.06, 0.05]} radius={0.02} color="#1a1833" at={[0, 0.1 - i * 0.14, 0.31]} />)}
        </group>}
        {/* аквариум */}
        {t > fishAt - 0.2 && <group position={[1.28, 0.75 + drop(fishAt), 0.95]}>
          <mesh><boxGeometry args={[1.25, 1.3, 0.8]} /><meshStandardMaterial color="#59c8ff" transparent opacity={0.5} roughness={0.1} /></mesh>
          <Box size={[1.32, 0.1, 0.86]} radius={0.03} color="#e8f7ff" at={[0, 0.67, 0]} outline={0.02} /><Box size={[1.32, 0.16, 0.86]} radius={0.03} color="#f2d08a" at={[0, -0.6, 0]} outline={0.02} />
          <group position={[Math.sin(t * 1.8) * 0.26, Math.sin(t * 2.6) * 0.18, 0.42]} scale={[Math.cos(t * 1.8) > 0 ? 1 : -1, 1, 1]}>
            <Blob at={[0, 0, 0]} scale={[0.24, 0.16, 0.06]} color="#ff8a1f" /><Blob at={[-0.28, 0, 0]} scale={[0.09, 0.14, 0.04]} color="#ff8a1f" />
            <mesh position={[0.1, 0.05, 0.08]}><sphereGeometry args={[0.055, 10, 8]} /><meshBasicMaterial color="#fff" /></mesh><mesh position={[0.12, 0.05, 0.125]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color="#1a1833" /></mesh>
          </group>
          {[0, 1, 2].map((i) => { const life = (t * 0.8 + i / 3) % 1; return <mesh key={i} position={[0.35, -0.5 + life * 1.05, 0.42]}><sphereGeometry args={[0.04 + i * 0.01, 10, 8]} /><meshBasicMaterial color="#e8fbff" /></mesh>; })}
        </group>}
        {t > ask.start && <group position={[-1.3, 3.0, 1.2]} rotation={[0, 0, Math.sin(t * 6) * 0.08]} scale={pop(t, ask.start)}><Icon name="wifi" color="#ff5d73" at={[0, 0, 0]} size={1.05} opacity={t % 0.7 < 0.5 ? 1 : 0.35} /></group>}
        {t > inside(ask, 0.45) && <Sign at={[0.15, 2.95, 1.35]} text="WHY?!" color="#7a5cff" w={1.9} size={pop(t, inside(ask, 0.45)) * 0.72} turn={0.08} />}
      </>
    ),
  };
};

/** 4. Палец тянется к кнопке: выкл, десять секунд. */
const restart = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [finger, off] = scene.lines, {nod} = talk(c, 'rowan'), press = off.start + 0.05, dark = go(t, press, press + 0.18), life = go(t, inside(off, 0.5), inside(off, 0.62));
  const come = go(t, 0.2, press - 0.08, Easing.out(Easing.quad)), jolt = ring(t, press, 26, 5), count = Math.max(1, 10 - Math.floor(go(t, press, off.end + 0.3, Easing.linear) * 10));
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'surprise'], [finger.start, 'fear'], [press, 'special'], [press + 0.5, 'tired'], [inside(off, 0.5), 'surprise']], {look: t < press ? [1, mix(-1, -0.3, come)] : undefined});
  const memories = [['heart', '#ff5d73'], ['star', '#ffd23f'], ['wifi', '#7fd8ff'], ['note', '#8dff9e']] as const;
  return {
    ...LIGHT, sky: '#0b0b26', ambient: ['#dcd6ff', mix(1.25, 0.55, dark)], sun: ['#fff0dc', mix(2.4, 0.3, dark), [4, 9, 7]], fill: [dark > 0.5 ? '#7a8cff' : '#ff4d63', mix(1 + come * 3, 3, dark), [0, 3, 5]],
    camera: [mix(-0.4, 0.2, come), 1.8, mix(9.6, 8.9, come) + dark * 0.6], look: [0, 1.55, 0], roll: Math.sin(t * 33) * 0.01 * come * (1 - dark) + jolt * 0.05,
    node: (
      <>
        <Living tv={0} night={dark > 0.5 ? 1 : 0} />
        <group position={[Math.sin(t * 47) * 0.03 * come * (1 - dark), life * (0.25 + Math.sin(t * 2.4) * 0.12), 0.4]} rotation={[nod - life * 0.2, -come * 0.1 * (1 - dark), jolt * 0.08 + life * Math.sin(t * 1.5) * 0.08]} scale={S}>
          <Router face={face} skin={dark > 0.5 && life < 0.5 ? '#8f82b8' : undefined} on={dark > 0.5 ? [0, 0, 0, 0] : blinkLights(t * 2)} ears={[0.2 + dark * 0.55, 0.2 + dark * 0.65]} limbs={dark < 0.5 ? panic(t) : {left: {to: [-1.75, 0.5 + life * 0.8, 0.3]}, right: {to: [1.75, 0.5 + life * 0.8, 0.3]}}} />
        </group>
        <OwnerHand pose="point" at={[mix(4.0, 1.85, come) + dark * go(t, press + 0.2, press + 0.6) * 4, mix(3.6, 1.75, come), 1.0]} turn={[0, 0, 1.75]} size={0.72} />
        {/* вся жизнь перед глазами */}
        {life > 0 && memories.map(([name, color], i) => { const a = t * 1.5 + i * 1.57; return <group key={name} position={[Math.cos(a) * 1.55, 2.0 + Math.sin(a) * 1.25, 1.2 + Math.sin(a) * 0.3]} scale={life}><Box size={[0.95, 0.75, 0.05]} radius={0.02} color="#fff" outline={0.025} turn={[0, 0, Math.sin(a) * 0.2]} /><Icon name={name} color={color} at={[0, 0, 0.06]} size={0.6} /></group>; })}
        {dark > 0.4 && <Sign at={[0, 3.05, -0.6]} text={`${count}`} color="#4a3b9c" w={1.1} size={0.95 + ring((t * 3) % 1, 0, 20, 8) * 0.06} />}
      </>
    ),
  };
};

/** 5. Включили: всё работает. */
const alive = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [oh] = scene.lines, on = oh.start - 0.05, {nod} = talk(c, 'rowan'), q = inside(oh, 0.62), hop = Math.abs(Math.sin((t - on) * 6)) * (t > on && t < q ? 0.42 : 0), jolt = ring(t, on, 22, 5), puzz = go(t, q - 0.1, q + 0.15);
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'tired'], [on, 'surprise'], [on + 0.35, 'joy'], [q, 'surprise'], [oh.end, 'special']], {blink: t < on ? 1 : 0});
  const party = t > on && t < q ? 1 : 0;
  return {
    ...LIGHT, ambient: ['#fff0f4', t < on ? 0.5 : 1.35], sun: ['#fff0dc', t < on ? 0.4 : 2.6, [4, 9, 7]], fill: [['#59ffd0', '#ffd23f', '#ff8fd0'][Math.floor(t * 6) % 3], party * 3.5, [0, 3, 4]],
    camera: [Math.sin(t * 1.4) * 0.6, 1.9, mix(9.6, 8, puzz) - Math.exp(-Math.max(0, t - on) * 6) * (t > on ? 1 : 0)], look: [0, 1.75, 0], roll: jolt * 0.05 + party * Math.sin(t * 6) * 0.03 + puzz * 0.06,
    node: (
      <>
        <Living screen={movie(t, t < on ? 0 : -1)} />
        <group position={[0, hop, 0.5]} rotation={[nod, party * Math.sin(t * 6) * 0.35, party * Math.sin(t * 12) * 0.08 - puzz * 0.1]} scale={[S * (1 - jolt * 0.1), S * (1 + jolt * 0.14), S]}>
          <Router face={face} on={t < on ? [0, 0, 0, 0] : [1, 1, 1, 1]} ears={t < on ? [0.8, 0.8] : [Math.sin(t * 14) * 0.18 * party, -Math.sin(t * 14) * 0.18 * party + puzz * 0.4]} limbs={{
            ...(puzz > 0.5 ? {left: {to: [-1.85, 1.35, 0.4], bend: [-0.2, -0.35, 0], turn: 0.9} as Arm, right: {to: [1.85, 1.35, 0.4], bend: [0.2, -0.35, 0], turn: -0.9} as Arm} : t > on ? {left: {to: [-1.5, 2.35 + Math.sin(t * 13) * 0.15, 0.3], bend: [-0.4, -0.2, 0]} as Arm, right: {to: [1.5, 2.35 + Math.cos(t * 13) * 0.15, 0.3], bend: [0.4, -0.2, 0]} as Arm} : {left: {to: [-1.55, 0.35, 0.3]} as Arm, right: {to: [1.55, 0.35, 0.3]} as Arm}),
            feet: [[-0.45, 0.12 + (party ? Math.max(0, Math.sin(t * 12)) * 0.2 : 0), 0], [0.45, 0.12 + (party ? Math.max(0, -Math.sin(t * 12)) * 0.2 : 0), 0]],
          }} />
        </group>
        {t > on && <Rising t={t} from={on} at={[0, 2.5, 0.8]} name="wifi" color="#7fd8ff" n={7} spread={3.4} size={0.7} />}
        <Burst t={t} from={on} at={[0, 1.8, 1]} color={['#ff5d73', '#ffd23f', '#59ffd0', '#b79bff']} n={30} size={0.08} speed={1.4} />
      </>
    ),
  };
};

/** 6. Никто не говорит спасибо. */
const thanks = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [none, name] = scene.lines, {nod, bob} = talk(c, 'rowan'), show = go(t, inside(name, 0.1), inside(name, 0.4)), sit = go(t, 0, 0.6);
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'joy'], [none.start + 0.3, 'calm'], [inside(none, 0.6), 'sad'], [name.start, 'hurt'], [inside(name, 0.5), 'sad']], t < inside(none, 0.4) ? {look: [0.2, -0.8]} : {});
  return {
    ...LIGHT, ambient: ['#cfd4ff', 1.0], sun: ['#ffe0c8', 1.8, [-4, 7, 7]], camera: [mix(-0.9, 0.3, go(t, 0, end)), mix(2.3, 1.7, show), mix(10.2, 7.6, go(t, none.start, name.end))], look: [0, mix(2.1, 1.45, show), 0], roll: mix(-0.03, 0.03, go(t, 0, end)),
    node: (
      <>
        <Living screen={movie(t, -1)} night={1} />
        {/* хозяева веселятся у телевизора спиной к Роуэну */}
        <OwnerHead at={[-1.35 - show * 1.6, -1.5 - show + Math.abs(Math.sin(t * 6)) * 0.1, 3.4]} size={0.7} /><OwnerHead at={[1.3 + show * 1.6, -1.55 - show + Math.abs(Math.sin(t * 6 + 1)) * 0.1, 3.4]} size={0.7} />
        <group position={[0, bob * 0.5 - sit * 0.02, 0.5]} rotation={[nod + 0.05, Math.sin(t) * 0.08, 0.03]} scale={[S, S * 0.97, S]}>
          <Router face={face} on={[1, 1, 1, 1]} ears={[0.3 + go(t, none.start, none.end) * 0.55, 0.3 + go(t, none.start, none.end) * 0.6]} limbs={{left: shy().left, right: show > 0 ? {to: mix3([0.16, 0.42, 0.85], [0.85, 0.3, 1.0], show), bend: [0.65, 0, 0.2], hand: 'fist'} : shy().right}} />
        </group>
        {/* наклейка с именем, которую никто не читает */}
        {show > 0 && <group position={[0.35, mix(-0.5, 0.2, show), 1.75]} rotation={[-0.1, 0, -0.06 + Math.sin(t * 3) * 0.03]} scale={show}>
          <Box size={[1.9, 0.78, 0.05]} radius={0.02} color="#fff" outline={0.03} />
          <Decal w={1.8} h={0.7} px={[540, 210]} at={[0, 0, 0.04]} draw={(x) => { x.fillStyle = '#7f63c4'; x.beginPath(); x.roundRect(0, 0, 540, 62, 12); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 40px Rubik'; x.fillStyle = '#fff'; x.fillText('MY NAME IS', 270, 34); x.font = '800 104px Rubik'; x.fillStyle = '#1a1833'; x.fillText('ROWAN', 270, 142); }} />
        </group>}
        {[0, 1].map((i) => { const life = ((t - name.start) * 0.7 + i * 0.5) % 1; return t > name.start && <Icon key={i} name="sweat" color="#8fe3ff" at={[-0.62 + i * 1.15, 1.35 - life * 0.8, 1.0]} size={0.22} opacity={1 - life} />; })}
      </>
    ),
  };
};

/** 7. Он соединяет людей. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [like, me] = scene.lines, {nod, bob} = talk(c, 'rowan'), link = go(t, inside(like, 0.35), like.end), hug = go(t, me.start - 0.2, me.start + 0.2);
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'calm'], [like.start, 'joy'], [inside(like, 0.5), 'calm'], [like.end, 'joy'], [me.end, 'joy']]);
  const spots: [number, number, string][] = [[-1.05, 3.75, '#ff7a3d'], [1.05, 3.9, '#2fae6b'], [-1.42, 0.35, '#7a5cff'], [1.42, 0.4, '#e0315c']];
  const tilt = (x: number, y: number) => Math.sign(x) * (y > 2 ? 0.75 : 0.2);
  // Нить приходит в верхний край телефона, чуть позади него
  const arc = (x: number, y: number): V3[] => { const a = tilt(x, y), top: V3 = [x - Math.sin(a) * 0.48, y + Math.cos(a) * 0.48, 0.78]; return [[0, 1.7, 0.2], [top[0] * 0.5, (1.7 + top[1]) / 2 + (y > 2 ? 0.45 : -0.1), 0.6], top]; };
  return {
    ...LIGHT, sky: '#2a2466', ambient: ['#e6dcff', 1.3], fill: ['#ff9fd0', 2 + hug * 2, [0, 3, 4]], camera: [Math.sin(t * 0.8) * 0.7, 2, mix(10, 9, go(t, 0, end))], look: [0, 1.95, 0], roll: Math.sin(t) * 0.03,
    node: (
      <>
        <mesh position={[0, 2, -5]}><planeGeometry args={[40, 30]} /><meshBasicMaterial color="#2a2466" toneMapped={false} /></mesh>
        {Array.from({length: 40}, (_, i) => <mesh key={i} position={[(random(`px${i}`) - 0.5) * 12, random(`py${i}`) * 11 - 4, -4]} scale={0.03 + random(`pr${i}`) * 0.05 * (1 + Math.sin(t * 3 + i))}><circleGeometry args={[1, 10]} /><meshBasicMaterial color="#cbb8ff" toneMapped={false} /></mesh>)}
        <Cylinder top={1.5} h={0.2} color="#8f6fd6" at={[0, -0.1, 0]} />
        <group position={[0, bob + Math.sin(t * 2.4) * 0.05, 0]} rotation={[nod, 0, Math.sin(t * 2.4) * 0.04]} scale={S * 0.84}>
          <Router face={face} on={[1, 1, 1, 1]} light="#ff8fd0" ears={[Math.sin(t * 5) * 0.08, Math.sin(t * 5 + 1) * 0.08]} limbs={{left: {to: mix3([-1.75, 1.4, 0.5], [0.45, 0.6, 0.85], hug), bend: [-0.4, -0.25 - hug * 0.2, 0.2 + hug * 0.3], turn: mix(0.5, -1.2, hug)}, right: {to: mix3([1.75, 1.4, 0.5], [-0.45, 0.75, 0.95], hug), bend: [0.4, -0.25 - hug * 0.2, 0.2 + hug * 0.3], turn: mix(-0.5, 1.2, hug)}}} />
        </group>
        {/* руки с телефонами, соединённые светящимися нитями */}
        {spots.map(([x, y, color], i) => { const inn = go(t, 0.1 + i * 0.1, 0.55 + i * 0.1, Easing.out(Easing.back(1.4))), k = go(link, i * 0.2, i * 0.2 + 0.4); return (
          <group key={color}>
            <group position={[mix(x * 3, x, inn), y, 0.8]} rotation={[0, 0, tilt(x, y)]} scale={[0.36 * Math.sign(x), 0.36, 0.36]}>
              <group position={[0, -1.4, 0]}><PhoneHand swipe={0.15 + 0.15 * Math.sin(t * 3 + i)} sleeve={color} /></group>
              <Box size={[1.52, 2.8, 0.3]} radius={0.14} color="#2c2850" outline={0.05} rough={0.35} />
              <Box size={[1.34, 2.5, 0.05]} radius={0.02} color="#fff6ea" glow={0.35} at={[0, 0, 0.14]} />
              <Icon name="heart" color="#ff5d73" at={[-0.05, 0.62, 0.2]} size={1.05 * (k > 0.95 ? 1 + Math.sin(t * 8 + i) * 0.12 : 0.001)} />
            </group>
            {k > 0.05 && <Tube points={arc(x, y).map((p) => mix3([0, 1.7, 0.2], p, k))} radius={0.03} color="#ffb8e6" outline={0} glow={1.2} round />}
          </group>); })}
        <Rising t={t} from={me.start} at={[0, 1.9, 1.3]} name="heart" color="#ff5d93" n={6} />
      </>
    ),
  };
};

/** 8. Всё тормозит: это обновляется Уолтер. */
const slow = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [wait, no] = scene.lines, {nod, bob} = talk(c, 'rowan'), pan = go(t, wait.end + 0.05, wait.end + 0.45);
  const w = talk(c, 'walter'), percent = Math.min(3, 1 + Math.floor(t * 0.4));
  const face = faceAt(scene, 'rowan', t, fps, [[0, 'joy'], [wait.start, 'surprise'], [inside(wait, 0.4), 'fear'], [inside(wait, 0.72), 'special'], [no.start + 0.4, 'tired'], [no.end, 'sad']], t > wait.end ? {look: [0.9, 0.1]} : {});
  const walter = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [no.start - 0.1, 'special'], [no.end + 0.15, 'tired']]);
  return {
    ...LIGHT, fill: ['#ff4d63', 1.5 + Math.sin(t * 9), [-3, 3, 4]], camera: [mix(-0.7, 0.35, pan), 2, mix(8.4, 10, pan) - go(t, no.start, end) * 0.4], look: [mix(-0.55, 0.05, pan), mix(1.5, 1.6, pan), 0], roll: mix(0.05, -0.02, pan),
    node: (
      <>
        <Living screen={movie(0.3, t)} night={1} />
        <group position={[-0.95 + Math.sin(t * 40) * 0.012, bob * 0.6, 0.3]} rotation={[nod, 0.1 + pan * 0.2, 0]} scale={S * 0.72}>
          <Router face={face} light="#ff3b4e" on={t % 0.5 < 0.28 ? [1, 1, 1, 1] : [1, 0, 0, 0]} ears={[0.4, 0.5]} limbs={t < wait.end ? panic(t) : shy()} />
        </group>
        <group position={[mix(4.6, 0.98, pan), w.bob * 0.5, 0.7]} rotation={[0, -0.28, w.nod * 0.5]} scale={0.56}>
          <Laptop face={walter} faceScale={0.8} faceAtY={205} over={(x) => { x.fillStyle = '#5f584d'; x.beginPath(); x.roundRect(110, 420, 540, 62, 31); x.fill(); x.fillStyle = '#ffb52e'; x.beginPath(); x.roundRect(118, 428, 60 + percent * 9, 46, 23); x.fill(); x.fillStyle = '#fff'; x.font = '800 44px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`UPDATE ${percent}%`, 410, 454); }} />
        </group>
        {/* провод высасывает интернет */}
        {pan > 0.3 && Array.from({length: 7}, (_, i) => { const k = (t * 0.8 + i / 7) % 1; return <mesh key={i} position={[mix(-0.1, 0.8, k), 1.0 + Math.sin(k * Math.PI) * 0.9, 1.3]} scale={0.07 * Math.sin(k * Math.PI)}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#7fd8ff" toneMapped={false} /></mesh>; })}
        {part(t, no) >= 1 && <Icon name="sweat" color="#8fe3ff" at={[-1.65, 2.2, 1]} size={0.35} />}
      </>
    ),
  };
};

export const ROWAN = series('rowan', {hello, freeze, cabinet, restart, alive, thanks, people, slow}, {freeze: 0.6, people: 0.5, thanks: 0.8, cabinet: 0.8, alive: 0.8});
