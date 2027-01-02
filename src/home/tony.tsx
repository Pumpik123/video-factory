/** Ролик-знакомство: тостер Тони. */
import type {ComponentProps} from 'react';
import {Easing} from 'remotion';
import {Box, Decal, Toaster as Body, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, OwnerHead, Rising, series, Smoke, talk} from './kit';
import {Cylinder, Kitchen} from './rooms';
import {drawFace} from './faces';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {Sign, type Context, type Staged} from './shots';

const LIGHT = {
  sky: '#2f8f8a', ambient: ['#fff3e2', 1.35] as [string, number], sun: ['#fff2d6', 2.5, [4, 9, 7]] as [string, number, V3],
  fill: ['#ff9f6b', 1.4, [-5, 2, 4]] as [string, number, V3],
};
const S = 0.8; // размер Тони на столе

const crossed = (k = 1, nod = 0): {left: Arm; right: Arm} => ({
  left: {to: mix3([-1.7, 0.4, 0.5], [0.4, 0.16 + nod, 1.0], k), bend: [-0.55, -0.35, 0.45], hand: 'fist', turn: -1.2},
  right: {to: mix3([1.7, 0.4, 0.5], [-0.4, 0.32 + nod, 1.12], k), bend: [0.55, -0.35, 0.45], hand: 'fist', turn: 1.2},
});
const akimbo = {left: {to: [-1.45, 0.3, 0.7], bend: [-0.6, 0.1, 0], hand: 'fist'} as Arm, right: {to: [1.45, 0.3, 0.7], bend: [0.6, 0.1, 0], hand: 'fist'} as Arm};
const Dial = ({value}: {value: number}) => (
  <group position={[0.98, -0.52, 0.7]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.235, 0.235, 0.12, 30]} /><meshBasicMaterial color="#1a1833" /></mesh>
    <group rotation={[0, 0, 2.2 - value * 0.72]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]}><cylinderGeometry args={[0.2, 0.2, 0.14, 30]} /><meshStandardMaterial color="#ffd23f" roughness={0.4} /></mesh>
      <mesh position={[0, 0.1, 0.12]}><boxGeometry args={[0.05, 0.16, 0.03]} /><meshBasicMaterial color="#1a1833" /></mesh>
    </group>
  </group>
);
const Toaster = ({value = 3, ...props}: ComponentProps<typeof Body> & {value?: number}) => <Body {...props}><Dial value={value} /></Body>;
export const Slice = ({at, turn = [0, 0, 0], size = 1, burnt = false}: {at: V3; turn?: V3; size?: number; burnt?: boolean}) => (
  <group position={at} rotation={turn} scale={size}>
    <Box size={[1.5, 1.3, 0.2]} radius={0.09} color={burnt ? '#2b2024' : '#d9984f'} outline={0.035} />
    <Box size={[1.22, 1.02, 0.22]} radius={0.09} color={burnt ? '#41323a' : '#ffe2a8'} />
  </group>
);

