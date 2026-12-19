import React, {createContext, useContext} from 'react';
import {Img, staticFile, useCurrentFrame, spring, interpolate, Easing} from 'remotion';
import {W, H, FPS, INK, YEL, BEIGE, CREAM, S, Cam, rng, clamp01, pieces} from './data';
import photos from '../public/photos.json';

export const CamCtx = createContext<Cam>([0, 0, 1]);
export const useCam = () => useContext(CamCtx);

// life of an element: appears at `at`, leaves at `until` (fading over 7 frames before)
export const useLife = (at: number, until = 1e9) => {
  const f = useCurrentFrame();
  const t = f - at;
  const out = clamp01((f - (until - 7)) / 7);
  return {t, vis: f >= at && f < until, out, f};
};
const pop = (t: number, damping = 11, stiffness = 140) => spring({frame: t, fps: FPS, config: {damping, stiffness, mass: 0.8}});
const wipe = (t: number, dur: number) => Easing.bezier(0.3, 0.1, 0.2, 1)(clamp01(t / dur));

export type Pos = {x?: number; y?: number; ll?: [number, number]; dx?: number; dy?: number};
export const usePos = (p: Pos): [number, number] => {
  const c = useCam();
  if (p.ll) return S(p.ll[0], p.ll[1], c, p.dx || 0, p.dy || 0);
  return [p.x as number, p.y as number];
};

const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});

const roughClip = (seed: number, amp = 3) => {
  const r = rng(seed), pts: string[] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) pts.push(`${(i / N) * 100}% ${r() * amp}px`);
  for (let i = 1; i <= 6; i++) pts.push(`calc(100% - ${r() * amp}px) ${(i / 6) * 100}%`);
  for (let i = N; i >= 0; i--) pts.push(`${(i / N) * 100}% calc(100% - ${r() * amp}px)`);
  for (let i = 5; i >= 1; i--) pts.push(`${r() * amp}px ${(i / 6) * 100}%`);
  return `polygon(${pts.join(',')})`;
};

export const Sheet: React.FC<{at: number; until?: number; x: number; y: number; w: number; h: number; seed?: number; ang?: number; color?: string}> = ({at, until, x, y, w, h, seed = 3, ang = -1.2, color = BEIGE}) => {
  const {t, vis, out} = useLife(at, until);
  if (!vis) return null;
  const p = pop(t, 14, 120);
  const enter = interpolate(p, [0, 1], [-70, 0]);
  return (
    <div style={abs(x - w / 2, y - h / 2 + enter, {width: w, height: h, transform: `rotate(${ang + (1 - p) * -3}deg) scale(${1 - out * 0.06})`, opacity: (1 - out) * clamp01(t / 4), filter: 'drop-shadow(5px 9px 9px rgba(40,36,30,.35))'})}>
      <div style={{width: '100%', height: '100%', background: `linear-gradient(135deg, ${color}, #e9e3d4)`, clipPath: roughClip(seed)}} />
    </div>
  );
};

