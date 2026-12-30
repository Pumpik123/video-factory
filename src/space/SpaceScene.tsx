import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, PerspectiveCamera, PlaneGeometry} from 'three';
import type {Background, Camera, Character, Scene} from '../types';
import {LOOKS, planetTexture} from './planets';
import {Puppet} from './Puppet';
import {useSprites} from './sprites';

type V3 = [number, number, number];

const CameraRig = ({move, frames}: {move: Camera; frames: number}) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const k = interpolate(frame, [0, frames], [0, 1], {easing: Easing.inOut(Easing.sin), extrapolateRight: 'clamp'});
  const t = frame / fps;
  const path: Record<Camera, V3> = {
    push: [-1.6 + 2.2 * k, 0.9 - 0.7 * k, 11.5 - 3.6 * k],
    pull: [0.9 - 1.6 * k, 0.2 + 0.6 * k, 7.6 + 4 * k],
    orbit: [-3.6 + 7.2 * k, 0.7 - 0.5 * k, 8.4],
    rise: [0.6 - 0.8 * k, -3 + 5 * k, 9],
    shake: [Math.sin(t * 23) * 0.09 + Math.sin(t * 1.6) * 0.7, Math.cos(t * 19) * 0.09, 8.8 - 1.2 * k],
    still: [Math.sin(t * 0.6) * 0.3, 0.2, 8.8],
  };
  useLayoutEffect(() => {
    camera.fov = width < height ? 52 : 40;
    camera.aspect = width / height;
    camera.near = 0.1;
    camera.far = 300;
    camera.position.set(...path[move]);
    camera.lookAt(0, width < height ? -0.35 : -0.5, 0);
    camera.updateProjectionMatrix();
  });
  return null;
};

