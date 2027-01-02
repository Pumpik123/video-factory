/** Ролик-знакомство: микроволновка Майк. */
import {Easing, random} from 'remotion';
import {Blob, Box, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, part, Rising, series, Smoke, talk} from './kit';
import {Microwave, Router} from './models';
import {Cylinder, Kitchen} from './rooms';
import {faceAt, go, mix, mix3, pop, ring, type V3} from './motion';
import {Sign, type Context, type Staged} from './shots';

const LIGHT = {
  sky: '#2f8f8a', ambient: ['#fff3e2', 1.35] as [string, number], sun: ['#fff2d6', 2.5, [4, 9, 7]] as [string, number, V3],
  fill: ['#8fb4ff', 1.2, [-5, 2, 4]] as [string, number, V3],
};
const S = 0.72;
const hip = (side: 1 | -1): Arm => ({to: [side * 1.85, 0.45, 0.7], bend: [side * 0.6, 0.1, 0], hand: 'fist'});
const wave = (side: 1 | -1, t: number, y = 2.1): Arm => ({to: [side * (2.15 + Math.sin(t * 8) * 0.12), y, 0.6], bend: [side * 0.3, -0.35, 0], turn: -side * (0.2 + Math.sin(t * 8) * 0.25)});

/** Лазанья: слои, сыр, поднос. */
export const Lasagna = ({hot = 0, ice = 0, size = 1}: {hot?: number; ice?: number; size?: number}) => (
  <group scale={size}>
    <Box size={[1.5, 0.12, 1.1]} radius={0.05} color="#dfe4f2" at={[0, 0.06, 0]} outline={0.025} />
    {['#f2c14e', '#d8432b', '#f2c14e', '#d8432b'].map((color, i) => <Box key={i} size={[1.28 - i * 0.02, 0.13, 0.9]} radius={0.05} color={color} at={[0, 0.18 + i * 0.12, 0]} glow={i % 2 ? hot * 0.5 : 0} />)}
    <Box size={[1.32, 0.11, 0.94]} radius={0.05} color="#ffe28a" at={[0, 0.66, 0]} />
    {[-0.4, 0.05, 0.42].map((x, i) => <Blob key={x} at={[x, 0.72, (i - 1) * 0.22]} scale={[0.13, 0.05, 0.11]} color="#d8432b" />)}
    {ice > 0 && <Box size={[0.5, 0.42, 0.42]} radius={0.06} color="#bfe9ff" at={[0, 0.68 + ice * 0.22, 0.05]} turn={[0.1, 0.5, 0.12]} outline={0.025} rough={0.1} />}
  </group>
);

/** Лучи рекламной заставки. */
export const Rays = ({t, colors, z = -3.4}: {t: number; colors: [string, string]; z?: number}) => (
  <group position={[0, 1.4, z]}>
    <mesh position={[0, 0, -0.1]}><planeGeometry args={[40, 40]} /><meshBasicMaterial color={colors[0]} toneMapped={false} /></mesh>
    <group rotation={[0, 0, t * 0.35]}>{Array.from({length: 12}, (_, i) => <mesh key={i}><circleGeometry args={[18, 6, (i * Math.PI) / 6, Math.PI / 12]} /><meshBasicMaterial color={colors[1]} toneMapped={false} /></mesh>)}</group>
  </group>
);
export const Counter = ({color = '#fff4e0'}: {color?: string}) => <><Box size={[16, 0.5, 5]} radius={0.12} color={color} at={[0, -0.25, -0.6]} rough={0.35} /><Box size={[15.4, 6, 4.4]} color="#f2a65a" at={[0, -3.5, -0.6]} /></>;

