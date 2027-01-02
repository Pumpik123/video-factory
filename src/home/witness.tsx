/** Серия 3, «The Sock Witness»: под диваном нашёлся пульт Реми, и он видел, кто взял носок. */
import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, random} from 'remotion';
import {Legs, Shout} from './alive';
import {Sock} from './cloth';
import {drawFace, type FaceState, type HeroName} from './faces';
import {Fridge, Galley} from './frida';
import {Blob, Box, Decal, INK, LINE, Phone, Toaster, Tube, type Arm} from './Hero';
import {cheer, Living, Sofa, TOP, Vacuum} from './kevin';
import {Burst, Icon, inside, Rising, Smoke, talk} from './kit';
import {Rays} from './mike';
import {Alarm, Laptop, Microwave, Washer} from './models';
import {clamp, faceAt, go, mix, mix3, pop, ring, type V3} from './motion';
import {Detector, Kettle} from './newcomers';
import {flicker, Remote} from './Remote';
import {Bedroom, Cylinder} from './rooms';
import {Beam, Below, Chill, DEEP, HIPS, Lamp, Mallet, NIGHTISH} from './rules';
import type {Context, Staged} from './shots';
import {panic, Waves} from './steve';
import {Desk} from './walter';
import {Hat, Laundry} from './wanda';

const still = (mood: FaceState['to'], extra: Partial<FaceState> = {}): FaceState => ({from: mood, to: mood, k: 1, mouth: 'X', before: 'X', blink: 0, ...extra});
const ASLEEP = still('calm', {blink: 1});
const SPOT: V3 = [0, 0, 2.5];

/** Улика: носок в луче и жёлтая табличка с номером. */
const Evidence = ({t, at = SPOT, power = 1}: {t: number; at?: V3; power?: number}) => <>
  <Beam from={[at[0] + 0.3, 7, 0.4]} at={at} r={1.15} power={power} />
  <group position={[at[0] - 0.12, 0.28, at[2]]} rotation={[0, Math.sin(t * 1.2) * 0.08, 0.05]} scale={0.95}><Sock /></group>
  <group position={[at[0] + 0.95, 0.3, at[2] + 0.35]} rotation={[-0.16, -0.18, 0]}><Box size={[0.52, 0.62, 0.07]} radius={0.03} color="#ffd23f" outline={0.03} /><Decal w={0.5} h={0.58} px={[200, 232]} at={[0, 0, 0.045]} draw={(c) => { c.font = '800 190px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('1', 100, 128); }} /></group>
</>;
/** Присяжные на столешницах и зал суда. */
const Hall = ({t, mood, look, lid = 0}: {t: number; mood: FaceState['to']; look?: [number, number]; lid?: number}) => {
  const f = (who: HeroName): FaceState => still(mood, {look, blink: 1 - clamp(Math.abs((t + who.length * 0.37) % 2.3 - 1.1) / 0.09)});
  return <><Galley bare pane={0.85} /><group position={[-2.45, 2.74, -0.75]} rotation={[0, 0.35, 0]} scale={0.42}><Microwave face={f('mike')} /></group><group position={[2.35, 2.74, -0.75]} rotation={[0, -0.35, 0]} scale={0.42}><Kettle face={f('dolores')} lid={lid} /></group></>;
};
const arms = (l: V3, r: V3, hand: Arm['hand'] = 'open'): {left: Arm; right: Arm} => ({left: {to: l, bend: [-0.3, -0.1, 0], hand}, right: {to: r, bend: [0.3, -0.1, 0], hand}});
const REMY = {left: {to: [-1.3, 1.15, 0.5], bend: [-0.25, 0, 0.1], hand: 'fist'}, right: {to: [1.3, 1.15, 0.5], bend: [0.25, 0, 0.1], hand: 'fist'}, feet: [[-0.42, 0.1, 0.12], [0.42, 0.1, 0.12]]} as {left: Arm; right: Arm; feet: [V3, V3]};

/** 1. Два сонных глаза в темноте. */
const saw = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, OPEN = 0.2, open = go(t, OPEN, OPEN + 0.35);
  const face = {...faceAt(scene, 'remy', t, fps, [[0, 'calm']], {look: [Math.sin(t * 1.1) * 0.35, 0.2], blink: Math.max(1 - open, 1 - clamp(Math.abs(t - OPEN - 0.7) / 0.1))}), from: 'calm', to: 'tired', k: 0.45} as FaceState;
  return {
    ...DEEP, ambient: ['#8f95ff', 0.42], camera: [mix(0.4, 0, go(t, 0, end)), 2.2, mix(8.6, 7.1, go(t, 0, end))], look: [0, 2.05, 0],
    node: <Below t={t} springs={[-1.75, 1.7]}>
      {t > OPEN && <Decal w={4} h={2.94} px={[750, 551]} at={[0, 1.8, -0.4]} draw={(x) => { x.beginPath(); x.rect(0, 0, 750, 420); x.clip(); x.translate(375, 308); x.scale(1.7, 1.7); drawFace(x, 'remy', face, '#343a80', '#07081c'); }} />}
    </Below>,
    over: t < me.start + 0.9 ? <Shout t={t} at={-0.3} lines={['EPISODE 3', 'THE SOCK WITNESS']} top={90} size={96} /> : undefined,
  };
};

/** 2. Кевин светит: кто здесь? */
const who = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [ask] = scene.lines, {bob} = talk(c, 'kevin'), sweep = go(t, 0.1, ask.start), jolt = ring(t, 0.05, 26, 6);
  return {
    ...DEEP, ambient: ['#8f95ff', 0.55], camera: [mix(-0.5, 0.15, go(t, 0, end)), 2.1, mix(10.4, 9.4, go(t, 0, end))], look: [0.1, 1.3, 0], roll: jolt * 0.03,
    node: <Below t={t}>
      <Lamp x={-0.5} z={0.5} to={mix(-0.9, 0.9, sweep)} />
      <group position={[-0.55, 0.05 + bob + Math.abs(jolt) * 0.2, 0.6]} rotation={[0, 0.16, 0]} scale={0.66}><Vacuum face={faceAt(scene, 'kevin', t, fps, [[0, 'fear'], [0.3, 'surprise']], {look: [0.55, -0.2]})} light="#fff27a" limbs={{left: {to: [-1.75, 1.0, 1.2], bend: [-0.35, -0.2, 0]}, right: {to: [1.85, 1.35, 1.2], bend: [0.3, -0.3, 0], hand: 'point', turn: -0.9}}} /></group>
      <group position={[1.25, 0.06, 1.3]} rotation={[0, -0.25, 0.05]} scale={0.66}><Sock at={[0, 0.28, 0]} /></group>
    </Below>,
  };
};

/** 3. Пульт в пыли щурится от света. */
const remy = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [name, what, year] = scene.lines, {nod, bob} = talk(c, 'remy'), lit = go(t, 0, 0.25), cough = ring(t, name.start, 26, 7);
  const face = faceAt(scene, 'remy', t, fps, [[0, 'special'], [what.start, 'tired'], [year.start, 'calm']], {look: t > year.start ? [0, -0.2] : undefined});
  const shade = t < what.start ? 1 : 1 - go(t, what.start, what.start + 0.4);
  return {
    ...DEEP, ambient: ['#a9adff', 0.75], fill: ['#ffe9a8', 2.6 * lit, [-2, 3, 5]], camera: [mix(0.8, -0.1, go(t, 0, end)), 2.3, mix(8.3, 7.0, go(t, 0, end))], look: [0, 1.95, 0], roll: cough * 0.03,
    node: <Below t={t} springs={[-1.75, 1.7]}>
      <mesh position={[0, 1.9, -1.9]}><circleGeometry args={[2.1, 56]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.28 * lit} depthWrite={false} toneMapped={false} /></mesh>
      <group position={[0, bob * 0.5, 0.2]} rotation={[0, 0, -0.05 + nod + cough * 0.06]} scale={0.72}>
        <Remote face={face} led={0.6 + 0.4 * Math.sin(t * 5)} limbs={{...REMY, right: {to: mix3([1.3, 1.15, 0.5], [0.95, 3.9, 0.95], shade), bend: [0.75, 0.1, 0.1], turn: shade * 1.2}}} />
      </group>
      {[-1.5, 1.55, -1.1].map((x, i) => <group key={x} position={[x, 0.2, 1 + i * 0.35]}>{[0, 1, 2].map((k) => <mesh key={k} position={[k * 0.2 - 0.2, (k % 2) * 0.12, 0]}><sphereGeometry args={[0.2, 14, 10]} /><meshStandardMaterial color="#a7a3c4" roughness={1} /></mesh>)}</group>)}
      <Burst t={t} from={name.start} at={[0, 2.7, 1]} color={['#c9c5dd', '#a7a3c4']} n={26} size={0.075} speed={0.9} seed="dust" />
      <Smoke t={t} at={[0, 0.2, -1]} color="#bdb8d6" power={0.5} n={7} spread={3.4} />
    </Below>,
  };
};