/** 1. Тони спрыгивает на стол и показывает идеальный тост. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi] = scene.lines, LAND = 0.2, {nod, bob} = talk(c, 'tony');
  const y = mix(2.3, 0, go(t, 0, LAND, Easing.in(Easing.quad))), jolt = ring(t, LAND, 20, 6);
  const proud = inside(hi, 0.35), thanks = inside(hi, 0.78), jump = go(t, proud - 0.1, proud + 0.25);
  const k = clamp((t - proud) / 0.55), fly = Math.sin(k * Math.PI);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'anger'], [hi.start - 0.05, 'sarcasm'], [proud, 'joy'], [thanks, 'special']]);
  const hand = mix3([1.65, 0.7, 0.5], [1.55, 2.2, 0.6], jump);
  return {
    ...LIGHT, camera: [mix(-1.6, 0.5, go(t, 0, end)), mix(2.6, 1.8, go(t, 0, 0.6)), mix(10.2, 7.9, go(t, 0.2, end))], look: [0.1, 1.45, 0], roll: jolt * 0.03,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[0, y + bob, 0.7]} rotation={[nod, Math.sin(t * 1.6) * 0.1, nod * 0.6]} scale={[S * (1 + jolt * 0.14), S * (1 - jolt * 0.18), S]}>
          <Toaster face={face} toast={t > proud ? 0.35 : 0} limbs={{left: akimbo.left, right: {to: hand, bend: [0.45, -0.3, 0], turn: -0.1, hand: 'fist'}}} />
          {t > proud && <Slice at={[mix(0, 1.55, k), mix(1.6, 2.72, k) + fly * 1.1, mix(0.2, 0.62, k)]} turn={[0, k * Math.PI * 2 + (k >= 1 ? Math.sin(t * 5) * 0.2 : 0), -0.12]} size={0.62} />}
          {t > proud + 0.55 && [0, 1, 2].map((i) => <Icon key={i} name="star" color="#fff27a" at={[1.55 + Math.cos(t * 2 + i * 2.1) * 0.72, 2.75 + Math.sin(t * 2 + i * 2.1) * 0.55, 0.95]} size={0.3 + Math.sin(t * 8 + i) * 0.06} turn={t} />)}
        </group>
        <Burst t={t} from={LAND} at={[0, 0.1, 1.2]} color="#8a5324" n={12} size={0.05} />
      </>
    ),
  };
};

/** 2. Хозяин крутит ручку до шести, тост сгорает. */
const dial = (c: Context): Staged => {
  const {scene, t, fps} = c, [set, burnt, yeah] = scene.lines, {nod, bob} = talk(c, 'tony');
  const turning = go(t, 0.25, set.end, Easing.linear), value = 1 + Math.min(5, Math.floor(turning * 5.99));
  const wide = go(t, set.end + 0.02, set.end + 0.3), boom = burnt.start - 0.12, jolt = ring(t, boom, 24, 5), dead = go(t, yeah.start - 0.25, yeah.start);
  const rise = t < boom ? 0 : 0.5 + Math.sin(clamp((t - boom) / 0.45) * Math.PI) * 1.3;
  const face = faceAt(scene, 'tony', t, fps, [[0, 'sarcasm'], [set.end, 'tired'], [boom, 'surprise'], [burnt.start + 0.2, 'anger'], [yeah.start - 0.2, 'tired'], [inside(yeah, 0.4), 'special']],
    t < set.end ? {look: [0.9, 0.9]} : {});
  const hot = go(t, 0.3, boom);
  const rant = Math.sin(t * 15) * (t > boom && t < burnt.end ? 1 : 0);
  return {
    ...LIGHT, camera: mix3([1.5, 0.75, 4.7], [mix(0, -0.5, dead), 2, mix(9.4, 7.2, dead)], wide), look: mix3([0.55, 0.75, 0.7], [0, mix(1.75, 1.45, dead), 0], wide), roll: mix(0.08, 0, wide) + jolt * 0.04 - dead * 0.05,
    fill: ['#ff5a2b', 1.4 + hot * 2.5 * (1 - dead), [0, 2.4, 2]],
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[0, bob, 0.5]} rotation={[nod, 0, nod * 0.5]} scale={[S * (1 - jolt * 0.08), S * (1 + jolt * 0.1), S]}>
          <Toaster face={face} toast={rise} crust="#2b2024" crumb="#41323a" limbs={t < set.end ? {} : {
            left: {to: mix3([-1.7, 0.5, 0.5], [-1.85, 1.35, 0.6], dead), bend: [-0.3, -0.35, 0], turn: 0.9}, right: {to: mix3([1.7, 0.5, 0.5], [1.85, 1.35, 0.6], dead), bend: [0.3, -0.35, 0], turn: -0.9},
          }} value={1 + turning * 5} />
        </group>
        {t > 0.2 && wide < 0.9 && <Sign at={[0.95, 1.72, 1.35]} text={`${value}`} color={value > 4 ? '#ff3b4e' : '#7a5cff'} w={0.8} size={0.52 + Math.max(0, Math.sin(turning * 5.99 * Math.PI)) * 0.06} turn={0.08} />}
        {/* рука крутит ручку, потом тычет пальцем */}
        {t < set.end + 0.3 && <OwnerHand back pose="grab" at={[mix(1.2, 2.8, wide), mix(0.02, -1.5, wide), 1.75]} turn={[-0.35, 0, 0.75 - turning * 0.6]} size={0.5} />}
        {t > boom && <OwnerHand pose="point" at={[mix(4.6, 1.42, go(t, boom + 0.1, boom + 0.35, Easing.out(Easing.back(1.5)))) + rant * 0.09 + dead * 2.6, 3.15 + rant * 0.06, 1.3]} turn={[0.1, 0, 1.95]} size={0.62} />}
        <Smoke t={t} at={[0, 1.7, 0.5]} power={t > boom ? 1.15 : hot * 0.5 * wide} spread={1.9} n={13} />
        <Burst t={t} from={boom} at={[0, 2, 0.8]} color={['#2b2024', '#ff8a1f']} n={18} />
      </>
    ),
  };
};

