import {random} from 'remotion';
import {Box, Tube} from './Hero';
import type {V3} from './motion';

export const Cylinder = ({top, bottom = top, h, color, at, turn, glow = 0, open = false}: {top: number; bottom?: number; h: number; color: string; at: V3; turn?: V3; glow?: number; open?: boolean}) => (
  <mesh position={at} rotation={turn} castShadow receiveShadow>
    <cylinderGeometry args={[top, bottom, h, 28, 1, open]} />
    <meshStandardMaterial color={color} roughness={0.7} emissive={color} emissiveIntensity={glow} side={open ? 2 : 0} />
  </mesh>
);

export const Window = ({day, at}: {day: number; at: V3}) => (
  <group position={at}>
    <mesh><planeGeometry args={[4.2, 5]} /><meshBasicMaterial color={day ? '#9fe0ff' : '#1b2a6b'} toneMapped={false} /></mesh>
    <mesh position={[0.8, 1.1, 0.02]}><circleGeometry args={[day ? 0.62 : 0.5, 40]} /><meshBasicMaterial color={day ? '#fff3b0' : '#fff6d6'} toneMapped={false} /></mesh>
    {!day && Array.from({length: 16}, (_, i) => (
      <mesh key={i} position={[(random(`sx${i}`) - 0.5) * 3.8, (random(`sy${i}`) - 0.3) * 3.4, 0.01]}><circleGeometry args={[0.03 + random(`sr${i}`) * 0.03, 8]} /><meshBasicMaterial color="#cdd8ff" toneMapped={false} /></mesh>
    ))}
    {[-1.5, -0.6, 0.3, 1.3].map((x, i) => <mesh key={x} position={[x, -2 + i % 2 * 0.3, 0.03]}><planeGeometry args={[0.85, 1.5 + (i % 3) * 0.5]} /><meshBasicMaterial color={day ? '#6fb3d9' : '#111a4a'} toneMapped={false} /></mesh>)}
    <Box size={[4.6, 0.22, 0.25]} color="#e8e0f5" at={[0, 2.55, 0.05]} /><Box size={[4.9, 0.28, 0.55]} color="#e8e0f5" at={[0, -2.55, 0.15]} />
    <Box size={[0.22, 5, 0.22]} color="#e8e0f5" at={[-2.15, 0, 0.05]} /><Box size={[0.22, 5, 0.22]} color="#e8e0f5" at={[2.15, 0, 0.05]} />
    <Box size={[0.12, 5, 0.14]} radius={0.04} color="#e8e0f5" at={[0, 0, 0.05]} /><Box size={[4.2, 0.12, 0.14]} radius={0.04} color="#e8e0f5" at={[0, 0.2, 0.05]} />
    {[-1, 1].map((s) => [0, 1, 2].map((i) => <Cylinder key={`${s}${i}`} top={0.24} bottom={0.3} h={6} color="#7d5bd6" at={[s * (2.35 + i * 0.42), -0.1, 0.35]} />))}
  </group>
);

/** Спальня: тумбочка (её верх на высоте 0), окно, лампа, кровать. */
export const Bedroom = ({day = 0}: {day?: number}) => (
  <group>
    <mesh position={[0, 3, -7]} receiveShadow><planeGeometry args={[34, 24]} /><meshStandardMaterial color={day ? '#ffcf9e' : '#5a4fb0'} roughness={1} /></mesh>
    <Window day={day} at={[1.5, 3.7, -6.8]} />
    {/* кровать и спящий хозяин под одеялом */}
    <Box size={[6, 3.4, 0.5]} radius={0.3} color="#8a5a44" at={[-5.6, 0, -6.2]} />
    <Box size={[5, 1.3, 5]} radius={0.4} color="#f3ecff" at={[-5.4, -1.9, -3.8]} />
    <mesh position={[-5, -1.1, -3.6]} scale={[2.3, 0.9, 2]} castShadow><sphereGeometry args={[1, 28, 18]} /><meshStandardMaterial color="#4a86e8" roughness={0.9} /></mesh>
    {/* тумбочка */}
    <Box size={[7.4, 0.35, 4.2]} radius={0.12} color="#b87345" at={[0, -0.18, -0.4]} />
    <Box size={[6.8, 5, 3.7]} radius={0.1} color="#9a5c36" at={[0, -2.8, -0.45]} />
    <Box size={[5.8, 1.5, 0.12]} radius={0.05} color="#b87345" at={[0, -1.35, 1.45]} />
    <mesh position={[0, -1.35, 1.6]}><sphereGeometry args={[0.16, 18, 14]} /><meshStandardMaterial color="#ffd23f" roughness={0.3} /></mesh>
    {/* лампа */}
    <Cylinder top={0.42} bottom={0.55} h={0.16} color="#ffd23f" at={[-2.1, 0.08, -1.3]} />
    <Cylinder top={0.07} h={2.1} color="#ffd23f" at={[-2.1, 1.1, -1.3]} />
    <Cylinder top={0.5} bottom={1.02} h={1.15} color="#ff8f6b" at={[-2.1, 2.5, -1.3]} open glow={day ? 0.1 : 0.03} />
    {/* книги и кружка */}
    <Box size={[1.7, 0.34, 1.2]} radius={0.05} color="#39b58a" at={[1.75, 0.17, -1.2]} turn={[0, 0.2, 0]} />
    <Box size={[1.5, 0.3, 1.1]} radius={0.05} color="#f2b035" at={[1.7, 0.49, -1.2]} turn={[0, -0.12, 0]} />
    <Box size={[1.6, 0.28, 1.1]} radius={0.05} color="#e8567c" at={[1.75, 0.78, -1.2]} turn={[0, 0.08, 0]} />
    <Cylinder top={0.3} bottom={0.26} h={0.6} color="#6fd3e8" at={[1.7, 1.22, -1.2]} />
  </group>
);