const DAYROOM = {sky: '#ffb7a0', ambient: ['#fff0e0', 1.4] as [string, number], sun: ['#fff0cf', 2.2, [4, 9, 7]] as [string, number, V3]};
/** 4. Кевин вывозит Реми на свет, и Фил в шоке: его же похоронили. */
const funeral = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [oh, had] = scene.lines, CUT = oh.start - 0.12;
  if (t < CUT) {
    const k = go(t, 0, CUT - 0.1, Easing.out(Easing.quad)), z = mix(0.85, 2.3, k); // пульт на спине выше сиденья, поэтому стартует уже перед диваном
    return {
      ...DAYROOM, camera: [mix(1.4, 0, k), 2.6, 12], look: [0, 1.4, 0], roll: Math.sin(t * 30) * 0.008,
      node: <><Living /><group position={[0, 0, -0.6]}><Sofa /></group>
        <group position={[0, 0, z]}>
          <group scale={0.62}><Vacuum face={still('joy')} spin={t * 14} limbs={{left: {to: [-1.86, 1.38, 1.62], bend: [-0.5, -0.3, 0], hand: 'grip'}, right: cheer(t).right}} /></group>
          <group position={[0, (TOP + 0.3) * 0.62, -0.02]} rotation={[0, 0, Math.sin(t * 9) * 0.05]} scale={0.5}><Remote face={still('special')} limbs={REMY} /></group>
          <group position={[-1.0, 0.42, 0.78]} rotation={[0, 0, 0.22]} scale={0.55}><Sock /></group>
        </group>
        <Smoke t={t * 1.6} at={[0, 0, z - 2]} color="#d9d3e6" power={0.5} n={8} spread={3.4} /></>,
    };
  }
  const T = t - CUT, {nod} = talk(c, 'phil'), hop = Math.max(0, Math.sin(clamp(T / 0.4) * Math.PI)) * 0.5, drama = t > had.start;
  return {
    ...DAYROOM, camera: [mix(-0.7, 0.3, go(t, CUT, end)), 2.3, mix(10.6, 9.6, go(t, CUT, end))], look: [0, 2.1, 0], roll: ring(T, 0, 24, 6) * 0.04,
    node: <><Living picture={false} window={false} />
      {/* портрет с траурной лентой, свечи */}
      <group position={[1.75, 3.15, -2.6]} rotation={[0, -0.1, 0]}>
        <Box size={[1.9, 2.3, 0.14]} radius={0.05} color="#2c2850" outline={LINE} />
        <Decal w={1.6} h={2.0} px={[480, 600]} at={[0, 0, 0.08]} draw={(x) => { x.fillStyle = '#e6e0f2'; x.fillRect(0, 0, 480, 600); x.fillStyle = '#a9a3d6'; x.strokeStyle = INK; x.lineWidth = 11; x.beginPath(); x.roundRect(95, 60, 290, 620, 50); x.fill(); x.stroke(); x.save(); x.translate(240, 230); x.scale(0.85, 0.85); drawFace(x, 'remy', still('joy')); x.restore(); x.fillStyle = INK; x.beginPath(); x.moveTo(300, 600); x.lineTo(480, 420); x.lineTo(480, 500); x.lineTo(380, 600); x.fill(); x.fillStyle = '#fff'; x.fillRect(0, 470, 300, 84); x.fillStyle = INK; x.font = '800 62px Rubik'; x.textAlign = 'center'; x.fillText('R.I.P.', 150, 535); }} />
      </group>
      <Box size={[3.4, 1.55, 1.1]} radius={0.08} color="#8a5a44" at={[1.8, 0.78, -2.6]} outline={LINE} />
      {[0.5, 3.0].map((x, i) => <group key={x} position={[x, 1.55, -2.3]}><Cylinder top={0.11} h={0.6} color="#fff6e0" at={[0, 0.3, 0]} /><mesh position={[0, 0.74 + Math.sin(t * 17 + i) * 0.015, 0]} scale={[0.7, 1.3, 0.7]}><sphereGeometry args={[0.1, 12, 10]} /><meshBasicMaterial color="#ffb02e" toneMapped={false} /></mesh></group>)}
      <group position={[-0.55, hop, 0.5]} rotation={[0, 0.12, nod + (drama ? 0.05 : 0)]} scale={0.84}>
        <Phone face={faceAt(scene, 'phil', t, fps, [[0, 'surprise'], [had.start, 'special']], {look: drama ? undefined : [0.2, 0.4]})} screen={{percent: 4, color: '#38c6c0'}} glow={0.3} limbs={{...(drama ? {left: {to: [-1.35, 1.9, 0.6], bend: [-0.3, -0.3, 0], turn: 0.5} as Arm, right: {to: [1.4, 1.75 + Math.sin(t * 15) * 0.1, 0.7], bend: [0.3, -0.3, 0], hand: 'point', turn: -1.1} as Arm} : arms([-0.72, 1.15, 0.9], [0.72, 1.15, 0.9])), feet: [[-0.35, 0.12, 0.1], [0.35, 0.12, 0.1]]}} />
      </group></>,
  };
};

/** 5. Тони произносил речь. */
const speech = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me] = scene.lines, {nod, bob} = talk(c, 'tony'), P = 0.06, hop = Math.sin(clamp((t - P) / 0.5) * Math.PI), bow = go(t, me.end - 0.25, me.end + 0.1);
  return {
    ...NIGHTISH, sky: '#f3b27a', ambient: ['#ffe9d6', 1.3], sun: ['#fff0cf', 1.6, [4, 9, 7]], fill: ['#ffd9a8', 1.4, [-3, 5, 6]], camera: [mix(0.7, -0.15, go(t, 0, end)), 4.1, mix(10, 9.2, go(t, 0, end))], look: [-0.1, 3.35, 0], roll: ring(t, P, 24, 6) * 0.025,
    node: <><Galley bare day={1} hour={9} pane={0.85} />
      <Box size={[4.4, 2.3, 1.9]} radius={0.08} color="#e8716a" at={[0, 1.15, 0.9]} /><Box size={[4.6, 0.24, 2.2]} radius={0.08} color="#fff4e0" at={[0, 2.42, 0.95]} outline={0.03} />
      <group position={[0, 2.54 + bob + hop * 0.1, 1.05]} rotation={[nod + bow * 0.16, 0, 0]} scale={0.8}>
        <Toaster face={faceAt(scene, 'tony', t, fps, [[0, 'surprise'], [me.start - 0.1, 'special']])} toast={0.5 + hop * 1.3} limbs={{left: {to: [-1.68, 0.8, 0.78], bend: [-0.2, -0.3, -0.1], hand: 'pinch'}, right: {to: mix3([1.5, 0.35, 0.8], [0.72, 0.5, 1.15], go(t, me.start - 0.2, me.start)), bend: [0.7, -0.2, 0.2]}}} />
        {/* листок с речью */}
        <group position={[-1.6, 1.5, 0.92]} rotation={[-0.08, 0.12, 0.08]}><Box size={[0.95, 1.2, 0.04]} radius={0.015} color="#fffdf4" outline={0.025} /><Decal w={0.9} h={1.15} px={[180, 230]} at={[0, 0, 0.03]} draw={(x) => { x.fillStyle = INK; x.font = '800 34px Rubik'; x.textAlign = 'center'; x.fillText('SPEECH', 90, 44); x.fillStyle = '#9a94b8'; for (let i = 0; i < 6; i++) x.fillRect(22, 66 + i * 25, i === 5 ? 70 : 136, 9); }} /></group>
      </group>
      <Burst t={t} from={P} at={[0, 4.5, 1.3]} color={['#d9984f', '#ffe2a8']} n={14} size={0.05} speed={0.7} /></>,
  };
};

