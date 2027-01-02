/** Ролик-знакомство: будильник Белла. */
import {Easing} from 'remotion';
import {Decal, Blob, Box, Phone, Tube, type Arm} from './Hero';
import {Burst, Icon, inside, OwnerHand, part, Rising, series, talk} from './kit';
import {Alarm, Washer} from './models';
import {Bedroom, Cylinder} from './rooms';
import {Cleaver, Sock} from './cloth';
import {clamp, faceAt, go, keys, mix, mix3, pop, ring, type V3} from './motion';
import {DAY, NIGHT, Sign, type Context, type Staged} from './shots';

const S = 0.78;
const FEET: [V3, V3] = [[-0.55, 0.12, 0], [0.55, 0.12, 0]];
const march = (t: number, k = 1): [V3, V3] => [[-0.55, 0.12 + Math.max(0, Math.sin(t * 11)) * 0.32 * k, 0.1], [0.55, 0.12 + Math.max(0, -Math.sin(t * 11)) * 0.32 * k, 0.1]];
const hips: {left: Arm; right: Arm} = {left: {to: [-1.2, 0.85, 0.6], bend: [-0.7, 0.05, 0], hand: 'fist'}, right: {to: [1.2, 0.85, 0.6], bend: [0.7, 0.05, 0], hand: 'fist'}};
const point = (t: number): Arm => ({to: [1.85, 2.15, 0.7], bend: [0.35, -0.35, 0], hand: 'point', turn: -0.1 + Math.sin(t * 11) * 0.25});
const salute: Arm = {to: [0.95, 2.35, 0.75], bend: [0.85, 0.1, 0], turn: 0.9};

export const Rings = ({t, at}: {t: number; at: V3}) => <>{[0, 1, 2].map((i) => { const life = (t * 1.7 + i / 3) % 1; return <mesh key={i} position={at} scale={1 + life * 2}><ringGeometry args={[1.1, 1.18, 48]} /><meshBasicMaterial color="#fff" transparent opacity={(1 - life) * 0.75} toneMapped={false} /></mesh>; })}</>;

/** 1. Подъём! */
const hello = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [up] = scene.lines, wake = 0.22, {nod} = talk(c, 'bella'), hop = Math.abs(Math.sin(t * 8)) * 0.35, name = inside(up, 0.32), six = inside(up, 0.6);
  const face = faceAt(scene, 'bella', t, fps, [[0, 'tired'], [wake, 'special'], [name - 0.1, 'joy'], [six, 'special'], [up.end, 'joy']]), loud = t > wake ? 1 : 0;
  return {
    ...(loud ? DAY : NIGHT), camera: [Math.sin(t * 2) * 0.4, 2, mix(9.9, 8.6, go(t, wake, end)) - Math.exp(-Math.max(0, t - wake) * 7) * loud], look: [0, 1.85, 0], roll: Math.sin(t * 34) * 0.012 * loud + ring(t, wake, 24, 5) * 0.05,
    node: (
      <>
        <Bedroom day={loud} />
        {loud > 0 && <Rings t={t} at={[0, 2.2 + hop, -0.7]} />}
        <group position={[0, hop * loud, 0.4]} rotation={[nod, 0, Math.sin(t * 8) * 0.1 * loud]} scale={S}>
          <Alarm face={face} t={t} ringing={loud * (t > six ? 1 : 0.7)} time={6} limbs={{left: t > name && t < six ? hips.left : {to: [-1.7, 2.35 + Math.sin(t * 17) * 0.15, 0.4], bend: [-0.35, -0.25, 0]}, right: t > name && t < six ? {to: [0.55, 1.0, 0.85], bend: [0.95, -0.2, 0.2], hand: 'point', turn: 1.3} : {to: [1.7, 2.35 + Math.cos(t * 17) * 0.15, 0.4], bend: [0.35, -0.25, 0]}, feet: march(t, loud)}} />
        </group>
        {t > six && <Sign at={[-0.95, 3.75, 0.5]} text="6:00" color="#e0402e" w={1.8} size={pop(t, six) * 0.85} turn={0.12 + Math.sin(t * 13) * 0.03} />}
        <Burst t={t} from={wake} at={[0, 2.4, 1]} color={['#ffd23f', '#e0402e', '#fff']} n={20} size={0.07} />
      </>
    ),
  };
};