/** 3. Хозяин стоит над тостером и сверлит его взглядом. */
const stare = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [you, pal] = scene.lines, {nod, bob} = talk(c, 'tony');
  const lean = go(t, pal.start - 0.15, pal.start + 0.3), creep = go(t, 0, pal.start, Easing.linear);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'calm'], [0.5, 'fear'], [inside(you, 0.45), 'hurt'], [pal.start - 0.15, 'anger'], [inside(pal, 0.55), 'sarcasm']],
    {look: t < pal.start - 0.2 ? [keys(t, [[0.3, 0], [0.5, -1], [inside(you, 0.4), -1], [inside(you, 0.5), 0.9], [you.end, 0.9]]), -0.5] : [0, -0.35]});
  return {
    ...LIGHT, camera: [mix(1.1, 0.2, lean), mix(2.5, 2.1, lean), mix(10.4, 7.6, lean)], look: [0, mix(1.6, 1.4, lean), 0], roll: mix(-0.04, 0.05, lean),
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        {/* часы на стене */}
        <group position={[1.35, 3.75, -2.2]} rotation={[0, 0, Math.sin(t * Math.PI * 4) * 0.03]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.85, 0.85, 0.2, 40]} /><meshStandardMaterial color="#ff5d73" /></mesh>
          <mesh position={[0, 0, 0.11]}><circleGeometry args={[0.7, 40]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>
          {[[0.55, Math.floor(t * 2) * 0.5, 0.06], [0.36, 0.8, 0.1]].map(([l, a, w]) => <group key={l} position={[0, 0, 0.14]} rotation={[0, 0, -a]}><mesh position={[0, l / 2, 0]}><boxGeometry args={[w, l, 0.03]} /><meshBasicMaterial color="#1a1833" /></mesh></group>)}
        </group>
        <group position={[0.15, bob, 0.3 + lean * 0.7]} rotation={[lean * 0.16 + nod, mix(-0.25, 0, lean), lean * -0.06]} scale={S}>
          <Toaster face={face} toast={0} limbs={{
            left: {to: mix3([-1.5, 0.25, 0.6], [-1.75, 0.9, 0.6], lean), bend: [-0.4, -0.2, 0], hand: 'fist'},
            right: {to: mix3([1.5, 0.25, 0.6], [1.6, 1.75 + nod * 3, 0.9], lean), bend: [0.4, -0.35, 0], hand: lean > 0.5 ? 'point' : 'fist', turn: Math.sin(t * 9) * 0.25 * lean},
          }} />
          {[0, 1].map((i) => { const life = (t * 0.8 + i * 0.5) % 1; return lean < 0.5 && <Icon key={i} name="sweat" color="#8fe3ff" at={[i ? 1.05 : -1.05, 1.85 - life * 0.9, 0.72]} size={0.26} opacity={1 - life} />; })}
        </group>
        <OwnerHead at={[mix(-1.4, -0.72, creep) - lean * 1.6, mix(-1.2, -0.1, creep) - lean * 0.5 + Math.sin(t * 2) * 0.04, 3.6]} turn={-0.12 - creep * 0.1} size={0.95} />
        {t > end - 0.4 && <Burst t={t} from={end - 0.4} at={[0, 1.6, 0.8]} color="#8a5324" n={6} />}
      </>
    ),
  };
};

