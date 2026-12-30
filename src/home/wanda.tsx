/** Ролик-знакомство: стиральная машина Ванда, детектив. */
import {Easing, random} from 'remotion';
import type {ReactNode} from 'react';
import {Blob, Box, Decal, INK, LINE, Phone, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, part, Rising, series, Smoke, talk} from './kit';
import {Sock} from './bella';
import {Washer} from './models';
import {Cylinder} from './rooms';
import {faceAt, go, mix, mix3, pop, ring, type V3} from './motion';
import {Sign, type Context, type Staged} from './shots';

const NOIR = {
  sky: '#2b1f45', ambient: ['#cbb2ff', 1.05] as [string, number], sun: ['#ffe2c0', 2.2, [4, 9, 7]] as [string, number, V3],
  fill: ['#ff7ad0', 1.6, [-5, 3, 4]] as [string, number, V3],
};
const S = 0.68;
const calm: {left: Arm; right: Arm} = {left: {to: [-1.75, 0.95, 0.6], bend: [-0.4, 0, 0]}, right: {to: [1.75, 0.95, 0.6], bend: [0.4, 0, 0]}};
const shrug = (t: number): {left: Arm; right: Arm} => ({left: {to: [-2.2, 2.2 + Math.sin(t * 6) * 0.05, 0.7], bend: [-0.15, -0.4, 0], turn: 0.9}, right: {to: [2.2, 2.2 + Math.sin(t * 6) * 0.05, 0.7], bend: [0.15, -0.4, 0], turn: -0.9}});

/** Детективная шляпа. */
const Hat = ({tilt = 0}: {tilt?: number}) => (
  <group position={[0, 1.92, 0.15]} rotation={[0.06, 0, tilt]}>
    <Cylinder top={1.62} h={0.1} color="#5a3f7d" at={[0, 0.06, 0]} />
    <Cylinder top={0.86} bottom={1.02} h={0.8} color="#6b4c94" at={[0, 0.5, 0]} />
    <Cylinder top={1.035} h={0.22} color="#2a1b3d" at={[0, 0.24, 0]} />
    <Blob at={[0, 0.9, 0]} scale={[0.86, 0.12, 0.8]} color="#6b4c94" />
  </group>
);

