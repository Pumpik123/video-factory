export type Planet = 'jupiter' | 'saturn' | 'earth' | 'mars' | 'moon' | 'neptune' | 'sun';
export type Word = {text: string; start: number; end: number};
export type Background = {
  type: 'planet' | 'clouds' | 'ocean' | 'stars';
  planet: Planet;
  size?: number;
  moons?: number;
  asteroids?: number;
  lightning?: boolean;
  depth?: number;
  probe?: boolean;
};
export type Camera = 'push' | 'pull' | 'orbit' | 'rise' | 'shake' | 'still';
export type Character = {
  type: 'astronaut' | 'rocket' | 'satellite' | 'probe';
  pose: 'float' | 'wave' | 'fall' | 'squash';
  face: 'happy' | 'surprised' | 'scared';
  color?: string;
  fire?: boolean;
  scale?: number;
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
export type Shot = 'dying' | 'flashback' | 'charge' | 'sprint' | 'lecture' | 'toaster' | 'pillow' | 'dark' | FridaShot
  | `tony-${'hello' | 'dial' | 'stare' | 'fork' | 'crumbs' | 'people' | 'morning' | 'said'}`
  | `mike-${'hello' | 'show' | 'done' | 'lava' | 'stir' | 'second' | 'soup' | 'people' | 'wifi'}`
  | `rowan-${'hello' | 'freeze' | 'cabinet' | 'restart' | 'alive' | 'thanks' | 'people' | 'slow'}`
  | `walter-${'hello' | 'fan' | 'tabs' | 'crumbs' | 'update' | 'blanket' | 'photos' | 'people' | 'night'}`
  | `bella-${'hello' | 'promise' | 'slap' | 'snooze' | 'phone' | 'far' | 'people' | 'socks'}`
  | `wanda-${'hello' | 'stuff' | 'pockets' | 'sock' | 'lamp' | 'tuesday' | 'people' | 'closed'}`
  | `kevin-${'box' | 'crumb' | 'fridge' | 'friends' | 'wanda' | 'rug' | 'stuck' | 'sock' | 'found' | 'night'}`
  | `steve-${'toast' | 'hello' | 'false' | 'towel' | 'weak' | 'cold' | 'chirp' | 'sleep' | 'next'}`
  | `greta-${'hanger' | 'january' | 'shirts' | 'prison' | 'wheel' | 'gym' | 'wait' | 'kevin' | 'next'}`
  | `dolores-${'calm' | 'click' | 'look' | 'bubbles' | 'pop' | 'quiet' | 'forget' | 'tea' | 'next'}`
  | `vincent-${'hello' | 'honest' | 'flex' | 'myth' | 'hand' | 'front' | 'people' | 'next'}`
  | `alive-${'bella' | 'phil' | 'frida' | 'tony' | 'mike' | 'dolores' | 'steve' | 'rowan' | 'walter' | 'wanda' | 'greta' | 'vincent' | 'kevin' | 'otis' | 'freeze' | 'owner'}`
  | `rules-${'hi' | 'psst' | 'beep' | 'charge' | 'otis' | 'one' | 'two' | 'wrote' | 'phil' | 'box' | 'dark' | 'can' | 'map' | 'gasp' | 'verdict' | 'under' | 'wanda' | 'eyes' | 'decide' | 'recap'}`
  | `witness-${'saw' | 'who' | 'remy' | 'funeral' | 'speech' | 'court' | 'what' | 'that' | 'drunk' | 'know' | 'fade' | 'dead' | 'battery' | 'smile' | 'recap' | 'bridge' | 'steve' | 'bella' | 'human' | 'innocent' | 'why' | 'eleven' | 'seal' | 'hair' | 'stay' | 'night' | 'interview'}` | 'card'
  | `otis-${'press' | 'hello' | 'count' | 'shaft' | 'silence' | 'cables' | 'down' | 'all'}`;
export type FridaShot = 'fourteen' | 'inside' | 'rounds' | 'magnets' | 'coldair' | 'milkdoor' | 'midnight' | 'fifteen';
/** Сцена мультсериала: реплики с временем от начала сцены и формой рта на каждый кадр. */
export type HomeScene = {
  shot: Shot;
  lines: {who: string; text: string; start: number; end: number; mouth: string; audio?: string}[];
  words: Word[];
  frames: number;
  /** Надпись на чёрном экране для сцены card. */
  card?: string[];
};
export type HomeVideo = {
  title: string; format: 'vertical' | 'horizontal' | 'square'; fps: number; voiceDelay: number; musicFile?: string;
  theme: 'home'; faces?: string[]; scenes: HomeScene[];
};
export type AnyVideo = Video | HomeVideo;
export type Video = {
  theme?: 'space';
  title: string;
  format: 'vertical' | 'horizontal' | 'square';
  fps: number;
  voiceDelay: number;
  musicFile?: string;
  scenes: Scene[];
};
