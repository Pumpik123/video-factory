/** Ролик-знакомство: старый ноутбук Уолтер. */
import {Easing, random} from 'remotion';
import type {ReactNode} from 'react';
import {Blob, Box, Decal, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, part, Rising, series, Smoke, talk} from './kit';
import {Alarm, Laptop} from './models';
import {Cylinder, Window} from './rooms';
import {Cookie} from './cloth';
import {faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {Sign, type Context, type Staged} from './shots';

const LIGHT = {
  sky: '#3f6b57', ambient: ['#ffeeda', 1.2] as [string, number], sun: ['#ffe2b8', 2.3, [-4, 8, 7]] as [string, number, V3],
  fill: ['#ffc07a', 1.6, [4, 2, 4]] as [string, number, V3],
};
const S = 0.72;
const rest: {left: Arm; right: Arm} = {left: {to: [-1.85, 0.25, 1.4], bend: [-0.35, 0.3, 0], hand: 'fist'}, right: {to: [1.85, 0.25, 1.4], bend: [0.35, 0.3, 0], hand: 'fist'}};

/** Письменный стол у окна, столешница на высоте 0. */
export const Desk = ({day = 0, children}: {day?: number; children?: ReactNode}) => (
  <group>
    <mesh position={[0, 3, -4.4]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color={day ? '#7fae8c' : '#3f6b57'} roughness={1} /></mesh>
    <group scale={0.72} position={[0.4, 1.4, 0]}><Window day={day} at={[0, 3.2, -5.9]} /></group>
    <Box size={[16, 0.4, 5]} radius={0.12} color="#a8683c" at={[0, -0.2, -0.4]} rough={0.55} />
    <Box size={[15.4, 6, 4.5]} color="#7d4a2c" at={[0, -3.3, -0.4]} />
    {[-1.9, 1.9].map((x) => <group key={x}><Box size={[3.5, 1.7, 0.12]} radius={0.05} color="#96592f" at={[x, -1.55, 1.88]} /><mesh position={[x, -1.55, 2.02]}><sphereGeometry args={[0.14, 16, 12]} /><meshStandardMaterial color="#ffd23f" roughness={0.3} /></mesh></group>)}
    {/* лампа и карандаши */}
    <Cylinder top={0.42} bottom={0.5} h={0.14} color="#2f8f6a" at={[-2.0, 0.07, -1.5]} />
    <Tube points={[[-2.0, 0.1, -1.5], [-2.3, 1.3, -1.5], [-1.7, 2.3, -1.4]]} radius={0.06} color="#ffd23f" />
    <group position={[-1.55, 2.3, -1.3]} rotation={[0.3, 0, 0.6]}><Cylinder top={0.24} bottom={0.55} h={0.6} color="#2f8f6a" at={[0, 0, 0]} open /><mesh position={[0, -0.15, 0]}><sphereGeometry args={[0.2, 14, 10]} /><meshBasicMaterial color="#fff2b8" toneMapped={false} /></mesh></group>
    <Cylinder top={0.3} bottom={0.26} h={0.6} color="#e8567c" at={[2.0, 0.3, -1.4]} />
    {[-0.12, 0.02, 0.14].map((x, i) => <Cylinder key={x} top={0.045} h={0.9} color={['#ffd23f', '#5a86f0', '#39c98a'][i]} at={[2.0 + x, 0.75, -1.4]} turn={[0, 0, -x * 1.6]} />)}
    {children}
  </group>
);

/** 1. Крышка со скрипом открывается. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, {nod, bob} = talk(c, 'walter'), up = keys(t, [[0.1, 0], [0.45, 0.45], [0.6, 0.38], [0.95, 1]]), sigh = go(t, inside(me, 0.7), me.end);
  const face = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [me.start - 0.2, 'surprise'], [me.start, 'special'], [inside(me, 0.5), 'calm'], [inside(me, 0.72), 'sad'], [me.end, 'tired']], {blink: 1 - go(t, 0.6, 0.95)});
  return {
    ...LIGHT, camera: [mix(1.3, -0.1, go(t, 0, end)), mix(2.6, 2, go(t, 0, end)), mix(9.6, 7.6, go(t, 0, end))], look: [0, 1.35, 0], roll: mix(0.04, 0, go(t, 0, end)) + ring(t, 0.95, 20, 7) * 0.02,
    node: (
      <>
        <Desk day={1} />
        <group position={[0, 0, 0.2]} rotation={[0, Math.sin(t) * 0.06, nod * 0.3]} scale={[S, S * (1 - sigh * 0.05), S]}>
          <Laptop face={face} tilt={mix(-1.45, 0.16 + bob, up)} faceScale={0.95} faceAtY={230} limbs={up > 0.9 ? {left: rest.left, right: sigh > 0 ? {to: mix3([1.85, 0.25, 1.4], [1.25, 2.6, 0.5], sigh), bend: [0.6, 0, 0.2], turn: 0.7} : rest.right} : {}} />
        </group>
        <Burst t={t} from={0.95} at={[0, 1.8, 0.5]} color={['#d9d2c2', '#b8b0a0']} n={22} size={0.05} />
        <Smoke t={t} at={[0, 0.5, 0.6]} color="#cfc7b4" power={go(t, 0.4, 0.7) * (1 - go(t, 1.3, 2)) * 0.8} spread={2.4} />
        {/* паутинка */}
        <group position={[-1.12, 2.0, 0]} scale={up}>{[0, 0.5, 1.0, 1.5].map((a) => <mesh key={a} position={[Math.cos(-a) * 0.25, Math.sin(-a) * 0.25, 0.1]} rotation={[0, 0, -a]}><boxGeometry args={[0.5, 0.012, 0.01]} /><meshBasicMaterial color="#fff" transparent opacity={0.6} /></mesh>)}</group>
      </>
    ),
  };
};

