import {Easing, random} from 'remotion';
import type {FaceState, Mood, Mouth} from './faces';
import {ART} from './art';
import type {HomeScene} from '../types';

export type V3 = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Плавный переход от 0 к 1 между моментами a и b. */
export const go = (t: number, a: number, b: number, easing: (x: number) => number = Easing.inOut(Easing.cubic)) => easing(clamp((t - a) / (b - a)));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** Появление с перелётом, как на пружине. */
export const pop = (t: number, at: number, speed = 1) => {
  const x = (t - at) * speed;
  return x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(13 * x);
};
/** Затухающая дрожь после удара. */
export const ring = (t: number, at: number, speed = 22, decay = 6) => (t < at ? 0 : Math.exp(-(t - at) * decay) * Math.sin((t - at) * speed));
/** Значение по ключевым точкам: [время, значение]. */
export const keys = (t: number, points: [number, number][], easing?: (x: number) => number) => {
  for (let i = points.length - 1; i >= 0; i--) {
    if (t >= points[i][0]) return i === points.length - 1 ? points[i][1] : mix(points[i][1], points[i + 1][1], go(t, points[i][0], points[i + 1][0], easing));
  }
  return points[0][1];
};

/** Лицо в момент t: эмоции по расписанию, рот под озвучку, моргание. */
export const faceAt = (scene: HomeScene, who: string, t: number, fps: number, moods: [number, Mood][], extra: {look?: [number, number]; blink?: number} = {}): FaceState => {
  const shape = (time: number): Mouth => {
    const line = scene.lines.find((l) => l.who === who && time >= l.start && time < l.end);
    return line ? ((line.mouth[Math.floor((time - line.start) * fps + 0.01)] ?? 'X') as Mouth) : 'X';
  };
  let i = 0;
  while (i + 1 < moods.length && t >= moods[i + 1][0]) i++;
  const slot = Math.floor(t / 2.3), at = slot * 2.3 + 0.7 + random(`blink-${who}-${scene.shot}-${slot}`) * 1.2;
  const blink = Math.max(extra.blink ?? 0, 1 - clamp(Math.abs(t - at) / 0.09));
  return {
    from: moods[Math.max(0, i - 1)][1], to: moods[i][1], k: i ? go(t, moods[i][0], moods[i][0] + 0.17) : 1,
    mouth: shape(t), before: shape(t - 1 / fps), blink, look: extra.look, art: ART[who],
  };
};