/** Прачечная: пол на высоте 0, полосы света от жалюзи. */
const Laundry = ({blinds = 1, warm = 0, children}: {blinds?: number; warm?: number; children?: ReactNode}) => (
  <group>
    <mesh position={[0, 4, -3.4]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color={warm ? '#c78fd6' : '#5b4488'} roughness={1} /></mesh>
    {Array.from({length: 70}, (_, i) => <Box key={i} size={[0.94, 0.94, 0.08]} radius={0.035} color={(warm ? ['#e6b3ee', '#dba3e6', '#f0c6f2'] : ['#6d529f', '#654a96', '#775bab'])[Math.floor(random(`wt${i}`) * 3)]} at={[(i % 10 - 4.5) * 1.02, Math.floor(i / 10) * 1.02 + 0.45, -3.35]} rough={0.4} />)}
    <Box size={[18, 0.4, 7]} radius={0.05} color={warm ? '#a86bb8' : '#46336b'} at={[0, -0.2, -0.2]} /><Box size={[17, 7, 6.8]} color={warm ? '#8f55a0' : '#372755'} at={[0, -3.8, -0.2]} />
    {blinds > 0 && Array.from({length: 6}, (_, i) => <mesh key={i} position={[0.8, 1.6 + i * 0.62, -3.25]} rotation={[0, 0, -0.16]}><planeGeometry args={[4.6, 0.26]} /><meshBasicMaterial color="#ffd9a0" transparent opacity={0.42 * blinds} toneMapped={false} /></mesh>)}
    {/* корзина и порошок */}
    <Cylinder top={0.72} bottom={0.55} h={1.0} color="#e9b872" at={[-2.05, 0.5, -1]} />
    {[['#ff6b6b', -0.3, 0.1], ['#4aa8ff', 0.2, 0.18], ['#ffd23f', 0, 0.3]].map(([color, x, y]) => <Blob key={color} at={[-2.05 + Number(x), 1 + Number(y), -0.9]} scale={[0.4, 0.24, 0.36]} color={String(color)} />)}
    <Box size={[0.85, 1.2, 0.45]} radius={0.06} color="#3fb0e0" at={[2.0, 0.6, -1.2]} outline={LINE} /><Box size={[0.6, 0.42, 0.04]} radius={0.015} color="#fff" at={[2.0, 0.72, -0.96]} />
    {children}
  </group>
);

/** 1. Меня зовут Ванда. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [name] = scene.lines, {nod, bob} = talk(c, 'wanda'), all = inside(name, 0.8), lit = go(t, 0.15, 0.7);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'tired'], [name.start, 'calm'], [inside(name, 0.35), 'sarcasm'], [all, 'special'], [name.end, 'sarcasm']], {look: t > all ? [0, 0] : undefined});
  return {
    ...NOIR, ambient: ['#cbb2ff', mix(0.45, 1.05, lit)], camera: [mix(-1.6, 0.2, go(t, 0, end)), mix(1.4, 2.3, go(t, 0, end)), mix(9.4, 7.9, go(t, 0, end))], look: [0, 1.8, 0], roll: mix(0.09, 0, go(t, 0, end)),
    node: (
      <>
        <Laundry blinds={lit} />
        <group position={[0, bob * 0.5, 0]} rotation={[nod * 0.5, Math.sin(t * 0.9) * 0.08, 0]} scale={S}>
          <Washer face={face} spin={t * 1.2} time="00:59" limbs={{left: calm.left, right: {to: mix3([1.75, 0.95, 0.6], [1.45, 3.75, 0.9], go(t, name.start, name.start + 0.35) * (1 - go(t, inside(name, 0.35), inside(name, 0.5)))), bend: [0.5, 0, 0.1], hand: 'fist'}}}><Hat tilt={-0.1 + go(t, name.start + 0.2, name.start + 0.45) * 0.14} /></Washer>
        </group>
        <Smoke t={t * 0.7} at={[-1.6, 0.1, 1]} color="#8f7bb8" power={0.6} spread={1.4} n={6} />
        {t > inside(name, 0.45) && [0, 1, 2].map((i) => <Icon key={i} name="star" color="#fff" at={[-1.35 + i * 1.35, 3.7 + (i % 2) * 0.35, 0]} size={0.24 * Math.abs(Math.sin(t * 3 + i))} turn={t} />)}
      </>
    ),
  };
};

/** 2. Ещё одно полотенце. */
const stuff = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [breathe, more] = scene.lines, {nod} = talk(c, 'wanda'), shove = Math.max(0, Math.sin(t * 8.5)), full = go(t, 0, more.end, Easing.linear), burp = more.end + 0.05;
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'surprise'], [breathe.start, 'fear'], [inside(breathe, 0.6), 'sad'], [more.start, 'anger'], [inside(more, 0.6), 'surprise'], [more.end, 'special']]);
  const colors = ['#ff6b6b', '#ffd23f', '#39c98a', '#4aa8ff', '#ff9f43', '#fff'];
  return {
    ...NOIR, ambient: ['#e6d2ff', 1.25], camera: [mix(1.1, -0.5, go(t, 0, end)), 2.1, mix(8.9, 8.2, go(t, 0, end))], look: [0, 1.6, 0], roll: Math.sin(t * 8.5) * 0.02 + ring(t, burp, 24, 6) * 0.05,
    node: (
      <>
        <Laundry />
        <group position={[-shove * 0.05, 0, -0.1]} rotation={[nod * 0.5 - shove * 0.03, 0, Math.sin(t * 8.5) * 0.02]} scale={[S * (1 + full * 0.14 + shove * 0.03), S * (1 - shove * 0.02), S * (1 + full * 0.1)]}>
          <Washer face={face} open={0.62} load={6} spin={0} limbs={shrug(t)} peek={Array.from({length: 5 + Math.round(full * 7)}, (_, i) => <Blob key={i} at={[Math.cos(i * 2.4) * 0.42, Math.sin(i * 2.4) * 0.42, 0.12 + (i % 4) * 0.12 + full * 0.18]} scale={[0.36, 0.25, 0.24]} turn={[0, 0, i]} color={colors[i % 6]} />)} />
        </group>
        <OwnerHand pose="grab" at={[mix(1.75, 0.75, shove), 0.42, mix(2.6, 1.7, shove)]} turn={[-0.5, 0, 0.95]} size={0.6}><Blob at={[0, 0.95, 0.3]} scale={[0.6, 0.42, 0.42]} color={colors[Math.floor(t * 1.35) % 6]} /></OwnerHand>
        {t > inside(more, 0.45) && <Sign at={[-0.75, 3.35, 0.4]} text="+1" color="#e0315c" w={1.2} size={pop(t, inside(more, 0.45)) * 0.85} turn={0.1} />}
        {t > burp && <Burst t={t} from={burp} at={[0, 1, 1.4]} color={colors} n={16} size={0.16} />}
      </>
    ),
  };
};