/** 2. Вчерашнее обещание. */
const promise = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [you, said] = [scene.lines[0], scene.lines[0]], quote = inside(you, 0.48), {nod, bob} = talk(c, 'bella'), wind = t < quote ? 1 : 0, run = go(t, quote, quote + 0.25);
  const face = faceAt(scene, 'bella', t, fps, [[0, 'joy'], [you.start, 'special'], [quote, 'sarcasm'], [inside(said, 0.75), 'joy'], [you.end, 'sarcasm']]);
  return {
    ...NIGHT, ambient: ['#c5b8ff', 1.2], fill: ['#ffb070', 2, [-3, 2, 4]], camera: [mix(1, -0.4, go(t, 0, end)), 2.1, mix(8.8, 9.9, run)], look: [mix(0, 0.1, run), mix(1.7, 2.05, run), 0], roll: mix(0.04, -0.03, run),
    node: (
      <>
        <Bedroom />
        <group position={[mix(0, -0.35, run), bob, 0.4]} rotation={[nod, mix(0, 0.12, run), 0]} scale={S * mix(1, 0.85, run)}>
          <Alarm face={face} t={t} time={keys(t, [[0.2, 1], [quote - 0.2, 6]])} limbs={{left: hips.left, right: run > 0.5 ? {to: [1.75, 2.2, 0.6], bend: [0.35, -0.3, 0], turn: -0.6 + Math.sin(t * 6) * 0.1} : hips.right, feet: FEET}} />
        </group>
        {/* рука заводит ключ сбоку */}
        {wind > 0 && <OwnerHand back pose="grab" at={[1.75, 1.15, 0.95]} turn={[0, 0, 0.75 + Math.sin(t * 9) * 0.35]} size={0.52} />}
        {/* облачко с обещанием: кроссовки бегут */}
        {run > 0 && <group position={[0.85, 3.75, -0.2]} scale={pop(t, quote, 0.9)}>
          {[[-0.75, 0, 0.55], [-0.2, 0.28, 0.68], [0.45, 0.2, 0.66], [0.85, -0.1, 0.5], [0.1, -0.22, 0.75]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0]} scale={[r, r * 0.85, 0.2]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>)}
          {[-0.95, -1.25].map((y, i) => <mesh key={y} position={[-0.85 - i * 0.2, y, 0]} scale={0.17 - i * 0.05}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>)}
          {[0, 1].map((i) => { const a = t * 11 + i * Math.PI; return <group key={i} position={[-0.25 + Math.cos(a) * 0.42 + i * 0.25, 0 + Math.max(0, Math.sin(a)) * 0.35, 0.35]} rotation={[0, 0, Math.sin(a) * 0.4]} scale={0.62}><Blob at={[0.1, 0, 0]} scale={[0.5, 0.2, 0.2]} color="#e0315c" /><Blob at={[-0.2, 0.18, 0]} scale={[0.22, 0.25, 0.19]} color="#e0315c" /><Box size={[1.05, 0.12, 0.36]} radius={0.05} color="#fff" at={[0.06, -0.18, 0]} outline={0.02} /></group>; })}
        </group>}
      </>
    ),
  };
};

