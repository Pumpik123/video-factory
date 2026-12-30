import '@fontsource/rubik/800.css';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useEffect, useLayoutEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PCFShadowMap, type PerspectiveCamera} from 'three';
import type {HomeScene} from '../types';
import {ART} from './art';
import type {Mood, Mouth} from './faces';
import {SHOTS, type Staged} from './shots';

const MOODS: Mood[] = ['calm', 'joy', 'anger', 'sad', 'fear', 'surprise', 'sarcasm', 'hurt', 'tired', 'special'];
const MOUTHS: Mouth[] = ['M', 'e', 'A', 'O', 'E', 'F'];

/** Ждёт шрифт и картинки лиц, если они лежат в public/faces/<герой>/. */
const useReady = (heroes: string[]) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Шрифт и лица'));
  useEffect(() => {
    const names = [...MOODS.flatMap((m) => [`face-${m}`, `eyes-${m}`]), ...MOUTHS.map((m) => `mouth-${m}`)];
    const images = heroes.flatMap((hero) => names.map(async (name) => {
      const image = new Image();
      image.src = staticFile(`faces/${hero}/${name}.png`);
      try { await image.decode(); (ART[hero] ??= {})[name] = image; } catch { console.warn(`Нет картинки ${hero}/${name}`); }
    }));
    Promise.all([document.fonts.load('800 80px Rubik', 'VIDEO 1%'), ...images]).finally(() => { setReady(true); });
  }, []);
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  return ready;
};

const Rig = ({camera: at, look, roll = 0, fov = 40}: Staged) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const {width, height} = useVideoConfig();
  useLayoutEffect(() => {
    camera.fov = width < height ? fov : fov * 0.8;
    camera.aspect = width / height; camera.near = 0.1; camera.far = 120;
    camera.position.set(...at);
    camera.lookAt(...look);
    camera.rotateZ(roll);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const HomeSceneView = ({scene, faces}: {scene: HomeScene; faces: string[]}) => {
  const {width, height, fps} = useVideoConfig();
  const ready = useReady(faces), t = useCurrentFrame() / fps;
  if (!ready) return null;
  const s = SHOTS[scene.shot]({scene, t, fps, end: scene.frames / fps});
  const [, sunPower, sunAt] = s.sun;
  return (
    <AbsoluteFill style={{background: s.sky}}>
      <ThreeCanvas width={width} height={height} shadows={{type: PCFShadowMap}} gl={{antialias: true, alpha: true}}>
        <Rig {...s} />
        <ambientLight color={s.ambient[0]} intensity={s.ambient[1]} />
        <directionalLight color={s.sun[0]} intensity={sunPower} position={sunAt} castShadow target-position={[sunAt[0] > 8 ? sunAt[0] - 4 : 0, 0, 0]}
          shadow-mapSize={[1536, 1536]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={8} shadow-camera-bottom={-6} shadow-camera-far={30} shadow-bias={-0.0006} shadow-normalBias={0.03} />
        {s.fill && <pointLight color={s.fill[0]} intensity={s.fill[1] * 5} position={s.fill[2]} distance={16} />}
        {s.node}
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 58%, rgba(10,5,40,.42))'}} />
      {s.over}
    </AbsoluteFill>
  );
};