/** 1. Реклама самого себя. */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hi] = scene.lines, {nod, bob} = talk(c, 'mike'), land = 0.3, jolt = ring(t, land, 20, 6);
  const two = inside(hi, 0.33), none = inside(hi, 0.72);
  const face = faceAt(scene, 'mike', t, fps, [[0, 'joy'], [two, 'sarcasm'], [none, 'joy'], [hi.end - 0.1, 'special']]);
  const spin = (1 - go(t, 0, land + 0.1, Easing.out(Easing.quad))) * Math.PI * 1.2;
  return {
    ...LIGHT, sky: '#ffd23f', camera: [Math.sin(t * 0.9) * 0.6, 1.9, mix(9.8, 8.7, go(t, 0.2, end))], look: [0, 1.5, 0], roll: Math.sin(t * 1.4) * 0.025 + jolt * 0.03,
    node: (
      <>
        <Rays t={t} colors={['#ffb52e', '#ffd95e']} />
        <Counter color="#ff7a5c" />
        <group position={[0, bob * 1.4 + mix(1.6, 0, go(t, 0, land, Easing.in(Easing.quad))), 0.4]} rotation={[nod, spin + Math.sin(t * 2.6) * 0.12, nod]} scale={[S * (1 + jolt * 0.12), S * (1 - jolt * 0.15), S]}>
          <Microwave face={face} time={t > two ? '2:00' : '0:00'} limbs={{
            left: t > none ? {to: [-1.0, 2.75, 0.7], bend: [-0.9, 0.1, 0], turn: -0.5} : hip(-1), right: t > two ? {to: [2.05, 1.9, 0.7], bend: [0.25, -0.35, 0], hand: 'point', turn: -0.25 + Math.sin(t * 10) * 0.1} : wave(1, t),
          }} />
        </group>
        {t > two && <Sign at={[0.72, 2.95, 0.3]} text="2:00" color="#e0315c" w={1.7} size={pop(t, two) * 0.8} turn={-0.1 + Math.sin(t * 7) * 0.03} />}
        {t > two && [0, 1, 2, 3].map((i) => <Icon key={i} name="star" color="#fff" at={[-1.5 + (i % 2) * 3, 2.6 + Math.floor(i / 2) * 1.1, 0]} size={0.4 + Math.sin(t * 9 + i * 2) * 0.12} turn={t + i} />)}
      </>
    ),
  };
};

/** 2. Внутри: сцена, прожекторы и лазанья-балерина. */
const show = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [give] = scene.lines, spinAt = inside(give, 0.42), lightAt = inside(give, 0.6), showAt = inside(give, 0.78);
  const lit = go(t, lightAt, lightAt + 0.15), turn = Math.max(0, t - spinAt) * 3.2, enter = go(t, 0.1, give.start + 0.7);
  const face = faceAt(scene, 'mike', t, fps, [[0, 'sarcasm'], [spinAt, 'joy']], {});
  const party = go(t, showAt, showAt + 0.2);
  return {
    sky: '#3a1b52', ambient: ['#ffd9c8', mix(1.05, 1.3, lit)], sun: ['#ffe2a8', mix(0.5, 1.8, lit), [2, 9, 6]], fill: [['#ff5dd1', '#59ffd0', '#ffd23f'][Math.floor(t * 5) % 3], party * 5, [0, 3, 3]],
    camera: [Math.sin(t * 1.2) * 0.8, 2.3, mix(9.6, 7.8, go(t, 0, end))], look: [0, 1.7, 0], roll: Math.sin(t * 2) * 0.03,
    node: (
      <>
        {/* занавес */}
        <mesh position={[0, 3, -4]}><planeGeometry args={[30, 20]} /><meshStandardMaterial color="#2a1240" /></mesh>
        {Array.from({length: 16}, (_, i) => <Cylinder key={i} top={0.42} h={12} color={i % 2 ? '#c42b4a' : '#e0405c'} at={[(i < 8 ? -1 : 1) * (1.6 + (i % 8) * 0.62 + (1 - go(t, 0, 0.5)) * -1.2), 3, -2.8]} />)}
        <Box size={[16, 0.4, 8]} radius={0.1} color="#8a4b2d" at={[0, -0.3, -0.5]} />
        <Cylinder top={2} h={0.16} color="#dfe8ff" at={[0, 0.02, 0.4]} />
        <group position={[mix(-4, 0, enter), 0.12 + Math.abs(Math.sin(enter * Math.PI * 3)) * 0.4 + party * Math.abs(Math.sin(t * 9)) * 0.25, 0.4]} rotation={[0, turn, 0]}>
          <Lasagna size={1.35} hot={lit} />
          {t < lightAt && [0, 1, 2, 3].map((i) => <Icon key={i} name="star" color="#d9f3ff" at={[Math.cos(i * 1.6) * 1.1, 1.3 + (i % 2) * 0.3, Math.sin(i * 1.6)]} size={0.25} turn={t * 2} />)}
        </group>
        {/* прожекторы */}
        {lit > 0 && [-1, 1].map((s) => <mesh key={s} position={[s * 1.5, 3.4, -0.6]} rotation={[0, 0, s * (0.42 + Math.sin(t * 3 + s) * 0.12 * party)]}><coneGeometry args={[1.25, 6.4, 28, 1, true]} /><meshBasicMaterial color="#fff2b0" transparent opacity={0.2 * lit} depthWrite={false} toneMapped={false} /></mesh>)}
        {/* Майк сидит в ложе */}
        <group position={[0, 2.3, -1.6]} scale={0.56} rotation={[0.18, Math.sin(t * 3) * 0.12, Math.sin(t * 6) * 0.04 * party]}>
          <Microwave face={face} time="1:59" limbs={{left: wave(-1, t, 2.3), right: wave(1, t + 0.5, 2.3)}} />
        </group>
        <Rising t={t} from={showAt} at={[0, 1.4, 1.4]} name="note" color="#ffd23f" n={7} spread={3.2} />
        <Burst t={t} from={showAt} at={[0, 1.6, 1]} color={['#ff5d73', '#ffd23f', '#59ffd0', '#7a9bff']} n={26} size={0.08} speed={1.3} />
      </>
    ),
  };
};