/** 3. А потом меня бьют. */
const slap = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [hit] = scene.lines, hits = [0.05, 0.36, 0.68, 0.84, 0.97].map((k) => inside(hit, k)), {nod} = talk(c, 'bella');
  const squash = hits.reduce((n, at) => n + (t > at ? Math.exp(-(t - at) * 6) * Math.cos((t - at) * 16) : 0), 0), last = hits.filter((at) => at <= t).length;
  const hand = hits.reduce((y, at) => Math.min(y, t < at ? mix(1, 0, go(t, at - 0.16, at, Easing.in(Easing.quad))) : go(t, at + 0.05, at + 0.22)), 1);
  const face = faceAt(scene, 'bella', t, fps, [[0, 'joy'], [hits[0], 'surprise'], [hits[0] + 0.35, 'hurt'], [hits[1], 'fear'], [hits[1] + 0.3, 'anger'], [hits[2], 'surprise'], [hits[3] + 0.1, 'special'], [hits[4] + 0.1, 'tired']]);
  return {
    ...DAY, camera: [mix(-0.8, 0.6, go(t, 0, end)), 2, 8.9], look: [0, 1.75, 0], roll: squash * 0.035 * (last % 2 ? 1 : -1),
    node: (
      <>
        <Bedroom day={1} />
        <group position={[0, 0, 0.4]} rotation={[nod, 0, squash * 0.1 * (last % 2 ? 1 : -1)]} scale={[S * (1 + squash * 0.16), S * (1 - squash * 0.24), S]}>
          <Alarm face={face} t={t} ringing={hand} limbs={{left: {to: [-1.75, 1.6 + squash * 0.4, 0.5], bend: [-0.3, -0.3, 0], turn: 0.4}, right: {to: [1.75, 1.6 + squash * 0.4, 0.5], bend: [0.3, -0.3, 0], turn: -0.4}, feet: FEET}} />
        </group>
        <OwnerHand back at={[0.1, mix(3.35, 5.8, hand) - Math.max(0, squash) * 0.35, 0.65]} turn={[-0.9, 0, Math.PI - 0.1]} size={0.8} />
        {hits.map((at) => <Burst key={at} t={t} from={at} at={[0, 2.9, 1]} color={['#fff27a', '#fff']} n={12} seed={`h${at}`} />)}
        {t > hits[1] && [0, 1, 2, 3].map((i) => <Icon key={i} name="star" color="#fff27a" at={[Math.cos(t * 3.4 + i * 1.57) * 1.25, 2.75 + Math.sin(t * 3.4 + i * 1.57) * 0.25, 0.6 + Math.sin(t * 3.4 + i * 1.57) * 0.7]} size={0.42} turn={t * 3} />)}
      </>
    ),
  };
};

