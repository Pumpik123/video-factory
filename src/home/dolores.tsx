/** Ролик-знакомство: чайник Долорес. */
import type {ReactNode} from 'react';
import {Easing, random} from 'remotion';
import {Color} from 'three';
import {Box, Decal, INK, LINE, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, Rising, Smoke, talk} from './kit';
import {LOOKS} from './faces';
import {Cup, Kettle, Mirror} from './newcomers';
import {Kitchen, Window} from './rooms';
import {clamp, faceAt, go, mix, mix3, pop, ring, type V3} from './motion';
import {DAY, NIGHT, Sign, type Context, type Staged} from './shots';

/** Цвет корпуса: чем злее, тем краснее. */
export const heat = (k: number) => `#${new Color(LOOKS.dolores.skin).lerp(new Color('#ff3a2a'), clamp(k)).getHexString()}`;
const hips: {left: Arm; right: Arm} = {left: {to: [-1.15, 0.95, 1.15], bend: [-0.65, 0, 0.1], hand: 'fist'}, right: {to: [1.15, 0.95, 1.15], bend: [0.65, 0, 0.1], hand: 'fist'}};
export const zen: {left: Arm; right: Arm} = {left: {to: [-1.85, 1.75, 0.9], bend: [-0.1, -0.4, 0], turn: 0.4}, right: {to: [1.85, 1.75, 0.9], bend: [0.1, -0.4, 0], turn: -0.4}};
export const rage = (t: number): {left: Arm; right: Arm} => ({left: {to: [-1.95, 2.9 + Math.sin(t * 27) * 0.18, 0.6], bend: [-0.45, -0.4, 0], hand: 'fist'}, right: {to: [1.95, 2.9 + Math.cos(t * 27) * 0.18, 0.6], bend: [0.45, -0.4, 0], hand: 'fist'}});
const SPOUT: V3 = [-1.73, 2.5, 0];
/** Струи пара из носика и из-под крышки. */
export const Steam = ({t, power}: {t: number; power: number}) => <><Smoke t={t * (1 + power)} at={SPOUT} color="#fff" power={power * 1.25} n={9} spread={0.35} />{power > 0.6 && [-0.8, 0.8].map((x) => <Smoke key={x} t={t * 2.2 + x} at={[x, 2.55, 0.2]} color="#fff" power={power * 0.8} n={5} spread={0.3} />)}</>;
/** Кухня без посторонней кастрюли. */
export const Room = ({children}: {children?: ReactNode}) => <group><Kitchen pot={[30, 0, 0]} />{children}</group>;

/** 1. Я спокойна. */
const calm = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [soft, loud] = scene.lines, {nod, bob} = talk(c, 'dolores'), build = go(t, soft.start, loud.start, Easing.in(Easing.quad)) * 0.55, blow = t > loud.start - 0.04 ? 1 : 0, k = blow ? 1 - go(t, loud.end + 0.15, end) * 0.5 : build, shake = blow * Math.exp(-Math.max(0, t - loud.end) * 4);
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'calm'], [soft.start, 'joy'], [inside(soft, 0.5), 'special'], [soft.end, 'special'], [loud.start - 0.04, 'anger'], [loud.end + 0.2, 'special']], {look: t > soft.end && t < loud.start ? [Math.sin(t * 16) * 0.3, 0] : undefined});
  return {
    ...DAY, ambient: [blow ? '#ffc0b0' : '#fff0e0', 1.45], fill: [blow ? '#ff4d3a' : '#fff2d0', 1.4 + shake * 4, [-3, 3, 5]], camera: [mix(-0.7, 0.1, go(t, 0, loud.start)), 2.2, mix(9.8, 8.1, go(t, 0, loud.start)) + blow * mix(1.6, 1.9, go(t, loud.start, loud.end))], look: [0, mix(1.35, 1.5, blow), 0], roll: shake * Math.sin(t * 46) * 0.022,
    node: (
      <>
        <Room />
        <group position={[shake * Math.sin(t * 70) * 0.05, bob * 0.4 + shake * 0.12, 0.2]} rotation={[nod * 0.5, 0, Math.sin(t * 34) * 0.02 * k]} scale={[0.92 * (1 + shake * 0.06), 0.92 * (1 + shake * 0.05 + build * 0.03), 0.92]}>
          <Kettle face={face} skin={heat(k)} on lid={blow ? shake * (0.7 + Math.sin(t * 38) * 0.3) : build * Math.abs(Math.sin(t * 19)) * 0.12} limbs={shake > 0.3 ? rage(t) : blow ? hips : zen} />
          <Steam t={t} power={blow ? 0.4 + shake * 0.7 : build * 0.8} />
        </group>
        {blow > 0 && <Sign at={[0, 4.35, -0.4]} text="CALM!" color="#e0315c" w={2.6} size={0.95 * pop(t, loud.start + 0.15)} turn={Math.sin(t * 30) * 0.03 * shake + 0.05} />}
      </>
    ),
  };
};