/** 3. Улики из карманов. */
const pockets = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [never, list] = scene.lines, {nod, bob} = talk(c, 'wanda'), board = go(t, never.end - 0.1, list.start), know = inside(list, 0.55);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'anger'], [never.start, 'sarcasm'], [list.start, 'calm'], [know, 'special'], [list.end, 'sarcasm']], {look: t > list.start && t < know ? [0.3, -0.9] : t > know ? [0, 0] : undefined});
  const items: [number, V3, ReactNode][] = [
    [0.02, [-1.05, 3.55, -0.9], <><Cylinder top={0.3} h={0.09} color="#ffd23f" at={[0, 0, 0]} turn={[Math.PI / 2, 0, 0]} /><Icon name="star" color="#ffb52e" at={[0, 0, 0.06]} size={0.38} /></>],
    [0.14, [0.02, 3.8, -0.9], <>{[[-0.12, 0.1], [0.14, 0.08], [0, -0.1]].map(([x, y]) => <Blob key={x} at={[x, y, 0]} scale={[0.22, 0.17, 0.12]} color="#fff" />)}</>],
    [0.28, [1.08, 3.55, -0.9], <><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.36, 0.12, 28, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#d9984f" /></mesh>{[[0.12, 0.16], [0.2, -0.1], [0.08, -0.02]].map(([x, y]) => <mesh key={y} position={[x, y, 0.08]}><sphereGeometry args={[0.05, 10, 8]} /><meshBasicMaterial color="#4a2618" /></mesh>)}</>],
  ];
  return {
    ...NOIR, camera: [mix(0.8, -0.2, go(t, 0, end)), 2.3, mix(8.3, 10, board) - go(t, know, know + 0.4) * 1.6], look: [0, mix(1.7, 2.2, board) - go(t, know, know + 0.4) * 0.3, 0], roll: mix(-0.04, 0.03, go(t, 0, end)),
    node: (
      <>
        <Laundry blinds={1 - board * 0.7} />
        <group position={[0, bob * 0.5, 0]} rotation={[nod * 0.5, 0, 0]} scale={S * mix(1, 0.88, board)}><Washer face={face} spin={t * 2} limbs={{left: calm.left, right: t > never.end ? {to: [1.75, 3.2, 0.8], bend: [0.45, -0.2, 0], hand: 'point', turn: Math.sin(t * 7) * 0.2} : calm.right}} /></group>
        {t < never.end + 0.2 && <group position={[1.15, 1.0 - go(t, never.end, never.end + 0.2) * 3, 1.7]} rotation={[0, 0, -0.1 + Math.sin(t * 4) * 0.06]}>
          <Box size={[0.95, 0.5, 0.2]} radius={0.06} color="#3f6fd1" at={[0, 0.45, 0]} outline={0.03} />{[-0.26, 0.26].map((x) => <Box key={x} size={[0.42, 1.1, 0.2]} radius={0.06} color="#3f6fd1" at={[x, -0.25, 0]} outline={0.03} />)}<Box size={[0.32, 0.32, 0.06]} radius={0.02} color="#5a8aeb" at={[-0.24, 0.32, 0.12]} outline={0.02} /><Box size={[0.97, 0.12, 0.22]} radius={0.03} color="#8a4b2d" at={[0, 0.66, 0]} />
        </group>}
        {/* доска с уликами */}
        {board > 0 && <group position={[0, mix(4, 0, board), 0]}>
          <Box size={[3.5, 1.75, 0.1]} radius={0.04} color="#c98a55" at={[0, 3.65, -1.1]} outline={0.04} />
          {items.map(([k, at, node], i) => { const show = pop(t, inside(list, k)); return show > 0 && <group key={i} position={at} scale={show}><Box size={[0.9, 0.95, 0.04]} radius={0.015} color="#fff6ea" at={[0, 0, -0.12]} turn={[0, 0, (i - 1) * -0.08]} />{node}<mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.06, 12, 10]} /><meshBasicMaterial color="#e0315c" /></mesh></group>; })}
          {t > inside(list, 0.32) && [[-1.05, 3.97, 0.02, 4.22], [0.02, 4.22, 1.08, 3.97]].map(([a, b, x, y]) => <Tube key={a} points={[[a, b, -0.85], [(a + x) / 2, (b + y) / 2 - 0.06, -0.8], [x, y, -0.85]]} radius={0.016} color="#e0315c" outline={0} />)}
        </group>}
      </>
    ),
  };
};

