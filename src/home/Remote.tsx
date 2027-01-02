/** Реми, пульт от телевизора: пропал год назад, весь в пыли. */
import type {ReactNode} from 'react';
import {random} from 'remotion';
import {Blob, Box, Decal, Limb, LINE, type Limbs} from './Hero';
import {drawFace, LOOKS, type FaceState} from './faces';
import {clamp} from './motion';

const DARK = '#3a3358';
/** Начало координат у нижнего края. led: огонёк от 0 до 1; off: погас, корпус сереет; dust: сколько на нём пыли. */
export const Remote = ({face, limbs = {}, led = 1, off = 0, dust = 1, children}: {face: FaceState; limbs?: Limbs; led?: number; off?: number; dust?: number; children?: ReactNode}) => {
  const skin = off > 0.5 ? '#8f8ba6' : LOOKS.remy.skin;
  return (
    <group>
      <group position={[0, 2.05, 0]}>
        <Box size={[1.66, 4.1, 0.5]} radius={0.24} color={skin} outline={LINE} rough={0.5} />
        {/* окошко, которым он светит в телевизор */}
        <Box size={[0.7, 0.2, 0.34]} radius={0.08} color="#4a1830" at={[0, 2.08, 0]} outline={0.025} />
        <mesh position={[0, 1.78, 0.27]}><sphereGeometry args={[0.085, 18, 14]} /><meshBasicMaterial color={led > 0.3 ? '#ff3b4e' : '#5d3044'} toneMapped={false} /></mesh>
        {led > 0.3 && <pointLight position={[0, 1.8, 1]} intensity={led * 4} distance={4} color="#ff5a6a" />}
        <Decal w={1.58} h={1.75} px={[632, 700]} at={[0, 0.94, 0.256]} draw={(c) => { c.translate(316, 345); c.scale(1.72, 1.72); drawFace(c, 'remy', face, skin); }} />
        {/* кнопки: питание, цифры, качелька громкости */}
        <Decal w={1.5} h={1.9} px={[600, 760]} at={[0, -0.98, 0.257]} draw={(c) => {
          c.strokeStyle = '#1a1833'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 62px Rubik'; c.lineWidth = 11;
          const key = (x: number, y: number, w: number, h: number, color: string, text = '') => { c.fillStyle = '#1a183355'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + 11, w, h, h / 2); c.fill(); c.fillStyle = color; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.stroke(); c.fillStyle = '#1a1833'; c.fillText(text, x, y + 5); };
          ['#ff6b6b', '#39c98a', '#ffd23f', '#4aa8ff'].forEach((color, i) => key(105 + i * 130, 60, 100, 56, off > 0.5 ? '#a5a1b5' : color));
          for (let i = 0; i < 9; i++) if (i !== 4) key(130 + (i % 3) * 170, 200 + Math.floor(i / 3) * 142, 122, 104, '#f3eefc', String(i + 1)); // пятёрка стёрлась
          key(300, 342, 122, 104, '#d8d0ea'); key(300, 640, 330, 96, '#f3eefc', '−   +');
        }} />
        {/* комки пыли на плечах и макушке */}
        {dust > 0 && [[-0.72, 1.98, 0.13], [-0.5, 2.1, 0.17], [0.62, 2.03, 0.19], [0.78, 1.8, 0.12], [-0.84, 0.1, 0.12], [0.83, -0.7, 0.14], [-0.8, -1.7, 0.17], [0.5, -2.0, 0.15]].map(([x, y, r], i) => <group key={i} position={[x, y, 0.12]} scale={dust}>{[0, 1, 2].map((k) => <mesh key={k} position={[(random(`rd${i}${k}`) - 0.5) * r * 1.5, (random(`re${i}${k}`) - 0.5) * r, 0.1 * k]}><sphereGeometry args={[r * (0.6 + k * 0.1), 14, 10]} /><meshStandardMaterial color="#c9c5dd" roughness={1} /></mesh>)}</group>)}
        {children}
      </group>
      {limbs.left && <Limb from={[-0.83, 2.0, 0]} arm={limbs.left} side={-1} sleeve={DARK} />}
      {limbs.right && <Limb from={[0.83, 2.0, 0]} arm={limbs.right} side={1} sleeve={DARK} />}
      {limbs.feet?.map((to, i) => <Blob key={i} at={to} scale={[0.26, 0.15, 0.34]} color={DARK} />)}
    </group>
  );
};
/** Моргание огонька, когда садится батарейка: k от 0 до 1. */
export const flicker = (t: number, k: number) => clamp(1 - k * 1.1) * (random(`led${Math.floor(t * (18 - k * 10))}`) > k * 0.75 ? 1 : 0.1);