/** 2. Ни «привет», ни «доброе утро». Просто щёлк. */
const click = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, {nod, bob} = talk(c, 'dolores'), poke = inside(me, 0.32), hit = me.end - 0.12, again = me.end + 0.28, come = go(t, poke, poke + 0.4), down = Math.max(1 - Math.min(1, Math.abs(t - hit) / 0.12), 1 - Math.min(1, Math.abs(t - again) / 0.12)), on = t > hit && t < again ? true : t > again;
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'tired'], [me.start, 'calm'], [poke, 'hurt'], [inside(me, 0.6), 'anger'], [hit, 'surprise'], [hit + 0.25, 'special']], {look: t > poke && t < hit ? [0.75, 0.8] : undefined});
  // Кнопка в мировых координатах: правый нижний край основания
  const button: V3 = [0.52, 0.12, 1.42];
  return {
    ...DAY, camera: [mix(-0.9, 0.6, go(t, 0, end)), 2.2, mix(9.6, 8.6, go(t, 0, end))], look: [0.1, 1.2, 0], roll: ring(t, hit, 24, 7) * 0.03, fill: ['#fff2d0', 1.4, [-3, 3, 5]],
    node: (
      <>
        <Room />
        <group position={[-0.05, bob * 0.4, 0.2]} rotation={[nod * 0.5, 0.06, ring(t, hit, 20, 6) * 0.05]} scale={0.92}><Kettle face={face} skin={heat(go(t, poke, end) * 0.55)} on={on} limbs={t < poke ? {left: hips.left, right: {to: [0.72, 0.62, 1.55], bend: [0.8, -0.2, 0.2], turn: 1.1}} : hips} /><Steam t={t} power={go(t, hit, end) * 0.5} /></group>
        {/* палец хозяина приходит справа снизу */}
        {come > 0 && <OwnerHand pose="point" at={[mix(3.8, button[0] + 1.1, come), mix(0.2, button[1] + 0.12, come) + 0.12 * (1 - down), button[2] + 0.52 - down * 0.06]} turn={[-0.35, 0, 1.38]} size={0.62} />}
        {[hit, again].map((at, i) => t > at && <Sign key={at} at={[i ? 0.95 : -0.85, 3.3 + i * 0.55, 0.2]} text="CLICK!" color={i ? '#7a5cff' : '#e0315c'} w={2.5} size={0.55 * pop(t, at)} turn={i ? -0.12 : 0.12} />)}
      </>
    ),
  };
};

/** Вода внутри: горячая у дна, прохладная сверху. warm: насколько прогрета вся толща. */
const Water = ({warm, t, children}: {warm: number; t: number; children?: ReactNode}) => (
  <group>
    <Decal w={16} h={14} px={[64, 512]} at={[0, 2, -3]} draw={(x) => {
      const g = x.createLinearGradient(0, 0, 0, 512), c = (a: string, b: string) => `#${new Color(a).lerp(new Color(b), warm).getHexString()}`;
      g.addColorStop(0, c('#1c5fc4', '#f2803c')); g.addColorStop(0.45, c('#2f8fe0', '#f79a4c')); g.addColorStop(0.68, c('#8a7fd0', '#ffb05c')); g.addColorStop(0.85, '#ff8a4a'); g.addColorStop(1, '#ff4d2e'); x.fillStyle = g; x.fillRect(0, 0, 64, 512);
    }} />
    {/* лучи тепла */}
    {Array.from({length: 7}, (_, i) => <mesh key={i} position={[(i - 3) * 0.95 + Math.sin(t * 1.3 + i) * 0.15, 0.6, -2.7]} rotation={[0, 0, Math.sin(t * 0.9 + i * 2) * 0.08]}><planeGeometry args={[0.35, 3 + Math.sin(t * 2 + i) * 0.5]} /><meshBasicMaterial color="#ffd08a" transparent opacity={0.16} toneMapped={false} /></mesh>)}
    {/* раскалённое дно */}
    <Box size={[14, 0.7, 5]} radius={0.12} color="#8c93b8" at={[0, -0.95, -0.4]} outline={LINE} />
    {Array.from({length: 5}, (_, i) => <mesh key={i} position={[0, -0.585, -0.3]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.35 + i * 0.62, 0.6 + i * 0.62, 56]} /><meshBasicMaterial color="#ff5a2e" transparent opacity={0.65 + Math.sin(t * 5 - i) * 0.3} toneMapped={false} /></mesh>)}
    {children}
  </group>
);