/** 2. Вентилятор ревёт, ноутбук почти взлетает. */
const fan = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [plane, tab] = scene.lines, {nod, bob} = talk(c, 'walter'), roar = Math.max(go(t, 0, 0.3) * 0.7, go(t, inside(tab, 0.5), tab.end)), lift = go(t, tab.end - 0.2, end) * 1.2 + roar * 0.12;
  const face = faceAt(scene, 'walter', t, fps, [[0, 'fear'], [plane.start, 'special'], [inside(plane, 0.55), 'anger'], [tab.start, 'sarcasm'], [tab.end - 0.15, 'surprise']]);
  const click = inside(tab, 0.75);
  return {
    ...LIGHT, camera: [mix(-1.1, 0.7, go(t, 0, end)), 1.9, 9.3], look: [0, 1.45 + lift * 0.4, 0], roll: Math.sin(t * 37) * 0.012 * roar + Math.sin(t * 1.3) * 0.02,
    node: (
      <>
        <Desk day={1} />
        {/* бумаги разлетаются */}
        {Array.from({length: 12}, (_, i) => { const life = (t * 0.7 + random(`pa${i}`)) % 1, s = i % 2 ? 1 : -1; return <mesh key={i} position={[s * (1.2 + life * 2.6), 0.3 + life * (1.5 + random(`ph${i}`) * 3), 0.6 - life * 1.5]} rotation={[life * 9 + i, life * 7, i]}><planeGeometry args={[0.42, 0.55]} /><meshStandardMaterial color={i % 3 ? '#fff' : '#ffe9a8'} side={2} /></mesh>; })}
        <group position={[Math.sin(t * 57) * 0.02 * roar, lift + bob * 0.4, 0.2]} rotation={[-lift * 0.12, 0, nod * 0.4 + Math.sin(t * 44) * 0.008 * roar + lift * Math.sin(t * 7) * 0.05]} scale={S}>
          <Laptop face={face} tabs={t > click ? 13 : 12} faceScale={0.95} limbs={{left: {to: [-2.25, 0.95 + Math.sin(t * 25) * 0.06, 0.8], bend: [-0.1, -0.2, 0], turn: 1.2}, right: t > plane.end ? {to: [2.1, 1.9, 0.8], bend: [0.3, -0.35, 0], hand: 'point', turn: Math.sin(t * 9) * 0.2} : {to: [2.25, 0.95 + Math.cos(t * 25) * 0.06, 0.8], bend: [0.1, -0.2, 0], turn: -1.2}}} />
          {/* пламя, как из турбин */}
          {roar > 0.2 && [-1.1, 1.1].map((x) => <group key={x} position={[x, 0.05, 0.4]} rotation={[Math.PI, 0, 0]} scale={[1, roar * (1 + Math.sin(t * 50 + x) * 0.25), 1]}><mesh position={[0, 0.3 * lift + 0.1, 0]}><coneGeometry args={[0.22, 0.4 + lift * 0.7, 14]} /><meshBasicMaterial color="#ff8a1f" toneMapped={false} /></mesh><mesh position={[0, 0.2 * lift + 0.05, 0.08]}><coneGeometry args={[0.12, 0.25 + lift * 0.4, 12]} /><meshBasicMaterial color="#fff27a" toneMapped={false} /></mesh></group>)}
        </group>
        <Smoke t={t * 1.6} at={[-1.5, 0.1, 0.8]} color="#f2ece0" power={roar * 0.8} n={7} /><Smoke t={t * 1.6 + 2} at={[1.5, 0.1, 0.8]} color="#f2ece0" power={roar * 0.8} n={7} />
        {t < plane.end && <group position={[mix(-3.4, 3.4, (t * 0.42) % 1), 3.3 + Math.sin(t * 3) * 0.1, -1.2]} rotation={[0, 0, 0.08]}>
          <Blob at={[0, 0, 0]} scale={[0.75, 0.17, 0.17]} color="#fff" /><Box size={[0.3, 0.06, 1.3]} radius={0.03} color="#5a86f0" outline={0.03} /><Box size={[0.24, 0.42, 0.06]} radius={0.02} color="#e0315c" at={[-0.62, 0.22, 0]} outline={0.03} />
        </group>}
        {t > click && <Sign at={[0.75, 3.35, 0.3]} text="+1 TAB" color="#e0315c" w={2.3} size={pop(t, click) * 0.8} turn={-0.08} />}
      </>
    ),
  };
};