/** 3. Готово! Почти. */
const done = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [yes, mostly] = scene.lines, {nod, bob} = talk(c, 'mike'), go1 = yes.start - 0.08, jolt = ring(t, go1, 22, 5);
  const ice = pop(t, mostly.start - 0.5, 0.8), shy = go(t, mostly.start - 0.45, mostly.start - 0.15), open = go(t, go1, go1 + 0.2, Easing.out(Easing.back(1.7))) * (1 - shy) * 0.52;
  const face = faceAt(scene, 'mike', t, fps, [[0, 'calm'], [go1, 'joy'], [mostly.start - 0.5, 'surprise'], [mostly.start - 0.12, 'special']], mostly.start - 0.5 < t && t < mostly.start - 0.12 ? {look: [0.9, 0.8]} : {});
  const slide = go(t, go1 + 0.05, go1 + 0.4, Easing.out(Easing.back(1.2)));
  return {
    ...LIGHT, fill: ['#ffd98a', 1 + slide * 2, [1, 2, 4]], camera: [mix(-0.5, 0.35, go(t, 0, end)), 1.9, mix(9.4, 8.2, go(t, mostly.start - 0.4, mostly.start))], look: [0.1, 1.35, 0], roll: jolt * 0.04 + shy * 0.04,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[-0.1, bob + 0.05 + (t < go1 ? Math.abs(Math.sin(t * 30)) * 0.03 : 0), 0]} rotation={[nod, 0, nod + (t < go1 ? Math.sin(t * 40) * 0.01 : 0)]} scale={[S * (1 - jolt * 0.06), S * (1 + jolt * 0.1), S]}>
          <Microwave face={face} open={open} lit={t < go1 ? 1 : 0.6} time={t < go1 ? '0:01' : t % 0.5 < 0.3 ? 'END' : ''} limbs={{left: slide > 0.5 ? wave(-1, t) : hip(-1), right: shy > 0.5 ? {to: [1.0, 2.55, 0.9], bend: [0.7, 0, 0], turn: 0.6} : wave(1, t + 0.4)}} />
        </group>
        {slide > 0 && <group position={[mix(-0.2, 0.75, slide), mix(0.4, 0.02, slide), mix(0, 1.75, slide)]} rotation={[0, -0.2, 0]}><Lasagna ice={ice} hot={0.4} size={0.8} /></group>}
        <Smoke t={t} at={[0.7, 0.8, 1.6]} color="#fff" power={slide * (1 - shy * 0.6) * 0.7} n={7} />
        <Burst t={t} from={go1} at={[0.4, 1.8, 1]} color={['#ffd23f', '#fff']} />
      </>
    ),
  };
};