export const Fig: React.FC<Pos & {at: number; until?: number; text: string; size?: number}> = ({at, until, text, size = 24, ...pos}) => {
  const {t, vis, out} = useLife(at, until);
  const [x, y] = usePos(pos);
  if (!vis) return null;
  const p = pop(t, 12, 200);
  return (
    <div style={abs(x, y, {transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * p) * (1 - out * 0.1)})`, opacity: (1 - out) * clamp01(t / 3), background: YEL, color: INK, fontFamily: 'elite', fontSize: size, padding: '3px 12px 1px', whiteSpace: 'nowrap', letterSpacing: 1, boxShadow: '2px 3px 5px rgba(0,0,0,.25)'})}>
      {text}
    </div>
  );
};

export const Title: React.FC<{at: number; until?: number; x: number; y: number; text: string; size?: number}> = ({at, until, x, y, text, size = 68}) => {
  const {t, vis, out} = useLife(at, until);
  if (!vis) return null;
  const p = wipe(t, 11);
  return (
    <div style={abs(x, y, {fontFamily: 'caslon', fontSize: size, color: INK, whiteSpace: 'nowrap', lineHeight: 1.1, clipPath: `inset(-10% ${(1 - p) * 105}% -10% 0)`, transform: `translateX(${(1 - p) * -26}px)`, opacity: 1 - out})}>
      {text}
    </div>
  );
};

export const MapLabel: React.FC<Pos & {at: number; until?: number; text: string; size?: number; sp?: number}> = ({at, until, text, size = 96, sp = 28, ...pos}) => {
  const {t, vis, out} = useLife(at, until);
  const [x, y] = usePos(pos);
  if (!vis) return null;
  const p = wipe(t, 26);
  return (
    <div style={abs(x, y, {transform: 'translate(-50%,-50%)', fontFamily: 'caslon', fontSize: size, color: INK, letterSpacing: sp * (0.4 + 0.6 * p), opacity: p * (1 - out), whiteSpace: 'nowrap', paddingLeft: sp * (0.4 + 0.6 * p)})}>
      {text}
    </div>
  );
};

export const Note: React.FC<Pos & {at: number; until?: number; text: string; size?: number; ang?: number}> = ({at, until, text, size = 76, ang = -3, ...pos}) => {
  const {t, vis, out} = useLife(at, until);
  const [x, y] = usePos(pos);
  if (!vis) return null;
  const n = text.replace(/\n/g, '').length;
  const p = wipe(t, Math.max(10, n * 1.6));
  return (
    <div style={abs(x, y, {fontFamily: 'marker', fontSize: size, color: INK, lineHeight: 1.05, whiteSpace: 'pre', transform: `rotate(${ang}deg)`, transformOrigin: '0 0', clipPath: `inset(-10% ${(1 - p) * 104}% -10% -2%)`, opacity: 1 - out})}>
      {text}
    </div>
  );
};

const LF = ['anton', 'caslon', 'elite', 'marker'];
const BG = [[INK, '#f2eee4'], ['#f6f3ea', INK], [YEL, INK], [INK, YEL], [CREAM, INK]];
export const Ransom: React.FC<Pos & {at: number; until?: number; text: string; size?: number; seed?: number}> = ({at, until, text, size = 110, seed = 3, ...pos}) => {
  const {t, vis, out} = useLife(at, until);
  const [x, y] = usePos(pos);
  if (!vis) return null;
  const r = rng(seed * 17 + text.length);
  const chars = text.split('');
  let k = 0;
  return (
    <div style={abs(x, y, {transform: `translate(-50%,-50%) scale(${1 - out * 0.08})`, display: 'flex', alignItems: 'center', opacity: 1 - out, filter: 'drop-shadow(3px 6px 5px rgba(30,26,20,.35))'})}>
      {chars.map((ch, i) => {
        const font = LF[Math.floor(r() * LF.length)], [bg, fg] = BG[Math.floor(r() * BG.length)];
        const rot = (r() - 0.5) * 13, dy = (r() - 0.5) * size * 0.16, sc = 0.86 + r() * 0.3, skew = (r() - 0.5) * 4;
        if (ch === ' ') return <div key={i} style={{width: size * 0.3}} />;
        const d = k++ * 2.2;
        const p = spring({frame: t - d, fps: FPS, config: {damping: 9, stiffness: 190, mass: 0.7}});
        const wob = Math.sin((t + i * 7) / 17) * 0.7;
        return (
          <div key={i} style={{background: bg, color: fg, fontFamily: font, fontSize: size * sc, padding: `${size * 0.02}px ${size * 0.1}px`, margin: `0 ${size * 0.012}px`, lineHeight: 1.05, transform: `translateY(${dy + (1 - p) * -90}px) rotate(${rot + wob + (1 - p) * 40}deg) skewX(${skew}deg) scale(${p})`, opacity: clamp01((t - d) / 2), clipPath: roughClip(i + seed * 5, 2.5)}}>
            {ch}
          </div>
        );
      })}
    </div>
  );
};

const spline = (pts: [number, number][], n = 16): [number, number][] => {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out: [number, number][] = [];
  for (let i = 1; i < P.length - 2; i++)
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * P[i][a] + (-P[i - 1][a] + P[i + 1][a]) * t + (2 * P[i - 1][a] - 5 * P[i][a] + 4 * P[i + 1][a] - P[i + 2][a]) * t2 + (-P[i - 1][a] + 3 * P[i][a] - 3 * P[i + 1][a] + P[i + 2][a]) * t3)) as [number, number]);
    }
  out.push(pts[pts.length - 1]);
  return out;
};
const toD = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

export const InkCircle: React.FC<{at: number; until?: number; ll: [number, number]; r: [number, number]; seed?: number; w?: number; dur?: number}> = ({at, until, ll, r, seed = 1, w = 5, dur = 10}) => {
  const {t, vis, out} = useLife(at, until);
  const c = useCam();
  if (!vis) return null;
  const [cx, cy] = S(ll[0], ll[1], c);
  const rn = rng(seed * 31), pts: [number, number][] = [];
  const a0 = rn() * 6.28, wob = rn() * 6;
  for (let i = 0; i <= 44; i++) {
    const a = a0 + (i / 44) * 6.28 * 1.12, g = 1 + 0.07 * Math.sin(a * 2 + wob) + (i / 44) * 0.09;
    pts.push([cx + Math.cos(a) * r[0] * g, cy + Math.sin(a) * r[1] * g]);
  }
  const p = wipe(t, dur);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - out}}>
      <path d={toD(pts)} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

export const InkPath: React.FC<{at: number; until?: number; pts?: [number, number][]; ll?: [number, number][]; arrow?: boolean; dashed?: boolean; w?: number; dur?: number; color?: string; head?: number; hl?: boolean}> = ({at, until, pts, ll, arrow, dashed, w = 5, dur = 20, color = INK, head = 26, hl}) => {
  const {t, vis, out} = useLife(at, until);
  const c = useCam();
  if (!vis) return null;
  const base = ll ? ll.map(([lo, la]) => S(lo, la, c)) : (pts as [number, number][]);
  const sp = spline(base, 20);
  const p = wipe(t, dur);
  const e = sp[sp.length - 1], b = sp[Math.max(0, sp.length - 6)];
  const ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
  const hd = (da: number) => `${e[0] - Math.cos(ang + da) * head},${e[1] - Math.sin(ang + da) * head}`;
  const id = `m${at}_${Math.round(base[0][0] * 0 + at)}${base.length}`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: (hl ? 0.8 : 1) * (1 - out), mixBlendMode: hl ? 'multiply' : 'normal'}}>
      <defs>
        <mask id={id}>
          <path d={toD(sp)} fill="none" stroke="#fff" strokeWidth={w + 6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <path d={toD(sp)} fill="none" stroke={color} strokeWidth={w} strokeLinecap={hl ? 'butt' : 'round'} strokeDasharray={dashed ? '16 13' : undefined} />
      </g>
      {arrow && <polyline points={`${hd(0.5)} ${e[0]},${e[1]} ${hd(-0.5)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={clamp01((p - 0.9) * 10)} />}
    </svg>
  );
};