/** 4. Вилка! Тони уворачивается. */
const fork = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hey, plugged] = scene.lines;
  const dodge = keys(t, [[0.3, 0], [0.5, -0.42], [0.95, -0.42], [1.15, 0.75], [1.55, 0.75], [1.75, -0.35], [2.2, -0.35], [2.4, 0]]), stab = Math.abs(Math.sin(t * 5.2));
  const stop = go(t, plugged.start - 0.1, plugged.start + 0.12), jolt = ring(t, plugged.start, 24, 4);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'surprise'], [hey.start, 'fear'], [inside(hey, 0.6), 'anger'], [plugged.start, 'fear'], [plugged.end, 'anger']], {look: [dodge * -0.5, -0.9]});
  const hx = mix(dodge * 0.75 + Math.sin(t * 3) * 0.25, 1.35, stop), hy = mix(4.1 - stab * 0.75, 4.35, stop);
  return {
    ...LIGHT, ambient: ['#ffe2d2', 1.25], fill: ['#ff3b4e', 1.5 + Math.sin(t * 14) * 1.2, [0, 4, 4]],
    camera: [Math.sin(t * 2.2) * 0.6, 1.7, mix(9.6, 8.4, stop)], look: [dodge * 0.2, 1.95, 0], roll: Math.sin(t * 23) * 0.012 + dodge * -0.04 + jolt * 0.05,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        {/* провод в розетку */}
        <Box size={[0.8, 0.8, 0.12]} radius={0.05} color="#fff" at={[2.05, 1.75, -3.9]} outline={0.04} />
        <Tube color="#2c2850" radius={0.06} points={[[dodge + 0.9, 0.35, 0.2], [2, 0.1, 0], [2.3, 0.2, -2], [2.05, 1.7, -3.7]]} />
        <group position={[dodge, Math.abs(Math.sin(t * 8)) * 0.18 * (1 - stop), 0.5]} rotation={[0, dodge * 0.25, dodge * -0.2 + jolt * 0.08]} scale={[S * (1 - jolt * 0.08), S * (1 + jolt * 0.1), S]}>
          <Toaster face={face} limbs={{
            left: {to: mix3([-1.7, 2.0 + Math.sin(t * 19) * 0.2, 0.7], [-0.55, 2.35, 0.95], stop), bend: [-0.45, -0.1, 0], turn: mix(0.4, -0.9, stop)},
            right: {to: mix3([1.7, 2.0 + Math.cos(t * 19) * 0.2, 0.7], [0.55, 2.35, 0.95], stop), bend: [0.45, -0.1, 0], turn: mix(-0.4, 0.9, stop)},
          }} />
        </group>
        {/* рука с вилкой сверху */}
        <group position={[hx, hy, 0.7]} rotation={[0, 0, Math.sin(t * 4) * 0.1 - stop * 0.25]}>
          <group position={[0, -0.75, 0.35]}>
            <Tube points={[[0, 1.25, 0], [0, -0.25, 0]]} radius={0.055} color="#dfe4f2" round />
            <Box size={[0.46, 0.2, 0.09]} radius={0.04} color="#dfe4f2" at={[0, -0.3, 0]} outline={0.03} />
            {[-0.18, 0, 0.18].map((x) => <Tube key={x} points={[[x, -0.35, 0], [x, -0.8, 0]]} radius={0.04} color="#dfe4f2" outline={0.028} />)}
          </group>
          <OwnerHand pose="hold" at={[0, 0.62, 0.17]} turn={[0, 0, Math.PI]} size={0.62} />
        </group>
        {t > plugged.start && <group position={[-0.85, 3.55, 0.9]} scale={pop(t, plugged.start) * (1 + Math.sin(t * 16) * 0.05)} rotation={[0, 0, 0.1]}>
          <Icon name="bolt" color="#ffd23f" at={[0, 0, 0]} size={1.5} />
        </group>}
      </>
    ),
  };
};