/** 4. Края: лава, середина: Антарктида с пингвином. */
const lava = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [edges, folks] = scene.lines, {nod, bob} = talk(c, 'mike'), cold = inside(edges, 0.5), back = go(t, folks.start - 0.2, folks.start + 0.15), k = pop(t, cold, 0.8);
  const face = faceAt(scene, 'mike', t, fps, [[0, 'fear'], [cold, 'surprise'], [folks.start - 0.1, 'joy'], [inside(folks, 0.6), 'special']], t < folks.start - 0.1 ? {look: [0, 0.9]} : {});
  return {
    ...LIGHT, fill: ['#ff5a1f', 2.6 + Math.sin(t * 9) * 0.8, [0, 1.2, 4]],
    camera: mix3([mix(-1.2, 0.6, go(t, 0, folks.start)), 3.1, 6.6], [0.2, 2.2, 9.4], back), look: mix3([0, 0.95, 1], [0, 1.45, 0], back), roll: mix(0.04, -0.03, back),
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <Box size={[2.6, 0.32, 1.3]} radius={0.05} color="#39b58a" at={[0, 0.16, -0.9]} turn={[0, 0.08, 0]} /><Box size={[2.4, 0.3, 1.2]} radius={0.05} color="#e8567c" at={[0.05, 0.47, -0.9]} turn={[0, -0.06, 0]} />
        <group position={[0, 0.62 + bob, -0.9]} rotation={[nod, 0, nod]} scale={S}>
          <Microwave face={face} time="WOW" limbs={{left: back > 0.5 ? {to: [-2.1, 1.1, 1.1], bend: [-0.2, -0.3, 0], turn: 1.1} : wave(-1, t), right: back > 0.5 ? {to: [2.1, 1.1, 1.1], bend: [0.2, -0.3, 0], turn: -1.1} : wave(1, t)}} />
        </group>
        <group position={[0, 0, 1.75]} scale={0.92}>
          <Box size={[3.4, 0.16, 1.9]} radius={0.07} color="#dfe4f2" at={[0, 0.08, 0]} outline={0.03} />
          <Box size={[3, 0.5, 1.6]} radius={0.1} color="#ff5a1f" at={[0, 0.38, 0]} glow={0.55 + Math.sin(t * 6) * 0.2} />
          <Box size={[2.35, 0.52, 1.1]} radius={0.1} color="#e8a33c" at={[0, 0.41, 0]} />
          {/* пузыри лавы */}
          {Array.from({length: 12}, (_, i) => { const life = (t * 1.3 + random(`lv${i}`)) % 1, a = i / 12 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.35, 0.6 + life * 0.35, Math.sin(a) * 0.66]} scale={Math.sin(life * Math.PI) * 0.13}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color={i % 2 ? '#ffd23f' : '#ff7a2b'} toneMapped={false} /></mesh>; })}
          {/* льдина */}
          <group position={[0, 0.6, 0]} scale={[k, k, k]}>
            <Box size={[1.5, 0.22, 0.8]} radius={0.08} color="#e9f9ff" at={[0, 0.1, 0]} outline={0.025} />
            <mesh position={[-0.45, 0.45, -0.1]}><coneGeometry args={[0.32, 0.7, 5]} /><meshStandardMaterial color="#bfe9ff" flatShading /></mesh>
            <group position={[0.22, 0.2 + Math.abs(Math.sin(t * 7)) * 0.07, 0.1]} rotation={[0, 0, Math.sin(t * 7) * 0.14]}>
              <Blob at={[0, 0.3, 0]} scale={[0.2, 0.3, 0.18]} color="#25284a" /><Blob at={[0, 0.26, 0.08]} scale={[0.13, 0.22, 0.12]} color="#fff" />
              {[-1, 1].map((s) => <mesh key={s} position={[s * 0.07, 0.45, 0.17]}><sphereGeometry args={[0.03, 8, 8]} /><meshBasicMaterial color="#000" /></mesh>)}
              <mesh position={[0, 0.39, 0.22]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.04, 0.13, 8]} /><meshStandardMaterial color="#ff9f1f" /></mesh>
              {[-1, 1].map((s) => <Blob key={s} at={[s * 0.22, 0.32 + Math.sin(t * 14) * 0.03, 0]} scale={[0.05, 0.15, 0.08]} turn={[0, 0, s * 0.6]} color="#25284a" />)}
            </group>
            {Array.from({length: 10}, (_, i) => { const life = (t * 0.7 + i / 10) % 1; return <mesh key={i} position={[(random(`sn${i}`) - 0.5) * 1.6, 1.5 - life * 1.3, (random(`sw${i}`) - 0.5) * 0.7]}><sphereGeometry args={[0.03, 8, 8]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>; })}
          </group>
        </group>
        <Smoke t={t} at={[-1.3, 0.8, 1.8]} color="#ffd9c0" power={0.45} n={5} spread={0.6} /><Smoke t={t + 1} at={[1.3, 0.8, 1.8]} color="#ffd9c0" power={0.45} n={5} spread={0.6} />
      </>
    ),
  };
};