/** Кухня: столешница на высоте 0, плитка, полка, чайник, кастрюля. */
export const Kitchen = ({pot = [-2.35, 0, 0.5]}: {pot?: V3}) => (
  <group>
    <mesh position={[0, 3, -4.2]}><planeGeometry args={[30, 20]} /><meshStandardMaterial color="#2f8f8a" /></mesh>
    {Array.from({length: 88}, (_, i) => (
      <Box key={i} size={[1.02, 1.02, 0.1]} radius={0.05} color={['#8fe0d2', '#a6ead9', '#7fd4c6', '#fff1cf'][Math.floor(random(`tile${i}`) * 3.25)]} at={[(i % 11 - 5) * 1.12, Math.floor(i / 11) * 1.12 + 0.3, -4.1]} rough={0.35} />
    ))}
    <Box size={[16, 0.5, 6]} radius={0.12} color="#fff4e0" at={[0, -0.25, -1.2]} rough={0.35} />
    <Box size={[15.4, 5, 5.2]} color="#f2a65a" at={[0, -3, -1.2]} />
    <Box size={[9, 0.22, 1.4]} color="#c98147" at={[0, 5, -3.4]} />
    {[-2.6, -1.4, 0.2, 1.5, 2.5].map((x, i) => <Cylinder key={x} top={0.36} bottom={0.3} h={0.8 + (i % 2) * 0.3} color={['#ff8f6b', '#ffd23f', '#7a5cff', '#fff', '#39c98a'][i]} at={[x, 5.5 + (i % 2) * 0.15, -3.3]} />)}
    {/* кастрюля, из-за которой выглядывает тостер */}
    <group position={pot}>
    <Cylinder top={1.15} h={1.9} color="#4c6fd9" at={[0, 0.95, 0]} />
    <Cylinder top={1.22} h={0.14} color="#ffd23f" at={[0, 1.95, 0]} />
    <mesh position={[0, 2.16, 0]}><sphereGeometry args={[0.18, 16, 12]} /><meshStandardMaterial color="#2c2850" /></mesh>
    </group>
    <Cylinder top={0.14} h={1.9} color="#e9d2a8" at={[2.75, 0.95, -1.8]} turn={[0, 0, -0.1]} />
    <Box size={[1.5, 2.1, 0.16]} radius={0.07} color="#d9a066" at={[2.7, 1.05, -2.6]} turn={[-0.14, 0, -0.06]} />
  </group>
);

/** Внутри батареи: труба с кольцами и дорожка, которая заливается зарядом до точки x. */
export const Battery = ({x, fill}: {x: number; fill: number}) => {
  const STEP = 3, from = Math.floor((x - 14) / STEP);
  return (
    <group>
      {Array.from({length: 14}, (_, i) => {
        const at = (from + i) * STEP, on = at < fill, mark = from + i;
        return (
          <group key={mark} position={[at, 0, 0]}>
            <mesh position={[0, 2.4, 0]} rotation={[0, Math.PI / 2, -Math.PI / 2]}><torusGeometry args={[4.6, mark % 3 ? 0.09 : 0.2, 10, 48, Math.PI]} /><meshStandardMaterial color={on ? '#3ce07f' : '#5a5fa8'} emissive={on ? '#1fb85c' : '#23265e'} emissiveIntensity={0.8} /></mesh>
            {[0, 1, 2].map((k) => {
              const y = 0.5 + random(`c${mark}-${k}`) * 5, z = -2.5 - random(`z${mark}-${k}`) * 3;
              return <mesh key={k} position={[random(`d${mark}-${k}`) * STEP, y, z]} rotation={[0, 0, 0.3]}><octahedronGeometry args={[0.1 + random(`s${mark}-${k}`) * 0.16, 0]} /><meshBasicMaterial color={on ? '#d6ff70' : '#7f86d9'} toneMapped={false} /></mesh>;
            })}
          </group>
        );
      })}
      <mesh position={[x, 2.4, -6]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color="#1a1b4b" toneMapped={false} /></mesh>
      <Box size={[70, 0.3, 3.4]} radius={0.12} color="#3b3f86" at={[x, -0.16, 0]} />
      <group position={[fill - 30, 0.005, 0]}><Box size={[60, 0.05, 2.6]} radius={0.02} color="#3ce07f" glow={0.55} /></group>
    </group>
  );
};

/** Молнии вокруг точки. */
export const Bolts = ({t, power, radius = 1.6}: {t: number; power: number; radius?: number}) => {
  const step = Math.floor(t * 15);
  return power <= 0.02 ? null : <>{Array.from({length: 8}, (_, i) => {
    const r = (k: string) => random(`bolt-${step}-${i}-${k}`), a = r('a') * Math.PI * 2;
    const at = (d: number, j: number): V3 => [Math.cos(a + (j ? (r(`j${j}`) - 0.5) * 0.5 : 0)) * d * 0.75, Math.sin(a + (j ? (r(`j${j}`) - 0.5) * 0.5 : 0)) * d * 1.3 + 1.2, -0.05];
    return <Tube key={i} points={[at(radius * 0.8, 0), at(radius, 1), at(radius * 1.15, 2), at(radius * (1.3 + r('l') * 0.5 * power), 3)]} radius={0.035 * power + 0.01} color="#fff27a" outline={0} glow={2} sharp />;
  })}</>;
};
