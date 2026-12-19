import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, spring} from 'remotion';
import words from '../public/short_words.json';
import spans from '../public/short_spans.json';
import photos from '../public/photos.json';
import timing from '../public/timing.json';
import {M, MW, MH, rng, clamp01, INK, YEL} from './data';

export const SW = 1080, SH = 1920, FPS = 30;
export const VO_S = (spans as number[][])[spans.length - 1][2];
export const SHORT_DUR = Math.ceil((VO_S + 2.0) * FPS);

type Wd = {w: string; t: number; line: number};
const WS = words as Wd[];
// time (s) of a word in a line
const T = (line: number, word: string, nth = 0) => {
  const m = WS.filter((x) => x.line === line && x.w.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(word.toLowerCase()));
  if (!m[nth]) throw new Error(`no word ${word} in line ${line}`);
  return m[nth].t;
};
const F = (s: number) => Math.round(s * FPS);
const sm = (p: number) => p * p * (3 - 2 * p);
const RED = '#b3261e';

const fonts = `
@font-face{font-family:anton;src:url(${staticFile('fonts/anton.ttf')})}
@font-face{font-family:caslon;src:url(${staticFile('fonts/caslon.ttf')})}
@font-face{font-family:elite;src:url(${staticFile('fonts/elite.ttf')})}
@font-face{font-family:marker;src:url(${staticFile('fonts/marker.ttf')})}`;

// ---- camera: [seconds, lon, lat, zoom]
const KEYS: [number, number, number, number][] = [
  [0, 15, 18, 0.52], [3.0, 15, 18, 0.52], [4.6, 13.4, 36, 1.05], [5.7, 13.4, 36, 1.05], [11.2, 13.4, 36, 1.12],
  [13.4, 17, 14, 0.52], [16.2, 17, 8, 0.52], [18.0, 21, -3, 0.86], [23.8, 22, -4, 0.94], [29.5, 22, -4, 0.94],
];
const inOut = (p: number) => sm(clamp01(p));
const camAt = (t: number): [number, number, number] => {
  let a = KEYS[0], b = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  const p = b[0] === a[0] ? 1 : inOut((t - a[0]) / (b[0] - a[0]));
  const z = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * p);
  const [ax, ay] = M(a[1], a[2]), [bx, by] = M(b[1], b[2]);
  let cx = ax + (bx - ax) * p, cy = ay + (by - ay) * p;
  cx = Math.min(MW - SW / 2 / z, Math.max(SW / 2 / z, cx));
  cy = Math.min(MH - SH / 2 / z, Math.max(SH / 2 / z, cy));
  return [cx, cy, z];
};
const scr = (lon: number, lat: number, c: [number, number, number]): [number, number] => {
  const [x, y] = M(lon, lat);
  return [(x - c[0]) * c[2] + SW / 2, (y - c[1]) * c[2] + SH / 2];
};

const MapLayer: React.FC<{cam: [number, number, number]}> = ({cam}) => {
  const f = useCurrentFrame();
  const [cx, cy, z] = cam;
  const L: React.CSSProperties = {position: 'absolute', width: MW, height: MH};
  const tB = F(T(5, 'so')), pb = clamp01((f - tB) / 80), thrB = -200 + (MW + 400) * pb;
  const bMask = `linear-gradient(to right, #000 ${thrB}px, transparent ${thrB + 220}px)`;
  const tC = F(T(5, 'owned', 0) - 0.2), congoOp = clamp01((f - tC) / 36);
  const tCoast = F(0.2), coast = clamp01((f - tCoast) / 40);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, transformOrigin: '0 0', transform: `translate(${SW / 2 - cx * z}px, ${SH / 2 - cy * z}px) scale(${z})`}}>
      <div style={{...L, background: 'linear-gradient(180deg,#9ec4cc 0%,#b4d3d6 45%,#8fb8c4 100%)'}} />
      <Img src={staticFile('img/land.png')} style={L} />
      <Img src={staticFile('img/map0.png')} style={{...L, mixBlendMode: 'multiply'}} />
      <Img src={staticFile('img/y_coast.png')} style={{...L, mixBlendMode: 'multiply', opacity: coast * (1 - clamp01((f - tB) / 30))}} />
      {f >= tC && <Img src={staticFile('img/y_congo.png')} style={{...L, mixBlendMode: 'multiply', opacity: congoOp}} />}
      {f >= tB && <Img src={staticFile('img/borders.png')} style={{...L, WebkitMaskImage: bMask, maskImage: bMask}} />}
    </div>
  );
};