/** 4. Какой носок? */
const sock = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [where, what] = scene.lines, {nod, bob} = talk(c, 'wanda'), ask = go(t, inside(where, 0.35), inside(where, 0.55)), innocent = go(t, what.start - 0.3, what.start), jolt = ring(t, what.start, 18, 6);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'calm'], [where.start, 'tired'], [inside(where, 0.5), 'surprise'], [where.end + 0.05, 'hurt'], [what.start - 0.1, 'special']], where.end < t && t < what.start - 0.1 ? {look: [Math.sin(t * 9), 0]} : {});
  return {
    ...NOIR, camera: [mix(-0.7, 0.2, go(t, 0, what.start)), 2.2, mix(9.6, 7.3, innocent)], look: [0, mix(1.7, 2.0, innocent), 0], roll: innocent * 0.05 + jolt * 0.02,
    node: (
      <>
        <Laundry />
        <group position={[0, bob * 0.5, 0]} rotation={[nod * 0.5, innocent * -0.1, innocent * 0.04]} scale={S}><Washer face={face} spin={t * 1.2} limbs={innocent > 0.5 ? shrug(t) : calm} /></group>
        {/* хозяин показывает одинокий носок */}
        <OwnerHand pose="grab" at={[mix(3.4, 1.35, ask) + innocent * 3, 2.6 + Math.sin(t * 7) * 0.08, 1.5]} turn={[0, 0, 1.1]} size={0.55} />
        <Sock at={[mix(2.9, 0.88, ask) + innocent * 3, 1.75 + Math.sin(t * 7) * 0.08, 1.9]} size={0.85} turn={Math.sin(t * 7) * 0.2} />
        {/* хвостик второго торчит из дверцы */}
        {innocent > 0 && <group position={[0.42, 0.55, 0.95]} rotation={[0, 0, -2.2]} scale={0.42 * pop(t, what.start - 0.1)}><Tube points={[[0, 0, 0], [0, 0.5, 0], [0.4, 0.75, 0]]} radius={0.2} color="#e0315c" round /></group>}
        {t > what.end && [0, 1].map((i) => <Icon key={i} name="sweat" color="#8fe3ff" at={[i ? 0.95 : -0.95, 2.95 - ((t - what.end + i * 0.3) % 0.8), 1]} size={0.26} />)}
      </>
    ),
  };
};

