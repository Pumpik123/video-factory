/** Общие детали для роликов-знакомств: рука хозяина, дым, крошки, сердечки. */
import {random} from 'remotion';
import type {ReactNode} from 'react';
import {Blob, Box, Decal, LINE, Tube} from './Hero';
import {clamp, mix, type V3} from './motion';
import type {Context, Staged} from './shots';

const SKIN = '#f0b48c';

/** Рука хозяина. Пальцы смотрят вверх (+y), предплечье уходит вниз. Больше ничего от хозяина не видно. */
export const OwnerHand = ({at, turn = [0, 0, 0], pose = 'open', size = 1, sleeve = '#7a5cff', children}: {
  at: V3; turn?: V3; pose?: 'open' | 'point' | 'grab'; size?: number; sleeve?: string; children?: ReactNode;
}) => (
  <group position={at} rotation={turn} scale={size}>
    <Box size={[0.95, 1, 0.46]} radius={0.22} color={SKIN} outline={LINE} />
    {[-0.34, -0.11, 0.12, 0.34].map((x, i) => {
      const straight = pose === 'open' || (pose === 'point' && i === 0), long = 0.75 - Math.abs(i - 1.3) * 0.08;
      const points: V3[] = straight ? [[x, 0.35, 0], [x * 1.12, 0.35 + long * 0.55, 0.03], [x * 1.25, 0.4 + long, 0.05]]
        : pose === 'grab' ? [[x, 0.35, 0], [x, 0.72, 0.18], [x, 0.7, 0.55]] : [[x, 0.35, 0], [x, 0.6, 0.2], [x, 0.3, 0.42]];
      return <Tube key={x} points={points} radius={0.125} color={SKIN} round />;
    })}
    <Tube points={pose === 'open' ? [[-0.4, -0.2, 0.05], [-0.72, 0.1, 0.12], [-0.86, 0.38, 0.12]] : [[-0.4, -0.2, 0.1], [-0.55, 0.2, 0.4], [-0.2, 0.42, 0.6]]} radius={0.14} color={SKIN} round />
    <Tube points={[[0, -0.3, 0], [0, -1.4, 0]]} radius={0.34} color={SKIN} />
    <Tube points={[[0, -1.1, 0], [0.05, -4, 0], [0.1, -9, 0]]} radius={0.52} color={sleeve} />
    <Box size={[1.2, 0.3, 1.2]} radius={0.13} color="#fff" at={[0, -1.1, 0]} outline={LINE} />
    {children}
  </group>
);

/** Затылок хозяина на переднем плане. */
export const OwnerHead = ({at, turn = 0, size = 1}: {at: V3; turn?: number; size?: number}) => (
  <group position={at} rotation={[0, 0, turn]} scale={size}>
    <Blob at={[0, 0, 0]} scale={[1, 1.12, 1]} color="#5b3426" />
    {[-0.5, 0, 0.45].map((x, i) => <Blob key={x} at={[x, 1 - Math.abs(x) * 0.4, 0.1]} scale={[0.24, 0.34, 0.24]} turn={[0, 0, -x * 0.9 + i * 0.1]} color="#5b3426" />)}
    {[-1, 1].map((s) => <Blob key={s} at={[s * 1.02, -0.15, 0]} scale={[0.16, 0.27, 0.13]} color={SKIN} />)}
    <Box size={[3.4, 2, 1.4]} radius={0.6} color="#7a5cff" at={[0, -2, 0]} outline={LINE} />
  </group>
);

/** Мультяшные клубы дыма или пара, поднимаются из точки at. */
export const Smoke = ({t, at, power = 1, color = '#5b5570', n = 9, spread = 1}: {t: number; at: V3; power?: number; color?: string; n?: number; spread?: number}) => (
  <>{power > 0.02 && Array.from({length: n}, (_, i) => {
    const life = (t * 0.55 + i / n) % 1, x = (random(`sm${i}`) - 0.5) * spread;
    return <mesh key={i} position={[at[0] + x + Math.sin(life * 5 + i) * 0.22, at[1] + life * 2.4, at[2] + (random(`sz${i}`) - 0.5) * 0.4]} scale={Math.max(0.001, Math.sin(Math.pow(life, 0.7) * Math.PI) * (0.2 + random(`ss${i}`) * 0.18) * power)}>
      <sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={1} />
    </mesh>;
  })}</>
);