/** 6. Суд идёт. Чей это носок? */
const court = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [open, whose] = scene.lines, CUT = whose.start - 0.16, {nod} = talk(c, 'frida');
  if (t < CUT) {
    const H = [0.22, 0.5], near = (h: number) => Math.exp(-Math.abs(t - h) * (t < h ? 15 : 10)), down = Math.max(...H.map(near)), hit = H.reduce((s, h) => s + ring(t, h, 26, 8), 0), hand: V3 = [mix(1.42, 1.32, down), mix(2.6, 2.2, down), 1.75], swing = mix(-1.5, 0, down);
    return {
      ...NIGHTISH, ambient: ['#d9ccff', 0.95], fill: ['#ffd9b0', 2.4, [-2, 5, 6]], camera: [mix(-0.4, 0.1, go(t, 0, CUT)), 3.5, mix(10.7, 10.2, go(t, 0, CUT))], look: [0.34, 2.95, 0], roll: hit * 0.02,
      node: <><Galley bare pane={0.85} />
        <group rotation={[nod * 0.4, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'special']], {look: [0, 0.3]})} left={HIPS(1.75, 1.75).left} right={{to: hand, bend: [0.5, -0.1, 0.1], hand: 'fist', turn: swing}} /></group>
        <group position={[hand[0], hand[1], hand[2] + 0.2]} rotation={[0, 0, swing]} scale={0.78}><Mallet /></group>
        <Box size={[3.6, 1.45, 1.2]} radius={0.08} color="#a8683c" at={[0, 0.72, 2.25]} outline={LINE} /><Box size={[3.9, 0.2, 1.45]} radius={0.07} color="#c98a55" at={[0, 1.5, 2.25]} outline={LINE} /><Cylinder top={0.5} h={0.16} color="#7d4a2c" at={[0.45, 1.68, 2.1]} />
        {H.map((h) => <Burst key={h} t={t} from={h} at={[0.45, 1.8, 2.6]} color={['#fff', '#ffd23f']} n={10} size={0.06} speed={0.7} seed={`c${h}`} />)}</>,
    };
  }
  const lit = go(t, CUT, CUT + 0.2), k = go(t, CUT, end);
  return {
    ...NIGHTISH, ambient: ['#b9b6ff', 0.7], camera: [mix(0.9, 0.1, k), mix(3.3, 3.0, k), mix(13.4, 12.4, k)], look: [0, 2.3, 0],
    node: <><Hall t={t} mood="sarcasm" look={[0, 1]} />
      <group rotation={[nod * 0.4, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'special']], {look: [0.05, 0.8]})} door={lit * 0.62} inside={<Chill />} {...HIPS(1.75, 1.75)} /></group>
      <Evidence t={t} power={lit} />
      <group position={[-1.7, 0, 2.5]} rotation={[0, 0.3, 0]} scale={0.35}><Remote face={still('tired', {look: [0.8, 0.5]})} limbs={REMY} dust={0.6} /></group>
      <group position={[1.9, 0.05, 1.5]} rotation={[0, -0.4, 0]} scale={0.42}><Vacuum face={still('surprise', {look: [-0.6, 0.6]})} limbs={arms([-1.6, 0.6, 0.9], [1.6, 0.6, 0.9])} /></group></>,
  };
};

const NOIR = {sky: '#170f28', ambient: ['#b39cff', 0.7] as [string, number], sun: ['#ffe2a8', 0.45, [0.5, 2.6, 9]] as [string, number, V3]};
const innocentArms = (t: number): {left: Arm; right: Arm} => ({left: {to: [-2.1, 2.3 + Math.sin(t * 5) * 0.05, 0.7], bend: [-0.15, -0.4, 0], turn: 0.9}, right: {to: [2.1, 2.3 + Math.sin(t * 5) * 0.05, 0.7], bend: [0.15, -0.4, 0], turn: -0.9}});
const Bath = ({children, washer, hat = -0.06, blinds = 0.5, shift = 0}: {children?: ReactNode; washer: ReactNode; hat?: number; blinds?: number; shift?: number}) => <><Laundry blinds={blinds} /><group position={[shift, 0, 0]} scale={0.66}>{washer}</group>{children}</>;

/** 7. Какой носок? */
const what = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [sock] = scene.lines, {nod} = talk(c, 'wanda'), up = go(t, sock.start - 0.2, sock.start + 0.05), swing = Math.sin(t * 2.6) * 0.16;
  return {
    ...NOIR, fill: ['#ffe08a', 3.2, [swing * 4, 5, 4]], camera: [mix(-0.6, 0.1, go(t, 0, end)), 2.4, mix(8.9, 8.0, go(t, 0, end))], look: [0, 2.05, 0],
    node: <Bath washer={<group rotation={[nod * 0.5, 0, 0]}><Washer face={faceAt(scene, 'wanda', t, fps, [[0, 'calm'], [sock.start - 0.1, 'special']])} spin={t * 1.5} load={3} limbs={up > 0.5 ? innocentArms(t) : HIPS(1.9, 1.1)}><Hat tilt={-0.06} /></Washer></group>} />,
  };
};

/** 8. Все молча смотрят на носок. Этот носок. */
const that = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [it] = scene.lines, {nod} = talk(c, 'frida'), k = go(t, 0, it.start), up = go(t, it.start - 0.3, it.start - 0.05);
  const eyes: [number, number] = [0, 1.1];
  return {
    ...NIGHTISH, ambient: ['#b9b6ff', 0.75], camera: [0, mix(3.1, 2.9, k), mix(13.2, 11.2, k)], look: [0, mix(2.4, 2.25, k), 0],
    node: <><Hall t={t} mood="sarcasm" look={eyes} />
      <group rotation={[nod * 0.4, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'sarcasm']], {look: up > 0.5 ? [0, 0.1] : eyes})} left={HIPS(1.75, 1.75).left} right={{to: mix3([1.75, 1.75, 0.7], [0.95, 1.35, 2.0], up), bend: [0.6, -0.1, 0.2], hand: up > 0.5 ? 'point' : 'fist', turn: up * 2.6}} /></group>
      <Evidence t={t} />
      <group position={[-1.6, 0, 2.5]} rotation={[0, 0.3, 0]} scale={0.35}><Remote face={still('tired', {look: [0.8, 0.9]})} limbs={REMY} dust={0.6} /></group>
      <group position={[1.75, 0.05, 1.5]} rotation={[0, -0.4, 0]} scale={0.42}><Vacuum face={still('calm', {look: [-0.7, 0.9]})} limbs={arms([-1.6, 0.6, 0.9], [1.6, 0.6, 0.9])} /></group></>,
  };
};

