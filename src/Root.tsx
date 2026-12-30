import {Composition, type CalculateMetadataFunction} from 'remotion';
import type {AnyVideo, Video} from './types';
import {VideoComposition} from './VideoComposition';

const SIZES = {vertical: [1080, 1920], horizontal: [1920, 1080], square: [1080, 1080]} as const;

// Заглушка для студии. При рендере данные приходят из build/props.json.
const demo: Video = {
  title: '', format: 'vertical', fps: 30, voiceDelay: 0,
  scenes: [{
    text: '', words: [], frames: 90, camera: 'push',
    background: {type: 'planet', planet: 'jupiter', asteroids: 10},
    character: {type: 'astronaut', pose: 'wave', face: 'happy'},
  }],
};

const metadata: CalculateMetadataFunction<{video: AnyVideo}> = ({props: {video}}) => {
  const [width, height] = SIZES[video.format];
  return {width, height, fps: video.fps, durationInFrames: (video.scenes as {frames: number}[]).reduce((n, s) => n + s.frames, 0)};
};

export const Root = () => (
  <Composition id="Video" component={VideoComposition} defaultProps={{video: demo as AnyVideo}} calculateMetadata={metadata}
    width={1080} height={1920} fps={30} durationInFrames={90} />
);