/** 5. Секрет: перемешать и дать постоять. */
const stir = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [secret, so] = scene.lines, {nod, bob} = talk(c, 'mike'), heat = go(t, inside(secret, 0.45), secret.end), steps = [0.12, 0.38, 0.66].map((k) => inside(so, k));
  const mixed = go(t, steps[1], so.end), stirring = t > steps[1] - 0.1 && t < steps[2] + 0.1 ? 1 : 0;
  const face = faceAt(scene, 'mike', t, fps, [[0, 'sarcasm'], [secret.start, 'special'], [inside(secret, 0.4), 'joy'], [so.start - 0.05, 'calm'], [steps[1], 'joy'], [steps[2], 'tired'], [so.end, 'special']]);
  const mid = `rgb(${Math.round(mix(90, 255, mixed))},${Math.round(mix(170, 140, mixed))},${Math.round(mix(255, 60, mixed))})`;
  return {
    ...LIGHT, camera: [mix(0.9, -0.4, go(t, 0, end)), 2.7, mix(9.6, 9, go(t, 0, end))], look: [0, 1.6, 0], roll: Math.sin(t) * 0.02,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <Box size={[2.6, 0.32, 1.3]} radius={0.05} color="#39b58a" at={[0, 0.16, -0.8]} turn={[0, 0.08, 0]} /><Box size={[2.4, 0.3, 1.2]} radius={0.05} color="#e8567c" at={[0.05, 0.47, -0.8]} turn={[0, -0.06, 0]} />
        <group position={[0, 0.62 + bob, -0.8]} rotation={[nod, 0, nod]} scale={S}>
          <Microwave face={face} time={t > steps[2] ? 'REST' : t > steps[1] ? 'STIR' : t > steps[0] ? 'STOP' : '1:00'} limbs={{left: hip(-1), right: stirring ? {to: [1.5, 1.6, 1.9], bend: [0.7, 0, 0.2], hand: 'fist'} : {to: [2.0, 2.0, 0.8], bend: [0.3, -0.3, 0], hand: 'point', turn: -0.2 + Math.sin(t * 9) * 0.15}}} />
        </group>
        {/* миска в разрезе: снаружи горячо, внутри холодно */}
        <group position={[0, 0.02, 1.7]} rotation={[0.3, 0, 0]} scale={0.8}>
          <Cylinder top={1.3} bottom={0.8} h={0.6} color="#fff" at={[0, 0.3, 0]} />
          <group position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh><circleGeometry args={[1.2, 48]} /><meshBasicMaterial color={heat > 0.05 ? '#ff5a1f' : '#ffb27a'} toneMapped={false} /></mesh>
            <mesh position={[0, 0, 0.01]}><circleGeometry args={[mix(1.15, 0.86, heat) * (1 - mixed * 0.15), 48]} /><meshBasicMaterial color={mixed > 0.7 ? '#ff8c3c' : '#ff9f4a'} toneMapped={false} /></mesh>
            <mesh position={[0, 0, 0.02]}><circleGeometry args={[0.55, 48]} /><meshBasicMaterial color={mid} toneMapped={false} /></mesh>
            {mixed > 0 && [0, 1, 2].map((i) => <mesh key={i} position={[0, 0, 0.03]} rotation={[0, 0, t * 5 * stirring + i * 2.1]}><ringGeometry args={[0.4 + i * 0.25, 0.47 + i * 0.25, 40, 1, 0, 2.4]} /><meshBasicMaterial color="#ffd9a8" toneMapped={false} /></mesh>)}
          </group>
          {stirring > 0 && <group position={[Math.cos(t * 9) * 0.6, 0.6, Math.sin(t * 9) * 0.5]} rotation={[0.2, 0, -0.35]}><Tube points={[[0, 0, 0], [0.3, 1.7, 0]]} radius={0.07} color="#c98147" /></group>}
        </group>
        {/* стрелки тепла */}
        {t > inside(secret, 0.45) && t < so.start && [0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * Math.PI * 2, r = 1.9 - ((t * 1.5) % 0.5); return <Icon key={i} name="bolt" color="#ffd23f" at={[Math.cos(a) * r, 0.75 + Math.sin(a) * 0.62 * r * 0.6, 2.6]} size={0.42} />; })}
        {(['STOP', 'STIR', 'REST'] as const).map((word, i) => t > steps[i] && <Sign key={word} at={[-1.15 + i * 1.15, 3.5 + (i === 1 ? 0.12 : 0), 0.4]} text={word} color={['#ff3b4e', '#ff9f1f', '#2fae6b'][i]} w={1.7} size={pop(t, steps[i]) * 0.62} turn={(i - 1) * -0.08} />)}
      </>
    ),
  };
};