/** 9. Он пульт! Он год дышал пылью! */
const drunk = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [he, year] = scene.lines, {nod} = talk(c, 'wanda'), jolt = ring(t, 0.06, 30, 6), shake = Math.sin(t * 55) * 0.025;
  return {
    ...NOIR, ambient: ['#cbb2ff', 0.9], fill: ['#ffb08a', 3, [0, 4.5, 4]], camera: [mix(0.5, -0.2, go(t, 0, end)), 2.3, mix(9.0, 7.8, go(t, 0, end))], look: [0, 2.05, 0], roll: jolt * 0.05 + Math.sin(t * 31) * 0.006,
    node: <Bath shift={shake} washer={<group position={[0, Math.abs(jolt) * 0.4, 0]} rotation={[nod, 0, shake]}><Washer face={faceAt(scene, 'wanda', t, fps, [[0, 'fear']], {look: t < year.start ? [-0.7, 0] : [Math.sin(t * 9) * 0.7, 0]})} spin={t * 13} load={4} limbs={{left: {to: [-1.9, 2.2 + Math.sin(t * 19) * 0.15, 1.1], bend: [-0.3, -0.3, 0], hand: 'point', turn: 1.1}, right: {to: [2.0, 2.4 + Math.cos(t * 19) * 0.2, 0.7], bend: [0.25, -0.35, 0]}}}><Hat tilt={-0.06 + jolt * 0.25} /></Washer></group>}>
      {[0, 1, 2].map((i) => { const l = (t * 1.1 + i / 3) % 1; return <Icon key={i} name="sweat" color="#8fe3ff" at={[(i % 2 ? 1.25 : -1.25) * (1 + l * 0.35), 2.7 + Math.sin(l * 3.1) * 0.45, 1]} size={0.3} opacity={1 - l} turn={i % 2 ? -0.5 : 0.5} />; })}
    </Bath>,
  };
};

const remyCourt = (c: Context, node: ReactNode, push: number): Staged => ({
  ...NIGHTISH, ambient: ['#b9b6ff', 0.75], fill: ['#ffe9c8', 1.8, [-2, 4, 6]], camera: [mix(0.5, 0, push), 2.6, mix(9.8, 8.5, push)], look: [0, 2.05, 0],
  node: <><Galley bare pane={0.85} /><Beam from={[0.3, 7.5, 0]} at={[0, 0, 1]} r={1.5} power={0.8} />{node}</>,
});
/** 10. Я знаю, кто его взял. Это был... */
const know = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [me, was] = scene.lines, {nod, bob} = talk(c, 'remy'), lean = go(t, was.start - 0.25, end);
  return remyCourt(c, <group position={[0, bob * 0.5, 1]} rotation={[lean * 0.08, 0, nod]} scale={0.76}><Remote face={faceAt(scene, 'remy', t, fps, [[0, 'calm']], {look: [0, 0]})} dust={0.7} led={1} limbs={{...REMY, right: {to: mix3([1.3, 1.15, 0.5], [1.35, 2.5, 1.1], go(t, me.start - 0.1, me.start + 0.2)), bend: [0.45, -0.2, 0.1], hand: 'point'}}} /></group>, go(t, 0, end));
};

/** Значок пустой батарейки над головой. */
const Empty = ({t, at, k}: {t: number; at: V3; k: number}) => <Decal w={1.1} h={0.62} px={[220, 124]} at={at} opacity={Math.sin(t * 12) > -0.3 ? 1 : 0.15} draw={(x) => { x.lineWidth = 12; x.strokeStyle = INK; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(10, 16, 176, 92, 20); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(190, 44, 18, 36); x.fillStyle = '#ff3b4e'; x.fillRect(26, 32, mix(70, 14, k), 60); }} />;
/** 11. Батарейка садится посреди признания. */
const fade = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [it] = scene.lines, k = go(t, it.start, it.end, Easing.linear), gone = go(t, it.end - 0.15, it.end + 0.2), droop = Math.pow(k, 1.6);
  const face = {...faceAt(scene, 'remy', t, fps, [[0, 'calm'], [it.start + 0.2, 'tired']], {look: [0, mix(0, 0.9, k)], blink: Math.max(gone, droop * 0.35)})};
  const s = remyCourt(c, <>
    <group position={[0, 0, 1]} rotation={[droop * 0.14, 0, droop * 0.1]} scale={0.76}><Remote face={face} dust={0.7} led={flicker(t, k) * (1 - gone)} off={gone} limbs={{...REMY, right: {to: mix3([1.35, 2.5, 1.1], [1.15, 0.75, 0.5], droop), bend: [0.4, -0.15, 0.1], hand: droop < 0.5 ? 'point' : 'fist'}}} /></group>
    <Empty t={t} at={[1.35, 4.15, 1]} k={k} /></>, 1);
  return {...s, ambient: ['#b9b6ff', mix(0.75, 0.5, k)], fill: ['#ffe9c8', mix(1.8, 0.9, k), [-2, 4, 6]], camera: [0, 2.6, mix(8.5, 7.9, k)], roll: droop * 0.03};
};

/** 12. Тишина, грохот, и Стив орёт. */
const dead = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [he] = scene.lines, CUT = he.start - 0.1, FALL = 0.36;
  if (t < CUT) {
    const k = go(t, 0.05, FALL, Easing.in(Easing.quad));
    return {...NIGHTISH, ambient: ['#b9b6ff', 0.55], camera: [0, 3.4, 11], look: [0, 2.3, 0], roll: ring(t, FALL, 30, 8) * 0.04, node: <><Galley bare pane={0.85} /><Beam from={[0.3, 7.5, 0]} at={[0, 0, 1]} r={1.7} power={0.8} /><group position={[mix(0, 1.35, k), mix(0, 0.62, k), 1]} rotation={[0, 0, k * 1.57]} scale={0.66}><Remote face={ASLEEP} off={1} led={0} dust={0.7} limbs={REMY} /></group><Burst t={t} from={FALL} at={[0, 0.3, 1.8]} color={['#c9c5dd', '#a7a3c4']} n={18} size={0.07} speed={0.8} /></>};
  }
  const lamp = 0.5 + 0.5 * Math.sin(t * 20), T = t - CUT;
  return {
    sky: '#ff6a5a', ambient: ['#ffd0c0', 1.2], sun: ['#fff0dc', 1.3, [0, 4, 9]], fill: ['#ff3b4e', 2 + lamp * 4, [0, 3, 5]], camera: [0, 0.1, mix(7.6, 6.4, go(t, CUT, end))], look: [0, -0.15, 0], roll: Math.sin(t * 41) * 0.03,
    node: <><Rays t={t * 2} colors={['#e8434a', '#ff7a5f']} /><Waves t={t} at={[0, 0, -0.6]} /><group position={[Math.sin(t * 60) * 0.04, 0, 0]} scale={1 + ring(T, 0, 20, 6) * 0.12}><Detector face={{...faceAt(scene, 'steve', t, fps, [[0, 'special']]), blink: 0}} lit={lamp} limbs={panic(t)} /></group></>,
    over: <Shout t={t} at={he.start} lines={["HE'S", 'DEAD!']} top={50} size={150} />,
  };
};

const sitting = (t: number): {left: Arm; right: Arm} => ({left: {to: [-1.85, 0.25, 1.4], bend: [-0.35, 0.3, 0], hand: 'fist'}, right: {to: [1.85, 0.25 + Math.abs(Math.sin(t * 4)) * 0.05, 1.4], bend: [0.35, 0.3, 0], hand: 'fist'}});
/** 13. Уолтер не впечатлён. */
const battery = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [its] = scene.lines, {nod, bob} = talk(c, 'walter');
  return {
    sky: '#141a48', ambient: ['#aeb2ff', 0.7], sun: ['#c9d2ff', 0.7, [-4, 8, 7]], fill: ['#ffc07a', 3.2, [0, 1.5, 4.5]], camera: [mix(0.5, 0, go(t, 0, end)), 2.1, mix(8.0, 7.0, go(t, 0, end))], look: [0, 1.75, 0],
    node: <><Desk /><group position={[0, bob * 0.3, 0.2]} rotation={[0, 0, nod * 0.3]} scale={0.8}><Laptop face={faceAt(scene, 'walter', t, fps, [[0, 'tired']], {look: t < its.start ? [0.6, 0] : [0, 0]})} faceScale={0.95} faceAtY={230} limbs={sitting(t)} /></group></>,
  };
};

