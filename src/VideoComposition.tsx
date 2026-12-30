import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {SpaceScene} from './space/SpaceScene';
import type {Video} from './types';

/** Короткая вспышка на стыке сцен, чтобы склейка не была резкой. */
const Flash = () => {
  const opacity = interpolate(useCurrentFrame(), [0, 7], [0.75, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff3dc', opacity}} />;
};

export const VideoComposition = ({video}: {video: Video}) => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#050716'}}>
      {video.scenes.map((scene, i) => {
        const start = from;
        from += scene.frames;
        return (
          <Sequence key={i} from={start} durationInFrames={scene.frames}>
            <SpaceScene scene={scene} seed={i + 1} />
            {i > 0 && video.scenes[i - 1].background.type !== scene.background.type && <Flash />}
            <Captions words={scene.words} />
            {scene.audio && (
              <Sequence from={Math.round(video.voiceDelay * video.fps)}>
                <Audio src={staticFile(scene.audio)} />
              </Sequence>
            )}
          </Sequence>
        );
      })}
      {video.musicFile && <Audio src={staticFile(video.musicFile)} volume={0.35} />}
    </AbsoluteFill>
  );
};
