// Open index.html#dev to test with everything unlocked. Dev mode uses its own save slot.
const DEV = location.hash.includes('dev');

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const TAU = Math.PI * 2;

function seeded(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function damp(cur, target, speed, dt) { return cur + (target - cur) * (1 - Math.exp(-speed * dt)); }
function lerpAngle(cur, target, t) {
  const diff = ((target - cur + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
  return cur + diff * Math.min(1, t);
}
function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('en-US');
  const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  for (const [v, u] of units) if (n >= v) { const x = n / v; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.0+$/, '') + u; }
  return String(n);
}
function fmtTime(s) {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`;
}

// Optional rewarded showcases of the studio's other games.
const REWARDED_ADS = [
  {
    id: 'chroma-gulch', title: 'Chroma Gulch', badge: 'WESTERN PARTY HEIST',
    tagline: 'A Western Heist for 4–8 Friends • Play Free in Your Browser',
    link: 'https://chroma-gulch.onrender.com', playLabel: 'PLAY CHROMA GULCH FREE',
    videoUrl: '{{data:ad-chroma-gulch.mp4}}',
    themeClass: 'theme-chroma', duration: 30,
    highlights: ['Out in Chroma Gulch, the birds keep their eggs close.', "Good thing we're chameleons.", 'One of you... IS A BIRD.', 'ONE VERY ANGRY ROOSTER.', 'PLAY FREE NOW!']
  },
  {
    id: 'reverse-heist', title: 'Reverse-Heist', badge: 'REC  CAM-04  CCTV',
    tagline: 'Watch. Listen. Lock It Down. • Play Free in Your Browser',
    link: 'https://reverse-heist.onrender.com', playLabel: 'PLAY REVERSE-HEIST FREE',
    videoUrl: '{{data:ad-reverse-heist.mp4}}',
    themeClass: 'theme-heist', duration: 30,
    highlights: ["THEY'VE PLANNED EVERY MINUTE.", "THEY DON'T KNOW YOU'RE WATCHING.", 'TAG INTRUDERS. DISPATCH POLICE.', 'NOW THEY DO.', 'LOCK IT DOWN!']
  }
];