/** 14. Ванда медленно улыбается. */
const smile = (c: Context): Staged => {
  const {t, end} = c, k = go(t, 0.45, 1.5), face: FaceState = {from: 'calm', to: 'sarcasm', k, mouth: 'X', before: 'X', blink: 1 - clamp(Math.abs(t - 0.35) / 0.09), look: [mix(-0.7, 0, k), 0]};
  return {
    ...NOIR, ambient: ['#b39cff', mix(0.6, 0.35, k)], fill: ['#ffb36a', 2.4, [-2.5, 3.5, 4]], camera: [mix(0.4, 0, go(t, 0, end)), 2.35, mix(8.6, 5.9, go(t, 0, end))], look: [0, mix(2.1, 2.15, k), 0],
    node: <Bath blinds={0.7} washer={<Washer face={face} spin={t * 0.8} load={3} limbs={HIPS(1.9, 1.1)}><Hat tilt={-0.06 - k * 0.1} /></Washer>} />,
  };
};

/** Кевин у погасшего Реми. */
const beside = (c: Context, face: FaceState, limbs: {left: Arm; right: Arm}, k: number): Staged => {
  const {t} = c, {nod, bob} = talk(c, 'kevin');
  return {
    ...NIGHTISH, ambient: ['#c4c0ff', 0.85], fill: ['#ffe0b8', 2, [-2, 4, 6]], camera: [mix(-0.5, 0.1, k), 3.2, mix(10.2, 9.2, k)], look: [0, 1.75, 0],
    node: <><Galley bare pane={0.85} /><Beam from={[0.3, 7.5, 0]} at={[0, 0, 1.4]} r={2} power={0.6} />
      <group position={[-0.62, 0.08 + bob, 0.9]} rotation={[nod * 0.5, 0.12, 0]} scale={0.6}><Vacuum face={face} light="#8ff4ff" spin={t * 2} limbs={limbs} /></group>
      <group position={[1.12, 0.02, 1.0]} rotation={[-0.08, -0.15, 0.13]} scale={0.62}><Remote face={ASLEEP} off={1} led={0} dust={0.6} limbs={{}} /></group></>,
  };
};
/** 16. Напоминание для второй части. */
const recap = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [died, need] = scene.lines, point = t < need.start - 0.05;
  return beside(c, faceAt(scene, 'kevin', t, fps, [[0, 'fear']], {look: point && t > inside(died, 0.3) ? [0.8, 0.1] : [0, 0]}), point ? {left: {to: [-1.75, 1.4, 0.9], bend: [-0.3, -0.3, 0]}, right: {to: [1.95, 1.5, 1.1], bend: [0.25, -0.3, 0.1], hand: 'point', turn: -1.2}} : cheer(t), go(t, 0, end));
};
/** 17. Стык для цельной серии: Кевин не сдаётся. */
const bridge = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [then] = scene.lines, up = go(t, then.start - 0.1, then.start + 0.2, Easing.out(Easing.back(2)));
  return beside(c, faceAt(scene, 'kevin', t, fps, [[0, 'sad'], [then.start - 0.15, 'calm'], [then.end - 0.1, 'joy']], {look: t < then.start - 0.15 ? [0.8, 0.1] : [0, 0]}), {left: HIPS(1.75, 0.6).left, right: {to: mix3([1.7, 0.6, 0.8], [1.75, 2.15, 0.8], up), bend: [0.35, -0.3, 0], hand: up > 0.5 ? 'point' : 'fist'}}, go(t, 0, end));
};

/** 18. Только не мои! */
const steve = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [not, panicking] = scene.lines, hug = t < panicking.start - 0.05, shake = Math.sin(t * 50) * 0.03 * (t > not.start - 0.2 ? 1 : 0), lit = go(t, 0.06, 0.16);
  return {
    sky: '#1c1f52', ambient: ['#a9a6ff', 0.75], sun: ['#dfe3ff', 0.9, [0, 3, 9]], fill: ['#e4f8ff', 3 * lit, [0, 2, 5]], camera: [mix(-0.5, 0.1, go(t, 0, end)), 0, mix(8.8, 7.5, go(t, 0, end))], look: [0, -0.15, 0], roll: shake * 0.4,
    node: <><mesh position={[0, 0, -1.6]}><planeGeometry args={[34, 24]} /><meshStandardMaterial color="#5b6fc4" roughness={1} /></mesh>
      <mesh position={[0, 0, -1.5]}><circleGeometry args={[2.35, 56]} /><meshBasicMaterial color="#dff6ff" transparent opacity={0.34 * lit} toneMapped={false} /></mesh>
      <group position={[shake, 0, 0]} scale={0.95}><Detector face={{...faceAt(scene, 'steve', t, fps, [[0, 'surprise'], [not.start - 0.15, 'fear'], [panicking.start, 'special']], {look: t < not.start - 0.15 ? [Math.sin(t * 16) * 0.8, 0.4] : undefined}), blink: 0}} lit={0.4 + 0.6 * lit} limbs={hug && t > not.start - 0.2 ? {left: {to: [0.35, -0.95, 0.95], bend: [-0.75, -0.25, 0.4]}, right: {to: [-0.35, -1.1, 1.0], bend: [0.75, -0.25, 0.4]}} : panic(t)} /></group>
      {[0, 1].map((i) => { const l = (t * 1.3 + i / 2) % 1; return <Icon key={i} name="sweat" color="#8fe3ff" at={[(i ? 1.35 : -1.35) * (1 + l * 0.2), 0.95 + Math.sin(l * 3.1) * 0.35, 0.7]} size={0.32} opacity={1 - l} turn={i ? -0.5 : 0.5} />; })}</>,
  };
};

const DIM = {...NIGHTISH, ambient: ['#b0acff', 0.6] as [string, number], sun: ['#a9b8ff', 0.6, [3, 7, 8]] as [string, number, V3]};
/** 19. Белла отдаёт свои батарейки. */
const bella = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [take, tell, love] = scene.lines, {nod} = talk(c, 'bella'), step = go(t, 0.35, 1.15), proud = go(t, tell.start - 0.2, tell.start + 0.2), walk = t > 0.35 && t < 1.15 ? 1 : 0;
  const pair = mix3([1.55, 1.2, 0.8], [1.25, 1.35, 1.5], go(t, take.start - 0.25, take.start + 0.1));
  return {
    ...DIM, fill: ['#ffe0b0', 2.2 * step, [0, 4, 6]], camera: [0, 2.7, mix(10.4, 9.1, go(t, 0, end))], look: [0.1, 1.95, 0],
    node: <><Galley bare pane={0.85} /><Beam from={[0, 8, 0]} at={[0, 0, 1.2]} r={1.7} power={step} />
      <group position={[0, Math.abs(Math.sin(t * 9)) * 0.08 * walk, mix(-0.3, 1.2, step)]} rotation={[0, 0, nod * 0.5]} scale={0.86}>
        <Alarm face={faceAt(scene, 'bella', t, fps, [[0, 'sad'], [tell.start - 0.15, 'calm']], {look: proud > 0.5 && t < love.start ? [0.5, -0.8] : undefined})} t={t} time={11.2} limbs={{left: {to: mix3([-1.55, 1.1, 0.5], [-0.35, 0.62, 0.95], proud), bend: [-0.6, -0.2, 0.2], turn: -proud}, right: {to: pair, bend: [0.4, -0.1, 0.2], hand: 'grip'}, feet: [[-0.5, 0.12 + Math.max(0, Math.sin(t * 9)) * 0.2 * walk, 0.1], [0.5, 0.12 + Math.max(0, -Math.sin(t * 9)) * 0.2 * walk, 0.1]]}} />
        {/* две батарейки в ладони */}
        {[-0.13, 0.13].map((x) => <group key={x} position={[pair[0] + x, pair[1] + 0.3, pair[2] + 0.03]}><Cylinder top={0.11} h={0.44} color="#2c2850" at={[0, 0, 0]} /><Cylinder top={0.113} h={0.15} color="#ffb02e" at={[0, 0.16, 0]} /><Cylinder top={0.045} h={0.07} color="#e6e9f5" at={[0, 0.265, 0]} /><mesh><cylinderGeometry args={[0.14, 0.14, 0.5, 20]} /><meshBasicMaterial color={INK} side={1} /></mesh></group>)}
      </group>
      {t > love.start && <Rising t={t} from={love.start} at={[0, 3.3, 1.6]} name="heart" color="#ff5d93" n={4} size={0.4} spread={1.8} />}</>,
  };
};