/** 5. Допрос под лампой. */
const lamp = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [two, love] = scene.lines, {nod, bob} = talk(c, 'wanda'), swing = Math.sin(t * 2.1) * 0.32 * (1 - go(t, love.start, love.end) * 0.6), cry = go(t, love.end - 0.35, love.end);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'sarcasm'], [two.start, 'calm'], [inside(two, 0.5), 'sarcasm'], [love.start, 'tired'], [inside(love, 0.5), 'special'], [love.end + 0.1, 'sarcasm']], {look: t < inside(love, 0.5) ? [0.5, 0.8] : undefined});
  const lx = Math.sin(swing) * 2.1, ly = 5.6 - Math.cos(swing) * 2.1;
  return {
    sky: '#0f0a1f', ambient: ['#8f7bd0', 0.62], sun: ['#ffe2a8', 1.1, [lx * 2, 9, 5]], fill: ['#ffd98a', 6, [lx, ly - 0.6, 1.8]],
    camera: [mix(-0.8, 0.5, go(t, 0, end)), 2, mix(10, 8.8, go(t, 0, end))], look: [0.1, 1.95, 0], roll: swing * 0.06,
    node: (
      <>
        <Laundry blinds={0.25} />
        <group position={[-0.55, bob * 0.5, -0.5]} rotation={[nod * 0.5 + 0.03, 0.2, 0]} scale={S}><Washer face={face} spin={0} load={4} limbs={{left: calm.left, right: {to: [1.85, 2.1, 1.3], bend: [0.35, -0.3, 0], hand: 'point', turn: -0.9 + Math.sin(t * 6) * 0.12}}}><Hat tilt={0.06} /></Washer></group>
        {/* лампа */}
        <group position={[0.4, 5.6, 1]} rotation={[0, 0, swing]}><Tube points={[[0, 0, 0], [0, -1.6, 0]]} radius={0.025} color="#1a1833" /><Cylinder top={0.14} bottom={0.62} h={0.5} color="#2f8f6a" at={[0, -1.8, 0]} open /><mesh position={[0, -1.98, 0]}><sphereGeometry args={[0.2, 16, 12]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>
          <mesh position={[0, -3.9, 0]}><coneGeometry args={[1.5, 3.9, 32, 1, true]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.13} depthWrite={false} side={2} toneMapped={false} /></mesh></group>
        {/* одинокий носок на стуле */}
        <group position={[1.12, 0, 1.3]}>
          <Box size={[1.1, 0.12, 0.8]} radius={0.05} color="#8a5a44" at={[0, 0.5, 0]} outline={0.03} />{[-0.42, 0.42].map((x) => <Box key={x} size={[0.11, 0.5, 0.11]} radius={0.03} color="#8a5a44" at={[x, 0.24, 0.28]} />)}
          <Sock at={[-0.12, 0.8, 0]} size={0.98} turn={Math.sin(t * 3) * 0.04 + cry * 0.12} />
          <Decal w={0.5} h={0.5} px={[128, 128]} at={[-0.12, 1.33, 0.25]} draw={(x) => { x.lineWidth = 8; x.lineCap = 'round'; x.strokeStyle = INK; for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(64 + s * 24, 52, 21, 25, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(64 + s * 24 - 5, 50 + cry * 7, 9, 0, 7); x.fill(); } x.beginPath(); if (cry > 0.4) x.arc(64, 112, 14, Math.PI * 1.15, Math.PI * 1.85); else { x.moveTo(52, 100); x.lineTo(76, 100); } x.stroke(); }} />
          {cry > 0.4 && [0, 1, 2, 3].map((i) => { const life = (t * 1.8 + i / 4) % 1; return <Icon key={i} name="sweat" color="#6fd3ff" at={[-0.12 + (i % 2 ? 0.2 : -0.2) * (1 + life), 1.3 - life * 0.7, 0.4]} size={0.18} />; })}
        </group>
      </>
    ),
  };
};