/** Пузырёк с лицом. squash: сплющен при схлопывании. */
const Bubble = ({at, r, mood, t, squash = 0, look = 0}: {at: V3; r: number; mood: 'joy' | 'fear' | 'calm'; t: number; squash?: number; look?: number}) => (
  <group position={at} scale={[r * (1 + Math.sin(t * 5 + at[0]) * 0.04 + squash * 0.3), r * (1 - Math.sin(t * 5 + at[0]) * 0.04 - squash * 0.6), r]}>
    <mesh><sphereGeometry args={[1, 32, 24]} /><meshBasicMaterial color="#dff6ff" transparent opacity={0.42} toneMapped={false} depthWrite={false} /></mesh>
    <mesh position={[0, 0, 0.02]}><ringGeometry args={[0.94, 1.02, 56]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
    <mesh position={[-0.45, 0.5, 0.9]} rotation={[0, 0, 0.7]} scale={[0.26, 0.13, 1]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>
    <Decal w={1.5} h={1.5} px={[200, 200]} at={[0, -0.02, 1.02]} draw={(x) => {
      x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = INK;
      for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(100 + s * 34, 84, 27, mood === 'fear' ? 34 : 29, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(100 + s * 34 + look * 8, 86 + (mood === 'fear' ? -9 : 0), mood === 'fear' ? 9 : 15, 0, 7); x.fill(); if (mood === 'fear') { x.beginPath(); x.moveTo(100 + s * 14, 32); x.lineTo(100 + s * 56, 44); x.stroke(); } }
      x.fillStyle = '#5c1230'; x.beginPath(); if (mood === 'fear') x.ellipse(100, 142, 14, 18, 0, 0, 7); else x.arc(100, 126, mood === 'joy' ? 25 : 16, 0, Math.PI); x.closePath(); x.fill(); x.stroke();
    }} />
  </group>
);
const Small = ({t, n = 16, warm = 0}: {t: number; n?: number; warm?: number}) => <>{Array.from({length: n}, (_, i) => { const life = (t * (0.35 + random(`bv${i}`) * 0.25) + random(`bl${i}`)) % 1, top = mix(1.9, 6, warm), y = -0.5 + life * top, r = (0.05 + random(`br${i}`) * 0.09) * Math.min(1, life * 5) * (warm > 0.5 ? 1 + life * 1.2 : Math.min(1, (1 - life) * 6)); return <group key={i} position={[(random(`bx${i}`) - 0.5) * 5 + Math.sin(life * 9 + i) * 0.12, y, -1.2 + random(`bz${i}`) * 1.2]}><mesh><ringGeometry args={[r * 0.78, r, 24]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh><mesh position={[0, 0, -0.01]}><circleGeometry args={[r, 24]} /><meshBasicMaterial color="#dff6ff" transparent opacity={0.35} toneMapped={false} /></mesh></group>; })}</>;

/** 3. Загляните внутрь. */
const lookIn = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [want] = scene.lines, {nod, bob} = talk(c, 'dolores'), open = go(t, inside(want, 0.72), inside(want, 0.92), Easing.out(Easing.back(1.4))), dive = go(t, want.end - 0.05, end, Easing.in(Easing.cubic));
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'sarcasm'], [want.start, 'calm'], [inside(want, 0.4), 'anger'], [inside(want, 0.7), 'sarcasm']], {look: open > 0.3 ? [0, -0.9] : undefined});
  return {
    ...DAY, camera: [mix(0.8, 0, go(t, 0, want.end)), mix(mix(2.4, 7.4, open), 4.0, dive), mix(mix(9.2, 7.6, open), 0.9, dive)], look: [0, mix(mix(1.3, 1.35, open), 1.7, dive), 0.2 - open * 0.1], roll: Math.sin(t * 3) * 0.015, fill: ['#fff2d0', 1.4, [-3, 4, 5]],
    node: (
      <>
        <Room />
        <group position={[0, bob * 0.4, 0.2]} rotation={[nod * 0.5, Math.sin(t * 26) * 0.012, 0]} scale={0.92}>
          <Kettle face={face} skin={heat(0.35 + Math.sin(t * 8) * 0.06)} on lid={open * 2.3} t={t} water={open > 0.02 ? 1.55 : undefined} limbs={{left: hips.left, right: open > 0.3 ? {to: [1.0, 3.55, 0.35], bend: [0.95, 0, 0.1], hand: 'point', turn: 0.8} : {to: [1.75, 1.9, 0.9], bend: [0.25, -0.4, 0], hand: 'point', turn: 0.2 + Math.sin(t * 8) * 0.25}}} />
          <Steam t={t} power={0.45} />
        </group>
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#3f9fe8', opacity: go(t, end - 0.2, end)}} />,
  };
};