/** 3. Сорок семь вкладок, и одна из них играет музыку. */
const tabs = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [many, who] = scene.lines, {nod, bob} = talk(c, 'walter'), music = inside(many, 0.45), spread = go(t, 0.1, inside(many, 0.4)), dance = go(t, music, music + 0.2);
  const face = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [many.start, 'special'], [music, 'surprise'], [music + 0.5, 'anger'], [who.start, 'sarcasm'], [who.end, 'tired']], {look: t > music && t < who.start ? [Math.sin(t * 7) * 0.9, -0.9] : undefined});
  return {
    ...LIGHT, camera: [Math.sin(t * 1.1) * 0.5, 2.3, mix(8.6, 10, spread)], look: [0, 2.05, 0], roll: Math.sin(t * 5) * 0.02 * dance,
    node: (
      <>
        <Desk day={1} />
        <group position={[0, bob * 0.5, 0.4]} rotation={[nod, 0, Math.sin(t * 5) * 0.03 * dance]} scale={S}><Laptop face={face} tabs={47} faceScale={0.95} limbs={{left: {to: [-1.15, 2.1, 0.6], bend: [-0.7, 0, 0.2], turn: -0.6}, right: {to: [1.15, 2.1, 0.6], bend: [0.7, 0, 0.2], turn: 0.6}}} /></group>
        {/* вкладки веером за спиной */}
        {Array.from({length: 46}, (_, i) => {
          const row = Math.floor(i / 12), k = go(spread, i / 80, i / 80 + 0.4), a = ((i % 12) - 5.5) * 0.24 + (row % 2) * 0.12, r = 2.15 + row * 0.62, sing = i === 29 && t > music ? 1 : 0;
          return <group key={i} position={[Math.sin(a) * r * k, 1.1 + Math.cos(a) * r * 0.95 * k + sing * Math.abs(Math.sin(t * 10)) * 0.1, -0.7 - row * 0.28]} rotation={[0, 0, -a * 0.8 + Math.sin(t * 5 + i) * 0.05 * dance]} scale={0.01 + k * 0.99}>
            <Box size={[0.52, 0.42, 0.05]} radius={0.02} color={['#efe9da', '#ff9f8a', '#9fd8ff', '#ffe08a', '#b6e8a8'][i % 5]} outline={0.022} /><Box size={[0.52, 0.09, 0.055]} radius={0.02} color="#5f584d" at={[0, 0.17, 0]} />
          </group>;
        })}
        {t > music && <Rising t={(t - music) % 2.2} from={0} at={[0, 2.4, 0.9]} name="note" color="#ffd23f" n={6} spread={3.4} size={0.6} />}
        {t > who.start && [0, 1, 2].map((i) => <Sign key={i} at={[-1.1 + i * 1.1, 3.75 + (i % 2) * 0.25, 0.6]} text="?" color={['#7a5cff', '#e0315c', '#2fae6b'][i]} w={0.8} size={pop(t, who.start + i * 0.15) * 0.75} turn={Math.sin(t * 4 + i) * 0.2} />)}
      </>
    ),
  };
};

