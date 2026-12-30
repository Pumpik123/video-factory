import '@fontsource/rubik/800.css';
import {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Word} from './types';

/** Делит фразу на куски до 5 слов, не перешагивая конец предложения. */
const chunk = (words: Word[]) => {
  const chunks: Word[][] = [[]];
  for (const word of words) {
    const last = chunks[chunks.length - 1];
    const length = last.reduce((n, w) => n + w.text.length + 1, word.text.length);
    const ended = last.length > 0 && /[.!?…—][”"]?$/.test(last[last.length - 1].text);
    if (last.length > 0 && (last.length >= 5 || (last.length === 4 && length > 19) || length > 24 || ended)) chunks.push([word]);
    else last.push(word);
  }
  return chunks.filter((c) => c.length > 0);
};

export const Captions = ({words}: {words: Word[]}) => {
  const [handle] = useState(() => delayRender('Шрифт субтитров'));
  useEffect(() => {
    Promise.all([document.fonts.load('800 80px Rubik', 'Привет'), document.fonts.load('800 80px Rubik', 'Hi 1')])
      .finally(() => continueRender(handle));
  }, [handle]);

  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const now = frame / fps;
  const chunks = chunk(words);
  const index = chunks.findLastIndex((c) => c[0].start <= now);
  if (index < 0) return null;

  const current = chunks[index];
  if (index === chunks.length - 1 && now > current[current.length - 1].end + 0.7) return null;
  const pop = spring({frame: frame - current[0].start * fps, fps, config: {damping: 14, stiffness: 220}});
  const vertical = height > width;
  const size = vertical ? width * 0.085 : height * 0.075;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: height * (vertical ? 0.22 : 0.07)}}>
      <div style={{
        width: '84%', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 800, fontSize: size, lineHeight: 1.15,
        color: 'white', transform: `scale(${0.85 + 0.15 * pop})`,
        WebkitTextStroke: `${size * 0.16}px #0a0d24`, paintOrder: 'stroke fill',
        textShadow: `0 ${size * 0.08}px ${size * 0.25}px rgba(0,0,0,.6)`,
      }}>
        {current.map((w, i) => (
          <span key={i} style={{color: now >= w.start && now < (current[i + 1]?.start ?? Infinity) ? '#ffd23f' : 'white'}}>
            {w.text}{' '}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