/** 4. Сон, нарезанный ломтиками. */
const snooze = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [nine, not] = scene.lines, {nod, bob} = talk(c, 'bella'), taps = [0.02, 0.5].map((k) => inside(nine, k)), shop = go(t, nine.end + 0.05, nine.end + 0.3), cut = inside(not, 0.42);
  const poke = taps.reduce((n, at) => n + (t > at - 0.15 && t < at + 0.35 ? Math.sin(((t - at + 0.15) / 0.5) * Math.PI) : 0), 0);
  const face = faceAt(scene, 'bella', t, fps, [[0, 'surprise'], [taps[0] + 0.2, 'special'], [taps[1] - 0.1, 'surprise'], [taps[1] + 0.2, 'special'], [not.start - 0.1, 'anger'], [cut, 'special'], [not.end, 'sarcasm']]);
  // Каждый удар отрезает одну букву: в момент p = 0, 1, 2, 3 лезвие внизу
  const LETTERS = 'SLEEP', W = 0.54, p = (t - cut) * 2.9, done = t < cut ? 0 : Math.min(4, Math.floor(p) + 1), whole = 5 - done;
  const chop = p < 0 ? clamp(-p * 2.5) : p > 3.5 ? 1 : Math.abs(Math.sin(p * Math.PI)), left = -2.5 * W - 0.18;
  const edge = (n: number) => left + n * W + 0.13, reach = p < 0 ? 4 : clamp(4 - Math.floor(p) - go(p % 1, 0.25, 0.75), 1, 4);
  const knife: V3 = [edge(reach) + 0.33, 0.52 + chop * 0.55, 0.98], body: V3 = [0, bob + mix(0, 0.45, shop), mix(0.4, -0.5, shop)];
  const local = knife.map((v, i) => (v - body[i]) / S) as V3;
  return {
    ...DAY, camera: [mix(0.7, 0, shop), mix(2, 2.4, shop), mix(8.8, 9.8, shop)], look: [0, mix(1.8, 1.65, shop), 0], roll: Math.sin(t * 5) * 0.02 + (1 - shop) * poke * 0.04,
    node: (
      <>
        <Bedroom day={1} />
        <group position={body} rotation={[nod * (1 - shop), 0, poke * -0.06]} scale={[S * (1 + poke * 0.04), S * (1 - poke * 0.07), S]}>
          <Alarm face={face} t={t} ringing={shop > 0 ? 0 : 1 - Math.min(1, poke * 1.5)} time={6 + (t > taps[1] ? 0.3 : t > taps[0] ? 0.15 : 0)} limbs={{left: shop > 0.5 ? {to: [-1.3, 0.55, 1.4], bend: [-0.5, 0, 0], hand: 'fist'} : hips.left, right: shop > 0.5 ? {to: local, bend: [0.45, 0, 0.1], hand: 'grip'} : hips.right, feet: FEET}} />
          {shop > 0.5 && <Cleaver at={[local[0], local[1], local[2] - 0.04]} turn={[0, 1.05, 0]} size={1.15} />}
        </group>
        {shop < 1 && <OwnerHand pose="point" at={[0.05, 4.45 - poke * 0.7 + shop * 3, 0.6]} turn={[0, 0, Math.PI]} size={0.62} />}
        {taps.map((at, i) => t > at && shop < 1 && <Sign key={at} at={[-1.0 + i * 1.95, 3.7 - i * 0.3, 0.7]} text="+9 MIN" color={i ? '#7a5cff' : '#2fae6b'} w={2.3} size={pop(t, at) * 0.62 * (1 - shop)} turn={i ? -0.12 : 0.12} />)}
        {/* батон сна: цельный брусок SLEEP, от которого отлетают буквы */}
        {shop > 0 && <group position={[0, mix(-1.5, 0, shop), 1.5]}>
          <Box size={[3.7, 0.14, 1.2]} radius={0.05} color="#d9a066" at={[0, 0.07, 0]} outline={0.03} />
          <Box size={[whole * W, 0.72, 0.8]} radius={0.12} color="#fff6ea" at={[left + whole * W / 2, 0.52, 0]} outline={0.035} />
          {Array.from({length: 5}, (_, i) => { const cutOff = i >= whole, age = cutOff ? go(t, cut + (4 - i) / 2.9, cut + (4 - i) / 2.9 + 0.14) : 0, x = left + (i + 0.5) * W + age * (0.24 + (i - whole) * 0.03); return (
            <group key={i} position={[x, 0.52 + Math.sin(age * Math.PI) * 0.12, 0]} rotation={[0, 0, age * -0.13]}>
              {cutOff && <Box size={[W - 0.06, 0.72, 0.8]} radius={0.12} color={i % 2 ? '#dfe6ff' : '#fff6ea'} outline={0.035} />}
              <Decal w={0.5} h={0.6} px={[150, 180]} at={[0, 0, 0.42]} draw={(c) => { c.font = '800 150px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#1a1833'; c.fillStyle = '#7a9bff'; c.strokeText(LETTERS[i], 75, 98); c.fillText(LETTERS[i], 75, 98); }} />
            </group>); })}
        </group>}
      </>
    ),
  };
};