/** 4. Бутерброд под клавишей G. */
const crumbs = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [eat] = scene.lines, {nod, bob} = talk(c, 'walter'), g = inside(eat, 0.45), up = pop(t, inside(eat, 0.62), 0.8), chew = t < g ? 1 : 0;
  const face = faceAt(scene, 'walter', t, fps, [[0, 'hurt'], [eat.start, 'anger'], [g, 'tired'], [inside(eat, 0.62), 'surprise'], [eat.end, 'special']], t > g ? {look: [0, 1]} : {look: [0.2, -0.9]});
  return {
    ...LIGHT, camera: mix3([0.6, 2.3, 9.4], [-0.2, 3.1, 7.4], go(t, g - 0.2, g + 0.3)), look: mix3([0, 1.7, 0], [0, 1.0, 0.5], go(t, g - 0.2, g + 0.3)), roll: mix(-0.03, 0.05, go(t, 0, end)),
    node: (
      <>
        <Desk day={1} />
        <group position={[0, bob * 0.4, 0]} rotation={[0.05 + nod * 0.3, 0, 0]} scale={S}>
          <Laptop face={face} tilt={0.3} faceScale={0.9} faceAtY={215} limbs={rest} />
          {/* хлеб лезет из-под клавиши */}
          {up > 0 && <group position={[0.02, 0.3 + up * 0.34, 0.95]} rotation={[-0.25, 0, Math.sin(t * 8) * 0.06]} scale={0.5 + up * 0.5}>
            <Box size={[0.95, 0.13, 0.6]} radius={0.05} color="#e0a45a" at={[0, 0.24, 0]} outline={0.025} /><Box size={[1.02, 0.07, 0.64]} radius={0.03} color="#ffd23f" at={[0, 0.13, 0]} /><Box size={[1.06, 0.06, 0.66]} radius={0.03} color="#39a86b" at={[0, 0.07, 0]} /><Box size={[0.98, 0.06, 0.62]} radius={0.03} color="#e0405c" at={[0, 0.01, 0]} /><Box size={[0.95, 0.12, 0.6]} radius={0.05} color="#e0a45a" at={[0, -0.09, 0]} outline={0.025} />
            <group position={[0.1, 0.56, 0]}><Box size={[0.34, 0.24, 0.3]} radius={0.05} color="#3b3630" outline={0.02} /><Decal w={0.26} h={0.22} px={[64, 54]} at={[0, 0, 0.16]} draw={(x) => { x.font = '800 46px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('G', 32, 30); }} /></group>
          </group>}
        </group>
        {/* рука с печеньем крошит сверху */}
        {chew > 0 && <OwnerHand pose="hold" at={[0.95 + Math.sin(t * 5) * 0.1, 3.95 + Math.sin(t * 10) * 0.08, 0.9]} turn={[0, 0, Math.PI - 0.4]} size={0.55}><Cookie at={[0, 1.02, 0.24]} turn={[0, 0, Math.PI + 0.3]} size={1.05} /></OwnerHand>}
        {Array.from({length: 26}, (_, i) => { const life = (t * 1.3 + random(`cc${i}`)) % 1, on = t < g + 0.3; return on && <mesh key={i} position={[0.35 + (random(`cd${i}`) - 0.5) * 1.3, 3 - life * life * 2.8, 0.8 + random(`ce${i}`) * 0.6]} scale={0.035 + (i % 4) * 0.012}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#b5763a" /></mesh>; })}
        {Array.from({length: 24}, (_, i) => <mesh key={i} position={[(random(`ka${i}`) - 0.5) * 2.2, 0.23, 0.1 + random(`kb${i}`) * 1.1]} scale={0.04}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#b5763a" /></mesh>)}
      </>
    ),
  };
};

/** 5. Обновить сейчас? Напомнить завтра. */
const update = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [ask, said] = scene.lines, {nod, bob} = talk(c, 'walter'), click = inside(ask, 0.62), days = Math.round(keys(t, [[said.start, 1], [inside(said, 0.85), 300]])), old = go(t, said.start, said.end);
  const face = faceAt(scene, 'walter', t, fps, [[0, 'joy'], [ask.start, 'calm'], [click, 'surprise'], [click + 0.3, 'hurt'], [said.start, 'anger'], [inside(said, 0.6), 'special'], [said.end, 'tired']]);
  const pressed = t > click - 0.05 && t < click + 0.15;
  return {
    ...LIGHT, camera: [mix(-0.6, 0.4, go(t, 0, end)), 2, mix(8.6, 9.4, old)], look: [0, mix(1.35, 1.65, old), 0], roll: ring(t, click, 24, 6) * 0.02 + old * 0.02,
    node: (
      <>
        <Desk day={Math.floor(t * 5) % 2 && old > 0 && old < 1 ? 0 : 1} />
        <group position={[0, bob * 0.4, 0.2]} rotation={[nod * 0.6, 0, nod * 0.4]} scale={S}>
          <Laptop face={face} faceScale={0.72} faceAtY={175} limbs={{left: rest.left, right: old > 0 ? {to: [2.05, 1.9, 0.7], bend: [0.3, -0.35, 0], hand: 'fist', turn: Math.sin(t * 10) * 0.2} : rest.right}} over={(x) => {
            x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.strokeStyle = '#1a1833'; x.lineWidth = 8; x.beginPath(); x.roundRect(90, 362, 580, 150, 22); x.fill(); x.stroke();
            x.fillStyle = '#1a1833'; x.font = '800 42px Rubik'; x.fillText('UPDATE NOW?', 380, 396);
            for (const [bx, label, color] of [[120, 'YES', '#b8b0a0'], [394, 'TOMORROW', pressed ? '#1f8f56' : '#39c98a']] as const) { x.fillStyle = color; x.beginPath(); x.roundRect(bx, 428, 246, 66, 18); x.fill(); x.fillStyle = '#fff'; x.font = '800 36px Rubik'; x.fillText(label, bx + 123, 463); }
          }} />
        </group>
        {old === 0 && <OwnerHand pose="point" at={[mix(3.4, 0.72, go(t, ask.start, click - 0.05)) + go(t, click + 0.15, click + 0.5) * 3, 0.62 - (pressed ? 0.03 : 0), 1.95]} turn={[-0.5, 0, 0.75]} size={0.5} />}
        {/* отрывной календарь */}
        {old > 0 && <group position={[0.85, 2.95, 0]} scale={pop(t, said.start)} rotation={[0, 0, 0.05 + Math.sin(t * 30) * 0.02 * (old < 0.9 ? 1 : 0)]}>
          <Box size={[1.5, 1.45, 0.12]} radius={0.05} color="#fff" outline={0.04} /><Box size={[1.5, 0.36, 0.14]} radius={0.05} color="#e0315c" at={[0, 0.55, 0]} />
          <Decal w={1.4} h={1} px={[280, 200]} at={[0, -0.18, 0.08]} draw={(x) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1a1833'; x.font = '800 118px Rubik'; x.fillText(`${days}`, 140, 84); x.font = '800 38px Rubik'; x.fillStyle = '#e0315c'; x.fillText('DAYS', 140, 168); }} />
        </group>}
        {old > 0 && Array.from({length: 9}, (_, i) => { const life = (t * 1.4 + i / 9) % 1; return old < 0.98 && <mesh key={i} position={[0.4 - life * 2.4, 3.1 + Math.sin(life * 3) * 0.6 - life * 1.4, 0.4]} rotation={[life * 5, life * 4, i]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial color="#fff" side={2} /></mesh>; })}
      </>
    ),
  };
};

/** Улитка ползёт перед складками одеяла, по самой его поверхности. */
const Snail = ({t, x}: {t: number; x: number}) => {
  const Z = 2.35, y = -1.15 + 1.35 * Math.sqrt(1 - (x / 7) ** 2 - ((Z - 0.4) / 4.4) ** 2), crawl = Math.sin(t * 9) * 0.05;
  return (
    <group position={[x, y + 0.13, Z]} scale={0.78}>
      <Blob at={[0.1, 0, 0]} scale={[0.62 + crawl, 0.12, 0.2]} color="#ffd9a0" /><Blob at={[0.6 + crawl, 0.26, 0]} scale={[0.17, 0.3, 0.16]} color="#ffd9a0" />
      <Blob at={[-0.08, 0.44, 0]} scale={[0.42, 0.42, 0.24]} color="#d9803d" />
      <Tube points={Array.from({length: 22}, (_, i) => { const a = i * 0.62, r = 0.33 * (1 - i / 23); return [-0.08 + Math.cos(a) * r, 0.44 + Math.sin(a) * r, 0.17 + (1 - r / 0.33) * 0.1] as V3; })} radius={0.026} color="#7d4420" outline={0} steps={90} />
      {[-0.09, 0.1].map((d) => <group key={d}><Tube points={[[0.6 + d + crawl, 0.48, 0.03], [0.64 + d * 1.8 + crawl, 0.78, 0.05]]} radius={0.03} color="#ffd9a0" outline={0.022} /><Blob at={[0.64 + d * 1.8 + crawl, 0.84, 0.06]} scale={[0.09, 0.1, 0.08]} color="#fff" /><mesh position={[0.67 + d * 1.8 + crawl, 0.84, 0.13]}><sphereGeometry args={[0.045, 12, 10]} /><meshBasicMaterial color="#1a1833" /></mesh></group>)}
      <Tube points={[[0.6 + crawl, 0.2, 0.17], [0.67 + crawl, 0.16, 0.17], [0.73 + crawl, 0.22, 0.14]]} radius={0.016} color="#1a1833" outline={0} />
    </group>
  );
};

/** 6. На одеяле нечем дышать. */
const blanket = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [put, slowly] = scene.lines, {nod, bob} = talk(c, 'walter'), hot = go(t, put.start, put.end), slow = go(t, slowly.start, slowly.start + 0.3), breath = Math.sin(t * 7) * (1 - slow * 0.5);
  const face = faceAt(scene, 'walter', t, fps, [[0, 'surprise'], [put.start, 'fear'], [inside(put, 0.6), 'sad'], [slowly.start, 'anger'], [inside(slowly, 0.6), 'hurt']]);
  const red = `rgb(${Math.round(mix(185, 236, hot))},${Math.round(mix(178, 120, hot))},${Math.round(mix(163, 96, hot))})`;
  return {
    ...LIGHT, sky: '#5a4fb0', ambient: ['#ffdcd2', 1.2], fill: ['#ff5a3b', hot * 3.5, [0, 1.5, 4]], camera: [mix(1, -0.4, go(t, 0, end)), 2.2, mix(9.4, 8.4, go(t, 0, end))], look: [0, 1.4, 0], roll: Math.sin(t * 1.7) * 0.03,
    node: (
      <>
        <mesh position={[0, 3, -6]}><planeGeometry args={[34, 24]} /><meshStandardMaterial color="#6a5cc0" roughness={1} /></mesh>
        <Box size={[11, 4.2, 0.6]} radius={0.3} color="#8a5a44" at={[0, 1.0, -4.4]} />
        {[-2.3, 2.3].map((x) => <mesh key={x} position={[x, 0.9, -3.3]} scale={[1.9, 0.95, 0.8]}><sphereGeometry args={[1, 30, 18]} /><meshStandardMaterial color="#fff6ea" roughness={1} /></mesh>)}
        {/* пышное одеяло */}
        <mesh position={[0, -1.15, 0.4]} scale={[7, 1.35, 4.4]} receiveShadow><sphereGeometry args={[1, 48, 24]} /><meshStandardMaterial color="#e8567c" roughness={1} /></mesh>
        <mesh position={[0, -3.6, 3.2]} scale={[8, 3.4, 1.5]}><sphereGeometry args={[1, 48, 24]} /><meshStandardMaterial color="#d8456c" roughness={1} /></mesh>
        {[-1.55, -0.75, 0.75, 1.55].map((x, i) => <mesh key={x} position={[x, 0.18, 1.15 + (i % 2) * 0.12]} scale={[0.72, 0.34 + hot * 0.12, 0.5]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#f06a8e" roughness={1} /></mesh>)}
        <group position={[0, 0.02 - hot * 0.1 + bob * 0.4, 0.1]} rotation={[nod * 0.5, 0, 0.03 + Math.sin(t * 26) * 0.006 * hot]} scale={[S * (1 + breath * 0.02), S * (1 - breath * 0.025), S]}>
          <Laptop face={face} skin={red} faceScale={0.95} limbs={{left: {to: mix3([-1.9, 1.2, 0.9], [-0.35, 0.7, 1.2], hot), bend: [-0.5, 0, 0.2], turn: -0.8}, right: slow > 0.5 ? {to: [2.05, 1.8, 0.8], bend: [0.3, -0.35, 0], hand: 'point', turn: Math.sin(t * 8) * 0.2} : {to: [1.9, 1.3 + Math.sin(t * 18) * 0.15, 0.8], bend: [0.3, -0.3, 0], turn: Math.sin(t * 18) * 0.3}}} />
          {[0, 1, 2].map((i) => { const life = (t * 0.9 + i / 3) % 1; return hot > 0.3 && <Icon key={i} name="sweat" color="#8fe3ff" at={[[-1.3, 1.35, 0.9][i], 2.5 - life * 1.3, 0.1]} size={0.3} opacity={1 - life} />; })}
        </group>
        <Smoke t={t} at={[0, 1.9, -0.3]} color="#fff" power={hot * 0.75} spread={2.2} n={8} />
        {/* улитка обгоняет */}
        {slow > 0 && <Snail t={t} x={mix(-2.4, 1.15, go(t, slowly.start, end, Easing.linear))} />}
      </>
    ),
  };
};

/** Снимок из альбома: 0 семья рук, 1 море, 2 кот, 3 та самая стрижка (вид сзади). */
const photo = (kind: number) => (c: CanvasRenderingContext2D) => {
  c.fillStyle = ['#ffd9a8', '#9fe0ff', '#c9b6f2', '#ffe08a'][kind]; c.fillRect(0, 0, 200, 170);
  if (kind === 0) { for (const [x, color] of [[45, '#f0b48c'], [100, '#c98a5b'], [155, '#ffd3b0']] as const) { c.fillStyle = color; c.beginPath(); c.roundRect(x - 16, 60, 32, 120, 14); c.fill(); for (const k of [-12, 0, 12]) { c.beginPath(); c.roundRect(x + k - 5, 28 + Math.abs(k), 10, 50, 5); c.fill(); } } }
  if (kind === 1) { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(150, 40, 24, 0, 7); c.fill(); c.fillStyle = '#3f8fe0'; c.fillRect(0, 90, 200, 40); c.fillStyle = '#ffe2a0'; c.fillRect(0, 125, 200, 45); c.fillStyle = '#e0315c'; c.beginPath(); c.arc(60, 100, 40, Math.PI, 0); c.fill(); c.fillRect(57, 98, 6, 50); }
  if (kind === 2) { c.fillStyle = '#ff9f43'; c.beginPath(); c.arc(100, 100, 48, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(100 + s * 46, 90); c.lineTo(100 + s * 40, 30); c.lineTo(100 + s * 8, 60); c.fill(); } c.fillStyle = '#1a1833'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(100 + s * 18, 94, 6, 9, 0, 0, 7); c.fill(); } c.beginPath(); c.arc(100, 112, 5, 0, 7); c.fill(); }
  if (kind === 3) { c.fillStyle = '#7a5cff'; c.beginPath(); c.roundRect(40, 138, 120, 60, 24); c.fill(); c.fillStyle = '#f0b48c'; c.beginPath(); c.arc(100, 104, 42, 0, 7); c.fill(); c.fillStyle = '#5b3426'; c.beginPath(); c.arc(100, 88, 45, Math.PI * 0.95, Math.PI * 2.05); c.fill(); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * 0.12); c.beginPath(); c.moveTo(100 + Math.cos(a - 0.12) * 40, 88 + Math.sin(a - 0.12) * 40); c.lineTo(100 + Math.cos(a) * (66 + (i % 3) * 14), 88 + Math.sin(a) * (66 + (i % 2) * 10)); c.lineTo(100 + Math.cos(a + 0.12) * 40, 88 + Math.sin(a + 0.12) * 40); c.fill(); } }
};
const Photo = ({at, kind, size = 1, turn = 0}: {at: V3; kind: number; size?: number; turn?: number}) => (
  <group position={at} rotation={[0, 0, turn]} scale={size}><Box size={[1.2, 1.25, 0.05]} radius={0.02} color="#fff" outline={0.03} /><Decal w={1.04} h={0.88} px={[200, 170]} at={[0, 0.1, 0.04]} draw={photo(kind)} /></group>
);

/** 7. Он сохранил все фотографии. */
const photos = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [kept, hair] = scene.lines, {nod, bob} = talk(c, 'walter'), show = hair.start - 0.05;
  const face = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [kept.start, 'calm'], [inside(kept, 0.4), 'joy'], [show, 'special'], [hair.end, 'joy']]);
  const spots: V3[] = [[-1.2, 3.15, 0], [1.2, 3.3, -0.1], [0.05, 3.85, -0.4]];
  return {
    ...LIGHT, fill: ['#ffcf7a', 2.6, [0, 2, 4]], camera: [Math.sin(t * 0.9) * 0.5, 2.2, mix(9.8, 9, go(t, show, end))], look: [0, 1.95, 0], roll: Math.sin(t * 0.8) * 0.03,
    node: (
      <>
        <Desk />
        <group position={[0, bob * 0.5, 0.2]} rotation={[nod * 0.5, 0, Math.sin(t * 1.6) * 0.03]} scale={S}><Laptop face={face} faceScale={0.95} limbs={{left: {to: mix3([-1.85, 0.25, 1.4], [-0.4, 0.75, 1.1], go(t, kept.start, kept.start + 0.4)), bend: [-0.6, 0.1, 0.2], turn: -1}, right: t > show ? {to: [1.75, 1.7, 1.3], bend: [0.4, -0.3, 0], hand: 'fist'} : rest.right}} /></group>
        {spots.map((at, i) => { const k = pop(t, inside(kept, 0.2 + i * 0.25), 0.7); return k > 0 && <Photo key={i} kind={i} at={mix3([0, 1.3, 0.3], [at[0], at[1] + Math.sin(t * 2 + i * 2) * 0.08, at[2]], Math.min(k, 1.1))} size={k * 0.85} turn={(i - 1) * -0.1 + Math.sin(t * 1.7 + i) * 0.05} />; })}
        {t > show && <Photo kind={3} at={[mix(0, 1.12, pop(t, show, 0.8)), mix(1.2, 1.75, pop(t, show, 0.8)), 1.55]} size={pop(t, show, 0.8) * 0.95} turn={-0.12 + Math.sin(t * 9) * 0.04} />}
        <Rising t={t} from={inside(kept, 0.5)} at={[0, 2.2, 1]} name="heart" color="#ff5d73" n={5} size={0.42} spread={3} />
      </>
    ),
  };
};

/** 8. Людям всегда нужен новый. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [want] = scene.lines, {nod, bob} = talk(c, 'walter'), shine = inside(want, 0.45), arrive = go(t, shine - 0.25, shine + 0.1, Easing.out(Easing.back(1.4)));
  const face = faceAt(scene, 'walter', t, fps, [[0, 'tired'], [want.start, 'special'], [shine, 'surprise'], [shine + 0.4, 'hurt'], [want.end, 'sarcasm']], t > shine && t < want.end ? {look: [1, -0.2]} : {});
  return {
    ...LIGHT, camera: [mix(-0.5, 0.35, go(t, 0, shine)), 2, mix(8.8, 9.9, arrive)], look: [mix(-0.2, 0.1, arrive), 1.55, 0], roll: mix(0.03, -0.03, arrive),
    node: (
      <>
        <Desk day={1} />
        <group position={[mix(0, -0.78, arrive), bob * 0.4, 0.1]} rotation={[nod * 0.5, arrive * 0.18, arrive * 0.04]} scale={mix(S, 0.6, arrive)}><Laptop face={face} faceScale={0.95} limbs={{left: rest.left, right: rest.right}} /></group>
        {/* новенький, тонкий и безликий */}
        {arrive > 0 && <group position={[mix(4.5, 1.12, arrive), 0.05, 0.55]} rotation={[0, -0.35, 0]} scale={0.62}>
          <Box size={[2.3, 0.08, 1.5]} radius={0.035} color="#f4f6ff" at={[0, 0.05, 0.4]} outline={0.03} rough={0.15} />
          <group position={[0, 0.1, -0.35]} rotation={[-0.18, 0, 0]}><Box size={[2.3, 1.65, 0.06]} radius={0.025} color="#f4f6ff" at={[0, 0.82, 0]} outline={0.03} rough={0.15} /><Decal w={2.16} h={1.5} px={[432, 300]} at={[0, 0.83, 0.04]} draw={(x) => { const g = x.createLinearGradient(0, 0, 432, 300); g.addColorStop(0, '#6fd3ff'); g.addColorStop(1, '#b57aff'); x.fillStyle = g; x.fillRect(0, 0, 432, 300); x.fillStyle = '#fff'; x.font = '800 96px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NEW', 216, 156); }} /></group>
          {[0, 1, 2, 3].map((i) => <Icon key={i} name="star" color="#fff" at={[[-1.1, 1.2, 1.0, -0.8][i], [1.9, 1.7, 0.4, 0.6][i], 0.5]} size={0.35 * Math.abs(Math.sin(t * 4 + i * 1.4)) + 0.05} turn={t} />)}
        </group>}
        {arrive > 0.3 && [-0.2, 0.9].map((x, i) => <OwnerHand back key={x} at={[1.0 + x * 0.9, -0.4 + Math.abs(Math.sin(t * 9 + i)) * 0.12, 2.2]} turn={[-0.35, 0, i ? -0.25 : 0.2]} size={0.42} sleeve={i ? '#ff7a3d' : '#7a5cff'} />)}
      </>
    ),
  };
};