export const Piece: React.FC<Pos & {at: number; until?: number; name: string; scale: number; ang?: number; still?: boolean}> = ({at, until, name, scale, ang = 0, still, ...pos}) => {
  const {t, vis, out} = useLife(at, until);
  const [x, y] = usePos(pos);
  if (!vis) return null;
  const [pw, ph] = pieces[name];
  const p = still ? 1 : spring({frame: t, fps: FPS, config: {damping: 10, stiffness: 150, mass: 0.9}});
  const float = still ? 0 : Math.sin(t / 22) * 3;
  return (
    <Img src={staticFile(`img/${name}.png`)} style={abs(x - (pw * scale) / 2, y - (ph * scale) / 2 + float, {width: pw * scale, height: ph * scale, transform: `rotate(${ang + (1 - p) * 8}deg) scale(${(0.35 + 0.65 * p) * (1 - out * 0.1)})`, opacity: (1 - out) * clamp01(t / 3)})} />
  );
};
export const belowPiece = (name: string, scale: number) => (pieces[name][1] * scale) / 2 + 44;

export const Card: React.FC<{b: number; start: number; until: number; lines: [string, number][]; fig: string; note?: [string, number]}> = ({start, until, lines, fig, note}) => {
  const h = 90 + lines.length * 78 + (note ? 100 : 0);
  return (
    <>
      <Sheet at={start} until={until} x={330} y={40 + h / 2} w={560} h={h} seed={80 + start} />
      <Fig at={start + 3} until={until} x={110} y={72} text={fig} size={22} />
      {lines.map(([text, at], i) => (
        <Title key={i} at={at} until={until} x={78} y={100 + i * 78} text={text} />
      ))}
      {note && <Note at={note[1]} until={until} x={90} y={100 + lines.length * 78 + 4} text={note[0]} size={74} ang={-3} />}
    </>
  );
};