/** 20. Белла гаснет, Реми вспыхивает: это хозяин! */
const human = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [the, drop] = scene.lines, ON = the.start - 0.42, CUT = drop.start - 0.1;
  if (t < ON) {
    const off = go(t, 0.35, 0.95);
    return {
      ...DIM, ambient: ['#b0acff', mix(0.6, 0.35, off)], fill: ['#ffe0b0', mix(2, 0.3, off), [0, 4, 6]], camera: [0, 2.5, 8.6], look: [0, 1.95, 0],
      node: <><Galley bare pane={0.85} /><Beam from={[0, 8, 0]} at={[0, 0, 1.2]} r={1.7} power={1 - off * 0.6} /><group position={[0, 0, 1.2]} rotation={[off * 0.06, 0, off * 0.05]} scale={0.86}><Alarm face={still('calm', {blink: off})} t={0} time={11.2} limbs={{left: {to: [-1.45, 0.75, 0.4], bend: [-0.2, 0, 0], hand: 'fist'}, right: {to: [1.45, 0.75, 0.4], bend: [0.2, 0, 0], hand: 'fist'}, feet: [[-0.5, 0.12, 0.1], [0.5, 0.12, 0.1]]}} /></group></>,
    };
  }
  if (t < CUT) {
    const T = t - ON, {nod} = talk(c, 'remy');
    return {
      sky: '#ffcf5a', ambient: ['#fff0e0', 1.3], sun: ['#fff4e0', 1.3, [0, 3, 9]], camera: [0, 2.1, mix(8.4, 7.2, go(t, ON, CUT))], look: [0, 1.95, 0], roll: ring(T, 0, 26, 6) * 0.05,
      node: <><group position={[0, 2, 0]}><Rays t={t * 2} colors={['#ffb02e', '#ffd978']} /></group><group position={[0, Math.sin(clamp(T / 0.35) * Math.PI) * 0.45, 0]} rotation={[0, 0, nod]} scale={0.78}><Remote face={{...faceAt(scene, 'remy', t, fps, [[0, 'surprise']]), blink: 0}} dust={Math.max(0, 1 - T * 3)} led={1} limbs={{...REMY, left: {to: [-1.55, 3.0, 0.5], bend: [-0.3, -0.3, 0], turn: 0.3}, right: {to: [1.55, 3.0, 0.5], bend: [0.3, -0.3, 0], turn: -0.3}}} /></group><Burst t={t} from={ON} at={[0, 2.4, -0.7]} color={['#c9c5dd', '#fff', '#a7a3c4']} n={26} size={0.08} /></>,
    };
  }
  // воспоминание: хозяин идёт мимо дивана и роняет носок
  const T = t - CUT, fall = clamp((T - 0.3) / 0.5), land = CUT + 0.8, x = mix(-1.3, 1.9, clamp(T / (end - CUT)));
  return {
    sky: '#8c7bb8', ambient: ['#e9d8ff', 1.05], sun: ['#ffe9c8', 1.2, [4, 9, 7]], camera: [0.2, 2.3, 12.6], look: [0.1, 1.75, 0], roll: ring(t, land, 24, 7) * 0.015,
    node: <><Living picture={false} /><group position={[0, 0, -1.2]}><Sofa /></group><group position={[x, 0, 0.9]} rotation={[0, 1.57, 0]} scale={0.72}><Legs walk={T * 7} /></group>
      <group position={[-0.5, mix(4.4, 0.24, fall * fall) + Math.abs(ring(t, land, 14, 7)) * 0.3, 2.5]} rotation={[0, 0, (1 - fall) * 2.5]} scale={0.8}><Sock /></group>
      <Burst t={t} from={land} at={[-0.4, 0.02, 2.2]} color="#fff" n={8} size={0.05} speed={0.5} /></>,
    over: <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 42%, rgba(255,246,225,.85) 88%)'}} />,
  };
};

/** 21. Невиновна! */
const innocent = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [ha] = scene.lines, {nod} = talk(c, 'wanda'), hop = Math.abs(Math.sin(t * 7)) * 0.22 * (t > ha.start - 0.15 ? 1 : 0);
  return {
    sky: '#c78fd6', ambient: ['#ffe9ff', 1.25], sun: ['#fff0dc', 1.0, [0.5, 3.4, 9]], fill: ['#ffd9f0', 1.4, [-2, 4, 5]], camera: [Math.sin(t * 2) * 0.25, 2.3, mix(9.2, 8.3, go(t, 0, end))], look: [0, 2.05, 0], roll: Math.sin(t * 7) * 0.02,
    node: <><Laundry blinds={0} warm={1} /><group position={[0, hop, 0]} rotation={[nod, 0, Math.sin(t * 7) * 0.05]} scale={0.66}><Washer face={faceAt(scene, 'wanda', t, fps, [[0, 'tired'], [ha.start - 0.2, 'joy']])} spin={t * 9} load={5} limbs={{left: {to: [-2.1, 3.3 + Math.sin(t * 13) * 0.12, 0.7], bend: [-0.3, -0.4, 0], turn: 0.3}, right: {to: [2.1, 3.3 + Math.cos(t * 13) * 0.12, 0.7], bend: [0.3, -0.4, 0], turn: -0.3}}}><Hat tilt={-0.1 + Math.sin(t * 7) * 0.08} /></Washer></group>
      {Array.from({length: 16}, (_, i) => { const l = (t * 0.45 + random(`ib${i}`)) % 1; return <mesh key={i} position={[(random(`ix${i}`) - 0.5) * 4.6 + Math.sin(l * 6 + i) * 0.15, 0.4 + l * 4.4, 1.1 + random(`iz${i}`)]} scale={0.09 + random(`is${i}`) * 0.12}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#fff" transparent opacity={0.55 * Math.sin(l * 3.1)} roughness={0.1} /></mesh>; })}</>,
  };
};

/** 22. Тогда почему ты сказала «положи назад»? */
const why = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [then, put] = scene.lines, {nod} = talk(c, 'frida'), k = go(t, 0, end);
  return {
    ...DIM, ambient: ['#c9c0ff', 0.75], fill: ['#ffd9b0', 2.2, [-3, 4, 6]], camera: [mix(0.7, 0, k), 3.4, mix(10.8, 9.0, k)], look: [0, 3.2, 0], roll: mix(0.03, 0, k),
    node: <><Galley bare pane={0.85} /><group rotation={[nod * 0.4, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'calm'], [then.start - 0.3, 'special']], {look: [0, 0]})} left={{to: [0.35, 2.05, 1.5], bend: [-0.9, -0.2, 0.5], hand: 'fist'}} right={{to: [-0.35, 1.8, 1.5], bend: [0.9, -0.2, 0.5], hand: 'fist'}} /></group></>,
    over: t > put.start - 0.04 ? <Shout t={t} at={put.start - 0.04} lines={['“PUT', 'THAT BACK”']} top={110} size={112} /> : undefined,
  };
};