/** 6. Воскресенье, вторник, запах. */
const tuesday = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [sunday, smell] = scene.lines, {nod, bob} = talk(c, 'wanda'), flip = inside(sunday, 0.5), days = ['SUN', 'MON', 'TUE'], day = t < flip ? 0 : t < inside(sunday, 0.78) ? 1 : 2, stink = go(t, flip, sunday.end), cover = go(t, inside(smell, 0.6), inside(smell, 0.75));
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'joy'], [sunday.start, 'calm'], [flip, 'tired'], [smell.start, 'anger'], [inside(smell, 0.65), 'hurt'], [smell.end, 'hurt']]);
  return {
    ...NOIR, fill: [stink > 0.5 ? '#9be15d' : '#ff7ad0', 1.6 + stink * 1.6, [-3, 2, 4]], camera: [mix(0.7, -0.5, go(t, 0, end)), 2.3, mix(9.8, 8.7, cover)], look: [0, mix(2.05, 1.8, cover), 0], roll: Math.sin(t * 1.2) * 0.025,
    node: (
      <>
        <Laundry blinds={day === 1 ? 0.2 : 1} />
        <group position={[-0.25, bob * 0.5, 0]} rotation={[nod * 0.5, cover * -0.25, 0]} scale={S * 0.95}><Washer face={face} spin={0} load={6} time="END" limbs={cover > 0.5 ? {left: {to: [-1.65, 1.5, 0.8], bend: [-0.5, 0, 0], hand: 'fist'}, right: {to: [1.65, 1.5, 0.8], bend: [0.5, 0, 0], hand: 'fist'}} : calm} /></group>
        <group position={[1.15, 3.75 + ring(t, flip, 20, 6) * 0.15, -0.4]} rotation={[0, 0, -0.06 + Math.sin(t * 3) * 0.02]}>
          <Box size={[1.35, 1.2, 0.1]} radius={0.04} color="#fff" outline={0.04} /><Box size={[1.35, 0.3, 0.12]} radius={0.04} color="#8c3a78" at={[0, 0.48, 0]} />
          <Decal w={1.2} h={0.75} px={[240, 150]} at={[0, -0.14, 0.07]} draw={(x) => { x.font = '800 104px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = day === 2 ? '#e0315c' : INK; x.fillText(days[day], 120, 82); }} />
        </group>
        <Smoke t={t} at={[-0.25, 1.7, -0.9]} color="#9be15d" power={stink * 1.1} spread={3.2} n={11} />
        {/* мухи */}
        {stink > 0.4 && [0, 1, 2].map((i) => { const a = t * (3 + i) + i * 2; return <group key={i} position={[-0.25 + Math.cos(a) * (0.9 + i * 0.2), 1.4 + Math.sin(a * 1.4) * 0.7, 1.5]} scale={0.8}><Blob at={[0, 0, 0]} scale={[0.07, 0.055, 0.055]} color="#25284a" />{[-1, 1].map((s) => <mesh key={s} position={[s * 0.06, 0.07, 0]} rotation={[0, 0, s * (0.6 + Math.sin(t * 60) * 0.4)]} scale={[0.04, 0.09, 0.01]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#fff" /></mesh>)}</group>; })}
        {/* хозяин показывает рукой «фу» */}
        {cover > 0 && <OwnerHand at={[mix(3.6, 1.55, cover), 1.35, 1.6]} turn={[0, 0, 0.7 + Math.sin(t * 13) * 0.3]} size={0.55} />}
      </>
    ),
  };
};

/** 7. Она никому не расскажет. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [bring] = scene.lines, {nod, bob} = talk(c, 'wanda'), never = inside(bring, 0.68), hush = go(t, never, never + 0.25), give = go(t, inside(bring, 0.15), inside(bring, 0.4)) * (1 - hush);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'calm'], [bring.start, 'tired'], [inside(bring, 0.3), 'surprise'], [inside(bring, 0.5), 'sarcasm'], [never, 'calm'], [bring.end, 'joy']]);
  return {
    ...NOIR, sky: '#8f55a0', ambient: ['#ffe6fa', 1.35], fill: ['#ffb07a', 2.2, [3, 3, 4]], camera: [Math.sin(t * 0.8) * 0.5, 2.2, mix(9.4, 7.9, hush)], look: [0, mix(1.7, 1.9, hush), 0], roll: mix(-0.03, 0.03, hush),
    node: (
      <>
        <Laundry warm={1} blinds={0.6} />
        <group position={[0, bob * 0.5, 0]} rotation={[nod * 0.5, 0, hush * 0.03]} scale={S}><Washer face={face} spin={t * 2.5} water={0.7} limbs={{left: hush > 0 ? {to: mix3([-1.75, 0.95, 0.6], [-0.75, 1.5, 1.6], hush), bend: [-0.8, 0, 0.2], turn: -0.8} : calm.left, right: hush > 0 ? {to: mix3([1.75, 0.95, 0.6], [0.55, 1.75, 1.45], hush), bend: [1.0, 0, 0.3], hand: 'point', turn: 0.15} : {to: [1.95, 1.5, 1.0], bend: [0.3, -0.2, 0], turn: -0.7}}} /></group>
        {/* рубашка с ужасными пятнами */}
        {give > 0 && <group position={[mix(3.4, 1.0, give), 1.05 + Math.sin(t * 5) * 0.05, 1.8]} rotation={[0, -0.2, 0.1 + Math.sin(t * 5) * 0.05]}>
          <Box size={[1.05, 1.25, 0.16]} radius={0.07} color="#fff" outline={0.03} />{[-1, 1].map((s) => <Box key={s} size={[0.62, 0.36, 0.15]} radius={0.06} color="#fff" at={[s * 0.68, 0.4, 0]} turn={[0, 0, s * -0.5]} outline={0.03} />)}
          {[['#d8321f', -0.2, 0.2, 0.2], ['#7a4a22', 0.22, -0.12, 0.25], ['#39a845', -0.15, -0.35, 0.16], ['#ffb52e', 0.25, 0.35, 0.12]].map(([color, x, y, r]) => <mesh key={color} position={[Number(x), Number(y), 0.09]} scale={Number(r)}><circleGeometry args={[1, 9]} /><meshBasicMaterial color={String(color)} /></mesh>)}
          <OwnerHand pose="grab" at={[0.9, 0.85, -0.25]} turn={[0, 0, 1.7]} size={0.5} />
        </group>}
        {hush > 0 && Array.from({length: 12}, (_, i) => { const life = (t * 0.5 + random(`bu${i}`)) % 1; return <mesh key={i} position={[(random(`bx${i}`) - 0.5) * 3.6, 0.6 + life * 3.6, 0.9 + random(`bz${i}`)]} scale={0.07 + random(`bs${i}`) * 0.13}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#d9f3ff" transparent opacity={0.6} roughness={0} /></mesh>; })}
        <Rising t={t} from={bring.end} at={[0, 2.7, 1]} name="heart" color="#ff5d93" n={5} />
      </>
    ),
  };
};

/** 8. Дело закрыто. Но в барабане кто-то есть. */
const closed = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [shut, die] = scene.lines, {nod, bob} = talk(c, 'wanda'), stamp = inside(shut, 0.75), thump = shut.end + 0.35, zoom = go(t, thump, die.start), bang = ring(t, thump, 24, 5) + ring(t, thump + 0.35, 24, 5);
  const face = faceAt(scene, 'wanda', t, fps, [[0, 'calm'], [shut.start, 'sarcasm'], [shut.end, 'joy'], [thump, 'surprise'], [die.start, 'fear'], [die.end + 0.1, 'special']], t > thump ? {look: t > die.end + 0.1 ? undefined : [0, 1]} : {});
  const phil = faceAt(scene, 'phil', t, fps, [[0, 'fear'], [die.start + 0.3, 'special'], [die.end, 'fear']]);
  return {
    ...NOIR, fill: [zoom > 0.5 ? '#5fe6de' : '#ff7ad0', 1.6 + zoom * 2, [0, 1, 4]], camera: [mix(-0.4, 0.1, zoom), mix(2.3, 1.7, zoom), mix(9.2, 6.9, zoom) + go(t, die.end, end) * 1.3], look: [0, mix(1.8, 1.35, zoom), 0], roll: bang * 0.04 + zoom * Math.sin(t * 9) * 0.015,
    node: (
      <>
        <Laundry />
        <group position={[bang * 0.08, bob * 0.5 + Math.abs(bang) * 0.12, 0]} rotation={[nod * 0.5, 0, bang * 0.05]} scale={S}>
          <Washer face={face} spin={t * 1.4} water={0.9} load={zoom > 0 ? 3 : 6} limbs={t > die.end ? {left: {to: [-0.75, 1.0, 1.8], bend: [-0.8, 0, 0.2]}, right: {to: [0.75, 1.0, 1.8], bend: [0.8, 0, 0.2]}} : zoom > 0.4 ? shrug(t) : calm}
            peek={zoom > 0 && <group position={[Math.sin(t * 3) * 0.08, -0.38 + Math.sin(t * 5) * 0.05, 0.16]} rotation={[0, 0, Math.sin(t * 4) * 0.3]} scale={0.34 * pop(t, thump, 0.8)}><Phone face={phil} screen={{percent: 1}} glow={0.4} limbs={{left: {to: [-1.15, 2.1 + Math.sin(t * 16) * 0.15, 0.4], bend: [-0.3, -0.2, 0]}, right: {to: [1.15, 2.1 + Math.cos(t * 16) * 0.15, 0.4], bend: [0.3, -0.2, 0]}}} /></group>}><Hat tilt={-0.05 + bang * 0.1} /></Washer>
        </group>
        {t > stamp && zoom < 0.9 && <group position={[0.3, 3.3, 0.9]} scale={(1 + (1 - go(t, stamp, stamp + 0.1)) * 1.5) * (1 - zoom)}><Sign at={[0, 0, 0]} text="CLOSED" color="#c42b4a" w={2.6} size={0.55} turn={0.12} /></group>}
        {part(t, die) > 0 && [0, 1, 2, 3, 4].map((i) => { const life = (t * 0.9 + i / 5) % 1; return <mesh key={i} position={[(i - 2) * 0.17, 0.35 + life * 0.75, 1.15]} scale={0.04 + (i % 3) * 0.015}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#d9f3ff" transparent opacity={0.8} /></mesh>; })}
      </>
    ),
  };
};

export const WANDA = series('wanda', {hello, stuff, pockets, sock, lamp, tuesday, people, closed}, {hello: 0.9, pockets: 0.6, lamp: 0.7, tuesday: 0.7, closed: 0.8});
