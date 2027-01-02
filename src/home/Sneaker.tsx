/** Кроссовок хозяина крупным планом: подошва с рантом, резиновый носок, язычок и шнурки. Носок смотрит в +z, пол на y = 0. */
import {BackSide, BufferGeometry, CatmullRomCurve3, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Shape, SplineCurve, Vector2, Vector3} from 'three';
import {Box, INK, LINE, Tube} from './Hero';
import {Cylinder} from './rooms';
import type {V3} from './motion';

const Y0 = 0.2; // верх ботинка начинается чуть ниже кромки подошвы
/** Сечения верха: z, полуширина, высота. */
const PROFILE = new CatmullRomCurve3(([[-0.6, 0.1, 0.4], [-0.58, 0.25, 0.6], [-0.48, 0.36, 0.67], [-0.25, 0.41, 0.66], [0.05, 0.43, 0.65], [0.3, 0.45, 0.56], [0.6, 0.485, 0.43], [0.9, 0.49, 0.36], [1.12, 0.43, 0.32], [1.27, 0.3, 0.25], [1.34, 0.12, 0.14], [1.35, 0.01, 0.02]] as V3[]).map((p) => new Vector3(...p)), false, 'centripetal').getPoints(90);
const slice = (z: number) => {
  const i = PROFILE.findIndex((p) => p.x >= z);
  if (i <= 0) return PROFILE[i < 0 ? PROFILE.length - 1 : 0];
  const a = PROFILE[i - 1], b = PROFILE[i];
  return a.clone().lerp(b, (z - a.x) / (b.x - a.x || 1));
};
const bow = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k;
/** Точка на верхе ботинка. u: 0 правый борт у подошвы, 0.5 подъём, 1 левый борт. out: насколько приподнять. */
const skin = (z: number, u: number, out = 0): V3 => { const p = slice(z), a = u * Math.PI; return [bow(Math.cos(a), 0.72) * (p.y + out), Y0 + bow(Math.sin(a), 0.8) * (p.z + out), z]; };
const shell = (from: number, out: number) => {
  const N = 28, rings = PROFILE.filter((p) => p.x >= from), at: number[] = [], index: number[] = [];
  rings.forEach((p) => { for (let j = 0; j <= N; j++) { const a = j / N * Math.PI; at.push(bow(Math.cos(a), 0.72) * (p.y + out), Y0 + bow(Math.sin(a), 0.8) * (p.z + out), p.x + (p.x > 1 ? out : p.x < -0.5 ? -out : 0)); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals(); return g;
};
/** След подошвы, выдавленный вверх. */
const slab = (h: number, out: number) => {
  const half: [number, number][] = [[0, -0.66], [0.27, -0.6], [0.4, -0.38], [0.42, 0], [0.47, 0.45], [0.52, 0.85], [0.45, 1.17], [0.24, 1.37], [0, 1.43]];
  const loop = [...half, ...half.slice(1, -1).reverse().map(([x, z]): [number, number] => [-x, z])].map(([x, z]) => new Vector2(x, -z));
  const g = new ExtrudeGeometry(new Shape(new SplineCurve([...loop, loop[0]]).getPoints(90).slice(0, -1)), {depth: h - 0.08, bevelThickness: 0.04, bevelSize: 0.03 + out, bevelOffset: -0.03, bevelSegments: 4, curveSegments: 1});
  g.rotateX(-Math.PI / 2); g.translate(0, 0.04, 0); return g;
};
const UPPER = shell(-1, 0), UPPER_LINE = shell(-1, LINE), CAP = shell(1.08, 0.022), SOLE = slab(0.27, 0), SOLE_LINE = slab(0.27 + LINE, LINE), BAND = slab(0.13, 0.012);
const CAPE = Array.from({length: 13}, (_, i) => skin(1.08, 0.02 + i / 12 * 0.96, 0.03));
const LACES = [0.36, 0.58, 0.8];
const line = (z0: number, u0: number, z1: number, u1: number, out: number, n = 6): V3[] => Array.from({length: n + 1}, (_, i) => skin(z0 + (z1 - z0) * i / n, u0 + (u1 - u0) * i / n, out));

export const Sneaker = ({color = '#ffc928', trim = '#f08a1d', side}: {color?: string; trim?: string; side: -1 | 1}) => (
  <group>
    <mesh geometry={SOLE} castShadow receiveShadow><meshStandardMaterial color="#fffaf0" roughness={0.6} /></mesh>
    <mesh geometry={SOLE_LINE}><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    <mesh geometry={BAND} position={[0, 0.045, 0]}><meshStandardMaterial color={trim} roughness={0.7} /></mesh>
    <mesh geometry={UPPER} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.65} side={DoubleSide} /></mesh>
    <mesh geometry={UPPER_LINE}><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    <mesh geometry={CAP} castShadow><meshStandardMaterial color="#fffaf0" roughness={0.45} side={DoubleSide} /></mesh>
    <Tube points={CAPE} radius={0.014} color={INK} outline={0} steps={40} />
    {/* накладка под шнурки и две полоски на бортах */}
    {[0.29, 0.71].map((u) => <Tube key={u} points={line(0.2, u, 0.9, u + (u < 0.5 ? 0.06 : -0.06), 0.004)} radius={0.045} color={trim} outline={0.014} round />)}
    {[0.02, 0.98].map((u) => [0.12, 0.34].map((z) => <Tube key={`${u}${z}`} points={line(z - 0.12, u < 0.5 ? 0.22 : 0.78, z + 0.12, u < 0.5 ? 0.05 : 0.95, 0.002)} radius={0.04} color="#fffaf0" outline={0.012} round />))}
    <Box size={[0.2, 0.36, 0.06]} radius={0.028} color={trim} at={[0, 0.62, -0.6]} turn={[0.08, 0, 0]} outline={0.02} />
    {/* нога, мягкий кант и язычок */}
    <Cylinder top={0.27} h={0.7} color="#fff" at={[0, 1.0, -0.18]} />
    <mesh position={[0, 1.0, -0.18]}><cylinderGeometry args={[0.3, 0.3, 0.7, 28]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    <group position={[0, 0.86, -0.18]} rotation={[Math.PI / 2 + 0.06, 0, 0]} scale={[1, 1.12, 1]}>
      <mesh castShadow><torusGeometry args={[0.3, 0.075, 14, 36]} /><meshStandardMaterial color={trim} roughness={0.8} /></mesh>
      <mesh><torusGeometry args={[0.3, 0.075 + 0.028, 14, 36]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    </group>
    <Box size={[0.36, 0.4, 0.09]} radius={0.044} color="#fffaf0" at={[0, 0.97, 0.2]} turn={[-0.32, 0, 0]} outline={0.024} />
    {/* шнурки крест-накрест и бантик */}
    {LACES.map((z, i) => <group key={z}>
      <Tube points={line(z, 0.31, z - (i ? 0.16 : 0), 0.69, 0.035)} radius={0.032} color="#fff" outline={0.016} round />
      {i > 0 && <Tube points={line(z, 0.69, z - 0.16, 0.31, 0.05)} radius={0.032} color="#fff" outline={0.016} round />}
    </group>)}
    <group position={skin(0.27, 0.5, 0.07)} rotation={[0.35, side * 0.12, 0]}>
      {[-1, 1].map((s) => <group key={s}>
        <Tube points={[[0, 0, 0], [s * 0.16, 0.12, 0.03], [s * 0.3, 0.07, 0.08], [s * 0.24, -0.04, 0.12], [0, 0, 0.03]]} radius={0.03} color="#fff" outline={0.016} />
        <Tube points={[[0, 0, 0.03], [s * 0.1, -0.02, 0.14], [s * 0.2, -0.13, 0.22]]} radius={0.028} color="#fff" outline={0.016} round />
      </group>)}
      <mesh position={[0, 0, 0.04]}><sphereGeometry args={[0.055, 14, 10]} /><meshStandardMaterial color="#fff" /></mesh>
      <mesh position={[0, 0, 0.04]}><sphereGeometry args={[0.073, 14, 10]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
    </group>
  </group>
);