/** 23. Долгая пауза, капает вода. */
const eleven = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [because] = scene.lines, DROPS = [0.35, 1.05, 1.75], k = go(t, 0, because.start, Easing.linear), talkNow = t > because.start - 0.1;
  return {
    ...NOIR, ambient: ['#b39cff', 0.75], fill: ['#ffe08a', 2.4, [0, 4.5, 4]], camera: [0, 2.35, mix(9.2, 7.9, k)], look: [0, mix(1.95, 2.1, k), 0],
    node: <Bath blinds={0.35} washer={<Washer face={faceAt(scene, 'wanda', t, fps, [[0, 'fear']], {look: talkNow ? [-0.6, 0.6] : t < 0.9 ? [-0.9, 0] : t < 1.6 ? [0.9, 0] : [0, 0.2]})} spin={0.6} load={3} limbs={{left: {to: [-0.5, 0.35, 1.9], bend: [-0.8, 0.1, 0.3], hand: 'fist'}, right: {to: [0.5, 0.35, 1.9], bend: [0.8, 0.1, 0.3], hand: 'fist'}}}><Hat tilt={-0.06} /></Washer>}>
      {DROPS.map((d) => { const l = (t - d) / 0.32; return l > 0 && l < 1 && <Blob key={d} at={[0.35, mix(0.38, 0.03, l * l), 1.15]} scale={[0.05, 0.075, 0.05]} color="#8fe3ff" />; })}
      {DROPS.map((d) => { const l = (t - d - 0.32) / 0.5; return l > 0 && l < 1 && <mesh key={d} position={[0.35, 0.02, 1.15]} rotation={[-Math.PI / 2, 0, 0]} scale={0.1 + l * 0.35}><ringGeometry args={[0.8, 1, 32]} /><meshBasicMaterial color="#8fe3ff" transparent opacity={1 - l} toneMapped={false} /></mesh>; })}
    </Bath>,
  };
};

const TONES: [string, string, string][] = [['#4aa8ff', '#fff', '#2c5a8c'], ['#39c98a', '#ffd23f', '#e6fff2'], ['#7a5cff', '#ff8f6b', '#d9ccff'], ['#ffb02e', '#e0315c', '#fff6e0'], ['#f3eefc', '#7a5cff', '#ff8f6b'], ['#ff8fb8', '#fff', '#b5173a'], ['#2c2850', '#39c98a', '#8f8ba6'], ['#ff6b4a', '#ffd23f', '#fff'], ['#6fd3e8', '#2c2850', '#fff'], ['#c9e265', '#ff5d93', '#fff'], ['#a8683c', '#ffe2a8', '#fff4e0']];
/** 24. Носки застряли в резинке: одиннадцать штук. */
const seal = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [they, shame] = scene.lines, {nod} = talk(c, 'wanda'), OUT = they.start + 0.25, bend = go(t, they.start - 0.45, they.start) * (1 + Math.sin(t * 24) * 0.06), at = (i: number) => OUT + i * 0.15;
  const S = 0.72, FLOOR = 0.1;
  return {
    ...NOIR, ambient: ['#cbb2ff', 0.95], fill: ['#ffe0b0', 2.6, [0, 4, 5]], camera: [0, 2.2, mix(8.2, 9.0, go(t, they.start, shame.start))], look: [0, 1.75, 0],
    node: <><Laundry blinds={0.35} /><group rotation={[nod * 0.3, 0, 0]} scale={S}>
      <Washer face={faceAt(scene, 'wanda', t, fps, [[0, 'sad']], {look: t < shame.start ? [0, 1] : [0.2, 0.5]})} open={go(t, 0.05, 0.4) * 1.05} load={2} spin={0.4} limbs={t > shame.start - 0.2 ? {left: {to: [-0.95, 2.95, 1.45], bend: [-0.75, 0.1, 0.3]}, right: {to: [1.75, 0.8, 0.7], bend: [0.4, 0, 0]}} : {left: {to: [-1.75, 0.7, 0.7], bend: [-0.4, 0, 0]}, right: {to: [0.95, 0.75, 1.7], bend: [0.7, -0.1, 0.3], hand: 'point', turn: 1.0}}}
        peek={<group>{/* резиновый уплотнитель с отогнутой губой */}
          <mesh position={[0, 0, 0.14]}><torusGeometry args={[0.72, 0.1, 14, 48]} /><meshStandardMaterial color="#7d7896" roughness={0.9} /></mesh>
          <mesh position={[0, -0.05 * bend, 0.24]} scale={[1, 1 + bend * 0.1, 1]} rotation={[bend * 0.22, 0, 0]}><torusGeometry args={[0.66, 0.075, 14, 48]} /><meshStandardMaterial color="#9a95b5" roughness={0.9} /></mesh></group>}><Hat tilt={-0.16} /></Washer></group>
      {TONES.map((tone, i) => { const l = clamp((t - at(i)) / 0.5); if (l <= 0) return null; const a = random(`sa${i}`) - 0.5, to: V3 = [(i % 5 - 2) * 0.62 + a * 0.3, FLOOR + Math.floor(i / 5) * 0.2, 2.0 + (i % 3) * 0.3]; return <group key={i} position={[mix(a * 0.7, to[0], l), mix(0.4, to[1], l) + Math.sin(l * Math.PI) * 0.75, mix(1.2, to[2], l)]} rotation={[-1.2 * l, 0, mix(0, (random(`sr${i}`) - 0.5) * 5, l)]} scale={mix(0.3, 0.6, l)}><Sock tone={tone} /></group>; })}</>,
  };
};

/** 25. Ничего. Я ем волосы. */
const hair = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [okay, eat] = scene.lines, {nod, bob} = talk(c, 'kevin'), come = go(t, 0, okay.start), proud = go(t, eat.start - 0.15, eat.start + 0.1);
  return {
    ...NOIR, ambient: ['#dcc8ff', 1.0], fill: ['#ffe0b0', 2.4, [0, 4, 6]], camera: [mix(0.5, 0.05, go(t, 0, end)), 2.3, mix(10.6, 9.9, go(t, 0, end))], look: [0, 1.75, 0],
    node: <><Laundry blinds={0.35} /><group position={[-0.85, 0, -0.7]} rotation={[0, 0.18, 0]} scale={0.62}><Washer face={faceAt(scene, 'wanda', t, fps, [[0, 'sad'], [eat.start + 0.3, 'surprise'], [eat.end, 'calm']], {look: [0.7, 0.8]})} load={2} spin={0.4} limbs={{left: HIPS(1.75, 0.8).left, right: {to: [0.95, 2.95, 1.45], bend: [0.75, 0.1, 0.3]}}}><Hat tilt={-0.12} /></Washer></group>
      <group position={[mix(3.4, 0.6, come), 0.06 + bob, 1.35]} rotation={[nod * 0.5, -0.12 + Math.sin(t * 9) * 0.02, 0]} scale={0.56}>
        <Vacuum face={faceAt(scene, 'kevin', t, fps, [[0, 'calm'], [okay.start, 'joy']], {look: t < eat.start - 0.1 ? [-0.6, -0.5] : [0, 0]})} spin={come < 1 ? t * 12 : 0} limbs={{left: {to: mix3([-1.9, 1.3, 0.9], [-1.7, 0.7, 0.9], proud), bend: [-0.3, -0.3, 0]}, right: {to: mix3([1.7, 0.5, 0.9], [1.35, 2.5, 1.35], proud), bend: [0.5, -0.2, 0.1], hand: proud > 0.4 ? 'grip' : 'open'}}} />
        {/* клок волос */}
        {proud > 0.4 && Array.from({length: 14}, (_, i) => <Tube key={i} points={[0, 1, 2, 3, 4].map((k): V3 => [1.35 + Math.sin(k * 1.5 + i * 1.9) * (0.12 + k * 0.07), 2.75 + k * 0.14 + Math.cos(i * 2.3 + k) * 0.1, 1.4 + (i % 3) * 0.06])} radius={0.026} color={i % 3 ? '#8a5230' : '#5d3422'} outline={0.01} />)}
      </group>
      {TONES.slice(0, 6).map((tone, i) => <group key={i} position={[-1.9 + i * 0.42, 0.1, 1.9 + (i % 2) * 0.25]} rotation={[-1.2, 0, i * 1.7]} scale={0.5}><Sock tone={tone} /></group>)}
      <Rising t={t} from={eat.end - 0.1} at={[0.2, 2.1, 1.6]} name="heart" color="#ff5d93" n={4} size={0.4} spread={1.6} /></>,
  };
};