/** 6. Хозяин не дождался одной секунды. */
const second = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [cant, one] = scene.lines, {nod, bob} = talk(c, 'mike'), yank = inside(cant, 0.42), jolt = ring(t, yank + 0.1, 20, 5), hold = go(t, one.start - 0.25, one.start);
  const open = go(t, yank, yank + 0.12, Easing.out(Easing.back(2))) * (1 - go(t, inside(cant, 0.8), one.start - 0.2)) * 0.5;
  const face = faceAt(scene, 'mike', t, fps, [[0, 'calm'], [yank, 'surprise'], [yank + 0.4, 'anger'], [one.start - 0.2, 'sad'], [inside(one, 0.35), 'fear'], [one.end, 'sad']]);
  const count = t < yank ? Math.max(1, 4 - Math.floor(t / (yank / 4 + 0.001))) : 1;
  const grab = go(t, yank - 0.45, yank - 0.05), leave = go(t, yank + 0.3, yank + 0.65);
  return {
    ...LIGHT, camera: [mix(-0.7, 0.4, go(t, 0, end)) + jolt * 0.2, 1.9, mix(9.3, 7.7, hold)], look: [0, 1.4, 0], roll: jolt * 0.06 + hold * 0.05,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[jolt * 0.12 + Math.sin(t * 42) * 0.02 * hold, bob, 0.1]} rotation={[nod, jolt * 0.1, nod + jolt * 0.05]} scale={S}>
          <Microwave face={face} open={open} lit={t < yank ? 1 : 0.25} time={t < yank || t % 0.44 < 0.26 ? `0:0${count}` : ''} inside={<Lasagna size={0.95} />} limbs={{
            left: hold > 0.3 ? {to: [-0.95, 0.35, 1.5], bend: [-0.8, 0, 0.3], turn: -0.6} : wave(-1, t), right: hold > 0.3 ? {to: [0.4, 0.35, 1.7], bend: [0.9, 0, 0.3], turn: 0.6} : wave(1, t),
          }} />
        </group>
        {/* бережно держит одну секунду */}
        {hold > 0 && <Sign at={[-0.15, 0.36, 1.95]} text="0:01" color="#1f8f56" w={1.7} size={hold * (0.62 + Math.sin(t * 10) * 0.03)} turn={Math.sin(t * 5) * 0.06} />}
        {grab > 0 && leave < 1 && <OwnerHand back pose="grab" at={[mix(3.6, 0.65, grab) + leave * 4 - open * 1.4, mix(0.4, 1.0, grab), 2.0 + open * 1.6]} turn={[0, 0, 1.25]} size={0.6} />}
        {t > yank && <Smoke t={t} at={[0, 1.2, 1.1]} color="#fff" power={(1 - leave) * 0.7} n={6} />}
      </>
    ),
  };
};

const splats = (n: number) => (c: CanvasRenderingContext2D) => {
  for (let i = 0; i < n; i++) {
    const r = (k: string) => random(`sp${i}${k}`), edge = i % 4, x = edge === 0 ? r('x') * 130 : edge === 1 ? 540 + r('x') * 130 : r('x') * 672, y = edge === 2 ? r('y') * 70 : edge === 3 ? 500 + r('y') * 100 : r('y') * 608, s = 26 + r('s') * 44;
    c.fillStyle = i % 3 ? '#d8321f' : '#ff6a2b';
    c.beginPath(); for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, q = s * (0.72 + random(`q${i}${k % 16}`) * 0.6); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill();
    c.beginPath(); c.roundRect(x - 7, y, 14, s + 30 + r('d') * 60, 7); c.fill();
  }
};