/** 5. Работу отдали телефону. */
const phone = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [gave, dies] = scene.lines, {nod, bob} = talk(c, 'bella'), show = go(t, inside(gave, 0.5), inside(gave, 0.8), Easing.out(Easing.back(1.4))), fall = go(t, dies.start + 0.15, dies.end, Easing.in(Easing.quad));
  const face = faceAt(scene, 'bella', t, fps, [[0, 'sad'], [gave.start, 'anger'], [inside(gave, 0.6), 'hurt'], [dies.start, 'special'], [dies.end, 'sarcasm']], show > 0.3 ? {look: [1, 0]} : {});
  const phil = faceAt(scene, 'phil', t, fps, [[0, 'joy'], [dies.start, 'fear'], [dies.start + 0.35, 'special']]);
  return {
    ...NIGHT, ambient: ['#b8b0ff', 1.15], fill: ['#ffc531', 2, [-3, 2, 4]], camera: [mix(-0.6, 0.35, show), 2, mix(8.7, 9.9, show)], look: [mix(-0.3, 0.05, show), 1.75, 0], roll: mix(0.04, -0.02, show),
    node: (
      <>
        <Bedroom />
        <group position={[mix(-0.1, -0.82, show), bob, 0.3]} rotation={[nod, show * 0.35, 0]} scale={S * 0.84}>
          <Alarm face={face} t={t} limbs={{left: hips.left, right: show > 0.4 ? {to: [1.95, 1.5, 0.7], bend: [0.2, -0.35, 0], hand: 'point', turn: -1.2 + Math.sin(t * 12) * 0.12} : hips.right, feet: FEET}} />
        </group>
        <group position={[mix(4, 0.98, show), 0.05, 0.7]} rotation={[-fall * 0.5, -0.25, -fall * 0.5]} scale={0.72}>
          <Phone face={phil} screen={{percent: mix(9, 1, go(t, gave.end, dies.start + 0.3)), dim: fall * 0.5, color: fall > 0.3 ? '#4b6f9c' : undefined}} glow={0.4 * (1 - fall)} limbs={{left: {to: [-1.1, 1.6 - fall, 0.5]}, right: {to: mix3([1.1, 2.3, 0.4], [0.2, 1.7, 0.6], fall), bend: [0.4, 0, 0.1], turn: fall * 1.2}}} />
          <Box size={[1.6, 0.34, 0.06]} radius={0.02} color="#ffd23f" at={[0, 0.62, 0.22]} turn={[0, 0, 0.35]} outline={0.03} />
        </group>
        {show > 0.6 && <Sign at={[0.85, 3.35, 0.2]} text="MY JOB!" color="#e0402e" w={2.5} size={pop(t, inside(gave, 0.75)) * 0.65} turn={-0.08} />}
      </>
    ),
  };
};

/** 6. Теперь до неё надо идти. */
const far = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [now] = scene.lines, ha = inside(now, 0.9), walk = inside(now, 0.45), {nod, bob} = talk(c, 'bella'), stretch = Math.sin(t * 3.2) * 0.25, near = go(t, inside(now, 0.6), now.end);
  const face = faceAt(scene, 'bella', t, fps, [[0, 'sarcasm'], [now.start, 'joy'], [walk, 'special'], [ha - 0.05, 'joy']]);
  return {
    sky: '#ffcf9e', ambient: ['#fff0e0', 1.5], sun: ['#fff0cf', 2.4, [5, 9, 6]], camera: [mix(-0.8, 0.2, go(t, 0, end)), mix(2.6, 2.1, near), mix(11.5, 8.6, near)], look: [0, mix(1.9, 1.75, near), 0], roll: Math.sin(t * 2) * 0.02,
    node: (
      <>
        <mesh position={[0, 3, -5]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color="#ffb98a" roughness={1} /></mesh>
        {/* комод у дальней стены и длинный коврик */}
        <Box size={[3.6, 0.3, 2.2]} radius={0.1} color="#7a5cff" at={[0, -0.15, -0.6]} /><Box size={[3.3, 3.2, 1.9]} radius={0.08} color="#6348d6" at={[0, -1.85, -0.6]} />
        {[-0.75, -1.75, -2.75].map((y) => <group key={y}><Box size={[2.9, 0.8, 0.1]} radius={0.04} color="#7a5cff" at={[0, y, 0.38]} /><mesh position={[0, y, 0.48]}><sphereGeometry args={[0.1, 14, 10]} /><meshStandardMaterial color="#ffd23f" /></mesh></group>)}
        <Box size={[24, 0.3, 24]} radius={0.05} color="#c98147" at={[0, -3.6, 3]} /><mesh position={[0, -3.42, 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.6, 9]} /><meshStandardMaterial color="#e8567c" /></mesh>
        <Box size={[1.7, 2.1, 0.1]} radius={0.04} color="#fff" at={[1.9, 3.7, -4.8]} outline={0.04} /><mesh position={[1.9, 3.7, -4.72]}><circleGeometry args={[0.55, 30]} /><meshBasicMaterial color="#ffd23f" /></mesh>
        <group position={[0, bob * 1.6, 0]} rotation={[nod, 0, Math.sin(t * 9) * 0.07 * near]} scale={S * 0.88}>
          <Alarm face={face} t={t} ringing={0.7} limbs={{left: t > ha - 0.1 ? {to: [-0.6, 0.75, 0.9], bend: [-0.9, 0, 0.2], turn: -0.7} : hips.left, right: t > walk ? {to: [1.85, 1.75, 0.8], bend: [0.3, -0.35, 0], hand: t > ha ? 'open' : 'point', turn: Math.sin(t * 10) * 0.3} : hips.right, feet: march(t, near * 0.7)}} />
        </group>
        {/* рука из кровати не дотягивается */}
        <OwnerHand back at={[-0.55 + stretch * 0.4, -1.55 + stretch - near * 2.4, 3.6]} turn={[-0.35, 0, -0.15 + Math.sin(t * 7) * 0.05]} size={0.62} />
        {t > walk && [0, 1, 2, 3].map((i) => { const k = pop(t, walk + i * 0.16); return k > 0 && <group key={i} position={[(i % 2 ? 0.28 : -0.28) + 0.9, -1.6 + i * 0.62, 1.4 - i * 0.25]} rotation={[0, 0, i % 2 ? -0.2 : 0.2]} scale={k * 0.55}><Blob at={[0, 0, 0]} scale={[0.2, 0.32, 0.03]} color="#fff" /><Blob at={[0, -0.5, 0]} scale={[0.15, 0.17, 0.03]} color="#fff" /></group>; })}
      </>
    ),
  };
};