// ---- researched archive photo pinned to a place on the map (public domain, see public/research/credits.json)
export const Photo: React.FC<{at: number; until?: number; k: string; w: number; ll: [number, number]; dx: number; dy: number; ang?: number; link?: boolean}> = ({at, until, k, w, ll, dx, dy, ang = -2, link = true}) => {
  const {t, vis, out} = useLife(at, until);
  const c = useCam();
  if (!vis) return null;
  const ph = (photos as any)[k];
  if (!ph) return null;
  const h = (w * ph.h) / ph.w;
  const [mx, my] = S(ll[0], ll[1], c);
  const cx = mx + dx, cy = my + dy;
  const p = spring({frame: t, fps: FPS, config: {damping: 11, stiffness: 120, mass: 0.9}});
  const lp = wipe(t - 4, 12);
  const kb = 1 + 0.06 * clamp01(t / 150);
  const total = h + 26 + 40;
  return (
    <>
      {link && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - out}}>
          <line x1={mx} y1={my} x2={mx + (cx - mx) * lp} y2={my + (cy - my) * lp} stroke={INK} strokeWidth={3} strokeDasharray="10 8" strokeLinecap="round" />
          <circle cx={mx} cy={my} r={7} fill={YEL} stroke={INK} strokeWidth={2.5} />
        </svg>
      )}
      <div style={abs(cx - w / 2 - 12, cy - total / 2 + (1 - p) * -80, {width: w + 24, transform: `rotate(${ang + (1 - p) * 9}deg) scale(${(0.6 + 0.4 * p) * (1 - out * 0.08)})`, opacity: (1 - out) * clamp01(t / 4), background: '#f6f3ea', padding: '12px 12px 0', boxShadow: '6px 10px 16px rgba(30,26,20,.38)', clipPath: roughClip(w + h, 1.6)})}>
        <div style={{width: w, height: h, overflow: 'hidden', background: '#222'}}>
          <Img src={staticFile(`research/${k}.jpg`)} style={{width: w, height: h, objectFit: 'cover', transform: `scale(${kb})`, filter: 'grayscale(.45) sepia(.35) contrast(1.06)'}} />
        </div>
        <div style={{fontFamily: 'elite', fontSize: Math.max(15, w * 0.058), color: INK, padding: '7px 2px 9px', lineHeight: 1.15, minHeight: 40}}>{ph.cap}</div>
        <div style={abs(w / 2 - 40, -14, {width: 100, height: 30, background: 'rgba(237,189,46,.72)', transform: 'rotate(-3deg)'})} />
      </div>
    </>
  );
};

export const InkCross: React.FC<{at: number; until?: number; ll?: [number, number]; x?: number; y?: number; r?: number; w?: number; color?: string}> = ({at, until, ll, x, y, r = 34, w = 9, color = '#b3261e'}) => {
  const {t, vis, out} = useLife(at, until);
  const c = useCam();
  if (!vis) return null;
  const [px, py] = ll ? S(ll[0], ll[1], c) : [x as number, y as number];
  const p1 = wipe(t, 5), p2 = wipe(t - 4, 5);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - out}}>
      <line x1={px - r} y1={py - r} x2={px - r + 2 * r * p1} y2={py - r + 2 * r * p1} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <line x1={px + r} y1={py - r} x2={px + r - 2 * r * p2} y2={py - r + 2 * r * p2} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </svg>
  );
};