/** 9. Тишина. Почти. */
const night = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [quiet, rise] = scene.lines, {nod} = talk(c, 'walter'), boom = rise.start - 0.08, jolt = ring(t, boom, 26, 3), light = go(t, boom, boom + 0.08), sleepy = go(t, quiet.end, quiet.end + 0.5) * (1 - light);
  const face = faceAt(scene, 'walter', t, fps, [[0, 'calm'], [quiet.start, 'joy'], [quiet.end, 'tired'], [boom, 'surprise'], [boom + 0.3, 'fear']], {blink: sleepy});
  const bella = faceAt(scene, 'bella', t, fps, [[0, 'special']]);
  return {
    sky: light > 0.5 ? '#ffc531' : '#141a3d', ambient: [light > 0.5 ? '#fff0c8' : '#8a90ff', mix(0.75, 1.4, light)], sun: [light > 0.5 ? '#fff0c8' : '#a9b8ff', mix(0.9, 2.4, light), [3, 8, 6]], fill: ['#ffc531', light * 4, [1.5, 3, 3]],
    camera: [mix(-0.4, 0.3, light), 2.1, mix(8.4, 9.9, light) + jolt * 0.3], look: [mix(0, 0.1, light), mix(1.4, 1.95, light), 0], roll: jolt * 0.07,
    node: (
      <>
        <Desk day={light > 0.5 ? 1 : 0} />
        <group position={[-0.35 * light + jolt * 0.1, Math.max(0, jolt) * 0.7, 0.4]} rotation={[nod * 0.4 + sleepy * 0.03, light * 0.15, jolt * 0.12]} scale={S * 0.95}><Laptop face={face} skin={light > 0.5 ? undefined : '#8f8a94'} faceScale={0.95} limbs={light > 0.5 ? {left: {to: [-1.45, 2.5, 0.6], bend: [-0.6, 0, 0]}, right: {to: [1.45, 2.5, 0.6], bend: [0.6, 0, 0]}} : rest} /></group>
        {light < 0.5 && <Rising t={(t - quiet.end + 0.4) % 2.4} from={0} at={[0.9, 2.1, 0.8]} name="z" color="#cbd6ff" n={t > quiet.end - 0.3 ? 3 : 0} spread={0.5} size={0.45} />}
        {/* Белла врывается */}
        {t > boom - 0.02 && <group position={[mix(3.4, 1.0, pop(t, boom, 0.9)), 1.95 + Math.abs(Math.sin(t * 9)) * 0.2, -0.6]} rotation={[0, -0.12, -0.1 + Math.sin(t * 9) * 0.08]} scale={0.66}>
          <Alarm face={bella} t={t} ringing={1} limbs={{left: {to: [-1.75, 2.3 + Math.sin(t * 15) * 0.2, 0.3], bend: [-0.3, -0.3, 0]}, right: {to: [1.75, 2.3 + Math.cos(t * 15) * 0.2, 0.3], bend: [0.3, -0.3, 0]}, feet: [[-0.6, 0.1, 0.2], [0.6, 0.1, 0.2]]}} />
        </group>}
        <Burst t={t} from={boom} at={[0.6, 2.6, 0.6]} color={['#ffd23f', '#e0402e', '#fff']} n={26} size={0.08} speed={1.4} />
        {part(t, rise) > 0 && [0, 1].map((i) => { const life = (t * 2 + i / 2) % 1; return <mesh key={i} position={[1.0, 3.1, -0.9]} scale={1 + life * 2.5}><ringGeometry args={[0.95, 1.02, 48]} /><meshBasicMaterial color="#fff" transparent opacity={(1 - life) * 0.8} toneMapped={false} /></mesh>; })}
      </>
    ),
  };
};

export const WALTER = series('walter', {hello, fan, tabs, crumbs, update, blanket, photos, people, night}, {tabs: 0.6, photos: 0.6, night: 0.6, fan: 0.8, crumbs: 0.7});
