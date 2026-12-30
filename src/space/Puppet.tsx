import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Texture} from 'three';
import type {Character} from '../types';
import {spritesFor, type Sprite} from './sprites';

const UNIT = 1 / 190; // пикселей рисунка в единицу 3D-сцены

const Part = ({sprite, map, at, angle = 0, order, flip = false, stretch = 1}: {
  sprite: Sprite; map: Texture; at: [number, number]; angle?: number; order: number; flip?: boolean; stretch?: number;
}) => (
  <group position={[at[0] * UNIT, at[1] * UNIT, order * 0.012]} rotation={[0, 0, angle]} scale={[flip ? -1 : 1, stretch, 1]}>
    <mesh position={[(0.5 - sprite.pivot[0]) * sprite.w * UNIT, (sprite.pivot[1] - 0.5) * sprite.h * UNIT, 0]} renderOrder={10 + order}>
      <planeGeometry args={[sprite.w * UNIT, sprite.h * UNIT]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} side={2} />
    </mesh>
  </group>
);

/** Плоский персонаж из отдельных деталей, стоящий внутри 3D-сцены. */
export const Puppet = ({character, textures}: {character: Character; textures: Record<string, Texture>}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const s = spritesFor(character);
  const {pose, type} = character;
  const falling = pose === 'fall';
  const wobble = (speed: number, amount: number, phase = 0) => Math.sin(t * speed + phase) * amount;

  const tilt = falling ? 0.35 + wobble(3.1, 0.3) : wobble(1.3, 0.09);
  const position: [number, number, number] = [wobble(0.9, 0.12), wobble(falling ? 5 : 1.7, 0.13), 0];

  if (type === 'rocket') {
    return (
      <group position={position} rotation={[0, 0, tilt + (falling ? 2.4 : -0.35)]}>
        <Part sprite={s.flame} map={textures.flame} at={[0, -205]} order={0} stretch={1 + wobble(41, 0.18) + wobble(23, 0.1)} />
        <Part sprite={s.body} map={textures.body} at={[0, 0]} order={1} />
      </group>
    );
  }
  if (type === 'satellite' || type === 'probe') {
    return <group position={position} rotation={[0, 0, tilt + (type === 'probe' ? 0 : 0.25)]}><Part sprite={s.body} map={textures.body} at={[0, 0]} order={1} /></group>;
  }

  // Угол 0: рука вниз. Правая сторона экрана положительная.
  const right = falling ? 2.5 + wobble(13, 0.35) : pose === 'wave' ? 2.45 + wobble(9, 0.35) : 0.75 + wobble(1.6, 0.18);
  const left = falling ? -2.4 + wobble(12, 0.35, 1) : -0.7 + wobble(1.5, 0.18, 2);
  // Давление сплющивает: чем дальше, тем сильнее
  const press = pose === 'squash' ? interpolate(t, [0.2, 2.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (1 + wobble(17, 0.07)) : 0;
  const legs = falling ? wobble(11, 0.4) : wobble(1.8, 0.14);
  return (
    <group position={position} rotation={[0, 0, tilt]} scale={[1 + press * 0.42, 1 - press * 0.5, 1]}>
      {character.fire && <Part sprite={s.fire} map={textures.fire} at={[wobble(37, 5), -120]} angle={-tilt + wobble(19, 0.05)} order={-1} stretch={1 + wobble(29, 0.1) + wobble(47, 0.06)} />}
      <Part sprite={s.pack} map={textures.pack} at={[0, -20]} order={0} />
      <Part sprite={s.leg} map={textures.leg} at={[-48, -112]} angle={-0.22 + legs} order={1} flip />
      <Part sprite={s.leg} map={textures.leg} at={[48, -112]} angle={0.22 + legs * 0.8} order={2} />
      <Part sprite={s.arm} map={textures.arm} at={[-84, 44]} angle={left} order={3} />
      <Part sprite={s.arm} map={textures.arm} at={[84, 44]} angle={right} order={4} />
      <Part sprite={s.torso} map={textures.torso} at={[0, -30]} order={5} />
      <Part sprite={s.head} map={textures.head} at={[0, 58]} angle={wobble(2.1, 0.07, 1)} order={6} />
    </group>
  );
};
