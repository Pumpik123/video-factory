import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {SpaceScene} from './space/SpaceScene';
import {HomeSceneView} from './home/HomeSceneView';
import type {AnyVideo, HomeVideo, Video} from './types';

/** Короткая вспышка на стыке сцен, чтобы склейка не была резкой. */
const Flash = () => {
  const opacity = interpolate(useCurrentFrame(), [0, 7], [0.75, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff3dc', opacity}} />;
};

const SpaceVideo = ({video}: {video: Video}) => {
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

/** Мультсериал про вещи: у каждой реплики свой звук. */
const HomeEpisode = ({video}: {video: HomeVideo}) => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#04040f'}}>
      {video.scenes.map((scene, i) => {
        const start = from;
        from += scene.frames;
        return (
          <Sequence key={i} from={start} durationInFrames={scene.frames}>
            <HomeSceneView scene={scene} faces={video.faces ?? []} />
            <Captions words={scene.words} />
            {scene.lines.map((line, k) => line.audio && (
              <Sequence key={k} from={Math.round(line.start * video.fps)}><Audio src={staticFile(line.audio)} /></Sequence>
            ))}
          </Sequence>
        );
      })}
      {video.musicFile && <Audio src={staticFile(video.musicFile)} />}
    </AbsoluteFill>
  );
};

export const VideoComposition = ({video}: {video: AnyVideo}) =>
  video.theme === 'home' ? <HomeEpisode video={video} /> : <SpaceVideo video={video} />;