/** 4. Пузырьки рождаются у горячего дна, а наверху вода ещё прохладная. */
const bubbles = (c: Context): Staged => {
  const {scene, t, end} = c, [down, up] = scene.lines, rise = go(t, down.end, inside(up, 0.75), Easing.inOut(Easing.quad)), born = [0.3, 0.85, 1.35], tilt = rise;
  return {
    sky: '#1c5fc4', ambient: ['#ffffff', 1.6], sun: ['#fff0cf', 1.6, [3, 9, 6]], fill: ['#ff7a3d', 2.2, [0, -0.2, 3]], camera: [mix(-0.8, 0.5, go(t, 0, end)), mix(1.3, 2.6, tilt), 10.4], look: [0, mix(0.5, 2.3, tilt), 0], roll: Math.sin(t * 1.6) * 0.03,
    node: (
      <>
        <Water warm={0} t={t} /><Small t={t} />
        {([[-1.2, 0.5, 0.35], [0.1, 0.66, 0.9], [1.35, 0.46, 0.2]] as V3[]).map(([x, r, z], i) => <Bubble key={x} at={[x + Math.sin(t * 2 + i) * 0.08, mix(-0.55 + r, 2.35 + (i === 1 ? 0.55 : i * 0.12), rise), z]} r={r * pop(t, born[i], 0.8) || 0.001} mood={rise > 0.35 ? 'fear' : 'joy'} t={t + i} />)}
        <Sign at={[-1.1, 1.75, 0.6]} text="HOT" color="#e0315c" w={1.7} size={0.55 * pop(t, inside(down, 0.33)) * (1 - tilt)} turn={0.1} />
        {t > up.start && <Sign at={[1.0, 4.45, 0]} text="COOL" color="#3f6fd1" w={2.1} size={0.62 * pop(t, inside(up, 0.78))} turn={-0.08} />}
        {tilt > 0 && Array.from({length: 9}, (_, i) => <Icon key={i} name="star" color="#cfeaff" at={[(random(`ic${i}`) - 0.5) * 4.6, 3.6 + random(`iy${i}`) * 1.8, -1]} size={0.18 * tilt * Math.abs(Math.sin(t * 2 + i))} turn={t + i} />)}
      </>
    ),
  };
};