/** 5. Поддон для крошек. */
const crumbs = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [when, never, loaf] = scene.lines, {nod, bob} = talk(c, 'tony');
  const out = go(t, inside(when, 0.55), when.end, Easing.out(Easing.back(1.3))), pour = go(t, never.start - 0.3, loaf.end), up = pop(t, inside(loaf, 0.55), 0.8);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'sarcasm'], [inside(when, 0.5), 'hurt'], [never.start - 0.05, 'tired'], [loaf.start, 'sad'], [inside(loaf, 0.55), 'surprise'], [loaf.end + 0.1, 'hurt']], t > loaf.start && t < loaf.end + 0.1 ? {look: [0.3, 1]} : {});
  const N = 150;
  return {
    ...LIGHT, camera: [mix(-0.6, 0.7, go(t, 0, end)), mix(2.1, 1.7, pour), mix(8.6, 9.3, pour)], look: [0.1, mix(1.35, 1.15, pour), 0.4], roll: mix(0.03, -0.03, go(t, 0, end)),
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[0, 0.42 + pour * 0.32 + bob, 0]} rotation={[nod, 0, Math.sin(t * 11) * 0.02 * pour]} scale={S}>
          <Toaster face={face} limbs={{left: akimbo.left, right: {to: mix3([1.5, 0.3, 0.7], [1.15, 0.05, 1.4], out), bend: [0.55, 0, 0.3], hand: 'point', turn: mix(0, 2.6, out)}}} />
          <group position={[0, 0, out * 1.05]}>
            <Box size={[2.1, 0.12, 1.2]} radius={0.05} color="#c9ccd9" at={[0, -0.02, 0]} outline={0.03} />
            <Box size={[0.7, 0.16, 0.12]} radius={0.05} color="#ffd23f" at={[0, 0, 0.65]} outline={0.03} />
          </group>
        </group>
        {/* гора крошек растёт */}
        {Array.from({length: N}, (_, i) => {
          const at = i / N, life = clamp((pour - at * 0.85) * 9);
          if (life <= 0) return null;
          const a = i * 2.4, r = Math.sqrt(at) * 1.75, x = Math.cos(a) * r, z = 1.45 + Math.sin(a) * r * 0.55, h = Math.max(0.05, 0.62 * (1 - r / 1.9)) * pour;
          return <mesh key={i} position={[x * life, mix(0.55, h, life), mix(1, z, life)]} rotation={[i, i * 2, 0]} scale={0.09 + (i % 5) * 0.022}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={['#c98a4b', '#8a5324', '#e6b877', '#a86a33'][i % 4]} roughness={1} /></mesh>;
        })}
        {up > 0 && <group position={[0.95, up * 0.72 - 0.25, 1.9]} rotation={[0.1, -0.3, 0.12 + Math.sin(t * 4) * 0.04]} scale={0.95}>
          <Box size={[1.35, 0.7, 0.7]} radius={0.3} color="#c67c37" outline={0.035} />
          {[-0.36, 0, 0.36].map((x) => <Box key={x} size={[0.09, 0.05, 0.5]} radius={0.02} color="#ffe2a8" at={[x, 0.35, 0.04]} turn={[0, 0.35, 0]} />)}
        </group>}
      </>
    ),
  };
};

