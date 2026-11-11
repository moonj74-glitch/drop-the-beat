// Generated creation names. Stored as indices so imports never carry name text.
import { defaultRandom } from './ids.js';

export const NAME_LIST_VERSION = 1;

export const ADJECTIVES = Object.freeze([
  'Neon', 'Golden', 'Midnight', 'Sunny', 'Electric', 'Velvet', 'Rooftop', 'Cosmic',
  'Bouncy', 'Silver', 'Funky', 'Breezy', 'Thunder', 'Crystal', 'Groovy', 'Lucky',
  'Mellow', 'Rapid', 'Brass', 'Copper', 'Jazzy', 'Shiny', 'Sleepy', 'Turbo',
  'Ocean', 'Lunar', 'Solar', 'Rumble', 'Snappy', 'Swift', 'Dusty', 'Bright',
  'Purple', 'Amber', 'Emerald', 'Ruby', 'Scarlet', 'Indigo', 'Coral', 'Mint',
  'Echo', 'Pocket', 'Rolling', 'Spinning', 'Stomping', 'Humming', 'Clapping', 'Dancing',
  'Quiet', 'Loud', 'Tiny', 'Giant', 'Hidden', 'Wild', 'Calm', 'Happy',
  'Brave', 'Clever', 'Gentle', 'Proud', 'Steady', 'Wavy', 'Zippy', 'Cool',
]);

export const NOUNS = Object.freeze([
  'Stoop', 'Block', 'Groove', 'Rhythm', 'Rooftop', 'Subway', 'Sidewalk', 'Corner',
  'Record', 'Speaker', 'Drum', 'Bassline', 'Melody', 'Chorus', 'Echo', 'Pulse',
  'Comet', 'Rocket', 'River', 'Bridge', 'Garden', 'Window', 'Lantern', 'Skyline',
  'Breeze', 'Thunder', 'Sunrise', 'Sunset', 'Moon', 'Star', 'Planet', 'Galaxy',
  'Fox', 'Owl', 'Tiger', 'Panda', 'Dolphin', 'Falcon', 'Otter', 'Rabbit',
  'Beat', 'Loop', 'Jam', 'Party', 'Parade', 'Festival', 'Carnival', 'Fiesta',
  'Mixtape', 'Turntable', 'Cowbell', 'Clave', 'Shaker', 'Snare', 'Tambourine', 'Whistle',
  'Train', 'Taxi', 'Bicycle', 'Skateboard', 'Kite', 'Balloon', 'Ladder', 'Lighthouse',
]);

export function renderName(name) {
  if (!name) return 'Untitled';
  const a = ADJECTIVES[name.a] ?? '?';
  const n = NOUNS[name.n] ?? '?';
  return `${a} ${n} ${name.num}`;
}

export function generateName(existing = [], random = defaultRandom) {
  const taken = new Set(existing.map((n) => `${n.a}.${n.n}.${n.num}`));
  for (let attempt = 0; attempt < 64; attempt++) {
    const b = random(3);
    const name = {
      list: NAME_LIST_VERSION,
      a: b[0] % ADJECTIVES.length,
      n: b[1] % NOUNS.length,
      num: (b[2] % 99) + 1,
    };
    if (!taken.has(`${name.a}.${name.n}.${name.num}`)) return name;
  }
  const b = random(2);
  return { list: NAME_LIST_VERSION, a: b[0] % ADJECTIVES.length, n: b[1] % NOUNS.length, num: 99 };
}