/** 7. Она верит в каждого. */
const people = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [lazy, believe] = scene.lines, {nod, bob} = talk(c, 'bella'), words: [string, number, string][] = [['LAZY', 0.4, '#7a5cff'], ['LOUD', 0.6, '#e0315c'], ['LATE', 0.86, '#ff7a3d']], warm = go(t, believe.start - 0.1, believe.start + 0.25);
  const face = faceAt(scene, 'bella', t, fps, [[0, 'anger'], [lazy.start, 'special'], [inside(lazy, 0.55), 'anger'], [lazy.end, 'sad'], [believe.start, 'joy']]);
  const pace = Math.sin(t * 1.9) * 0.45 * (1 - warm);
  return {
    ...DAY, fill: ['#ffcf5a', warm * 3, [0, 3, 4]], camera: [Math.sin(t) * 0.4, 2, mix(9.8, 8.6, warm)], look: [0, mix(2, 1.8, warm), 0], roll: Math.sin(t * 1.9) * 0.03 * (1 - warm),
    node: (
      <>
        <Bedroom day={1} />
        <group position={[pace, bob, 0.4]} rotation={[nod, pace * 0.3, Math.sin(t * 11) * 0.03 * (1 - warm)]} scale={S}>
          <Alarm face={face} t={t} limbs={{left: warm > 0.5 ? {to: [-0.35, 0.95, 0.85], bend: [-0.9, 0, 0.2], turn: -1} : hips.left, right: warm > 0.5 ? salute : point(t), feet: march(t, 1 - warm)}} />
          {warm > 0 && <group position={[0.62, 0.95, 0.55]} scale={pop(t, believe.start + 0.1)}><Box size={[0.2, 0.42, 0.04]} radius={0.015} color="#e0315c" at={[0, 0.25, 0]} outline={0.02} /><Icon name="star" color="#ffd23f" at={[0, -0.1, 0.06]} size={0.6} turn={Math.sin(t * 4) * 0.1} /></group>}
        </group>
        {words.map(([w, k, color], i) => { const at = inside(lazy, k); return t > at && <Sign key={w} at={[[-1.0, 1.0, 0][i], [3.7, 3.85, 4.15][i], -0.2]} text={w} color={color} w={1.9} size={pop(t, at) * 0.68 * (1 - warm)} turn={[0.12, -0.1, 0.04][i]} />; })}
        <Rising t={t} from={believe.start} at={[0, 2.4, 1]} name="heart" color="#ff5d73" n={7} spread={3.2} size={0.5} />
        {/* кулаки поддержки снизу */}
        {warm > 0 && [-1.3, 1.3].map((x, i) => <OwnerHand key={x} pose="grab" at={[x, mix(-3.4, -0.55, warm) + Math.abs(Math.sin(t * 7 + i)) * 0.25, 2]} turn={[0, 0, -x * 0.1]} size={0.46} sleeve={i ? '#2fae6b' : '#7a5cff'} />)}
      </>
    ),
  };
};

