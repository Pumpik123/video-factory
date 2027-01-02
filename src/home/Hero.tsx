import {useMemo, type ReactNode} from 'react';
import {BackSide, CanvasTexture, CatmullRomCurve3, SRGBColorSpace, TubeGeometry, Vector3} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {drawFace, LOOKS, type FaceState} from './faces';
import type {V3} from './motion';

export const INK = '#1a1833';
export const LINE = 0.035; // толщина контура

export const Box = ({size, radius = 0.1, color, at = [0, 0, 0], turn = [0, 0, 0], outline = 0, rough = 0.6, glow, children}: {
  size: V3; radius?: number; color: string; at?: V3; turn?: V3; outline?: number; rough?: number; glow?: number; children?: ReactNode;
}) => {
  const [body, hull] = useMemo(() => [
    new RoundedBoxGeometry(...size, 5, radius),
    outline ? new RoundedBoxGeometry(size[0] + outline * 2, size[1] + outline * 2, size[2] + outline * 2, 5, radius + outline) : null,
  ], [size[0], size[1], size[2], radius, outline]);
  return (
    <group position={at} rotation={turn}>
      <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color={color} roughness={rough} emissive={color} emissiveIntensity={glow ?? 0} /></mesh>
      {hull && <mesh geometry={hull}><meshBasicMaterial color={INK} side={BackSide} /></mesh>}
      {children}
    </group>
  );
};

/** Гибкая трубка: рука, нога или провод. */
export const Tube = ({points, radius, color, outline = LINE, glow = 0, round = false, sharp = false, steps = 20}: {points: V3[]; radius: number; color: string; outline?: number; glow?: number; round?: boolean; sharp?: boolean; steps?: number}) => {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'catmullrom', sharp ? 0 : 0.5);
  return (
    <>
      <mesh geometry={new TubeGeometry(curve, steps, radius, 8)} castShadow><meshStandardMaterial color={color} roughness={0.6} emissive={color} emissiveIntensity={glow} /></mesh>
      {outline > 0 && <mesh geometry={new TubeGeometry(curve, steps, radius + outline, 8)}><meshBasicMaterial color={INK} side={BackSide} /></mesh>}
      {round && [points[0], points[points.length - 1]].map((p, i) => (
        <group key={i} position={p}>
          <mesh><sphereGeometry args={[radius, 16, 12]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
          <mesh><sphereGeometry args={[radius + outline, 16, 12]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
        </group>
      ))}
    </>
  );
};

export const Blob = ({at, scale, color, turn = [0, 0, 0]}: {at: V3; scale: V3; color: string; turn?: V3}) => (
  <group position={at} rotation={turn}>
    <mesh scale={scale} castShadow><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
    <mesh scale={[scale[0] + LINE, scale[1] + LINE, scale[2] + LINE]}><sphereGeometry args={[1, 18, 14]} /><meshBasicMaterial color={INK} side={BackSide} /></mesh>
  </group>
);

export type Hand = 'open' | 'fist' | 'point' | 'grip' | 'pinch'; // grip: пальцы спереди обхватывают предмет; pinch: лист зажат, большой палец спереди, остальные за листом
/** Рука: плечо, кисть, прогиб локтя, поворот и жест кисти. */
export type Arm = {to: V3; bend?: V3; hand?: Hand; turn?: number};

export const Limb = ({from, arm, side, sleeve}: {from: V3; arm: Arm; side: -1 | 1; sleeve: string}) => {
  const {to, bend = [side * 0.25, -0.1, 0.1], hand = 'open', turn = 0} = arm;
  const middle: V3 = [(from[0] + to[0]) / 2 + bend[0], (from[1] + to[1]) / 2 + bend[1], (from[2] + to[2]) / 2 + bend[2]];
  const fingers: [number, number][] = hand === 'open' ? [[-0.42, 0.2], [0, 0.24], [0.42, 0.2]] : hand === 'point' ? [[0, 0.3]] : [];
  return (
    <>
      <Tube points={[from, middle, to]} radius={0.055} color={sleeve} />
      <group position={to} rotation={[0, 0, turn]} scale={hand === 'pinch' ? 1.2 : 1}>
        <Blob at={[0, 0, 0]} scale={[0.15, 0.16, 0.12]} color="#fff" />
        {fingers.map(([a, l]) => <Blob key={a} at={[Math.sin(a) * l, Math.cos(a) * l, 0]} scale={[0.055, 0.12, 0.055]} turn={[0, 0, -a]} color="#fff" />)}
        {hand === 'grip' && [0.08, 0, -0.08].map((y) => <Blob key={y} at={[side * 0.02, y, 0.1]} scale={[0.13, 0.05, 0.07]} color="#fff" />)}
        {hand === 'pinch' && [-0.13, 0, 0.13].map((x) => <Blob key={x} at={[x, 0.17, -0.06]} scale={[0.055, 0.12, 0.05]} color="#fff" />)}
        {hand === 'pinch' ? <Blob at={[-side * 0.06, 0.13, 0.3]} scale={[0.06, 0.17, 0.06]} turn={[0, 0, side * 0.3]} color="#fff" /> : <Blob at={[-side * 0.15, 0.05, 0.05]} scale={[0.05, 0.1, 0.05]} turn={[0, 0, side * 0.9]} color="#fff" />}
      </group>
    </>
  );
};

export const Leg = ({from, to, bend = [0, 0, 0.12], shoe, turn = 0}: {from: V3; to: V3; bend?: V3; shoe: string; turn?: number}) => (
  <>
    <Tube points={[from, [(from[0] + to[0]) / 2 + bend[0], (from[1] + to[1]) / 2 + bend[1], (from[2] + to[2]) / 2 + bend[2]], to]} radius={0.06} color="#2c2850" />
    <Blob at={[to[0], to[1], to[2] + 0.07]} scale={[0.15, 0.11, 0.22]} turn={[turn, 0, 0]} color={shoe} />
  </>
);

/** Холст, который перерисовывается каждый кадр и ложится на модель. */
export const useCanvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [w, h]);
  const c = (texture.image as HTMLCanvasElement).getContext('2d')!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, w, h);
  draw(c);
  texture.needsUpdate = true;
  return texture;
};