// life of an element between seconds a and b
const useLife = (a: number, b = 999) => {
  const f = useCurrentFrame();
  const t = f - F(a), vis = t >= 0 && f < F(b) + 8;
  const out = clamp01((f - F(b)) / 8);
  return {t, vis, out};
};
const pop = (t: number) => spring({frame: t, fps: FPS, config: {damping: 11, stiffness: 150, mass: 0.8}});

const Ransom: React.FC<{a: number; b?: number; x: number; y: number; text: string; size?: number; seed?: number; ang?: number; color?: string}> = ({a, b, x, y, text, size = 130, seed = 4, ang = -2, color}) => {
  const {t, vis, out} = useLife(a, b);
  if (!vis) return null;
  const r = rng(seed);
  const pal: [string, string][] = [['#111', '#f3ecd9'], [YEL, '#111'], ['#f3ecd9', '#111'], ['#e6dcc2', '#111'], ['#111', YEL]];
  const chars = text.split('');
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${ang}deg) scale(${(0.5 + 0.5 * pop(t)) * (1 - out * 0.1)})`, opacity: (1 - out) * clamp01(t / 3), display: 'flex', gap: size * 0.05, whiteSpace: 'nowrap', filter: 'drop-shadow(4px 7px 8px rgba(0,0,0,.35))'}}>
      {chars.map((ch, i) => {
        if (ch === ' ') return <div key={i} style={{width: size * 0.3}} />;
        const [bg, fg] = color ? [color, '#fff'] : pal[Math.floor(r() * pal.length)];
        return <div key={i} style={{background: bg, color: fg, fontFamily: i % 3 === 1 ? 'caslon' : 'anton', fontSize: size * (0.85 + r() * 0.3), lineHeight: 1, padding: `${size * 0.06}px ${size * 0.1}px`, transform: `rotate(${(r() - 0.5) * 9}deg) translateY(${(r() - 0.5) * size * 0.14}px)`}}>{ch}</div>;
      })}
    </div>
  );
};

const Stamp: React.FC<{a: number; b?: number; x: number; y: number; text: string; size?: number; ang?: number}> = ({a, b, x, y, text, size = 150, ang = -9}) => {
  const {t, vis, out} = useLife(a, b);
  if (!vis) return null;
  const k = interpolate(t, [0, 5, 9], [2.2, 0.94, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${ang}deg) scale(${k})`, opacity: (1 - out) * clamp01(t / 2), border: `14px solid ${RED}`, color: RED, fontFamily: 'anton', fontSize: size, letterSpacing: 6, padding: '4px 36px', whiteSpace: 'nowrap', background: 'rgba(246,241,228,.55)', borderRadius: 10, mixBlendMode: 'multiply'}}>{text}</div>
  );
};