/** 8. Где второй носок? */
const socks = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [on, what] = scene.lines, {nod, bob} = talk(c, 'bella'), wait = inside(on, 0.48), turn = go(t, on.end + 0.1, on.end + 0.5), w = talk(c, 'wanda');
  const face = faceAt(scene, 'bella', t, fps, [[0, 'joy'], [on.start, 'special'], [wait, 'surprise'], [inside(on, 0.65), 'anger'], [on.end + 0.2, 'sarcasm'], [what.end, 'anger']], t > wait && t < on.end ? {look: [Math.sin(t * 8), 0.2]} : t > on.end + 0.1 ? {look: [1, -0.4]} : {});
  const wanda = faceAt(scene, 'wanda', t, fps, [[0, 'tired'], [on.end + 0.4, 'sarcasm'], [what.start - 0.05, 'special']], {blink: 1 - go(t, on.end + 0.35, on.end + 0.5)});
  return {
    sky: '#2a2140', ambient: [turn > 0.5 ? '#c9a8ff' : '#fff0e0', mix(1.45, 0.95, turn)], sun: ['#fff0cf', mix(2.4, 1, turn), [5, 9, 6]], fill: ['#d77aff', turn * 3, [2, 3, 3]],
    camera: [mix(-0.1, 0.3, turn), 2.1, mix(9.2, 10, turn) - go(t, what.start, end) * 0.5], look: [mix(0.32, 0.1, turn), mix(1.8, 2.0, turn), 0], roll: mix(0.03, -0.03, turn),
    node: (
      <>
        <mesh position={[0, 3, -6]}><planeGeometry args={[34, 24]} /><meshStandardMaterial color={turn > 0.5 ? '#5b4a86' : '#ffcf9e'} roughness={1} /></mesh>
        <Box size={[16, 0.35, 4.6]} radius={0.12} color="#b87345" at={[0, -0.18, 0.3]} /><Box size={[15, 6, 4.2]} color="#9a5c36" at={[0, -3.3, 0.3]} />
        {/* Ванда проступает из полумрака */}
        <group position={[mix(3.8, 0.85, turn), 0, -1.7]} rotation={[0, -0.12, w.nod * 0.4]} scale={0.98}><Washer face={wanda} spin={t * 1.5} load={5} /></group>
        <group position={[mix(0, -0.85, turn), bob, 0.7]} rotation={[nod, turn * 0.3, 0]} scale={S * mix(1, 0.76, turn)}>
          <Alarm face={face} t={t} limbs={{left: hips.left, right: {to: [1.42, 2.3 + Math.sin(t * 9) * 0.06, 0.9], bend: [0.35, -0.3, 0], hand: 'grip'}, feet: FEET}} />
          {/* резинка носка зажата в кулаке, носок качается под ним */}
          <group position={[1.42, 2.3 + Math.sin(t * 9) * 0.06, 0.8]} rotation={[0, 0, Math.sin(t * 5) * 0.15]}><Sock at={[0, -1.03, 0]} size={0.95} /></group>
        </group>
        {t > inside(on, 0.65) && turn < 0.6 && <Sign at={[-1.0, 3.7, 0.4]} text="?" color="#7a5cff" w={0.8} size={pop(t, inside(on, 0.65))} turn={0.15} />}
        {part(t, what) > 0.9 && <Icon name="sweat" color="#8fe3ff" at={[1.95, 3.6, 0]} size={0.4} />}
      </>
    ),
  };
};

export const BELLA = series('bella', {hello, promise, slap, snooze, phone, far, people, socks}, {far: 0.6, promise: 0.7, people: 0.8, slap: 0.8, hello: 0.8, socks: 0.7, snooze: 0.8, phone: 0.9});