export const Decal = ({w, h, px, at = [0, 0, 0], turn = [0, 0, 0], draw, opacity = 1}: {
  w: number; h: number; px: [number, number]; at?: V3; turn?: V3; draw: (c: CanvasRenderingContext2D) => void; opacity?: number;
}) => {
  const map = useCanvas(px[0], px[1], draw);
  return (
    <mesh position={at} rotation={turn}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
};

export type Screen = {percent: number; color?: string; dim?: number; blink?: boolean; charging?: boolean; feed?: number; faceY?: number; faceScale?: number; off?: boolean};
export type Limbs = {left?: Arm; right?: Arm; feet?: [V3, V3]; footTurn?: [number, number]};

const FEED = ['#ff6b6b', '#ffd23f', '#7a5cff', '#39c98a', '#ff9f43', '#4aa8ff'];

const drawPhone = (c: CanvasRenderingContext2D, face: FaceState, s: Screen) => {
  const W = 640, H = 1184;
  c.beginPath(); c.roundRect(0, 0, W, H, 74); c.clip();
  c.fillStyle = s.color ?? LOOKS.phil.skin; c.fillRect(0, 0, W, H);
  if (s.feed !== undefined) { // лента роликов
    for (let i = -1; i < 3; i++) {
      const n = Math.floor(s.feed) + i, y = (i - (s.feed % 1)) * 560 + 120;
      c.fillStyle = FEED[((n % 6) + 6) % 6]; c.beginPath(); c.roundRect(26, y, W - 52, 530, 44); c.fill();
      c.fillStyle = '#ffffff55';
      if (n % 3 === 0) { c.beginPath(); c.arc(480, y + 400, 74, 0, 7); c.fill(); c.beginPath(); c.moveTo(60, y + 500); c.lineTo(230, y + 290); c.lineTo(400, y + 500); c.fill(); }
      else if (n % 3 === 1) { for (let k = 0; k < 5; k++) { c.beginPath(); c.roundRect(80 + k * 98, y + 490 - ((k * 67) % 150) - 60, 60, ((k * 67) % 150) + 60, 16); c.fill(); } }
      else { c.beginPath(); c.arc(320, y + 400, 100, 0, 7); c.fill(); c.beginPath(); c.arc(160, y + 440, 50, 0, 7); c.fill(); }
    }
  }
  c.save();
  c.translate(W / 2, s.faceY ?? 470); c.scale(1.38 * (s.faceScale ?? 1), 1.38 * (s.faceScale ?? 1));
  if (s.feed !== undefined) { c.fillStyle = LOOKS.phil.skin; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.roundRect(-190, -150, 380, 420, 90); c.fill(); c.stroke(); }
  if (!s.off) drawFace(c, 'phil', face, s.feed === undefined ? s.color : undefined);
  c.restore();
  // батарея
  const wide = Math.round(s.percent) > 99 ? 38 : 0, low = s.percent <= 20, full = s.charging ? '#4ade80' : low ? '#ff3b4e' : '#ffffff';
  if (!s.blink) {
    c.save(); c.translate(W / 2 - 150 - wide / 2, 62);
    c.fillStyle = '#1a1833cc'; c.beginPath(); c.roundRect(-34, -22, 368 + wide, 108, 54); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.roundRect(0, 4, 122, 58, 16); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(130, 20, 12, 26, 5); c.fill();
    c.fillStyle = full; c.beginPath(); c.roundRect(10, 14, Math.max(8, 102 * s.percent / 100), 38, 8); c.fill();
    if (s.charging) { c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(72, -4); c.lineTo(40, 38); c.lineTo(60, 38); c.lineTo(50, 72); c.lineTo(86, 26); c.lineTo(64, 26); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = low && !s.charging ? '#ff8a96' : '#fff'; c.font = '800 66px Rubik'; c.textBaseline = 'middle'; c.fillText(`${Math.round(s.percent)}%`, 166, 36);
    c.restore();
  }
  if (s.dim) { c.fillStyle = `rgba(8,6,30,${s.dim})`; c.fillRect(0, 0, W, H); }
  c.fillStyle = '#ffffff14'; c.beginPath(); c.moveTo(W * 0.62, 0); c.lineTo(W, 0); c.lineTo(W, H * 0.4); c.lineTo(W * 0.1, H); c.lineTo(0, H); c.lineTo(0, H * 0.94); c.fill();
};

/** Фил. Начало координат между подошвами, когда есть ноги, иначе у нижнего края корпуса. */
export const Phone = ({face, screen, limbs = {}, glow = 1}: {face: FaceState; screen: Screen; limbs?: Limbs; glow?: number}) => {
  const lift = limbs.feet ? 0.62 : 0;
  return (
    <group>
      {limbs.feet && limbs.feet.map((foot, i) => <Leg key={i} from={[i ? 0.32 : -0.32, lift + 0.08, 0]} to={foot} shoe="#ff5d73" turn={limbs.footTurn?.[i] ?? 0} />)}
      <group position={[0, 1.4 + lift, 0]}>
        <Box size={[1.52, 2.8, 0.3]} radius={0.14} color="#ff5d73" outline={LINE} rough={0.35} />
        <mesh position={[0.79, 0.45, 0]}><boxGeometry args={[0.06, 0.42, 0.1]} /><meshStandardMaterial color="#c93a55" /></mesh>
        <Decal w={1.36} h={2.516} px={[640, 1184]} at={[0, 0, 0.156]} draw={(c) => drawPhone(c, face, screen)} />
        {/* камера сзади */}
        <Box size={[0.5, 0.5, 0.08]} radius={0.04} color="#d9405a" at={[0.38, 1, -0.18]} />
        {glow > 0 && <pointLight position={[0, 0.1, 1]} intensity={3 * glow} distance={6} color={screen.color ?? LOOKS.phil.skin} />}
      </group>
      <group position={[0, lift, 0]}>
        {limbs.left && <Limb from={[-0.76, 1.15, 0]} arm={limbs.left} side={-1} sleeve="#2c2850" />}
        {limbs.right && <Limb from={[0.76, 1.15, 0]} arm={limbs.right} side={1} sleeve="#2c2850" />}
      </group>
    </group>
  );
};

/** Тони. toast: насколько поднялся хлеб, 0 спрятан. */
export const Toaster = ({face, limbs = {}, toast = 0, crust = '#d9984f', crumb = '#ffe2a8', children}: {face: FaceState; limbs?: Limbs; toast?: number; crust?: string; crumb?: string; children?: ReactNode}) => (
  <group>
    <group position={[0, 1, 0]}>
      {[-0.28, 0.28].map((z, i) => (
        <group key={z} position={[i * 0.06, 0.32 + toast * (1 + i * 0.12), z]} rotation={[0, 0, toast * (i ? 0.1 : -0.07)]}>
          <Box size={[1.5, 1.2, 0.2]} radius={0.09} color={crust} outline={LINE} />
          <Box size={[1.24, 0.96, 0.22]} radius={0.09} color={crumb} />
        </group>
      ))}
      <Box size={[2.6, 1.8, 1.3]} radius={0.34} color={LOOKS.tony.skin} outline={LINE} rough={0.3} />
      <Box size={[2.1, 0.06, 0.95]} radius={0.03} color="#8b2f1c" at={[0, 0.89, 0]} />
      <Box size={[2.3, 0.2, 1.1]} radius={0.08} color="#2c2850" at={[0, -0.92, 0]} outline={LINE} />
      <Box size={[0.12, 0.9, 0.16]} radius={0.05} color="#2c2850" at={[1.32, 0.05, 0.2]} />
      <Box size={[0.36, 0.16, 0.34]} radius={0.07} color="#ffd23f" at={[1.46, 0.35 - (toast > 0 ? 0 : 0.5), 0.2]} outline={LINE} />
      <Decal w={2.1} h={1.75} px={[768, 640]} at={[0, 0, 0.662]} draw={(c) => { c.translate(384, 265); c.scale(1.42, 1.42); drawFace(c, 'tony', face); }} />
      {children}
    </group>
    {limbs.left && <Limb from={[-1.3, 0.85, 0.2]} arm={limbs.left} side={-1} sleeve="#2c2850" />}
    {limbs.right && <Limb from={[1.3, 0.85, 0.2]} arm={limbs.right} side={1} sleeve="#2c2850" />}
  </group>
);
