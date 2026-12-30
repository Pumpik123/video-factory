import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import {CanvasTexture, SRGBColorSpace, type Texture} from 'three';
import type {Character} from '../types';

/** Одна плоская деталь: рисунок, размер и точка вращения (доли от размера, от левого верхнего угла). */
export type Sprite = {svg: string; w: number; h: number; pivot: [number, number]};

const INK = '#1b1f3b';
const stroke = (width: number) => `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const line = stroke(9);

const FACES: Record<Character['face'], string> = {
  happy: `<ellipse cx="118" cy="128" rx="11" ry="17" fill="${INK}"/><ellipse cx="190" cy="128" rx="11" ry="17" fill="${INK}"/>
    <path d="M126 162 Q154 196 182 162 Z" fill="#c8384a" ${stroke(6)}/>`,
  surprised: `<circle cx="116" cy="124" r="21" fill="#fff" ${stroke(6)}/><circle cx="192" cy="124" r="21" fill="#fff" ${stroke(6)}/>
    <circle cx="116" cy="124" r="9" fill="${INK}"/><circle cx="192" cy="124" r="9" fill="${INK}"/><ellipse cx="154" cy="174" rx="13" ry="16" fill="#7a2233"/>`,
  scared: `<circle cx="116" cy="126" r="24" fill="#fff" ${stroke(6)}/><circle cx="192" cy="126" r="24" fill="#fff" ${stroke(6)}/>
    <circle cx="118" cy="130" r="6" fill="${INK}"/><circle cx="190" cy="130" r="6" fill="${INK}"/>
    <path d="M86 92 L128 80 M222 92 L180 80" ${stroke(7)} fill="none"/><ellipse cx="154" cy="182" rx="25" ry="19" fill="#7a2233" ${stroke(6)}/>`,
};

export const spritesFor = (c: Character): Record<string, Sprite> => {
  const accent = c.color ?? '#ff7a3d';
  if (c.type === 'rocket') {
    return {
      flame: {w: 120, h: 200, pivot: [0.5, 0], svg: `<path d="M12 6 Q4 110 60 194 Q116 110 108 6 Z" fill="#ff9d2e"/><path d="M34 6 Q30 80 60 130 Q90 80 86 6 Z" fill="#ffe98a"/>`},
      body: {w: 300, h: 480, pivot: [0.5, 0.5], svg: `<path d="M78 290 L16 400 L22 450 L96 410 Z M222 290 L284 400 L278 450 L204 410 Z" fill="${accent}" ${line}/>
        <path d="M150 12 Q246 120 226 330 L200 430 L100 430 L74 330 Q54 120 150 12 Z" fill="#f4f6ff" ${line}/>
        <path d="M150 12 Q196 62 214 130 L86 130 Q104 62 150 12 Z" fill="${accent}" ${line}/>
        <circle cx="150" cy="220" r="44" fill="#6fd3ff" ${line}/><path d="M126 206 Q136 188 156 190" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>
        <rect x="104" y="426" width="92" height="34" rx="8" fill="#6b7394" ${line}/>`},
    };
  }
  if (c.type === 'probe') {
    return {body: {w: 320, h: 460, pivot: [0.5, 0.6], svg: `<path d="M70 150 L130 300 M250 150 L190 300 M160 150 V300" ${stroke(5)}/>
      <path d="M20 150 Q30 14 160 14 Q290 14 300 150 Q265 128 230 150 Q195 128 160 150 Q125 128 90 150 Q55 128 20 150 Z" fill="${accent}" ${line}/>
      <path d="M160 14 Q110 60 90 150 M160 14 Q210 60 230 150" ${stroke(5)} fill="none"/>
      <path d="M96 300 H224 L246 366 H74 Z" fill="#f0c35a" ${line}/><path d="M66 366 H254 Q230 448 160 450 Q90 448 66 366 Z" fill="#8b93b5" ${line}/>
      <circle cx="134" cy="334" r="11" fill="#ff5a5a"/><circle cx="182" cy="334" r="11" fill="#6fd3ff"/>`}};
  }
  if (c.type === 'satellite') {
    const panel = (x: number) => `<rect x="${x}" y="80" width="170" height="110" rx="6" fill="#3566d6" ${line}/><path d="M${x + 57} 80 V190 M${x + 113} 80 V190 M${x} 135 H${x + 170}" stroke="${INK}" stroke-width="5"/>`;
    return {body: {w: 520, h: 280, pivot: [0.5, 0.5], svg: `<path d="M180 135 H340" ${line}/>${panel(10)}${panel(340)}
      <rect x="205" y="70" width="110" height="140" rx="16" fill="#f0c35a" ${line}/><circle cx="260" cy="140" r="24" fill="${accent}" ${line}/>
      <path d="M260 70 V34" ${line}/><circle cx="260" cy="24" r="11" fill="${accent}" ${stroke(6)}/>`}};
  }
  const limb = (tip: string) => `<path d="M46 34 V150" stroke="${INK}" stroke-width="70" stroke-linecap="round"/><path d="M46 34 V150" stroke="#e9edff" stroke-width="52" stroke-linecap="round"/>
    <path d="M22 112 H70" stroke="${accent}" stroke-width="14"/>${tip}`;
  return {
    // Огненный хвост: персонаж летит вниз, пламя уходит вверх
    fire: {w: 460, h: 760, pivot: [0.5, 0.86], svg: `<path d="M230 750 Q20 740 14 540 Q10 400 90 270 Q96 350 130 380 Q130 190 230 10 Q250 180 320 370 Q356 330 362 240 Q450 400 446 540 Q440 740 230 750 Z" fill="#ff5a1f" opacity=".85"/>
      <path d="M230 736 Q66 720 70 550 Q74 460 126 400 Q140 450 166 466 Q170 300 236 170 Q250 320 296 456 Q326 430 338 390 Q392 460 390 550 Q388 720 230 736 Z" fill="#ffb02e" opacity=".9"/>
      <path d="M230 716 Q116 700 120 580 Q128 500 180 520 Q196 420 232 350 Q250 440 284 520 Q340 510 340 580 Q340 700 230 716 Z" fill="#fff0a8" opacity=".9"/>`},
    arm: {w: 92, h: 214, pivot: [0.5, 0.16], svg: limb(`<circle cx="46" cy="174" r="31" fill="${accent}" ${line}/>`)},
    leg: {w: 110, h: 214, pivot: [0.42, 0.16], svg: limb(`<path d="M14 156 H70 Q102 164 100 196 H14 Z" fill="${accent}" ${line}/>`)},
    pack: {w: 260, h: 240, pivot: [0.5, 0.5], svg: `<rect x="10" y="10" width="240" height="220" rx="44" fill="#8e98c4" ${line}/>`},
    torso: {w: 220, h: 240, pivot: [0.5, 0.5], svg: `<path d="M34 60 Q36 10 110 10 Q184 10 186 60 L200 180 Q200 230 110 230 Q20 230 20 180 Z" fill="#f4f6ff" ${line}/>
      <rect x="66" y="98" width="88" height="62" rx="12" fill="#c9d2f5" ${stroke(7)}/><circle cx="90" cy="129" r="10" fill="#ff5a5a"/><circle cx="124" cy="129" r="10" fill="#4fd68b"/>
      <path d="M28 194 Q110 218 192 194" stroke="${accent}" stroke-width="15" fill="none"/>`},
    head: {w: 308, h: 280, pivot: [0.5, 0.9], svg: `<rect x="8" y="104" width="34" height="74" rx="14" fill="${accent}" ${line}/><rect x="266" y="104" width="34" height="74" rx="14" fill="${accent}" ${line}/>
      <ellipse cx="154" cy="140" rx="126" ry="128" fill="#f4f6ff" ${line}/><rect x="54" y="56" width="200" height="164" rx="78" fill="#ffd9b8" ${line}/>
      ${FACES[c.face]}<path d="M80 108 Q90 76 124 70" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"/>`},
  };
};

const SCALE = 2;

const rasterize = async (s: Sprite) => {
  const img = new Image();
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" width="${s.w * SCALE}" height="${s.h * SCALE}" viewBox="0 0 ${s.w} ${s.h}">${s.svg}</svg>`;
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = s.w * SCALE;
  canvas.height = s.h * SCALE;
  canvas.getContext('2d')!.drawImage(img, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

/** Превращает рисунки персонажа в текстуры; кадр не снимается, пока они не готовы. */
export const useSprites = (character?: Character) => {
  const [textures, setTextures] = useState<Record<string, Texture> | null>(character ? null : {});
  // Блокируем съёмку сразу, ещё до первой отрисовки, и отпускаем только когда сцена с текстурами уже в DOM.
  const [handle] = useState(() => (character ? delayRender('Рисунки персонажа') : null));
  useEffect(() => {
    if (!character) return;
    Promise.all(Object.entries(spritesFor(character)).map(async ([name, s]) => [name, await rasterize(s)] as const))
      .then((list) => setTextures(Object.fromEntries(list)))
      .catch(cancelRender);
  }, []);
  useEffect(() => {
    if (textures && handle !== null) continueRender(handle);
  }, [textures, handle]);
  return textures;
};