/** 7. Суп без крышки. */
const soup = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [cover, look] = scene.lines, {nod, bob} = talk(c, 'mike'), bang = inside(cover, 0.62), jolt = ring(t, bang, 26, 4), tape = go(t, look.start + 0.25, inside(look, 0.62));
  const face = faceAt(scene, 'mike', t, fps, [[0, 'sarcasm'], [inside(cover, 0.3), 'fear'], [bang, 'surprise'], [bang + 0.3, 'hurt'], [look.start, 'sad'], [inside(look, 0.5), 'fear'], [look.end, 'sad']]);
  const swell = t < bang ? go(t, 0.2, bang) : 0;
  return {
    ...LIGHT, fill: ['#ff4d3b', 1.5 + swell * 4, [0, 2, 4]], camera: [mix(0.6, -0.4, go(t, 0, end)), 1.9, mix(8.8, 9.2, tape) - swell * 0.8], look: [0, 1.4, 0], roll: Math.sin(t * 40) * swell * 0.015 + jolt * 0.07,
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[Math.sin(t * 60) * swell * 0.05, bob, 0]} rotation={[nod, 0, nod + jolt * 0.06]} scale={[S * (1 + swell * 0.1 + jolt * 0.1), S * (1 + swell * 0.08 - jolt * 0.1), S]}>
          <Microwave face={face} lit={swell} time={t < bang ? '3:00' : 'OOPS'} mess={t > bang ? splats(20) : undefined} limbs={{
            left: t > bang ? {to: [-2.0, 1.0, 1.0], bend: [-0.2, -0.3, 0], turn: 0.9} : hip(-1), right: t > bang ? {to: [2.0, 1.0, 1.0], bend: [0.2, -0.3, 0], turn: -0.9} : hip(1),
          }} />
        </group>
        {t > bang && Array.from({length: 7}, (_, i) => <mesh key={i} position={[(random(`pu${i}`) - 0.5) * 3.6, 0.015, 1 + random(`pz${i}`) * 0.7]} rotation={[-Math.PI / 2, 0, 0]} scale={0.14 + random(`ps${i}`) * 0.24}><circleGeometry args={[1, 24]} /><meshStandardMaterial color="#d8321f" roughness={0.2} /></mesh>)}
        <Burst t={t} from={bang} at={[0, 1.2, 1.4]} color={['#d8321f', '#ff6a2b', '#39a845']} n={34} size={0.12} speed={1.4} />
        {/* лента, как на месте преступления */}
        {tape > 0 && [[1.95, 0.13, 1], [0.12, -0.1, -1]].map(([y, turn, dir]) => <group key={y} position={[dir * (1 - tape) * 6, y, 2]} rotation={[0, 0, turn]}>
          <Box size={[6, 0.26, 0.03]} radius={0.01} color="#ffd23f" outline={0.02} />
          {Array.from({length: 15}, (_, i) => <Box key={i} size={[0.17, 0.25, 0.034]} radius={0.01} color="#1a1833" at={[-2.8 + i * 0.4, 0, 0]} turn={[0, 0, -0.5]} />)}
        </group>)}
      </>
    ),
  };
};

/** 8. Любовь к людям. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [say] = scene.lines, {nod} = talk(c, 'mike'), love = inside(say, 0.76), beat = Math.abs(Math.sin(t * 5.4));
  const face = faceAt(scene, 'mike', t, fps, [[0, 'calm'], [say.start, 'sarcasm'], [inside(say, 0.45), 'special'], [love - 0.1, 'joy']]);
  const reach = [-1.55, 0, 1.55];
  return {
    ...LIGHT, sky: '#ff8fb0', camera: [Math.sin(t) * 0.5, 2, mix(9.9, 8.6, go(t, 0, end))], look: [0, 1.5, 0], roll: Math.sin(t * 2.7) * 0.03,
    node: (
      <>
        <Rays t={t} colors={['#ff7fa3', '#ff9fba']} />
        <Counter color="#5a86f0" />
        <group position={[0, beat * 0.22, 0]} rotation={[nod, Math.sin(t * 2.7) * 0.18, Math.sin(t * 5.4) * 0.05]} scale={[S * (1.03 - beat * 0.05), S * (0.96 + beat * 0.07), S]}>
          <Microwave face={face} time="♥♥" limbs={t > love ? {left: {to: [-0.45, 2.7, 0.8], bend: [-1.2, 0.1, 0], turn: -0.8}, right: {to: [0.45, 2.7, 0.8], bend: [1.2, 0.1, 0], turn: 0.8}} : {left: hip(-1), right: {to: [2.0, 1.9, 0.7], bend: [0.3, -0.3, 0], hand: 'point', turn: Math.sin(t * 8) * 0.2}}} />
        </group>
        {/* голодные руки с тарелками */}
        {reach.map((x, i) => { const up = go(t, 0.15 + i * 0.12, 0.6 + i * 0.12, Easing.out(Easing.back(1.4))) * (1 - go(t, love - 0.2, love + 0.2)); return up > 0 && <OwnerHand key={x} at={[x, mix(-3, -0.5, up) + Math.sin(t * 9 + i * 2) * 0.13, 2.1]} turn={[0.1, 0, -x * 0.12]} size={0.5} sleeve={['#7a5cff', '#2fae6b', '#ff7a3d'][i]}><Cylinder top={0.95} bottom={0.6} h={0.16} color="#fff" at={[0, 1.35, 0.1]} turn={[0.5, 0, 0]} /></OwnerHand>; })}
        <Rising t={t} from={love} at={[0, 1.8, 1.5]} name="heart" color="#ff3b5c" n={9} spread={3.4} size={0.6} />
      </>
    ),
  };
};