const Stars = ({seed}: {seed: number}) => {
  // Два слоя на разной глубине: ближний смещается сильнее, и видно параллакс.
  const layers = useMemo(() => [{n: 900, near: 70, far: 130, size: 2.6}, {n: 160, near: 22, far: 45, size: 5}].map((layer, l) => {
    const points = new Float32Array(layer.n * 3), colors = new Float32Array(layer.n * 3);
    for (let i = 0; i < layer.n; i++) {
      const r = (k: string) => random(`star-${seed}-${l}-${i}-${k}`);
      const depth = layer.near + r('d') * (layer.far - layer.near);
      points.set([(r('x') - 0.5) * depth * 1.9, (r('y') - 0.5) * depth * 1.5, -depth], i * 3);
      const c = new Color(['#ffffff', '#bcd4ff', '#ffe3b8'][Math.floor(r('c') * 3)]).multiplyScalar(0.35 + r('b') * 0.65);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(points, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    return {geometry, size: layer.size};
  }), [seed]);
  return <>{layers.map((l, i) => (
    <points key={i} geometry={l.geometry}><pointsMaterial size={l.size} sizeAttenuation={false} vertexColors toneMapped={false} fog={false} /></points>
  ))}</>;
};

const glowVertex = `varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }`;
const glowFragment = `uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float f = pow(clamp(dot(-n, v)*2.1, 0.0, 1.0), 2.4); gl_FragColor = vec4(c, f*0.75); }`;

const PlanetBall = ({bg}: {bg: Background}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const look = LOOKS[bg.planet];
  const map = useMemo(() => planetTexture(bg.planet), [bg.planet]);
  const uniforms = useMemo(() => ({c: {value: new Color(look.glow)}}), [look.glow]);
  const radius = 5 * (bg.size ?? 1);
  return (
    <group position={[1.6, 3.4 + radius * 0.12, -13 - radius * 0.5]}>
      <group rotation={[0.18, 0, -0.32]}>
        <mesh rotation={[0, 2.9 + t * 0.13, 0]}>
          <sphereGeometry args={[radius, 96, 64]} />
          {look.kind === 'sun' ? <meshBasicMaterial map={map} toneMapped={false} /> : <meshStandardMaterial map={map} roughness={1} />}
        </mesh>
        {look.ring && [[1.3, 1.62, 0.85], [1.68, 2.1, 0.55]].map(([a, b, opacity]) => (
          <mesh key={a} rotation={[-1.25, 0, 0]}>
            <ringGeometry args={[radius * a, radius * b, 128]} />
            <meshBasicMaterial color={look.ring} side={2} transparent opacity={opacity} />
          </mesh>
        ))}
      </group>
      <mesh scale={1.13}>
        <sphereGeometry args={[radius, 64, 48]} />
        <shaderMaterial uniforms={uniforms} vertexShader={glowVertex} fragmentShader={glowFragment} transparent depthWrite={false} blending={AdditiveBlending} side={BackSide} />
      </mesh>
      {Array.from({length: bg.moons ?? 0}, (_, i) => {
        const a = 2.4 + i * 1.9 + t * (0.22 - i * 0.05), d = radius * (1.35 + i * 0.28);
        return (
          <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d * 0.35 - 1, Math.sin(a) * d * 0.6 + radius * 0.8]}>
            <icosahedronGeometry args={[0.55 - i * 0.12, 2]} />
            <meshStandardMaterial color={['#d8cdb8', '#c99a78', '#a7b4cc'][i % 3]} flatShading roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

const Asteroids = ({count, seed}: {count: number; seed: number}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return <>{Array.from({length: count}, (_, i) => {
    const r = (k: string) => random(`rock-${seed}-${i}-${k}`);
    const near = i % 5 === 0; // каждый пятый пролетает перед камерой
    const z = near ? 2.5 + r('z') * 1.5 : -2 - r('z') * 9;
    const side = r('s') > 0.5 ? 1 : -1;
    const x = near ? side * (2.2 + r('x') * 1.2) : side * (1.8 + r('x') * 5);
    const size = near ? 0.16 + r('r') * 0.12 : 0.14 + r('r') * 0.4;
    return (
      <mesh key={i} position={[x - t * 0.12 * side, (r('y') - 0.5) * 9, z]} rotation={[r('a') * 6 + t * r('u'), r('b') * 6 + t * 0.6, 0]} scale={[size, size * 0.75, size * 0.9]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={['#8d7f8f', '#a08a78', '#6f6f8c'][i % 3]} flatShading roughness={1} />
      </mesh>
    );
  })}</>;
};

/** Цвета неба: depth от 0 (верхние облака) до 1 (почти полная темнота). */
const skyColors = (bg: Background) => LOOKS[bg.planet].sky.map((c, i) => {
  const color = new Color(c).lerp(new Color(['#4a2140', '#0d0716'][i]), bg.depth ?? 0);
  return `#${color.getHexString()}`;
});

/** Раскалённый металлический океан на дне атмосферы. */
const Ocean = ({bg}: {bg: Background}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(60, 44, 72, 52);
    g.setAttribute('color', new BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    return g;
  }, []);
  const position = geometry.attributes.position, colors = geometry.attributes.color;
  const low = new Color('#4a0d2e'), mid = new Color('#ff5a1f'), high = new Color('#ffe08a'), c = new Color();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i);
    const wave = Math.sin(x * 0.55 + t * 1.3) * 0.5 + Math.sin(y * 0.7 - t * 1.7 + x * 0.3) * 0.45 + Math.sin((x - y) * 1.3 + t * 2.1) * 0.22;
    position.setZ(i, wave);
    const h = (wave + 1.17) / 2.34;
    if (h < 0.55) c.copy(low).lerp(mid, h / 0.55); else c.copy(mid).lerp(high, (h - 0.55) / 0.45);
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  position.needsUpdate = true;
  colors.needsUpdate = true;
  return (
    <>
      <mesh geometry={geometry} position={[0, -3.6, -14]} rotation={[-Math.PI / 2 + 0.12, 0, 0]}>
        <meshStandardMaterial vertexColors flatShading metalness={0.35} roughness={0.4} emissive="#7a1c10" emissiveIntensity={0.55} />
      </mesh>
      {Array.from({length: 60}, (_, i) => {
        const r = (k: string) => random(`ember-${bg.planet}-${i}-${k}`);
        const s = 0.03 + r('s') * 0.06;
        return (
          <mesh key={i} position={[(r('x') - 0.5) * 14 + Math.sin(t + i) * 0.3, ((r('y') * 12 + t * (0.8 + r('v'))) % 12) - 4, 3 - r('z') * 14]} scale={s}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#ffc46b" toneMapped={false} />
          </mesh>
        );
      })}
    </>
  );
};

/** Падение сквозь облака: объёмные клубы летят вверх с разной скоростью. */
const Clouds = ({bg, seed}: {bg: Background; seed: number}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const [light, dark] = skyColors(bg);
  const RANGE = 26;
  return (
    <>
      {Array.from({length: 46}, (_, i) => {
        const r = (k: string) => random(`cloud-${seed}-${i}-${k}`);
        const near = i % 9 === 0;
        const z = near ? 2.2 : -3 - r('z') * 20;
        const side = r('s') > 0.5 ? 1 : -1;
        const x = near ? side * (3 + r('x')) : side * (1.2 + r('x') * (4 - z * 0.45));
        const y = ((r('y') * RANGE + t * (7 + r('v') * 3)) % RANGE) - RANGE / 2;
        const size = near ? 0.7 : 1 + r('r') * 1.7;
        const color = new Color(light).lerp(new Color(dark), Math.min(0.85, r('c') * 0.5 + (-z / 23) * 0.4));
        return (
          <group key={i} position={[x, y, z]} rotation={[0, 0, (r('q') - 0.5) * 0.5]}>
            {[[0, 0, 1], [-0.95, -0.2, 0.68], [0.95, -0.15, 0.74], [0.35, 0.45, 0.62]].map(([cx, cy, s], j) => (
              <mesh key={j} position={[cx * size, cy * size, j * 0.1]} scale={[size * s, size * s * 0.72, size * s * 0.8]}>
                <icosahedronGeometry args={[1, 1]} />
                <meshStandardMaterial color={color} flatShading roughness={1} />
              </mesh>
            ))}
          </group>
        );
      })}
      {Array.from({length: 26}, (_, i) => {
        const r = (k: string) => random(`streak-${seed}-${i}-${k}`);
        return (
          <mesh key={i} position={[(r('x') - 0.5) * 8, ((r('y') * 16 + t * 26) % 16) - 8, -0.6 - r('z') * 3]}>
            <boxGeometry args={[0.018, 0.9 + r('l'), 0.018]} />
            <meshBasicMaterial color="#fff6e6" transparent opacity={0.45} />
          </mesh>
        );
      })}
    </>
  );
};

/** Молния: две короткие вспышки каждые ~1.3 секунды. */
const flash = (t: number) => {
  const p = (t + 0.7) % 1.3;
  return p < 0.07 ? 1 : p > 0.13 && p < 0.2 ? 0.6 : 0;
};

const PROBE: Character = {type: 'probe', pose: 'float', face: 'happy'};

export const SpaceScene = ({scene, seed}: {scene: Scene; seed: number}) => {
  const {width, height, fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const bg = scene.background;
  const sprites = useSprites(scene.character);
  const probeSprites = useSprites(bg.probe ? PROBE : undefined);
  const textures = probeSprites && sprites;
  const look = LOOKS[bg.planet];
  const inClouds = bg.type === 'clouds';
  const inOcean = bg.type === 'ocean';
  const inSpace = !inClouds && !inOcean;
  const depth = bg.depth ?? 0;
  const clouds = skyColors(bg);
  const bolt = inClouds && bg.lightning ? flash(t) : 0;
  const sky = inOcean
    ? 'linear-gradient(#12061c 5%, #4d1230 38%, #ff7a35 62%, #6b1a2a)'
    : inClouds
    ? `linear-gradient(${clouds[0]}, ${clouds[1]})`
    : `radial-gradient(circle at 65% 25%, ${look.glow}38, transparent 55%), radial-gradient(circle at 15% 85%, #5b2fa055, transparent 50%), linear-gradient(#070a22, #0d1236 60%, #160f33)`;

  return (
    <AbsoluteFill style={{background: sky}}>
      {textures && (
        <ThreeCanvas width={width} height={height} gl={{antialias: true, alpha: true}}>
          <CameraRig move={scene.camera} frames={scene.frames} />
          {inClouds && <fog attach="fog" args={[clouds[1], 12, 34]} />}
          {inOcean && <fog attach="fog" args={['#c2502c', 14, 38]} />}
          <ambientLight intensity={inClouds ? 1.3 - depth * 0.7 + bolt * 3 : inOcean ? 0.9 : 0.35} />
          <directionalLight position={[-9, 7, 8]} intensity={inClouds ? 2 - depth : inOcean ? 1.2 : 3} color="#fff1dc" />
          <directionalLight position={[8, -4, -3]} intensity={0.7} color={look.glow} />
          {inSpace && <Stars seed={seed} />}
          {bg.type === 'planet' && <PlanetBall bg={bg} />}
          {inClouds && <Clouds bg={bg} seed={seed} />}
          {inOcean && <Ocean bg={bg} />}
          {inSpace && <Asteroids count={bg.asteroids ?? 0} seed={seed} />}
          {bg.probe && probeSprites && (
            <group position={[1.75 - t * 0.12, -4.2 + t * 1.9, -1.5]} rotation={[0, 0, Math.sin(t * 2) * 0.12]} scale={0.95}>
              <Puppet character={PROBE} textures={probeSprites} />
            </group>
          )}
          {scene.character && (
            <group position={[0, -0.1, 0]} scale={(width < height ? 0.92 : 1) * (scene.character.scale ?? 1)}>
              <Puppet character={scene.character} textures={textures} />
            </group>
          )}
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{background: '#fffbe8', opacity: bolt * 0.22}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,10,.45))'}} />
    </AbsoluteFill>
  );
};