/** 6. Горит сковородка, а виноват тостер. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [say] = scene.lines, {nod, bob} = talk(c, 'tony'), blame = inside(say, 0.52), k = go(t, blame - 0.15, blame + 0.15, Easing.out(Easing.back(1.4)));
  const face = faceAt(scene, 'tony', t, fps, [[0, 'tired'], [say.start, 'sarcasm'], [inside(say, 0.25), 'special'], [blame, 'surprise'], [blame + 0.35, 'anger'], [say.end + 0.1, 'hurt']], {look: t > inside(say, 0.22) && t < blame ? [-1.1, -0.1] : undefined});
  const flame = 1 + Math.sin(t * 19) * 0.12;
  return {
    ...LIGHT, fill: ['#ff7a2b', 3 + Math.sin(t * 17), [-2.4, 2, 2]],
    camera: [mix(-1.6, 0.3, go(t, 0.1, blame)), 2, mix(10.2, 9.6, go(t, 0, end))], look: [mix(-0.4, 0.1, go(t, 0.1, blame)), 1.5, 0], roll: ring(t, blame, 22, 6) * 0.03,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        {/* сковорода с огнём */}
        <group position={[-1.5, 0.05, 1.0]} scale={0.8} rotation={[0.12, 0, Math.sin(t * 13) * 0.02]}>
          <Cylinder top={0.85} bottom={0.72} h={0.24} color="#2c2850" at={[0, 0.12, 0]} />
          <Cylinder top={0.74} h={0.05} color="#0f0d20" at={[0, 0.25, 0]} />
          <Tube points={[[-0.7, 0.18, 0.2], [-1.7, 0.3, 0.7]]} radius={0.1} color="#c93a55" />
          {[-0.42, -0.14, 0.16, 0.42].map((x, i) => <group key={x} position={[x, 0.3, 0]} scale={[1, flame + Math.sin(t * 23 + i * 2) * 0.2, 1]}>
            <mesh position={[0, 0.42 + (i % 2) * 0.15, 0]}><coneGeometry args={[0.27, 0.95 + (i % 2) * 0.35, 12]} /><meshBasicMaterial color="#ff6b1f" toneMapped={false} /></mesh>
            <mesh position={[0, 0.26, 0.16]}><coneGeometry args={[0.15, 0.5, 10]} /><meshBasicMaterial color="#ffd23f" toneMapped={false} /></mesh>
          </group>)}
        </group>
        <Smoke t={t} at={[-1.5, 1.3, 0.8]} n={8} />
        <group position={[0.72, bob, 0.6]} rotation={[nod - k * 0.08, mix(-0.3, 0.05, k), nod * 0.5]} scale={S * 0.95}>
          <Toaster face={face} limbs={k > 0.3 ? {
            left: {to: mix3([-1.3, 1.2, 1.7], [-0.95, 0.3, 1.25], k), bend: [-0.3, -0.25, 0.45], turn: -0.8}, right: {to: [1.6, 0.6, 0.6], bend: [0.4, -0.2, 0]},
          } : {left: {to: [-1.3, 1.25, 1.7], bend: [-0.35, -0.3, 0.3], hand: 'point', turn: 1.3 + nod * 3}, right: akimbo.right}} />
        </group>
        {k > 0 && <OwnerHand pose="point" at={[mix(3.6, 1.1, k), mix(5.2, 3.35, k) + Math.sin(t * 14) * 0.07, 1.1]} turn={[0.1, 0, 2.75]} size={0.6} />}
      </>
    ),
  };
};

/** 7. Утро: хозяин снова пришёл к Тони. */
const morning = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [who, me] = scene.lines, {nod, bob} = talk(c, 'tony');
  const down = go(t, 0.35, inside(who, 0.6)), press = go(t, inside(who, 0.6), who.end), away = go(t, inside(who, 0.75), who.end + 0.1), jump = me.start - 0.1, jolt = ring(t, jump, 20, 5);
  const face = faceAt(scene, 'tony', t, fps, [[0, 'sarcasm'], [who.start, 'calm'], [who.end - 0.2, 'sarcasm'], [me.start - 0.08, 'joy'], [me.end + 0.15, 'special']], t < who.end ? {look: [0.1, -0.8]} : {});
  return {
    ...LIGHT, ambient: ['#fff0d0', 1.6], sun: ['#ffdf9a', 3, [-5, 8, 7]], camera: [mix(0.9, -0.2, go(t, 0, end)), 2, mix(9.6, 7.6, go(t, who.end, me.end))], look: [0, mix(1.75, 1.5, go(t, who.end, me.end)), 0], roll: jolt * 0.03,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        {/* утренние лучи */}
        {[0, 1, 2].map((i) => <mesh key={i} position={[-2 + i * 1.7, 3.2, -1.6]} rotation={[0, 0, -0.55]}><planeGeometry args={[0.65, 10]} /><meshBasicMaterial color="#fff3b0" transparent opacity={0.17 + Math.sin(t * 1.4 + i) * 0.04} toneMapped={false} depthWrite={false} /></mesh>)}
        <group position={[0, bob + Math.max(0, jolt) * 0.3, 0.5]} rotation={[nod, Math.sin(t * 2) * 0.05, nod * 0.6]} scale={[S * (1 - jolt * 0.1), S * (1 + jolt * 0.13), S]}>
          <Toaster face={face} toast={t < jump ? 0 : 0.42 + Math.sin(clamp((t - jump) / 0.5) * Math.PI) * 1.5} limbs={t < jump ? akimbo : {
            left: akimbo.left, right: {to: [0.72, 0.3, 1.05], bend: [0.6, -0.3, 0.4], hand: 'point', turn: 1.4},
          }} />
        </group>
        {away < 1 && <group position={[0, mix(mix(5.3, 2.55, down), 5.6, away), 0.5]}>
          {press < 0.2 && <Slice at={[0, -0.65, 0]} size={0.72} />}
          <OwnerHand pose="hold" at={[0.05, 0.12, -0.17]} turn={[0, 0, Math.PI + 0.1]} size={0.62} />
        </group>}
        <Rising t={t} from={me.start} at={[0, 2.4, 1.2]} name="heart" color="#ff5d73" n={8} size={0.6} />
        <Burst t={t} from={jump} at={[0, 1.9, 0.9]} color={['#d9984f', '#fff27a']} />
      </>
    ),
  };
};