/** 26. Кевин, ты остаёшься. */
const stay = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [kevin, you] = scene.lines, {nod} = talk(c, 'frida'), laugh = 1 - go(t, 0.75, 1.0), warm = go(t, 0.5, you.start), yes = t > you.end - 0.25, hop = yes ? Math.abs(Math.sin((t - you.end + 0.25) * 9)) * 0.35 : 0;
  return {
    sky: '#3a2a4a', ambient: [`rgb(255,${Math.round(mix(205, 226, warm))},200)`, mix(0.8, 1.15, warm)], sun: ['#ffe2b8', mix(0.6, 1.1, warm), [4, 9, 6]], fill: ['#ffb765', mix(0.8, 2.6, warm), [0, 4, 6]], camera: [mix(-0.6, 0.1, go(t, 0, end)), 3.0, mix(13.0, 11.8, go(t, 0, end))], look: [0, 2.35, 0], roll: Math.sin(t * 15) * 0.008 * laugh,
    node: <><Hall t={t} mood="joy" lid={0.1 * Math.abs(Math.sin(t * 10))} />
      <group rotation={[nod * 0.4 + Math.sin(t * 15) * 0.012 * laugh, 0, 0]}><Fridge face={faceAt(scene, 'frida', t, fps, [[0, 'joy'], [kevin.start - 0.2, 'calm']], {look: [0, t < kevin.start - 0.2 ? 0 : 0.7]})} door={warm * 0.55} inside={<Chill />} {...HIPS(1.75, 1.75)} /></group>
      <pointLight position={[0.5, 3.5, 2.2]} intensity={warm * 14} distance={8} color="#ffb765" />
      <group position={[0, 0.06 + hop, 2.5]} rotation={[0, 0, hop * 0.15]} scale={0.56}><Vacuum face={faceAt(scene, 'kevin', t, fps, [[0, 'joy'], [kevin.start, 'surprise'], [you.end - 0.25, 'special']], {look: yes ? undefined : [0, -0.9]})} spin={yes ? t * 14 : 0} limbs={yes ? cheer(t) : arms([-1.6, 0.6, 0.9], [1.6, 0.6, 0.9])} /></group>
      <group position={[-1.75, 0, 2.5]} rotation={[0, 0.25, Math.sin(t * 13) * 0.03]} scale={0.35}><Remote face={still('joy')} dust={0.3} limbs={REMY} /></group>
      {yes && [-1.7, 1.7].map((x) => <Rising key={x} t={t} from={you.end - 0.25} at={[x, 1.7, 2.6]} name="heart" color="#ff5d93" n={4} size={0.4} spread={0.8} />)}</>,
  };
};

/** 27. А кто его разбудит? Белла стоит тёмная. */
const night = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [wait, whoWakes] = scene.lines, {nod, bob} = talk(c, 'walter'), turn = go(t, wait.start - 0.4, wait.start - 0.1);
  return {
    sky: '#0d1236', ambient: ['#8f95ff', 0.55], sun: ['#a9b8ff', 0.9, [3, 8, 7]], fill: ['#ffc07a', 1.7, [-1.6, 1.6, 4.4]], camera: [mix(-0.4, 0.15, go(t, 0, end)), 2.3, mix(9.6, 8.7, go(t, 0, end))], look: [0.1, 1.65, 0],
    node: <><Desk />
      <group position={[-0.72, bob * 0.3, 0]} rotation={[0, turn * 0.16, nod * 0.3]} scale={0.62}><Laptop face={faceAt(scene, 'walter', t, fps, [[0, 'tired'], [wait.start - 0.25, 'surprise'], [whoWakes.start - 0.1, 'fear']], {look: turn > 0.5 ? [1, 0.2] : undefined})} faceScale={0.95} faceAtY={230} limbs={{left: sitting(t).left, right: {to: mix3([1.85, 0.25, 1.4], [2.05, 1.1, 1.4], turn), bend: [0.35, -0.1, 0], hand: turn > 0.5 ? 'point' : 'fist', turn: -turn * 1.3}}} /></group>
      <group position={[1.42, 0, 0.6]} rotation={[0, -0.2, 0.03]} scale={0.5}><Alarm face={ASLEEP} t={0} time={11.2} /></group></>,
  };
};

/** 28. Собеседование в восемь утра. */
const interview = (c: Context): Staged => {
  const {scene, t, fps, end} = c, [oh] = scene.lines, PING = 0.3, k = go(t, 0, end), on = pop(t, PING, 1.4), shake = Math.sin(t * 46) * 0.012 * (t > PING ? 1 : 0);
  return {
    sky: '#171a4d', ambient: ['#a9a6ff', 0.8], sun: ['#a9b8ff', 0.9, [4, 8, 3]], fill: ['#8ff4ff', 1.5, [0, 2, 5]], camera: [mix(0.6, 0, k), 2.1, mix(7.6, 5.9, k)], look: [0, 1.75, 0], roll: ring(t, PING, 26, 6) * 0.03,
    node: <><Bedroom /><group position={[shake, 0.02, 0.5]}>
      <Phone face={faceAt(scene, 'phil', t, fps, [[0, 'tired'], [PING, 'surprise'], [oh.start - 0.45, 'fear']], {look: t > PING + 0.15 && t < oh.start - 0.45 ? [0, -1.1] : undefined})} screen={{percent: 58, color: '#38c6c0', faceY: 560, faceScale: 0.9}} glow={0.8} limbs={t > oh.start - 0.45 ? arms([-0.95, 1.35, 0.75], [0.95, 1.35, 0.75]) : {left: {to: [-1.15, 0.45, 0.5], bend: [-0.3, 0, 0], hand: 'fist'}, right: {to: [1.15, 0.45, 0.5], bend: [0.3, 0, 0], hand: 'fist'}}} />
      {t > PING && <group position={[0, 2.36, 0.22]} scale={on}><Box size={[1.5, 0.62, 0.05]} radius={0.02} color="#fff" outline={0.025} /><Decal w={1.46} h={0.58} px={[584, 232]} at={[0, 0, 0.035]} draw={(x) => { x.textBaseline = 'middle'; x.fillStyle = '#ff5d73'; x.beginPath(); x.roundRect(18, 46, 128, 140, 26); x.fill(); x.fillStyle = '#fff'; x.fillRect(34, 90, 96, 80); x.fillStyle = INK; x.font = '800 58px Rubik'; x.textAlign = 'center'; x.fillText('!', 82, 134); x.textAlign = 'left'; x.font = '800 54px Rubik'; x.fillText('JOB INTERVIEW', 166, 80, 400); x.fillStyle = '#e0315c'; x.font = '800 88px Rubik'; x.fillText('8:00', 166, 166); }} /></group>}
    </group></>,
  };
};

/** Надпись на чёрном экране. */
export const card = (c: Context): Staged => ({
  ...DEEP, sky: '#05040f', ambient: ['#000', 0], camera: [0, 0, 10], look: [0, 0, 0], node: <></>,
  over: <AbsoluteFill style={{background: '#05040f'}}><Shout t={c.t} at={0.12} lines={c.scene.card ?? []} top={760 - (c.scene.card?.length ?? 0) * 40} size={150} /></AbsoluteFill>,
});

const SCENES = {saw, who, remy, funeral, speech, court, what, that, drunk, know, fade, dead, battery, smile, recap, bridge, steve, bella, human, innocent, why, eleven, seal, hair, stay, night, interview};
const DROP: Partial<Record<keyof typeof SCENES, number>> = {who: 0.5, remy: 0.7, funeral: 0.9, court: 0.9, that: 1, dead: -0.12, steve: 0.7, seal: 0.9, hair: 0.8, bella: 0.9, human: 0.8};
/** Сцены под именами witness-*. Взгляд камеры опущен, чтобы субтитры ложились под героя. */
export const WITNESS = {card, ...Object.fromEntries(Object.entries(SCENES).map(([name, shot]) => [`witness-${name}`, (c: Context): Staged => {
  const s = shot(c), d = DROP[name as keyof typeof SCENES] ?? 1;
  return {...s, camera: [s.camera[0], s.camera[1] - d * 0.2, s.camera[2] * 1.07], look: [s.look[0], s.look[1] - d, s.look[2]]};
}]))} as unknown as Record<`witness-${keyof typeof SCENES}` | 'card', (c: Context) => Staged>;