const Polaroid: React.FC<{a: number; b?: number; k: string; w: number; x: number; y: number; ang?: number}> = ({a, b, k, w, x, y, ang = -3}) => {
  const {t, vis, out} = useLife(a, b);
  if (!vis) return null;
  const ph = (photos as any)[k];
  const h = (w * ph.h) / ph.w, p = pop(t), kb = 1 + 0.07 * clamp01(t / 150);
  return (
    <div style={{position: 'absolute', left: x - w / 2 - 14, top: y - h / 2 - 14 + (1 - p) * -90, width: w + 28, transform: `rotate(${ang + (1 - p) * 9}deg) scale(${(0.6 + 0.4 * p) * (1 - out * 0.08)})`, opacity: (1 - out) * clamp01(t / 4), background: '#f6f3ea', padding: '14px 14px 0', boxShadow: '8px 14px 22px rgba(30,26,20,.45)'}}>
      <div style={{width: w, height: h, overflow: 'hidden', background: '#222'}}>
        <Img src={staticFile(`research/${k}.jpg`)} style={{width: w, height: h, objectFit: 'cover', transform: `scale(${kb})`, filter: 'grayscale(.45) sepia(.35) contrast(1.06)'}} />
      </div>
      <div style={{fontFamily: 'elite', fontSize: 22, color: INK, padding: '9px 2px 12px', lineHeight: 1.15}}>{(photos as any)[k].cap}</div>
      <div style={{position: 'absolute', left: w / 2 - 20, top: -16, width: 110, height: 32, background: 'rgba(237,189,46,.75)', transform: 'rotate(-3deg)'}} />
    </div>
  );
};

const Note: React.FC<{a: number; b?: number; x: number; y: number; text: string; size?: number; ang?: number; color?: string}> = ({a, b, x, y, text, size = 84, ang = -4, color = INK}) => {
  const {t, vis, out} = useLife(a, b);
  if (!vis) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${ang}deg) scale(${0.7 + 0.3 * pop(t)})`, opacity: (1 - out) * clamp01(t / 4), fontFamily: 'marker', fontSize: size, color, whiteSpace: 'nowrap', textShadow: '0 0 12px rgba(246,241,228,.9), 0 0 4px rgba(246,241,228,.9)'}}>{text}</div>;
};

const Sheet: React.FC<{a: number; b?: number; x: number; y: number; w: number; h: number; ang?: number}> = ({a, b, x, y, w, h, ang = -1}) => {
  const {t, vis, out} = useLife(a, b);
  if (!vis) return null;
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#f1ede4', transform: `rotate(${ang}deg) scale(${0.85 + 0.15 * pop(t)})`, opacity: (1 - out) * clamp01(t / 4), boxShadow: '6px 12px 22px rgba(30,26,20,.4)'}} />;
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const chunks = React.useMemo(() => {
    const out: {words: {w: string; f: number}[]; from: number; to: number}[] = [];
    let cur: Wd[] = [];
    WS.forEach((x, i) => {
      cur.push(x);
      const nextLine = WS[i + 1] && WS[i + 1].line !== x.line;
      const brk = /[.?!]$/.test(x.w) || (/[,;:]$/.test(x.w) && cur.length >= 2) || cur.length >= 4 || nextLine || i === WS.length - 1;
      if (brk) { out.push({words: cur.map((c) => ({w: c.w.replace(/^70$/, 'seventy'), f: F(c.t)})), from: 0, to: 0}); cur = []; }
    });
    out.forEach((c, i) => { c.from = c.words[0].f - 3; c.to = out[i + 1] ? Math.min(out[i + 1].words[0].f - 3, c.words[c.words.length - 1].f + 34) : c.words[c.words.length - 1].f + 40; });
    return out;
  }, []);
  const ch = chunks.find((c) => f >= c.from && f < c.to);
  if (!ch) return null;
  const ap = Math.min(1, (f - ch.from) / 4);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 1330, display: 'flex', justifyContent: 'center', opacity: ap, transform: `translateY(${(1 - ap) * 16}px)`}}>
      <div style={{background: 'rgba(24,22,26,.88)', borderRadius: 18, padding: '12px 30px 18px', fontFamily: 'caslon', fontSize: 70, color: '#f3efe6', textAlign: 'center', lineHeight: 1.1, boxShadow: '0 8px 22px rgba(0,0,0,.35)'}}>
        {ch.words.map((w, i) => {
          const on = f >= w.f - 2, cur = on && (ch.words[i + 1] ? f < ch.words[i + 1].f - 2 : true);
          return <span key={i} style={{color: on ? '#f3efe6' : 'rgba(243,239,230,.4)', background: cur ? 'rgba(237,189,46,.4)' : 'transparent', borderRadius: 8, padding: '0 6px', marginRight: 6}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

const Bars: React.FC<{a: number; b?: number; y: number}> = ({a, b, y}) => {
  const {t, vis, out} = useLife(a, b);
  if (!vis) return null;
  const e = sm(clamp01(t / 36)), W0 = 860;
  const row = (label: string, sub: string, frac: number, col: string, yy: number) => (
    <div style={{position: 'absolute', left: 0, top: yy, width: W0}}>
      <div style={{fontFamily: 'elite', fontSize: 28, color: INK, letterSpacing: 1}}>{label} <span style={{opacity: 0.7}}>· {sub}</span></div>
      <div style={{height: 38, marginTop: 6, background: 'rgba(29,28,32,.12)'}}><div style={{height: '100%', width: `${Math.max(0.6, frac * e * 100)}%`, background: col}} /></div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 110, top: y, width: W0, height: 210, opacity: (1 - out) * clamp01(t / 4)}}>
      {row('BELGIUM', '30,500 km²', 30500 / 2344000, INK, 14)}
      {row('LEOPOLD\'S CONGO', '2,340,000 km²', 1, YEL, 112)}
    </div>
  );
};

const Ring: React.FC<{a: number; b: number; cx: number; cy: number}> = ({a, b, cx, cy}) => {
  const f = useCurrentFrame();
  if (f < F(a) || f > F(b) + 8) return null;
  const out = clamp01((f - F(b)) / 8);
  return (
    <>
      {Array.from({length: 14}, (_, i) => {
        const t0 = F(a) + i * 3, t = f - t0;
        if (t < 0) return null;
        const ang = (2 * Math.PI * i) / 14 - Math.PI / 2, x = cx + 400 * Math.cos(ang), y = cy + 370 * Math.sin(ang);
        const sc = 0.4, w = 262 * sc, h = 332 * sc, p = pop(t);
        return <Img key={i} src={staticFile(`img/p${i}.png`)} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${(i - 7) * 3}deg) scale(${(0.35 + 0.65 * p) * (1 - out * 0.1)})`, opacity: (1 - out) * clamp01(t / 3)}} />;
      })}
    </>
  );
};