/** 5. Хлоп! Они схлопываются тысячами. */
const popping = (c: Context): Staged => {
  const {scene, t, end} = c, [and] = scene.lines, hits = [0.08, 0.18, 0.29].map((k) => inside(and, k)), many = go(t, inside(and, 0.49), inside(and, 0.68)), roar = inside(and, 0.88), quake = many * 0.6 + (t > roar ? 0.8 : 0);
  return {
    sky: '#1c5fc4', ambient: ['#ffffff', 1.6], sun: ['#fff0cf', 1.6, [3, 9, 6]], fill: ['#ff7a3d', 2.2, [0, -0.2, 3]], camera: [Math.sin(t * 50) * 0.02 * quake, 2.6 + Math.cos(t * 44) * 0.02 * quake, mix(9.6, 10.8, many)], look: [0, 2.15, 0], roll: Math.sin(t * 38) * 0.012 * quake,
    node: (
      <>
        <Water warm={0} t={t} /><Small t={t * 1.4} n={16 + Math.round(many * 34)} />
        {([[-1.2, 0.5, 0.35], [0.1, 0.66, 0.9], [1.35, 0.46, 0.2]] as V3[]).map(([x, r, z], i) => { const at: V3 = [x, 2.4 + (i === 1 ? 0.55 : i * 0.12), z], k = go(t, hits[i] - 0.12, hits[i], Easing.in(Easing.quad)); return t < hits[i] ? <Bubble key={x} at={at} r={r * (1 - k * 0.75)} mood="fear" t={t} squash={k} /> : <group key={x}>
          {t < hits[i] + 0.45 && [0, 1].map((j) => <mesh key={j} position={at} scale={0.3 + go(t, hits[i] + j * 0.08, hits[i] + 0.4 + j * 0.05, Easing.out(Easing.quad)) * 1.6}><ringGeometry args={[0.8, 0.9, 48]} /><meshBasicMaterial color="#fff" transparent opacity={1 - go(t, hits[i], hits[i] + 0.45)} toneMapped={false} /></mesh>)}
          <Burst t={t} from={hits[i]} at={at} color={['#dff6ff', '#fff', '#9fd8ff']} n={14} size={0.07} seed={`p${i}`} />{t < hits[i] + 0.6 && <Sign at={[at[0], at[1] + 0.15, 1.4]} text="POP!" color="#7a5cff" w={1.9} size={0.5 * pop(t, hits[i])} turn={i ? -0.1 : 0.12} />}</group>; })}
        {/* мелкие хлопки повсюду */}
        {many > 0 && Array.from({length: 26}, (_, i) => { const slot = Math.floor(t * 3.4 + i * 0.37), life = (t * 3.4 + i * 0.37) % 1, r = (k: string) => random(`mp${i}-${slot}-${k}`); return i / 26 < many && <mesh key={i} position={[(r('x') - 0.5) * 5, 0.9 + r('y') * 3.6, r('z') - 0.4]} scale={0.08 + life * 0.42}><ringGeometry args={[0.76, 0.92, 28]} /><meshBasicMaterial color="#fff" transparent opacity={1 - life} toneMapped={false} /></mesh>; })}
        {t > roar && <Sign at={[0, 4.25, 0.6]} text="ROAR!" color="#e0315c" w={2.6} size={1.05 * pop(t, roar)} turn={0.05 + Math.sin(t * 34) * 0.03} />}
      </>
    ),
  };
};