// ---- data visualisation pieces (original graphics, not stock)
export const Bar: React.FC<{at: number; until?: number; x: number; y: number; w: number; from: number; to: number; dur: number; label: string; left: string; right: string; color?: string}> = ({at, until, x, y, w, from, to, dur, label, left, right, color = YEL}) => {
  const {t, vis, out} = useLife(at, until);
  if (!vis) return null;
  const p = wipe(t - 8, dur), v = from + (to - from) * p;
  return (
    <div style={abs(x - w / 2, y, {width: w, opacity: (1 - out) * clamp01(t / 6), transform: `translateY(${(1 - clamp01(t / 10)) * 20}px)`})}>
      <div style={{fontFamily: 'elite', fontSize: 24, color: INK, display: 'flex', justifyContent: 'space-between', marginBottom: 6}}><span>{left}</span><span>{label} {Math.round(v)}%</span><span>{right}</span></div>
      <div style={{height: 26, background: 'rgba(29,28,32,.85)', borderRadius: 4, overflow: 'hidden', boxShadow: '3px 5px 8px rgba(0,0,0,.3)'}}>
        <div style={{width: `${v}%`, height: '100%', background: color}} />
      </div>
    </div>
  );
};

export const Donut: React.FC<{at: number; until?: number; x: number; y: number; r: number; pct: number; label: string; color?: string}> = ({at, until, x, y, r, pct, label, color = YEL}) => {
  const {t, vis, out} = useLife(at, until);
  if (!vis) return null;
  const p = wipe(t - 4, 36), C = 2 * Math.PI * r;
  return (
    <div style={abs(x - r - 16, y - r - 16, {opacity: (1 - out) * clamp01(t / 5), filter: 'drop-shadow(3px 6px 5px rgba(30,26,20,.3))'})}>
      <svg width={2 * r + 32} height={2 * r + 32}>
        <circle cx={r + 16} cy={r + 16} r={r + 16} fill="#f6f1e4" />
        <circle cx={r + 16} cy={r + 16} r={r} fill="none" stroke="rgba(29,28,32,.15)" strokeWidth={22} />
        <circle cx={r + 16} cy={r + 16} r={r} fill="none" stroke={color} strokeWidth={22} strokeDasharray={`${C * pct * p / 100} ${C}`} transform={`rotate(-90 ${r + 16} ${r + 16})`} />
        <text x={r + 16} y={r + 28} textAnchor="middle" fontFamily="anton" fontSize={r * 0.62} fill={INK}>{Math.round(pct * p)}%</text>
      </svg>
      <div style={{fontFamily: 'elite', fontSize: 22, color: INK, textAlign: 'center', marginTop: 4, background: YEL, padding: '2px 8px'}}>{label}</div>
    </div>
  );
};

const TL = [[1870, '1870s'], [1876, '1876'], [1884, '1884'], [1885, '1885'], [1890, '1890'], [1898, '1898'], [1908, '1908'], [1914, '1914']] as [number, string][];
export const Timeline: React.FC<{at: number; until?: number; active: number}> = ({at, until, active}) => {
  const {t, vis, out} = useLife(at, until);
  if (!vis) return null;
  const x0 = 1230, x1 = 1850, y = 52, pos = (yr: number) => x0 + ((yr - 1870) / 44) * (x1 - x0);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: (1 - out) * clamp01(t / 8)}}>
      <svg width={W} height={110} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={3} />
        {TL.map(([yr, lb], i) => {
          const on = i === active;
          return (
            <g key={yr}>
              <circle cx={pos(yr)} cy={y} r={on ? 12 : 6} fill={on ? YEL : '#f6f1e4'} stroke={INK} strokeWidth={3} />
              {(on || yr === 1870 || yr === 1914) && <text x={pos(yr)} y={y + (on ? 42 : 32)} textAnchor="middle" fontFamily="elite" fontSize={on ? 24 : 18} fill={INK} opacity={on ? 1 : 0.55}>{lb}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