/** 9. Wi-Fi пропал. Кто виноват? */
const wifi = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [who, me] = scene.lines, {nod, bob} = talk(c, 'mike'), rowanTalk = talk(c, 'rowan'), turn = go(t, who.end + 0.05, who.end + 0.35), rise = go(t, who.end + 0.1, me.start - 0.05, Easing.out(Easing.back(1.3)));
  const buzz = t < who.end ? 1 : 0, q = inside(who, 0.7);
  const face = faceAt(scene, 'mike', t, fps, [[0, 'joy'], [inside(who, 0.35), 'surprise'], [q, 'sarcasm'], [who.end + 0.1, 'special']], t > who.end + 0.05 ? {look: [0.9, -0.8]} : {});
  const rowan = faceAt(scene, 'rowan', t, fps, [[0, 'fear'], [me.start, 'special'], [inside(me, 0.55), 'sad']]);
  return {
    ...LIGHT, ambient: ['#ffe8e2', 1.25], fill: ['#ff3b4e', rise * (2.5 + Math.sin(t * 12) * 1.4), [1, 4, 3]],
    camera: [mix(-0.5, 0.3, turn), mix(1.9, 2.3, turn), mix(9.2, 9.7, turn) - go(t, me.start, end) * 0.6], look: [mix(0, 0.1, turn), mix(1.6, 2.25, turn), 0], roll: mix(0.02, -0.03, turn),
    node: (
      <>
        <Kitchen pot={[-3.1, 0, -2.3]} />
        <group position={[-0.1 + Math.sin(t * 55) * 0.012 * buzz, bob, 0.4]} rotation={[nod, 0, nod]} scale={S}>
          <Microwave face={face} lit={buzz} time={buzz ? `0:${String(Math.max(10, 30 - Math.floor(t * 4))).padStart(2, '0')}` : 'END'} limbs={{left: t > q ? {to: [-2.1, 1.35, 0.7], bend: [-0.2, -0.3, 0], turn: 0.9} : hip(-1), right: t > q && turn < 0.5 ? {to: [2.1, 1.35, 0.7], bend: [0.2, -0.3, 0], turn: -0.9} : hip(1)}} />
        </group>
        {/* помехи и умирающий значок Wi-Fi */}
        {buzz > 0 && [0, 1, 2].map((i) => { const life = (t * 1.1 + i / 3) % 1; return <mesh key={i} position={[-0.1, 1.1, 1.2]} scale={1 + life * 2.4}><ringGeometry args={[0.95, 1, 48]} /><meshBasicMaterial color="#ffe27a" transparent opacity={(1 - life) * 0.7} toneMapped={false} /></mesh>; })}
        {turn < 0.6 && <group position={[0.95 + Math.sin(t * 31) * 0.05, 3.75, 0]} rotation={[0, 0, Math.sin(t * 27) * 0.06]}><Icon name="wifi" color={t % 0.4 < 0.22 ? '#7fd8ff' : '#ff3b4e'} at={[0, 0, 0]} size={1.25} />{t > inside(who, 0.45) && <Box size={[1.5, 0.13, 0.08]} radius={0.03} color="#ff3b4e" turn={[0, 0, 0.75]} at={[0, 0, 0.1]} outline={0.03} />}</group>}
        {/* Роуэн выглядывает сверху */}
        {rise > 0 && <group position={[0.15, mix(-1.6, 1.78, rise) + rowanTalk.bob, -0.45]} rotation={[0, 0, Math.sin(t * 38) * 0.02]} scale={0.6}>
          <Router face={rowan} light="#ff3b4e" on={t % 0.5 < 0.28 ? [1, 1, 1, 1] : [0, 0, 0, 0]} ears={[0.45 + part(t, me) * 0.4, 0.45 + part(t, me) * 0.5]} limbs={{left: {to: [-0.85, 0.3, 0.75], bend: [-0.4, 0.1, 0.1], turn: 2.8}, right: {to: [0.85, 0.3, 0.75], bend: [0.4, 0.1, 0.1], turn: -2.8}}} />
        </group>}
      </>
    ),
  };
};

export const MIKE = series('mike', {hello, show, done, lava, stir, second, soup, people, wifi}, {show: 0.7, wifi: 0.7, stir: 0.8, lava: 0.7});