/** 8. Последнее слово. Но кто-то всё видел. */
const said = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [last, saw] = scene.lines, {nod, bob} = talk(c, 'tony');
  const cold = go(t, last.end + 0.05, saw.start - 0.05), chill = go(t, saw.start - 0.15, saw.start + 0.2), blink = clamp(1 - go(t, last.end + 0.25, last.end + 0.45));
  const face = faceAt(scene, 'tony', t, fps, [[0, 'special'], [last.start, 'anger'], [last.end - 0.05, 'special'], [saw.start - 0.1, 'surprise'], [saw.start + 0.35, 'fear']], {look: t > last.end + 0.15 ? [t > saw.end + 0.1 ? 0 : 1.1, t > saw.end + 0.1 ? 0 : -0.7] : undefined});
  const frida = faceAt(scene, 'frida', t, fps, [[0, 'tired'], [saw.start - 0.1, 'special']], {blink, look: [-0.7, 0.75]});
  return {
    sky: '#123a52', ambient: [cold > 0.5 ? '#8fc4ff' : '#fff3e2', mix(1.35, 1.05, cold)], sun: [cold > 0.5 ? '#9fd4ff' : '#fff2d6', mix(2.5, 1.1, cold), [4, 9, 7]], fill: ['#7fd8ff', cold * 3, [2, 3, 4]],
    camera: [mix(-0.3, 0.25, cold), mix(1.8, 2.1, cold), mix(7.6, 10, cold) - go(t, saw.start, end) * 0.5], look: [mix(0, 0.15, cold), mix(1.35, 2.3, cold), 0], roll: mix(0.03, -0.03, cold),
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        {/* за спиной вырастает Фрида */}
        <group position={[0.75, mix(-1, 0, cold), -2.4]}>
          <Box size={[3.5, 7.6, 1.6]} radius={0.35} color="#5f8fae" at={[0, 3.3, 0]} outline={0.06} />
          <Box size={[3.3, 0.07, 0.1]} radius={0.02} color="#1a1833" at={[0, 2.5, 0.8]} />
          <Box size={[0.2, 1.5, 0.26]} radius={0.08} color="#dcefff" at={[-1.45, 4.2, 0.9]} outline={0.03} />
          <Decal w={3} h={2.7} px={[600, 540]} at={[0.1, 4.2, 0.83]} opacity={cold} draw={(x) => { x.translate(300, 210); x.scale(1.2, 1.2); drawFace(x, 'frida', frida, '#5f8fae'); }} />
        </group>
        <group position={[-0.1 - chill * 0.25 + Math.sin(t * 40) * 0.015 * chill, bob, 0.8]} rotation={[nod, chill * 0.15, chill * 0.05 + nod * 0.5]} scale={[S, S * (1 - chill * 0.07), S]}>
          <Toaster face={face} limbs={chill > 0.4 ? {
            left: {to: [-0.7, 0.55, 1.05], bend: [-0.7, -0.2, 0.3], turn: -0.5}, right: {to: [0.7, 0.55, 1.05], bend: [0.7, -0.2, 0.3], turn: 0.5},
          } : crossed(1, nod)} />
        </group>
        <Smoke t={t} at={[0.7, 1.2, -1.2]} color="#dff4ff" power={cold * 0.8} spread={3.4} />
      </>
    ),
  };
};

const shots = {hello, dial, stare, fork, crumbs, people, morning, said};
/** Опускаем взгляд камеры, чтобы субтитры ложились под героя, а не на лицо. */
export const TONY = series('tony', shots, {dial: 0.8, said: 0.7, crumbs: 0.6});
