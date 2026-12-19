import timing from '../public/timing.json';
import {Easing, interpolate} from 'remotion';

export const W = 1920, H = 1080, FPS = 30, VO = 4;
export const DUR60 = 1836;
export const VO_END = 6977;
export const END_CARD = 270;
export const DUR_FULL = VO_END + END_CARD;
export const INK = '#1d1c20', YEL = '#edbd2e', BOARD = '#efebe3', CREAM = '#ece4d2', BEIGE = '#f1ede4';

// ---- map projection (matches the Python atlas)
const COS = Math.cos((15 * Math.PI) / 180), K = 40, LON0 = -50, LAT1 = 60;
export const MW = timing.mapW, MH = timing.mapH;
export const M = (lon: number, lat: number): [number, number] => [(lon - LON0) * COS * K, (LAT1 - lat) * K];

// ---- word cues
type Wd = {w: string; raw: string; t: number; f: number; span: number};
const words = timing.words as Wd[];
const beatWords = (b: number) => {
  const lo = timing.beats[b], hi = timing.beats[b + 1] ?? 99;
  return words.filter((w) => w.span >= lo && w.span < hi);
};
export const cue = (b: number, word: string, off = 0, nth = 0) => {
  const ws = beatWords(b).filter((w) => w.w.startsWith(word.toLowerCase()));
  if (!ws[nth]) throw new Error(`cue word not found in beat ${b}: ${word}`);
  return ws[nth].f + VO + off;
};
export const NB = 17;
export const STARTS = [0, ...Array.from({length: NB - 1}, (_, i) => beatWords(i + 1)[0].f + VO - 6)];
export const ENDB = [...STARTS.slice(1), VO_END];

// ---- camera
export type Cam = [number, number, number];
const C = (lon: number, lat: number, z: number): Cam => {
  const [x, y] = M(lon, lat);
  return [x, y, z];
};
const BEAT_CAMS: [Cam, number][] = [
  [C(14, 24, 0.4), 1.06], [C(18, 2, 0.37), 1.04], [C(10, 28, 0.42), 1.04], [C(14, -3, 1.0), 1.06],
  [C(12.5, -5.5, 1.25), 1.05], [C(12, 52, 1.2), 1.05], [C(12, 52, 1.2), 1.0], [C(12, 52, 1.2), 1.0],
  [C(10, 4, 0.5), 1.05], [C(14, -1, 0.82), 1.05], [C(18, 4, 0.36), 1.04], [C(24, -15, 0.74), 1.05],
  [C(32, 10, 1.25), 1.05], [C(18, 4, 0.44), 1.05], [C(20, 2, 0.62), 1.05], [C(20, 3, 0.36), 1.04], [C(18, 28, 0.4), 1.05],
];
type Key = {f: number; c: Cam; ease: boolean};
const KEYS: Key[] = [];
BEAT_CAMS.forEach(([c, dr], b) => {
  const f0 = b === 0 ? 0 : STARTS[b] + 70;
  const end = b < NB - 1 ? STARTS[b + 1] - 30 : ENDB[b] + END_CARD;
  if (b === 5) {
    // wide Europe first (Portugal and Leopold ask for a conference), then in on Berlin
    const eu = C(8, 44, 0.6);
    const f14 = cue(5, 'fourteen');
    KEYS.push({f: f0, c: eu, ease: true}, {f: f14 - 60, c: eu, ease: false}, {f: f14 - 10, c, ease: true}, {f: end, c: [c[0], c[1], c[2] * dr], ease: false});
    return;
  }
  KEYS.push({f: f0, c, ease: b > 0});
  KEYS.push({f: end, c: [c[0], c[1], c[2] * dr], ease: false});
});
const inOut = Easing.bezier(0.55, 0, 0.18, 1);
export const camAt = (f: number): Cam => {
  if (f <= KEYS[0].f) return KEYS[0].c;
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i], b = KEYS[i + 1];
    if (f >= a.f && f <= b.f) {
      let t = (f - a.f) / Math.max(1, b.f - a.f);
      // transitions between beats (b.ease) glide; drift inside a beat is gently eased
      t = b.ease ? inOut(t) : Easing.bezier(0.3, 0.1, 0.7, 0.9)(t);
      const z = Math.exp(Math.log(a.c[2]) + (Math.log(b.c[2]) - Math.log(a.c[2])) * t);
      return [a.c[0] + (b.c[0] - a.c[0]) * t, a.c[1] + (b.c[1] - a.c[1]) * t, z];
    }
  }
  return KEYS[KEYS.length - 1].c;
};
export const S = (lon: number, lat: number, c: Cam, dx = 0, dy = 0): [number, number] => {
  const [x, y] = M(lon, lat);
  return [(x - c[0]) * c[2] + W / 2 + dx, (y - c[1]) * c[2] + H / 2 + dy];
};

// ---- seeded random
export const rng = (seed: number) => {
  let a = seed * 2654435761 >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = interpolate;
export const pieces = timing.pieces as unknown as Record<string, [number, number]>;

// ---- captions
export type Chunk = {from: number; to: number; words: {raw: string; f: number}[]};
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  const lastF = VO_END;
  const bySpan: Record<number, Wd[]> = {};
  words.forEach((w) => ((bySpan[w.span] ||= []).push(w)));
  Object.values(bySpan).forEach((ws) => {
    let cur: Wd[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const brk = (/[.?!]$/.test(w.raw) && cur.length >= 2) || (/[,;:]$/.test(w.raw) && cur.length >= 3);
      if (cur.length >= 6 || brk || i === ws.length - 1) { out.push({from: 0, to: 0, words: cur.map((x) => ({raw: x.raw, f: x.f + VO}))}); cur = []; }
    });
  });
  out.forEach((c, i) => {
    c.from = c.words[0].f - 4;
    const next = out[i + 1];
    c.to = next ? Math.min(next.words[0].f - 4, c.words[c.words.length - 1].f + 50) : lastF;
  });
  return out.filter((c) => c.from < lastF);
})();