/** 6. Вся вода прогрелась, и я затихаю. */
const quiet = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [then] = scene.lines, reach = inside(then, 0.4), out = inside(then, 0.7), warm = go(t, then.start, reach), back = go(t, out - 0.25, out + 0.1), {nod} = talk(c, 'dolores');
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'calm'], [out, 'calm'], [inside(then, 0.9), 'joy']]);
  if (back < 0.5) return {
    sky: '#f79a4c', ambient: ['#ffffff', 1.6], sun: ['#fff0cf', 1.6, [3, 9, 6]], fill: ['#ff9a4d', 2.2, [0, 0, 3]], camera: [mix(0.6, -0.3, go(t, 0, out)), 2.4, 10.4], look: [0, 2.1, 0], roll: Math.sin(t * 1.2) * 0.02,
    node: (
      <>
        <Water warm={warm} t={t} /><Small t={t * 0.8} warm={warm} n={14} />
        {/* поверхность воды */}
        <Box size={[14, 0.12, 3]} radius={0.05} color="#fff0dc" glow={0.4} at={[0, 4.95 + Math.sin(t * 2) * 0.04, -1.2]} />
        {[[-1.25, 0.55, 0], [0.15, 0.72, 0.35], [1.35, 0.5, 0.7]].map(([x, r, d]) => { const y = mix(1.0, 4.6, clamp((t - 0.05 - d * 0.6) / (out - 0.5))); return y < 4.5 ? <Bubble key={x} at={[x + Math.sin(t * 1.8 + d * 5) * 0.12, y, 0.4]} r={r * (0.75 + y * 0.09)} mood="joy" t={t + d} /> : <Burst key={x} t={t} from={0.05 + d * 0.6 + (out - 0.5) * 0.98} at={[x, 4.6, 0.4]} color={['#fff', '#ffe8cc']} n={8} size={0.05} speed={0.5} />; })}
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#fff3dc', opacity: go(t, out - 0.4, out - 0.08)}} />,
  };
  return {
    ...DAY, camera: [mix(-0.4, 0.2, go(t, out, end)), 2.2, mix(8.9, 9.6, go(t, out, end))], look: [0, 1.3, 0], fill: ['#ffd9a8', 1.6, [-3, 3, 5]],
    node: (
      <>
        <Room />
        <group position={[0, Math.sin(t * 2) * 0.02, 0.2]} rotation={[nod * 0.4, 0, 0]} scale={0.92}><Kettle face={face} skin={heat(0.1)} on={t < then.end + 0.15} limbs={{left: hips.left, right: t > inside(then, 0.85) ? {to: [0.1, 0.78, 1.75], bend: [1.05, -0.15, 0.2], hand: 'point', turn: 0.25} : hips.right}} /><Steam t={t * 0.6} power={0.4} /></group>
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#fff3dc', opacity: 1 - go(t, out - 0.08, out + 0.2)}} />,
  };
};

/** 7. Вскипятили, забыли, вскипятили снова. */
const forget = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [and] = scene.lines, {nod} = talk(c, 'dolores'), taps = [0.56, 0.71, 0.92].map((k) => inside(and, k)), n = taps.filter((x) => t > x).length, k = clamp(0.25 + n * 0.25), jolt = taps.reduce((s, x) => s + ring(t, x, 22, 7), 0), last = taps[n - 1] ?? 0, hand = taps.reduce((m, x) => Math.max(m, 1 - Math.min(1, Math.abs(t - x) / 0.26)), 0), down = taps.reduce((m, x) => Math.max(m, 1 - Math.min(1, Math.abs(t - x) / 0.1)), 0);
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'sad'], [and.start, 'anger'], [taps[0], 'surprise'], [taps[0] + 0.3, 'anger'], [taps[1], 'surprise'], [taps[1] + 0.25, 'anger'], [and.end, 'special']]);
  const cool = n ? go(t, last, last + 0.3) : 1 - go(t, 0, and.start) * 0.6;
  return {
    ...DAY, ambient: [n > 1 ? '#ffd0c0' : '#fff0e0', 1.45], fill: [n ? '#ff6a4d' : '#fff2d0', 1.4 + n, [-3, 3, 5]], camera: [mix(0.8, -0.4, go(t, 0, end)), 2.2, mix(10, 8.8, go(t, 0, end))], look: [0.05, 1.35, 0], roll: jolt * 0.04,
    node: (
      <>
        <Room />
        <group position={[0, Math.max(0, jolt) * 0.12, 0.2]} rotation={[nod * 0.5, 0, jolt * 0.06 + Math.sin(t * 36) * 0.006 * n]} scale={0.92}><Kettle face={face} skin={heat(k * cool)} on={n > 0} lid={n * 0.12 * (0.5 + 0.5 * Math.sin(t * 33))} limbs={n > 1 ? rage(t) : hips} /><Steam t={t} power={n * 0.3} /></group>
        {hand > 0 && <OwnerHand pose="point" at={[mix(3.8, 1.62, Math.min(1, hand * 1.8)), 0.36 - down * 0.12, 1.94 - down * 0.06]} turn={[-0.35, 0, 1.38]} size={0.62} />}
        {/* пустая чашка так и стоит */}
        <group position={[-1.75, 0, 1.0]}><Cup top={0.38} bottom={0.3} h={0.64} color="#6fd3e8" inner="#3f8ba3" /></group>
        {n > 0 && <Sign at={[0.95, 3.75, 0]} text={`x${n + 1}`} color="#e0315c" w={1.4} size={0.75 * pop(t, last)} turn={-0.1} />}
      </>
    ),
  };
};

