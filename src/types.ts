export type Planet = 'jupiter' | 'saturn' | 'earth' | 'mars' | 'moon' | 'neptune' | 'sun';
export type Word = {text: string; start: number; end: number};
export type Background = {
  type: 'planet' | 'clouds' | 'stars';
  planet: Planet;
  size?: number;
  moons?: number;
  asteroids?: number;
  lightning?: boolean;
};
export type Camera = 'push' | 'pull' | 'orbit' | 'rise' | 'shake' | 'still';
export type Character = {
  type: 'astronaut' | 'rocket' | 'satellite';
  pose: 'float' | 'wave' | 'fall';
  face: 'happy' | 'surprised' | 'scared';
  color?: string;
};
export type Scene = {
  text: string;
  background: Background;
  camera: Camera;
  character?: Character;
  audio?: string;
  words: Word[];
  frames: number;
};
export type Video = {
  title: string;
  format: 'vertical' | 'horizontal' | 'square';
  fps: number;
  voiceDelay: number;
  musicFile?: string;
  scenes: Scene[];
};