/** Разлёт мелких кусочков из точки at в момент from. */
export const Burst = ({t, from, at, color, n = 14, size = 0.06, speed = 1, seed = 'b'}: {t: number; from: number; at: V3; color: string | string[]; n?: number; size?: number; speed?: number; seed?: string}) => (
  <>{t > from && Array.from({length: n}, (_, i) => {
    const r = (k: string) => random(`${seed}${i}${k}`), life = (t - from) / (0.6 + r('l') * 0.5);
    if (life >= 1) return null;
    return <mesh key={i} position={[at[0] + (r('x') - 0.5) * 4.4 * life * speed, at[1] + (1.4 + r('y') * 2.4) * life * speed - 3.4 * life * life * speed, at[2] + (r('z') - 0.2) * 1.6 * life]} rotation={[life * 7, i, 0]} scale={size * (0.7 + r('s') * 0.8)}>
      <dodecahedronGeometry args={[1, 0]} /><meshBasicMaterial color={Array.isArray(color) ? color[i % color.length] : color} toneMapped={false} /></mesh>;
  })}</>
);

type Glyph = 'heart' | 'bolt' | 'note' | 'z' | 'sweat' | 'wifi' | 'star';
export const Icon = ({at, name, color, size = 1, turn = 0, opacity = 1}: {at: V3; name: Glyph; color: string; size?: number; turn?: number; opacity?: number}) => (
  <Decal w={size} h={size} px={[128, 128]} at={at} turn={[0, 0, turn]} opacity={opacity} draw={(c) => {
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#1a1833'; c.fillStyle = color; c.lineWidth = 9; c.beginPath();
    if (name === 'heart') { c.moveTo(64, 112); c.bezierCurveTo(-14, 58, 20, 4, 64, 40); c.bezierCurveTo(108, 4, 142, 58, 64, 112); }
    else if (name === 'bolt') { c.moveTo(76, 8); c.lineTo(30, 72); c.lineTo(58, 72); c.lineTo(46, 120); c.lineTo(98, 52); c.lineTo(68, 52); c.closePath(); }
    else if (name === 'sweat') { c.moveTo(64, 12); c.bezierCurveTo(110, 74, 96, 116, 64, 116); c.bezierCurveTo(32, 116, 18, 74, 64, 12); }
    else if (name === 'star') { for (let k = 0; k < 10; k++) { const r = k % 2 ? 24 : 54, a = k * Math.PI / 5 - Math.PI / 2; c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } c.closePath(); }
    else if (name === 'note' || name === 'z') { c.font = '800 112px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = name === 'z' ? 'Z' : '♪'; c.lineWidth = 16; c.strokeText(s, 64, 70); c.fillText(s, 64, 70); return; }
    else { for (const [w, st] of [[24, '#1a1833'], [12, color]] as const) { c.lineWidth = w; c.strokeStyle = st; for (const r of [28, 56, 84]) { c.beginPath(); c.arc(64, 104, r, -Math.PI * 0.75, -Math.PI * 0.25); c.stroke(); } } c.beginPath(); c.arc(64, 104, 10, 0, 7); c.fill(); return; }
    c.fill(); c.stroke();
  }} />
);

/** Значки, которые всплывают вверх. */
export const Rising = ({t, from, at, name, color, n = 5, size = 0.55, spread = 2.4}: {t: number; from: number; at: V3; name: Glyph; color: string; n?: number; size?: number; spread?: number}) => (
  <>{Array.from({length: n}, (_, i) => {
    const life = (t - from - i * 0.16) / 1.5;
    return life > 0 && life < 1 && <Icon key={i} name={name} color={color} at={[at[0] + (random(`ri${i}`) - 0.5) * spread + Math.sin(life * 6 + i) * 0.15, at[1] + life * 2.3, at[2]]} size={size * Math.min(1, life * 6)} opacity={clamp((1 - life) * 3)} turn={Math.sin(life * 5 + i) * 0.25} />;
  })}</>
);

/** Насколько реплика уже прозвучала, от 0 до 1. */
export const part = (t: number, line: {start: number; end: number}) => clamp((t - line.start) / (line.end - line.start));
/** Момент внутри реплики по доле k. */
export const inside = (line: {start: number; end: number}, k: number) => mix(line.start, line.end, k);

/** Кивки и подпрыгивания, пока герой говорит. */
export const talk = ({scene, t}: Context, who: string) => {
  const on = scene.lines.some((l) => l.who === who && t >= l.start && t < l.end) ? 1 : 0;
  return {on, nod: on * Math.sin(t * 13) * 0.035, bob: on * Math.abs(Math.sin(t * 6.5)) * 0.05};
};

/** Сцены героя под именами «герой-сцена». drop опускает взгляд камеры, чтобы субтитры ложились под героя. */
export const series = <H extends string, N extends string>(hero: H, shots: Record<N, (c: Context) => Staged>, drop: Partial<Record<N, number>> = {}) =>
  Object.fromEntries((Object.keys(shots) as N[]).map((name) => [`${hero}-${name}`, (c: Context): Staged => {
    const s = shots[name](c), d = drop[name] ?? 1;
    return {...s, camera: [s.camera[0], s.camera[1] - d * 0.2, s.camera[2] * 1.07], look: [s.look[0], s.look[1] - d, s.look[2]]};
  }])) as unknown as Record<`${H}-${N}`, (c: Context) => Staged>;