/** 8. Но когда грустно, вы идёте ко мне. */
const tea = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [but] = scene.lines, {nod} = talk(c, 'dolores'), sad = inside(but, 0.3), first = inside(but, 0.72), cup: V3 = [-1.48, 0, 0.35], tip = go(t, 0.1, 0.55) * (1 - go(t, first + 0.06, first + 0.5)), near = go(t, first, but.end), flow = go(t, 0.5, 0.68, Easing.in(Easing.quad)), dry = go(t, first + 0.02, first + 0.18, Easing.in(Easing.quad)), level = 0.84 * go(t, 0.68, first + 0.16, (x) => x), H = 0.95, wet = 0.06 + (H - 0.11) * level;
  // Струя: сверху вниз от носика до поверхности чая; flow выпускает её начало, dry отпускает конец
  const path = (u: number): V3 => [mix(-1.44, cup[0], Math.min(1, u * 1.6)) - Math.sin(u * Math.PI) * 0.03, mix(2.36, wet, Math.pow(u, 1.25)), mix(0.32, cup[2], u)];
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'calm'], [but.start, 'sad'], [first, 'calm'], [but.end - 0.1, 'joy']], {look: t < but.end ? [-0.8, 0.6] : undefined});
  return {
    ...NIGHT, sky: '#2a2466', ambient: ['#ffd9c0', 1.15], sun: ['#ffc890', 1.9, [-3, 8, 6]], fill: ['#ffb070', 2.4, [-2.5, 2.5, 3.5]], camera: [mix(0.8, -0.1, go(t, 0, end)), 3.5, mix(10.6, 9.6, go(t, 0, end))], look: [-0.1, 1.35, 0], roll: 0.01 * Math.sin(t),
    node: (
      <>
        <Room><group position={[0.4, 3.85, -3.7]} scale={0.62}><Box size={[4.9, 5.6, 0.1]} color="#e8e0f5" /><Window day={0} at={[0, 0, 0.08]} />{Array.from({length: 18}, (_, i) => { const d = (t * 1.1 + random(`rn${i}`)) % 1; return <Box key={i} size={[0.04, 0.4, 0.02]} radius={0.01} color="#9fc4ff" at={[(random(`rx${i}`) - 0.5) * 4, 2.3 - d * 4.6, 0.3]} />; })}</group></Room>
        <group position={[0.55 + tip * 0.2, tip * 1.05, 0.1]} rotation={[nod * 0.4, 0.1, tip * 0.42]} scale={0.85}><Kettle face={face} skin={heat(0.05)} base={tip < 0.02} limbs={{left: near > 0.3 ? {to: [-1.78, 0.62, 0.75], bend: [-0.1, -0.15, 0.2], turn: 1.2} : hips.left, right: hips.right}} />{tip < 0.1 && <Smoke t={t * 0.6} at={SPOUT} color="#fff" power={0.4} n={6} spread={0.3} />}</group>
        {/* струя, чашка и руки, которые её греют */}
        {flow > 0.05 && dry < 0.98 && <Tube points={[0, 1, 2, 3, 4, 5].map((i) => path(mix(dry, flow, i / 5)))} radius={0.05} color="#e8964a" outline={0.018} glow={0.25} round />}
        <group position={cup}>
          <Cup glass top={0.47} bottom={0.38} h={H} color="#d8f1ff" inner="#f3e4ec" level={level} t={t} stir={flow * (1 - dry)} paint={(x) => {
            x.fillStyle = '#ffffff99'; x.beginPath(); x.roundRect(70, 26, 20, 120, 10); x.fill(); x.beginPath(); x.roundRect(100, 26, 9, 66, 5); x.fill();
          }}>
            <Tube points={[[-0.42, 0.72, 0], [-0.72, 0.7, 0], [-0.74, 0.36, 0], [-0.39, 0.26, 0]]} radius={0.05} color="#d8f1ff" />
            {/* брызги там, куда падает струя */}
            {flow === 1 && dry < 0.5 && Array.from({length: 7}, (_, i) => { const k = (t * 2.6 + i / 7) % 1, a = i * 2.4; return <mesh key={i} position={[Math.cos(a) * k * 0.24, wet + 0.04 + Math.sin(k * Math.PI) * 0.2, Math.sin(a) * k * 0.24]} scale={0.03 * (1 - k * 0.5)}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffd7a0" toneMapped={false} /></mesh>; })}
          </Cup>
          <Icon name="heart" color="#ff5d93" at={[0, 0.5, 0.475]} size={0.32} /><Smoke t={t * 0.7} at={[0, 1.0, 0]} color="#fff" power={0.42 * level} n={6} spread={0.4} />
        </group>
        {t > sad && near < 0.05 && <Icon name="sweat" color="#8fe3ff" at={[-0.55, 3.6 - ((t - sad) % 1) * 0.7, 1.4]} size={0.26} />}
        <Rising t={t} from={but.end - 0.25} at={[-0.9, 1.6, 1.4]} name="heart" color="#ff5d93" n={5} size={0.42} spread={1.4} />
      </>
    ),
  };
};

/** 9. В прихожей висит кто-то самовлюблённый: намёк на Винсента. */
const next = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [darling, loud, only] = scene.lines, {nod} = talk(c, 'dolores'), him = talk(c, 'vincent'), boom = t > loud.start - 0.04 ? Math.exp(-Math.max(0, t - loud.end) * 4) : 0;
  const face = faceAt(scene, 'dolores', t, fps, [[0, 'calm'], [darling.start, 'surprise'], [inside(darling, 0.6), 'special'], [loud.start - 0.04, 'anger'], [loud.end + 0.1, 'hurt'], [only.start, 'special']], {look: t > darling.start && t < loud.start ? [0.9, -0.5] : undefined});
  const man = faceAt(scene, 'vincent', t, fps, [[0, 'tired'], [darling.start, 'sarcasm'], [darling.end, 'calm'], [loud.start, 'surprise'], [only.start, 'special']], {look: t < only.start ? [-0.7, 0.8] : undefined, blink: t < darling.start - 0.25 ? 1 : 0});
  return {
    ...DAY, sky: '#c7a8f0', ambient: [boom > 0.3 ? '#ffc8bc' : '#fff0f5', 1.4], fill: [boom > 0.3 ? '#ff4d3a' : '#ffe2a8', 1.6 + boom * 4, [-2, 3, 5]], camera: [mix(-0.7, 0.4, go(t, 0, end)), 2.7, 11.4], look: [0.05, 2.0, 0], roll: boom * Math.sin(t * 46) * 0.018,
    node: (
      <>
        <mesh position={[0, 4, -2]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color="#b79be8" roughness={1} /></mesh>
        {Array.from({length: 11}, (_, i) => <mesh key={i} position={[(i - 5) * 1.3, 4, -1.98]}><planeGeometry args={[0.3, 24]} /><meshStandardMaterial color="#c3aaf0" roughness={1} /></mesh>)}
        {/* комод в прихожей */}
        <Box size={[9, 0.22, 3]} radius={0.08} color="#fff4e0" at={[0, -0.11, 0]} outline={LINE} /><Box size={[8.6, 5, 2.6]} color="#e8716a" at={[0, -2.75, -0.1]} />{[-1.5, 1.5].map((x) => <group key={x} position={[x, -1.2, 1.25]}><Box size={[2.7, 1.5, 0.1]} radius={0.05} color="#f28b7d" /><mesh position={[0, 0, 0.12]}><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color="#ffd23f" /></mesh></group>)}
        <group position={[0.92, 3.15 + him.bob * 0.3, -1.75]} rotation={[him.nod * 0.3, -0.12, boom * Math.sin(t * 30) * 0.02]} scale={0.74}><Mirror face={man} /></group>
        <group position={[-0.85 + boom * Math.sin(t * 70) * 0.04, 0, 0.35]} rotation={[nod * 0.5, mix(0, 0.3, go(t, darling.start, darling.end)) * (1 - boom), 0]} scale={0.66}><Kettle face={face} skin={heat(boom || 0.2 + go(t, darling.start, loud.start) * 0.35)} lid={boom * (0.7 + Math.sin(t * 38) * 0.3)} limbs={boom > 0.3 ? rage(t) : hips} /><Steam t={t} power={0.25 + boom * 0.8} /></group>
        <Rising t={t} from={only.end - 0.2} at={[1.0, 4.2, -1]} name="star" color="#ffd23f" n={5} size={0.34} spread={1.8} />
      </>
    ),
    over: <div style={{position: 'absolute', inset: 0, background: '#04040f', opacity: go(t, end - 0.25, end)}} />,
  };
};

const SCENES = {calm, click, look: lookIn, bubbles, pop: popping, quiet, forget, tea, next};
export const DOLORES = Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`dolores-${name}`, shot])) as Record<`dolores-${keyof typeof SCENES}`, (c: Context) => Staged>;
