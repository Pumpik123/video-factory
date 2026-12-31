import {useMemo, type ReactNode} from 'react';
import {BackSide, CatmullRomCurve3, Euler, Matrix4, TubeGeometry, Vector3} from 'three';
import {mix, mix3, type V3} from './motion';

const INK = '#1a1833', SKIN = '#f3b98f', NAIL = '#ffdccb', SLEEVE = '#7a5cff';

/** Трубка переменной толщины со скруглёнными концами: radii задаёт толщину вдоль линии. */
const shape = (points: V3[], radii: number[], grow: number) => {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  const RINGS = 40, SIDES = 18, length = curve.getLength() + grow * 2;
  // Кольца гуще у концов. Кривая сама отдаёт сдвинутые точки, чтобы наклон каждого кольца совпадал с его местом
  const ease = (x: number) => (1 - Math.cos(x * Math.PI)) / 2;
  const [pointAt, tangentAt] = [curve.getPointAt.bind(curve), curve.getTangentAt.bind(curve)];
  const [head, tail] = [tangentAt(0), tangentAt(1)];
  curve.getPointAt = (x, target) => pointAt(ease(x), target);
  curve.getTangentAt = (x, target) => tangentAt(ease(x), target);
  const geometry = new TubeGeometry(curve, RINGS, 1, SIDES), position = geometry.attributes.position, v = new Vector3();
  for (let i = 0; i <= RINGS; i++) {
    const u = ease(i / RINGS);
    const at = u * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(at));
    const r = mix(radii[k], radii[k + 1], at - k) + grow;
    const edge = Math.min(u, 1 - u) * length, round = edge < r ? Math.sqrt(Math.max(0, 1 - (1 - edge / r) ** 2)) : 1;
    const from = pointAt(u), to = from.clone();
    if (grow) to.addScaledVector(u < 0.5 ? head : tail, (u < 0.5 ? -1 : 1) * grow * Math.max(0, 1 - edge / r));
    for (let j = 0; j <= SIDES; j++) {
      const n = i * (SIDES + 1) + j;
      v.fromBufferAttribute(position, n).sub(from).multiplyScalar(r * round).add(to);
      position.setXYZ(n, v.x, v.y, v.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
};

const Flesh = ({points, radii, color = SKIN}: {points: V3[]; radii: number[]; color?: string}) => {
  // Форма пересчитывается, только если поменялись точки: иначе каждый кадр оставлял бы новые буферы в памяти
  const key = JSON.stringify([points, radii]);
  const [body, line] = useMemo(() => [shape(points, radii, 0), shape(points, radii, 0.035)], [key]);
  return <>
    <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.9} emissive={color} emissiveIntensity={0.22} /></mesh>
    <mesh geometry={line}><meshBasicMaterial color={INK} side={BackSide} /></mesh>
  </>;
};

const Nail = ({at, turn, size}: {at: V3; turn: V3; size: [number, number]}) => (
  <group position={at} rotation={turn}>
    <mesh scale={[size[0] + 0.018, size[1] + 0.018, 0.03]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color="#b8705a" /></mesh>
    <mesh position={[0, 0, 0.012]} scale={[size[0], size[1], 0.035]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color={NAIL} roughness={0.35} emissive={NAIL} emissiveIntensity={0.22} /></mesh>
  </group>
);

/** Ноготь ровно на оси пальца: берёт направление самого кончика и ложится на сторону out. back: отступ от кончика. */
const TipNail = ({points, r, back, size, out: side = [0, 0, 1]}: {points: V3[]; r: number; back: number; size: [number, number]; out?: V3}) => {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  const u = 1 - back / curve.getLength(), along = curve.getTangentAt(u), out = new Vector3(...side);
  out.addScaledVector(along, -along.dot(out)).normalize();
  const at = curve.getPointAt(u).addScaledVector(out, r * 0.93);
  const turn = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(along, out), along, out));
  return <Nail at={[at.x, at.y, at.z]} turn={[turn.x, turn.y, turn.z]} size={size} />;
};

/**
 * Правая рука хозяина, которая держит телефон: ладонь сзади, четыре пальца обхватывают левый край,
 * большой палец лежит на экране. swipe от 0 до 1 проводит им вверх. Координаты те же, что у телефона.
 */
export const PhoneHand = ({swipe, sleeve = SLEEVE}: {swipe: number; sleeve?: string}) => {
  const tip = mix3([0.42, 0.72, 0.36], [0.4, 1.42, 0.36], swipe), knuckle = mix3([1.0, 0.62, 0.3], [0.98, 0.95, 0.32], swipe);
  // Мизинец, безымянный, средний, указательный: высота, толщина, насколько заходит на экран
  const fingers: [number, number, number][] = [[0.42, 0.145, -0.68], [0.8, 0.17, -0.6], [1.2, 0.178, -0.57], [1.6, 0.168, -0.62]];
  // Последняя фаланга прямая, поэтому ноготь лежит ровно вдоль неё
  const along = mix(3.2, 2.2, swipe), back = (d: number, z: number): V3 => [tip[0] - Math.cos(along) * d, tip[1] - Math.sin(along) * d, z];
  const thumb: V3[] = [[1.42, -2.2, -0.62], [1.14, -1.05, -0.45], [1.06, -0.2, -0.2], knuckle, back(0.3, 0.38), back(0.15, 0.37), tip];
  return (
    <group>
      <Flesh points={[[2.15, -4.4, -0.7], [1.55, -2.5, -0.68], [1.02, -1.05, -0.62], [0.72, -0.2, -0.6]]} radii={[0.62, 0.52, 0.43, 0.5]} />
      <Flesh points={[[2.7, -5.6, -0.7], [2.05, -3.75, -0.7], [1.72, -2.85, -0.69]]} radii={[0.9, 0.8, 0.74]} color={sleeve} />
      <Flesh points={[[1.42, -2.1, -0.68], [1.02, -0.95, -0.62], [0.5, 0.2, -0.68], [0.1, 1.5, -0.62]]} radii={[0.3, 0.42, 0.66, 0.6]} />
      {fingers.map(([y, r, x], i) => {
        const points: V3[] = [[0.1, y - 0.28, -0.55], [-0.68, y - 0.1, -0.44], [-0.98, y, -0.12], [-0.93, y + 0.05, 0.2], [x, y + 0.08, 0.33]];
        return (
          <group key={i}>
            <Flesh points={points} radii={[r * 1.1, r * 1.08, r, r * 0.97, r * 0.88]} />
            <TipNail points={points} r={r * 0.9} back={r * 0.85} size={[r * 0.56, r * 0.62]} out={[-0.35, 0, 1]} />
          </group>
        );
      })}
      <Flesh points={thumb} radii={[0.22, 0.34, 0.35, 0.26, 0.2, 0.185]} />
      <TipNail points={thumb} r={0.186} back={0.18} size={[0.112, 0.13]} />
    </group>
  );
};

/** hold: вещь зажата между пальцами (сзади) и большим пальцем (спереди), она лежит на высоте z около 0.24. */
export type Pose = 'open' | 'point' | 'grab' | 'hold';
type Finger = {points: V3[]; r: number; nail?: V3}; // nail: в какую сторону смотрит ноготь

const X = [0.33, 0.115, -0.105, -0.31], R = [0.115, 0.12, 0.115, 0.098], TOP = [1.05, 1.16, 1.08, 0.9]; // указательный ... мизинец

/** Палец по позе: прямой, согнутый в кулак или обхватывающий предмет перед ладонью. */
const finger = (i: number, pose: Pose): Finger => {
  const x = X[i], r = R[i], lean = x * 0.28, top = TOP[i];
  if (pose === 'open' || (pose === 'point' && i === 0)) {
    const k = pose === 'point' ? 0 : lean;
    return {r, points: [[x * 0.95, 0.15, 0], [x + k * 0.3, 0.6, -0.02], [x + k, top, 0.05]], nail: [0, 0, -1]};
  }
  if (pose === 'hold') return {r, points: [[x * 0.95, 0.15, 0], [x * 0.92, 0.6, -0.06], [x * 0.86, top * 0.98, 0.06]], nail: [0, 0, -1]};
  if (pose === 'point') return {r, points: [[x * 0.95, 0.15, -0.02], [x, 0.5, 0.05], [x, 0.5, 0.33], [x, 0.2, 0.36], [x, 0.08, 0.22]]};
  return {r, points: [[x * 0.95, 0.15, -0.02], [x, 0.58, 0.04], [x, 0.78, 0.32], [x, 0.62, 0.62], [x, 0.42, 0.68]], nail: [0, 0.2, 1]};
};
const THUMB: Record<Pose, V3[]> = {
  open: [[0.06, -0.95, 0], [0.24, -0.3, 0.05], [0.5, 0, 0.1], [0.72, 0.28, 0.12], [0.82, 0.5, 0.12]],
  point: [[0.06, -0.95, 0], [0.24, -0.3, 0.05], [0.46, 0, 0.2], [0.34, 0.24, 0.44], [0.02, 0.3, 0.5]],
  hold: [[0.06, -0.95, 0], [0.24, -0.3, 0.08], [0.44, -0.02, 0.3], [0.36, 0.34, 0.5], [0.2, 0.62, 0.5]],
  grab: [[0.06, -0.95, 0], [0.24, -0.3, 0.05], [0.5, -0.08, 0.22], [0.52, 0.02, 0.5], [0.36, 0.08, 0.72]],
};

/** Куда смотрит ноготь большого пальца: наружу от ладони. */
const THUMB_NAIL: Record<Pose, V3> = {open: [0.25, 0, -1], point: [0.2, 0.1, 1], grab: [1, 0.35, 0.2], hold: [0.1, 0.1, 1]};

/**
 * Рука хозяина для любой сцены: центр ладони в начале координат, ладонь смотрит на +z, пальцы на +y, предплечье уходит вниз.
 * Большой палец справа (правая рука ладонью к зрителю); mirror делает левую. children: предмет в руке.
 */
/** Складка между соседними пальцами: иначе прижатые пальцы сливаются в лопатку. Рисуется с обеих сторон кисти. */
const Grooves = ({pose}: {pose: Pose}) => <>{[0, 1, 2].flatMap((i) => [-1, 1].map((s) => {
  const [a, b] = [finger(i, pose), finger(i + 1, pose)];
  if (a.points.length !== b.points.length) return null;
  // Кривая идёт посередине между пальцами и заканчивается у кончика того, что короче
  const line = a.points.map((p, k) => [0, 1, 2].map((n) => (p[n] + b.points[k][n]) / 2) as V3), curve = new CatmullRomCurve3(line.map((p) => new Vector3(...p)), false, 'centripetal');
  const points = Array.from({length: 14}, (_, k) => { const u = 0.3 + k / 13 * 0.58, p = curve.getPointAt(u), d = curve.getTangentAt(u), n = new Vector3(1, 0, 0).cross(d).normalize().multiplyScalar(s * 0.062); return p.add(n); });
  return <mesh key={`${i}${s}`} geometry={new TubeGeometry(new CatmullRomCurve3(points), 26, 0.02, 6)}><meshBasicMaterial color="#7d3f34" /></mesh>;
}))}</>;

/** reach: на сколько радиан предплечье отогнуто в запястье к тыльной стороне. detail: складки между пальцами и ровное запястье. */
export const OwnerHand = ({at = [0, 0, 0], turn = [0, 0, 0], pose = 'open', size = 1, sleeve = SLEEVE, mirror = false, reach = 0, detail = false, children}: {
  at?: V3; turn?: V3; pose?: Pose; size?: number; sleeve?: string; mirror?: boolean; reach?: number; detail?: boolean; children?: ReactNode;
}) => {
  const arm = (d: number): V3 => (d < 0.75 ? [0, -d, 0] : [0, -0.75 - (d - 0.75) * Math.cos(reach), -(d - 0.75) * Math.sin(reach)]);
  return <group position={at} rotation={turn} scale={size}>
    <group scale={[mirror ? -1 : 1, 1, 1]}>
      <Flesh points={[arm(3.4), arm(1.8), arm(0.75), arm(0.2)]} radii={detail ? [0.42, 0.36, 0.27, 0.17] : [0.42, 0.36, 0.27, 0.3]} />
      <Flesh points={[arm(9), arm(5), arm(1.75)]} radii={[0.7, 0.6, 0.5]} color={sleeve} />
      <group scale={[1, 1, 0.5]}><Flesh points={[[0, -1.1, 0], [0, -0.55, 0], [0, 0, 0], [0.01, 0.5, 0]]} radii={[0.2, 0.31, 0.47, 0.46]} /></group>
      {X.map((_, i) => {
        const f = finger(i, pose);
        return <group key={i}><Flesh points={f.points} radii={[f.r * 1.12, f.r * 1.05, f.r, f.r * 0.9]} />{f.nail && <TipNail points={f.points} r={f.r * 0.92} back={f.r * 0.95} size={[f.r * 0.6, f.r * 0.7]} out={f.nail} />}</group>;
      })}
      {detail && <Grooves pose={pose} />}
      <Flesh points={THUMB[pose]} radii={[0.12, 0.23, 0.19, 0.14, 0.125]} />
      <TipNail points={THUMB[pose]} r={0.127} back={0.12} size={[0.078, 0.088]} out={THUMB_NAIL[pose]} />
    </group>
    {children}
  </group>;
};