const Counter: React.FC<{a: number; to: number; b: number; x: number; y: number}> = ({a, to, b, x, y}) => {
  const f = useCurrentFrame();
  const n = Math.min(to, 1 + Math.floor(Math.max(0, f - F(a)) / 3));
  if (f < F(a) || f > F(b) + 8) return null;
  return <Ransom a={a} b={b} x={x} y={y} text={String(n)} size={300} seed={11 + n} ang={-3} />;
};

export const Short: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = camAt(t);
  const bob = [Math.sin(f / 55) * 6, Math.cos(f / 70) * 5];
  const camB: [number, number, number] = [cam[0] + bob[0] / cam[2], cam[1] + bob[1] / cam[2], cam[2]];
  const ber = scr(13.4, 52.52, camB), cong = scr(23, -2, camB);
  const tEnd = VO_S - 2.7;
  const cta = clamp01((f - F(tEnd)) / 14);
  return (
    <AbsoluteFill style={{background: '#9ec4cc'}}>
      <style>{fonts}</style>
      <MapLayer cam={camB} />
      <AbsoluteFill style={{background: '#f6f1e7', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundSize: 'cover', mixBlendMode: 'soft-light', opacity: 0.3}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 58%, rgba(18,48,64,.4) 100%)'}} />

      {/* series tag */}
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: 'elite', fontSize: 28, letterSpacing: 6, color: YEL, background: 'rgba(16,48,63,.9)', padding: '8px 22px'}}>MAP STORIES · HISTORY, CHECKED</div>
      </div>

      {/* 1 hook */}
      <Sheet a={0.1} b={4.1} x={540} y={330} w={900} h={190} />
      <Note a={0.25} b={4.1} x={540} y={300} text="Who drew Africa's" size={76} ang={-2} />
      <Note a={0.7} b={4.1} x={540} y={385} text="borders?" size={84} ang={-2} color={RED} />
      <Polaroid a={T(1, 'at')} b={5.75} k="berlin_conference" w={800} x={540} y={760} ang={-2.5} />
      <Ransom a={T(1, 'berlin')} b={4.1} x={540} y={1130} text="BERLIN, 1884" size={96} seed={5} />
      {/* 2 half true */}
      <Stamp a={T(2, 'half') - 0.1} b={5.75} x={540} y={800} text="HALF TRUE" size={190} />
      {/* 3 fourteen / zero */}
      <Ring a={T(3, '14') - 0.15} b={11.3} cx={540} cy={820} />
      <Counter a={T(3, '14') - 0.05} to={14} b={9.05} x={540} y={820} />
      <Note a={T(3, '14') + 1.2} b={9.05} x={540} y={1262} text="countries, 1884" size={70} ang={-2} />
      <Sheet a={T(3, 'not') - 0.05} b={11.4} x={540} y={820} w={760} h={600} ang={1.5} />
      <Ransom a={T(3, 'not') + 0.1} b={11.4} x={540} y={760} text="0" size={380} seed={21} ang={-3} color={RED} />
      <Note a={T(3, 'african') } b={11.4} x={540} y={1030} text="African leaders invited" size={64} ang={-2} />
      {/* 4 twist */}
      <Note a={T(4, 'twist') - 0.1} b={15.3} x={ber[0]} y={Math.max(260, ber[1] - 120)} text="BERLIN" size={78} ang={-4} />
      <Stamp a={T(4, 'drew') - 0.2} b={15.3} x={540} y={640} text="NO BORDERS DRAWN" size={90} ang={-5} />
      {/* 5 who did / king */}
      <Ransom a={T(5, 'who') - 0.1} b={17.4} x={540} y={760} text="WHO?" size={300} seed={31} ang={-4} />
      <Polaroid a={T(5, 'king') - 0.2} b={tEnd + 0.4} k="leopold" w={500} x={330} y={650} ang={-3.5} />
      <Note a={T(5, 'king')} b={tEnd + 0.4} x={760} y={430} text="Leopold II" size={72} ang={4} />
      <Sheet a={T(5, 'more') - 0.1} b={tEnd + 0.4} x={540} y={1170} w={900} h={250} ang={0.8} />
      <Bars a={T(5, 'more')} b={tEnd + 0.4} y={1062} />
      <Stamp a={T(5, 'never')} b={tEnd + 0.4} x={650} y={990} text="NEVER VISITED" size={96} ang={-7} />

      {/* CTA */}
      {f >= F(tEnd) && (
        <AbsoluteFill style={{opacity: cta, background: '#10303f', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: 'elite', fontSize: 32, letterSpacing: 8, color: YEL, marginTop: -420}}>THE FULL STORY</div>
          <div style={{fontFamily: 'caslon', fontSize: 100, color: '#f6f1e4', textAlign: 'center', lineHeight: 1.05, marginTop: 28, padding: '0 60px'}}>Who Really Drew<br />Africa's Borders?</div>
          <div style={{fontFamily: 'marker', fontSize: 70, color: YEL, marginTop: 60, transform: 'rotate(-3deg)'}}>4 minutes · sources shown</div>
          <div style={{fontFamily: 'anton', fontSize: 190, color: '#f6f1e4', marginTop: 20, transform: `translateY(${Math.sin(f / 6) * 16}px)`}}>↓</div>
          <div style={{fontFamily: 'elite', fontSize: 34, color: '#cfe0e3', marginTop: 4}}>Link below</div>
          <div style={{position: 'absolute', top: 1560, left: 0, right: 0, textAlign: 'center', fontFamily: 'elite', fontSize: 22, color: '#9fb9bf'}}>Images: public domain via Wikimedia Commons</div>
        </AbsoluteFill>
      )}
      {/* captions above the CTA so the voice line stays readable */}
      <Captions />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 8, background: 'rgba(29,28,32,.25)'}}><div style={{width: `${(Math.min(t, VO_S) / VO_S) * 100}%`, height: '100%', background: YEL}} /></div>
    </AbsoluteFill>
  );
};
