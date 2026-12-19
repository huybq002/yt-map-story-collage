import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import words from '../public/lore_short_words.json';
import spans from '../public/lore_short_spans.json';

const FPS = 30;
export const LS_VO = (spans as number[][])[spans.length - 1][2];
export const LS_DUR = Math.ceil((LS_VO + 2.4) * FPS);
const YEL = '#edbd2e';
const fonts = `
@font-face{font-family:anton;src:url(${staticFile('fonts/anton.ttf')})}
@font-face{font-family:caslon;src:url(${staticFile('fonts/caslon.ttf')})}
@font-face{font-family:elite;src:url(${staticFile('fonts/elite.ttf')})}
@font-face{font-family:marker;src:url(${staticFile('fonts/marker.ttf')})}`;

// one clip of the long video per spoken line: [src seconds, objectPosition x, headline]
const SP = spans as number[][];
const CLIPS: {src: number; pos: string; fit: 'cover' | 'contain'; head: string}[] = [
  {src: 0.2, pos: '8% 50%', fit: 'cover', head: 'YOU DIE HOLDING A GATE'},
  {src: 6.4, pos: '50% 50%', fit: 'cover', head: 'ALONE.'},
  {src: 10.1, pos: '50% 50%', fit: 'cover', head: 'THE DARK IS NOT THE MONSTER'},
  {src: 68.4, pos: '50% 50%', fit: 'cover', head: "THE ORDER'S STORY"},
  {src: 132.3, pos: '55% 50%', fit: 'cover', head: 'THE LEDGER THEY HID'},
  {src: 13.1, pos: '50% 50%', fit: 'cover', head: 'TWO WORDS.'},
  {src: 242.6, pos: '100% 50%', fit: 'cover', head: 'THE FULL LIFE'},
];
const T0 = (i: number) => Math.max(0, SP[i][1] - 0.25);
const T1 = (i: number) => (i + 1 < SP.length ? SP[i + 1][1] - 0.25 : LS_VO + 2.4);
const FIX: Record<string, string> = {Edrick: 'Edric', 'Edrick,': 'Edric,'};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const WS = words as {w: string; t: number; line: number}[];
  const chunks = React.useMemo(() => {
    const out: {words: {w: string; f: number}[]; from: number; to: number}[] = [];
    let cur: typeof WS = [];
    WS.forEach((x, i) => {
      cur.push(x);
      const nl = WS[i + 1] && WS[i + 1].line !== x.line;
      if (/[.?!]$/.test(x.w) || (/[,;:]$/.test(x.w) && cur.length >= 2) || cur.length >= 4 || nl || i === WS.length - 1) {
        out.push({words: cur.map((c) => ({w: FIX[c.w] ?? c.w, f: Math.round(c.t * FPS)})), from: 0, to: 0}); cur = [];
      }
    });
    out.forEach((c, i) => { c.from = c.words[0].f - 3; c.to = out[i + 1] ? Math.min(out[i + 1].words[0].f - 3, c.words[c.words.length - 1].f + 34) : c.words[c.words.length - 1].f + 40; });
    return out;
  }, []);
  const ch = chunks.find((c) => f >= c.from && f < c.to);
  if (!ch) return null;
  const ap = Math.min(1, (f - ch.from) / 4);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 1420, display: 'flex', justifyContent: 'center', opacity: ap, transform: `translateY(${(1 - ap) * 16}px)`}}>
      <div style={{background: 'rgba(12,10,12,.9)', borderRadius: 18, padding: '12px 30px 18px', fontFamily: 'caslon', fontSize: 68, color: '#f3efe6', textAlign: 'center', lineHeight: 1.1, boxShadow: '0 8px 22px rgba(0,0,0,.5)'}}>
        {ch.words.map((w, i) => {
          const on = f >= w.f - 2, cur = on && (ch.words[i + 1] ? f < ch.words[i + 1].f - 2 : true);
          return <span key={i} style={{color: on ? '#f3efe6' : 'rgba(243,239,230,.4)', background: cur ? 'rgba(237,189,46,.4)' : 'transparent', borderRadius: 8, padding: '0 6px', marginRight: 6}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

export const LoreShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const idx = Math.max(0, CLIPS.findIndex((_, i) => t >= T0(i) && t < T1(i)));
  const c = CLIPS[idx], local = t - T0(idx);
  const vid = (extra: React.CSSProperties, fit: 'cover' | 'contain', pos?: string) => (
    <Sequence from={Math.round(T0(idx) * FPS)} layout="none"><OffthreadVideo src={staticFile('lore/out.mp4')} startFrom={Math.round(c.src * FPS)} muted style={{width: '100%', height: '100%', objectFit: fit, objectPosition: pos, ...extra}} /></Sequence>
  );
  const zoom = 1 + 0.05 * (local / Math.max(1, T1(idx) - T0(idx)));
  const pop = interpolate(f - Math.round(T0(idx) * FPS), [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cta = interpolate(t, [LS_VO - 0.6, LS_VO - 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0a0709'}}>
      <style>{fonts}</style>
      <AbsoluteFill style={{filter: 'blur(38px) brightness(.55)', transform: 'scale(1.35)'}}>{vid({}, 'cover', c.pos)}</AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 430, width: 1080, height: 950, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,.7)'}}>
        <div style={{width: '100%', height: '100%', transform: `scale(${c.fit === 'cover' ? zoom : 1})`}}>{vid({}, c.fit, c.pos)}</div>
      </div>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: 'elite', fontSize: 28, letterSpacing: 6, color: YEL, background: 'rgba(16,10,14,.9)', padding: '8px 22px'}}>WHAT IF LORE · LIVE THEIR LIFE</div>
      </div>
      <div style={{position: 'absolute', top: 250, left: 40, right: 40, textAlign: 'center', fontFamily: 'anton', fontSize: 104, lineHeight: 1.02, color: '#f6efe0', textShadow: '0 6px 0 #000, 0 0 30px rgba(0,0,0,.8)', opacity: pop, transform: `translateY(${(1 - pop) * 24}px)`}}>{c.head}</div>
      <Captions />
      <AbsoluteFill style={{opacity: cta, background: 'rgba(10,7,9,.82)', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: 'elite', fontSize: 30, letterSpacing: 8, color: YEL, marginTop: -330}}>THE FULL LIFE · 4 MIN</div>
        <div style={{fontFamily: 'caslon', fontSize: 92, color: '#f6efe0', textAlign: 'center', lineHeight: 1.05, marginTop: 24, padding: '0 50px'}}>Live Your Entire Life as the Last Warden</div>
        <div style={{fontFamily: 'anton', fontSize: 180, color: '#f6efe0', marginTop: 10, transform: `translateY(${Math.sin(f / 6) * 14}px)`}}>↓</div>
        <div style={{fontFamily: 'elite', fontSize: 34, color: '#d9cfbd'}}>Link below</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 8, background: 'rgba(255,255,255,.15)'}}><div style={{width: `${(Math.min(t, LS_VO) / LS_VO) * 100}%`, height: '100%', background: YEL}} /></div>
    </AbsoluteFill>
  );
};
