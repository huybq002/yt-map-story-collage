import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {W, H, INK, YEL, M, MW, MH, cue, STARTS, ENDB, camAt, CHUNKS, VO_END, DUR_FULL, clamp01} from './data';
import {CamCtx, Card, Fig, MapLabel, Note, Ransom, InkCircle, InkPath, InkCross, Piece, Photo, Sheet, Bar, Donut, Timeline, belowPiece} from './parts';
import credits from '../public/research/credits.json';

type LL = [number, number];
const BER: LL = [13.4, 52.52], BRU: LL = [4.35, 50.85], BRZ: LL = [15.28, -4.27], CGM: LL = [12.4, -6.05], FAS: LL = [32.12, 9.88];
const GAB: LL = [9.4, 0.4], ALG: LL = [3.06, 36.77], CAPE: LL = [18.42, -33.92], LUA: LL = [13.23, -8.84], MAP: LL = [32.58, -25.97];
const LIS: LL = [-9.14, 38.72], ADD: LL = [38.75, 9.03], MON: LL = [-10.8, 6.3];

const fonts = `
@font-face{font-family:anton;src:url(${staticFile('fonts/anton.ttf')})}
@font-face{font-family:caslon;src:url(${staticFile('fonts/caslon.ttf')})}
@font-face{font-family:elite;src:url(${staticFile('fonts/elite.ttf')})}
@font-face{font-family:marker;src:url(${staticFile('fonts/marker.ttf')})}`;

const sm = (p: number) => p * p * (3 - 2 * p);

const MapLayer: React.FC<{cam: [number, number, number]}> = ({cam}) => {
  const f = useCurrentFrame();
  const [cx, cy, z] = cam;
  const tr = `translate(${W / 2 - cx * z}px, ${H / 2 - cy * z}px) scale(${z})`;
  // coast paint wipes down the continent
  const t0 = cue(1, 'ten', -8);
  const e = sm(clamp01((f - t0) / 70));
  const yLo = M(0, 40)[1], yHi = M(0, -36)[1], thr = yLo + (yHi - yLo) * e;
  const coastMask = `linear-gradient(to bottom, #000 ${thr}px, transparent ${thr + 90}px)`;
  // Leopold's Congo fades in
  const tC = cue(8, 'leopold', 0), congoOp = clamp01((f - tC) / 40);
  // 1914: the whole continent is painted left to right
  const tA = cue(15, '1914', -4), pa = clamp01((f - tA) / 90), thrX = -200 + (MW + 400) * pa;
  const africaMask = `linear-gradient(to right, #000 ${thrX}px, transparent ${thrX + 220}px)`;
  // modern borders sweep in left to right
  const tB = cue(10, 'deals', -10), pb = clamp01((f - tB) / 120), thrB = -200 + (MW + 400) * pb;
  const bMask = `linear-gradient(to right, #000 ${thrB}px, transparent ${thrB + 220}px)`;
  const L: React.CSSProperties = {position: 'absolute', width: MW, height: MH};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, transformOrigin: '0 0', transform: tr}}>
      <div style={{...L, background: 'linear-gradient(180deg,#9ec4cc 0%,#b4d3d6 45%,#8fb8c4 100%)'}} />
      <Img src={staticFile('img/land.png')} style={L} />
      <Img src={staticFile('img/map0.png')} style={{...L, mixBlendMode: 'multiply'}} />
      {f >= t0 && <Img src={staticFile('img/y_coast.png')} style={{...L, mixBlendMode: 'multiply', opacity: f > cue(15, '1914', -4) + 40 ? Math.max(0, 1 - (f - cue(15, '1914', -4) - 40) / 40) : 1, WebkitMaskImage: coastMask, maskImage: coastMask}} />}
      {f >= tC && <Img src={staticFile('img/y_congo.png')} style={{...L, mixBlendMode: 'multiply', opacity: congoOp * (f > tA + 20 ? Math.max(0, 1 - (f - tA - 20) / 40) : 1)}} />}
      {f >= tA && <Img src={staticFile('img/y_africa.png')} style={{...L, mixBlendMode: 'multiply', WebkitMaskImage: africaMask, maskImage: africaMask}} />}
      {f >= tB && <Img src={staticFile('img/borders.png')} style={{...L, WebkitMaskImage: bMask, maskImage: bMask}} />}
    </div>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const ch = CHUNKS.find((c) => f >= c.from && f < c.to);
  if (!ch) return null;
  const appear = Math.min(1, (f - ch.from) / 5), vanish = Math.min(1, (ch.to - f) / 5);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: Math.min(appear, vanish), transform: `translateY(${(1 - appear) * 14}px)`}}>
      <div style={{background: 'rgba(24,22,26,.86)', borderRadius: 14, padding: '10px 26px 14px', fontFamily: 'caslon', fontSize: 46, color: '#f3efe6', whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(0,0,0,.3)'}}>
        {ch.words.map((w, i) => {
          const on = f >= w.f - 2, cur = on && (ch.words[i + 1] ? f < ch.words[i + 1].f - 2 : true);
          return <span key={i} style={{color: on ? '#f3efe6' : 'rgba(243,239,230,.42)', background: cur ? 'rgba(237,189,46,.32)' : 'transparent', borderRadius: 6, padding: '0 3px', marginRight: 10}}>{w.raw}</span>;
        })}
      </div>
    </div>
  );
};

const CHAPTERS = ['The hook', 'The 1870s', 'A king', 'Congo race', 'A bad deal', 'Berlin', 'Fourteen', '103 days', 'The result', 'The rule', 'Real borders', '1890', 'Fashoda', 'Not random', '1908', '1914', 'The point'];
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const cur = STARTS.filter((s) => s <= f).length - 1;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(29,28,32,.18)'}}>
        <div style={{width: `${(Math.min(f, VO_END) / VO_END) * 100}%`, height: '100%', background: YEL}} />
        {STARTS.slice(1).map((s, i) => <div key={i} style={{position: 'absolute', left: `${(s / VO_END) * 100}%`, top: 0, width: 3, height: '100%', background: INK}} />)}
      </div>
      {f < VO_END && <div style={{position: 'absolute', right: 26, bottom: 18, fontFamily: 'elite', fontSize: 20, color: INK, background: 'rgba(246,241,228,.85)', padding: '2px 10px'}}>{String(cur + 1).padStart(2, '0')} / 17 · {CHAPTERS[cur]}</div>}
    </>
  );
};

// series sting: shown over the first 2.4 s, then dissolves into the map
const Sting: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 90) return null;
  const o = interpolate(f, [0, 8, 60, 88], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o, background: 'rgba(14,38,52,.55)', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(3px)'}}>
      <div style={{fontFamily: 'elite', fontSize: 30, letterSpacing: 10, color: YEL}}>MAP STORIES · HISTORY, CHECKED</div>
      <div style={{fontFamily: 'caslon', fontSize: 92, color: '#f6f1e4', marginTop: 18, textAlign: 'center', lineHeight: 1.05}}>Who Really Drew<br />Africa's Borders?</div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - VO_END;
  if (t < 0) return null;
  const o = clamp01(t / 18);
  const items = (credits as any[]).filter((c) => !c.key.endsWith('_weak'));
  return (
    <AbsoluteFill style={{opacity: o, background: '#10303f'}}>
      <div style={{position: 'absolute', left: 90, top: 70, fontFamily: 'caslon', fontSize: 74, color: '#f6f1e4'}}>Your turn.</div>
      <div style={{position: 'absolute', left: 90, top: 170, fontFamily: 'caslon', fontSize: 44, color: YEL, width: 760, lineHeight: 1.2}}>Which border story should we map next?<br /><span style={{color: '#f6f1e4', fontSize: 34}}>Tell us in the comments.</span></div>
      <div style={{position: 'absolute', left: 90, top: 400, fontFamily: 'elite', fontSize: 24, color: '#cfe0e3', width: 760, lineHeight: 1.5}}>
        Research: Berlin Conference, Scramble for Africa, Congo Free State and the 1890 ultimatum, cross-checked across several encyclopedic and academic sources. Border statistics: a 2025 study of all 107 bilateral African borders. Full source list in the description.
      </div>
      <div style={{position: 'absolute', left: 940, top: 60, fontFamily: 'elite', fontSize: 26, color: YEL, letterSpacing: 4}}>IMAGE CREDITS · PUBLIC DOMAIN VIA WIKIMEDIA COMMONS</div>
      <div style={{position: 'absolute', left: 940, top: 110, width: 940, fontFamily: 'elite', fontSize: 22, color: '#e8e2d2', lineHeight: 1.5}}>
        {items.map((c, i) => <div key={i} style={{opacity: clamp01((t - 12 - i * 3) / 8)}}>· {c.caption} — {c.license}</div>)}
      </div>
    </AbsoluteFill>
  );
};

export const Full: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const E = ENDB, s = STARTS, c = cue;
  const camB: [number, number, number] = [cam[0] + (Math.sin(f / 55) * 5) / cam[2], cam[1] + (Math.cos(f / 70) * 4) / cam[2], cam[2]];
  const grainX = (-camB[0] * camB[2] * 0.12) % 1920, grainY = (-camB[1] * camB[2] * 0.12) % 1080;
  const ring = Array.from({length: 14}, (_, i) => [1180 + 390 * Math.cos((2 * Math.PI * i) / 14 - Math.PI / 2), 600 + 235 * Math.sin((2 * Math.PI * i) / 14 - Math.PI / 2)] as [number, number]);
  const lostSix = [1, 3, 5, 8, 10, 12];
  const NIGER_R: LL[] = [[-10.7, 9.0], [-8.0, 12.6], [-5.0, 14.8], [-3.0, 16.7], [0.0, 16.3], [2.1, 13.5], [4.5, 10.5], [6.7, 7.8], [6.2, 4.4]];
  const CONGO_R: LL[] = [CGM, BRZ, [17.0, -1.5], [19.5, 0.8], [24.0, 2.0], [26.5, 0.2], [27.5, -3.5]];
  const beat = s.filter((x) => x <= f).length - 1;
  const TLA = [-1, 0, 1, 1, 2, 2, 2, 3, 3, 3, -1, 4, 5, -1, 6, 7, -1][beat] ?? -1;
  return (
    <CamCtx.Provider value={camB}>
      <AbsoluteFill style={{background: '#efebe3'}}>
        <style>{fonts}</style>
        <MapLayer cam={camB} />
        <AbsoluteFill style={{background: '#f6f1e7', mixBlendMode: 'multiply'}} />
        <AbsoluteFill style={{backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundPosition: `${grainX}px ${grainY}px`, mixBlendMode: 'soft-light', opacity: 0.3}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 62%, rgba(18,48,64,.34) 100%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,.10) 50%, transparent 65%)', backgroundSize: '260% 100%', backgroundPosition: `${(f * 0.35) % 260}% 0`, mixBlendMode: 'soft-light'}} />

        {TLA >= 0 && <Timeline at={s[beat]} active={TLA} />}

        {/* 0 hook */}
        <Card b={0} start={70} until={E[0]} fig="FIG. 01" lines={[['Who drew', 76], ['the lines?', Math.max(c(0, 'borders', -4), 100)]]} />
        <MapLabel at={c(0, 'africas', -2)} until={E[0]} ll={[18, 4]} text="AFRICA" size={96} sp={28} />
        <Note at={c(0, 'repeated', -2)} until={c(0, 'myth', -6)} x={900} y={520} text="the usual story." size={70} ang={-3} />
        <InkCircle at={c(0, 'berlin', -6)} until={E[0]} ll={BER} r={[70, 50]} seed={3} w={6} dur={14} />
        <Ransom at={c(0, 'berlin', 0)} until={c(0, 'repeated', -10)} x={1300} y={330} text="BERLIN?" size={112} seed={5} />
        <Fig at={c(0, '1884', -2)} until={E[0]} x={1300} y={440} text="BERLIN, 1884" size={26} />
        <Photo at={c(0, '1884', 6)} until={E[0]} k="berlin_conference" w={380} ll={BER} dx={750} dy={650} ang={2} />
        <Note at={c(0, 'myth', -4)} until={E[0]} x={900} y={520} text="mostly a myth." size={76} ang={-4} />
        <InkPath at={c(0, 'myth', 8)} until={E[0]} pts={[[910, 612], [1180, 604], [1450, 616]]} w={26} color={YEL} hl dur={14} />

        {/* 1 the 1870s */}
        <Card b={1} start={s[1]} until={E[1]} fig="FIG. 02" lines={[['The 1870s:', s[1] + 6], ['coast only.', c(1, 'coast', -8)]]} />
        <MapLabel at={s[1] + 30} until={E[1]} ll={[12, 22]} text="AFRICA" size={100} sp={30} />
        <Ransom at={c(1, '1870s', -2)} until={c(1, 'ten', -6)} x={1590} y={250} text="1870s" size={130} seed={6} />
        <Ransom at={c(1, 'ten', 0)} until={E[1]} x={1590} y={250} text="10%" size={170} seed={7} />
        <Bar at={c(1, 'ten', 20)} until={E[1]} x={1590} y={360} w={340} from={0} to={10} dur={40} label="CONTROLLED" left="0" right="100" />
        <InkCircle at={c(1, 'algeria', -2)} until={E[1]} ll={ALG} r={[46, 34]} seed={4} w={5} />
        <Fig at={c(1, 'algeria', 2)} until={E[1]} ll={ALG} dx={60} dy={36} text="FRANCE" size={24} />
        <Photo at={c(1, 'algeria', 6)} until={E[1]} k="algeria_france" w={270} ll={ALG} dx={-420} dy={520} ang={-3} />
        <InkCircle at={c(1, 'cape', -2)} until={E[1]} ll={CAPE} r={[46, 34]} seed={5} w={5} />
        <Fig at={c(1, 'cape', 2)} until={E[1]} ll={CAPE} dx={-90} dy={-70} text="BRITAIN (CAPE COLONY)" size={22} />
        <Photo at={c(1, 'cape', 6)} until={E[1]} k="cape_colony" w={270} ll={CAPE} dx={-430} dy={-250} ang={2} />
        <InkCircle at={c(1, 'portugal', -2)} until={E[1]} ll={LUA} r={[40, 30]} seed={6} w={5} />
        <Fig at={c(1, 'portugal', 2)} until={E[1]} ll={LUA} dx={-110} dy={-60} text="PORTUGAL: ANGOLA" size={22} />
        <InkCircle at={c(1, 'mozambique', -2)} until={E[1]} ll={MAP} r={[40, 30]} seed={7} w={5} />
        <Fig at={c(1, 'mozambique', 2)} until={E[1]} ll={MAP} dx={140} dy={-30} text="PORTUGAL: MOZAMBIQUE" size={22} />
        <Photo at={c(1, 'mozambique', 6)} until={E[1]} k="mozambique" w={270} ll={MAP} dx={330} dy={-210} ang={3} />
        <Note at={c(1, 'interior', 0)} until={E[1]} ll={[14, 12]} text={'inland:\nnot yet.'} size={84} ang={-4} />

        {/* 2 Leopold */}
        <Card b={2} start={s[2]} until={E[2]} fig="FIG. 03" lines={[['1876:', s[2] + 6], ['a king.', c(2, 'king', -4)]]} />
        <Ransom at={c(2, '1876', -2)} until={E[2]} x={1450} y={520} text="1876" size={130} seed={9} />
        <Photo at={c(2, 'king', 0)} until={E[2]} k="leopold" w={250} ll={BRU} dx={170} dy={250} ang={-3} />
        <Fig at={c(2, 'belgium', 0)} until={E[2]} ll={BRU} dx={-10} dy={-50} text="LEOPOLD II OF BELGIUM" size={24} />
        <InkPath at={c(2, 'founds', 0)} until={E[2]} ll={[BRU, [8, 38], [13, 22], [18, 8], [21, -2]]} dashed arrow w={5} dur={70} />
        <Photo at={c(2, 'stanley', 0)} until={E[2]} k="stanley" w={230} ll={[21, -2]} dx={270} dy={-310} ang={3} />

        {/* 3 Brazza vs Stanley */}
        <Card b={3} start={s[3]} until={E[3]} fig="FIG. 04" lines={[['A race', s[3] + 6], ['up the Congo.', c(3, 'congo', -4)]]} />
        <InkPath at={c(3, 'brazza', -2)} until={E[3]} ll={[GAB, [11.5, -1.2], [13.5, -3.0], BRZ]} arrow w={6} dur={26} />
        <Fig at={c(3, 'brazza', 4)} until={E[3]} ll={GAB} dx={-40} dy={70} text="DE BRAZZA (FRANCE)" size={24} />
        <Photo at={c(3, 'brazza', 10)} until={E[3]} k="brazza" w={300} ll={GAB} dx={-470} dy={230} ang={-3} />
        <InkCircle at={c(3, 'treaty', -6)} until={E[3]} ll={BRZ} r={[48, 36]} seed={8} w={5} />
        <Fig at={c(3, 'brazzaville', 0)} until={E[3]} ll={BRZ} dx={130} dy={-40} text="BRAZZAVILLE" size={26} />
        <Piece at={c(3, 'treaty', 0)} until={E[3]} name="treaty" scale={0.3} ll={BRZ} dx={300} dy={120} ang={5} />
        <Fig at={c(3, 'makoko', 0)} until={E[3]} ll={BRZ} dx={300} dy={120 + belowPiece('treaty', 0.3)} text="TREATY WITH MAKOKO" size={24} />
        <Photo at={c(3, 'makoko', 8)} until={E[3]} k="makoko" w={220} ll={BRZ} dx={640} dy={-20} ang={3} />
        <Photo at={c(3, 'brazzaville', 14)} until={E[3]} k="brazzaville" w={230} ll={BRZ} dx={700} dy={330} ang={-2} />
        <InkPath at={c(3, 'stanley', -2)} until={E[3]} ll={[CGM, [13.6, -5.8], [15.0, -4.6]]} arrow w={6} dur={18} />
        <Note at={c(3, 'lost', -2)} until={E[3]} ll={CGM} dx={-330} dy={130} text={'Stanley:\\nlate.'} size={76} ang={-5} />

        {/* 4 Portugal and Britain */}
        <Card b={4} start={s[4]} until={E[4]} fig="FIG. 05" lines={[['A deal', s[4] + 6], ['nobody liked.', c(4, 'accepts', -8)]]} />
        <Piece at={c(4, 'portugal', 0)} until={E[4]} name="flag" scale={0.36} ll={CGM} dx={-250} dy={40} />
        <Fig at={c(4, 'portugal', 4)} until={E[4]} ll={CGM} dx={-250} dy={40 + belowPiece('flag', 0.36)} text="PORTUGAL" size={24} />
        <Ransom at={c(4, '26', -2)} until={E[4]} x={1380} y={260} text="26 FEB 1884" size={64} seed={11} />
        <Piece at={c(4, 'treaty', -2)} until={E[4]} name="treaty" scale={0.3} ll={CGM} dx={250} dy={40} ang={-5} />
        <Fig at={c(4, 'britain', 0)} until={E[4]} ll={CGM} dx={250} dy={40 + belowPiece('treaty', 0.3)} text="PORTUGAL + BRITAIN" size={24} />
        <InkCross at={c(4, 'accepts', -2)} until={E[4]} ll={CGM} r={34} w={9} />
        <Note at={c(4, 'accepts', 4)} until={E[4]} ll={CGM} dx={-180} dy={-190} text="no deal." size={84} ang={-5} />

        {/* 5 the conference is called */}
        <Card b={5} start={s[5]} until={E[5]} fig="FIG. 06" lines={[['A conference', s[5] + 6], ['in Berlin.', c(5, 'fourteen', -14)]]} />
        <InkCircle at={c(5, 'portugal', 20)} until={c(5, 'fourteen', -46)} ll={LIS} r={[46, 34]} seed={12} w={5} />
        <Fig at={c(5, 'portugal', 22)} until={c(5, 'fourteen', -46)} ll={LIS} dy={60} text="PORTUGAL ASKS" size={26} />
        <InkPath at={c(5, 'suggests', 6)} until={c(5, 'fourteen', -46)} ll={[LIS, [-2, 46], [6, 50], [13, 52.2]]} dashed arrow w={5} dur={30} />
        <InkCircle at={c(5, 'leopold', 0)} until={c(5, 'fourteen', -46)} ll={BRU} r={[40, 30]} seed={13} w={5} />
        <Fig at={c(5, 'leopold', 2)} until={c(5, 'fourteen', -46)} ll={BRU} dx={-90} dy={-50} text="LEOPOLD PUSHES" size={26} />
        <InkPath at={c(5, 'pushes', 0)} until={c(5, 'fourteen', -46)} ll={[BRU, [8, 51.2], [12.6, 52.3]]} dashed arrow w={5} dur={22} />
        <InkCircle at={c(5, 'bismarck', -4)} until={E[5]} ll={BER} r={[48, 36]} seed={14} w={6} dur={10} />
        <Photo at={c(5, 'bismarck', 2)} until={E[5]} k="bismarck" w={250} ll={BER} dx={-380} dy={210} ang={-3} />
        <Fig at={c(5, 'bismarck', 4)} until={E[5]} ll={BER} dx={230} dy={-50} text="BISMARCK HOSTS" size={26} />
        <Photo at={c(5, 'fourteen', 24)} until={E[5]} k="berlin_conference_alt" w={330} ll={BER} dx={420} dy={250} ang={3} />
        <Fig at={c(5, 'wilhelmstrasse', 0)} until={E[5]} ll={BER} dx={-70} dy={96} text="WILHELMSTRASSE" size={26} />
        <Ransom at={c(5, 'fourteen', -2)} until={E[5]} x={660} y={720} text="14 COUNTRIES" size={76} seed={13} />

        {/* 6 six went home with nothing */}
        <Card b={6} start={s[6]} until={E[6]} fig="FIG. 07" lines={[['Fourteen', s[6] + 6], ['at the table.', c(6, 'six', -14)]]} />
        <Sheet at={s[6] + 2} until={E[6]} x={1180} y={600} w={560} h={300} seed={31} ang={1} />
        {ring.map(([x, y], i) => <Piece key={i} at={s[6] + 6 + i * 2} until={E[7]} name={`p${i}`} scale={0.4} x={x} y={y} ang={(i - 7) * 3} still={i > 20} />)}
        {lostSix.map((i, j) => <InkCross key={i} at={c(6, 'territory', -14) + j * 6} until={E[7]} x={ring[i][0]} y={ring[i][1]} r={38} w={9} />)}
        <Ransom at={c(6, 'six', 0)} until={E[6]} x={1180} y={600} text="6 / 14" size={110} seed={14} />
        <Note at={c(6, 'territory', 4)} until={E[6]} x={1180} y={905} text="not an acre." size={74} ang={-3} />

        {/* 7 103 days */}
        <Card b={7} start={s[7]} until={E[7]} fig="FIG. 08" lines={[['103 days.', c(7, 'hundred', -6)]]} note={['zero Africans.', c(7, 'african', -2)]} />
        <Sheet at={s[7] + 2} until={E[7]} x={1180} y={600} w={560} h={300} seed={31} ang={1} />
        <Piece at={c(7, 'hundred', -2)} until={E[7]} name="clock" scale={0.6} x={1500} y={300} ang={-5} />
        <Ransom at={c(7, 'hundred', 0)} until={c(7, 'not', -6)} x={1180} y={600} text="103 DAYS" size={92} seed={15} />
        <Ransom at={c(7, 'african', -4)} until={E[7]} x={1180} y={600} text="AFRICAN: 0" size={76} seed={16} />
        <Fig at={c(7, 'counting', 0)} until={c(7, 'not', -6)} x={1180} y={706} text="INCLUDING A BREAK" size={24} />
        <Bar at={c(7, 'hundred', 10)} until={c(7, 'not', -6)} x={420} y={650} w={360} from={0} to={100} dur={90} label="OF 103 DAYS" left="15 NOV 1884" right="26 FEB 1885" />
        <InkPath at={c(7, 'ruler', -2)} until={E[7]} pts={[[900, 770], [1180, 790], [1460, 770]]} w={26} color={YEL} hl dur={10} />

        {/* 8 results */}
        <Card b={8} start={s[8]} until={E[8]} fig="FIG. 09" lines={[['Free rivers,', s[8] + 6], ["one king's colony.", c(8, 'leopold', -10)]]} />
        <InkPath at={c(8, 'trade', -4)} until={c(8, 'leopold', -4)} ll={CONGO_R} w={9} dur={40} />
        <InkPath at={c(8, 'niger', -2)} until={c(8, 'leopold', -4)} ll={NIGER_R} w={9} dur={40} />
        <Fig at={c(8, 'trade', 2)} until={c(8, 'leopold', -4)} ll={[8, 9]} dy={40} text="FREE TRADE: NIGER" size={24} />
        <Fig at={c(8, 'congo', 2)} until={c(8, 'leopold', -4)} ll={[25, 3.5]} text="FREE TRADE: CONGO" size={24} />
        <Note at={c(8, 'slave', 0)} until={c(8, 'leopold', -4)} x={120} y={880} text="against slavery." size={66} ang={-4} />
        <Piece at={c(8, 'leopold', -2)} until={E[8]} name="crown" scale={0.5} ll={[22, -3]} ang={-6} />
        <Note at={c(8, 'names', 2)} until={c(8, 'august', -6)} ll={[9, 11]} text={'never\\nnamed.'} size={78} ang={-5} />
        <Ransom at={c(8, 'august', -2)} until={E[8]} x={1250} y={260} text="CONGO FREE STATE" size={70} seed={17} />
        <Fig at={c(8, 'august', 6)} until={E[8]} x={1250} y={340} text="1 AUGUST 1885" size={28} />
        <InkPath at={c(8, 'brussels', -2)} until={E[8]} ll={[[21, -2], [16, 18], [8, 38], BRU]} dashed arrow w={5} dur={40} />
        <Note at={c(8, 'never', 0)} until={E[8]} ll={[36, -8]} text="never visits." size={64} ang={3} />

        {/* 9 effective occupation */}
        <Card b={9} start={s[9]} until={E[9]} fig="FIG. 10" lines={[['The rule:', s[9] + 6], ['hold it.', c(9, 'hold', -4)]]} />
        <Piece at={c(9, 'treaties', -2)} until={c(9, 'coast', -6)} name="treaty" scale={0.3} x={700} y={330} ang={-6} />
        <Piece at={c(9, 'flag', -2)} until={c(9, 'coast', -6)} name="flag" scale={0.28} x={880} y={340} />
        <Piece at={c(9, 'administration', -4)} until={c(9, 'coast', -6)} name="fort" scale={0.5} x={1060} y={340} />
        <Piece at={c(9, 'coast', -6)} until={E[9]} name="fort" scale={0.5} ll={[9.8, 1.0]} dx={-40} />
        <Ransom at={c(9, 'coast', -2)} until={E[9]} x={520} y={900} text="COAST ONLY" size={96} seed={18} />
        <InkPath at={c(9, 'inland', -2)} until={E[9]} ll={[[9.8, 1.0], [14, 3], [20, 5], [26, 4]]} dashed arrow w={6} dur={40} />
        <Note at={c(9, 'without', 2)} until={E[9]} ll={[23, 6]} dy={-60} text="claims anyway." size={70} ang={-3} />

        {/* 10 where borders come from */}
        <Card b={10} start={s[10]} until={E[10]} fig="FIG. 11" lines={[['Two countries', s[10] + 6], ['at a time.', c(10, 'time', -8)]]} />
        <Ransom at={c(10, 'half', -2)} until={c(10, 'changed', -10)} x={960} y={760} text="HALF DID NOT EXIST BEFORE 1891" size={50} seed={19} />
        <MapLabel at={s[10] + 30} until={E[10]} ll={[22, -2]} text="AFRICA" size={96} sp={28} />
        <Ransom at={c(10, 'seven', -4)} until={c(10, 'changed', -10)} x={960} y={620} text="107 BORDERS" size={100} seed={20} />
        <Ransom at={c(10, 'changed', -2)} until={E[10]} x={960} y={760} text="HALF REDRAWN AFTER 1908" size={56} seed={21} />
        <Fig at={c(10, 'study', 0)} until={E[10]} x={960} y={850} text="STUDY OF ALL 107 BORDERS, 2025" size={24} />

        {/* 11 1890 Pink Map */}
        <Card b={11} start={s[11]} until={E[11]} fig="FIG. 12" lines={[['1890:', s[11] + 6], ['ultimatum.', c(11, 'ultimatum', -4)]]} />
        <InkPath at={c(11, 'belt', -6)} until={E[11]} ll={[LUA, [17, -12], [24, -15], [30, -16], [35, -17]]} w={44} color={YEL} hl dur={34} />
        <Fig at={c(11, 'angola', 0)} until={E[11]} ll={LUA} dx={-30} dy={-60} text="ANGOLA" size={26} />
        <Fig at={c(11, 'mozambique', 0)} until={E[11]} ll={[35, -17]} dx={60} dy={-50} text="MOZAMBIQUE" size={26} />
        <Piece at={c(11, 'britain', -2)} until={E[11]} name="crown" scale={0.5} ll={[30, -9]} ang={-6} />
        <InkCross at={c(11, 'up', -2)} until={E[11]} ll={[26, -15]} r={44} w={11} />
        <Note at={c(11, 'gives', 2)} until={E[11]} ll={[22, -23]} text="Portugal backs down." size={64} ang={-3} />

        {/* 12 Fashoda */}
        <Card b={12} start={s[12]} until={E[12]} fig="FIG. 13" lines={[['Fashoda,', s[12] + 6], ['1898.', c(12, '1898', -4)]]} />
        <InkCircle at={c(12, 'french', -2)} until={E[12]} ll={FAS} r={[60, 44]} seed={22} w={5} />
        <Fig at={c(12, 'fashoda', 0)} until={E[12]} ll={FAS} dy={170} text="FASHODA, ON THE NILE" size={26} />
        <Piece at={c(12, 'french', 2)} until={E[12]} name="flag" scale={0.28} ll={FAS} dx={-260} dy={-130} />
        <Fig at={c(12, 'french', 6)} until={E[12]} ll={FAS} dx={-300} dy={60} text="FRENCH EXPEDITION" size={22} />
        <Piece at={c(12, 'egyptian', 0)} until={E[12]} name="flag" scale={0.28} ll={FAS} dx={260} dy={-130} ang={4} />
        <Fig at={c(12, 'egyptian', 4)} until={E[12]} ll={FAS} dx={300} dy={60} text="BRITISH + EGYPTIAN FORCE" size={22} />
        <Photo at={c(12, 'french', 10)} until={E[12]} k="marchand" w={240} ll={FAS} dx={-620} dy={170} ang={-3} />
        <Ransom at={c(12, 'lasts', -2)} until={E[12]} x={1250} y={900} text="JUL - NOV 1898" size={76} seed={23} />

        {/* 13 not random */}
        <Card b={13} start={s[13]} until={E[13]} fig="FIG. 14" lines={[['Not random.', s[13] + 6]]} />
        <MapLabel at={s[13] + 30} until={E[13]} ll={[4, -18]} text="AFRICA" size={90} sp={26} />
        <Donut at={c(13, 'sixty', -2)} until={E[13]} x={1320} y={330} r={120} pct={63} label="RIVERS, LAKES, WATERSHEDS" />
        <Donut at={c(13, 'sixty', 2, 1)} until={E[13]} x={1320} y={720} r={120} pct={62} label="OLDER STATES OR SETTLEMENTS" />

        {/* 14 1908 */}
        <Card b={14} start={s[14]} until={E[14]} fig="FIG. 15" lines={[['1908:', s[14] + 6], ['Belgium steps in.', c(14, 'belgium', -8)]]} />
        <Ransom at={c(14, '1908', -2)} until={E[14]} ll={[24, 14]} text="1908" size={130} seed={26} />
        <Piece at={c(14, 'takes', -2)} until={E[14]} name="king_sad" scale={0.4} ll={[22, -3]} dx={-60} dy={-10} />
        <InkPath at={c(14, 'takes', 0)} until={E[14]} ll={[[22, -3], [16, 18], [8, 38], BRU]} arrow w={7} dur={50} />
        <Photo at={c(14, 'pressure', 6)} until={E[14]} k="punch" w={230} ll={[22, -3]} dx={380} dy={80} ang={2} />
        <Fig at={c(14, 'pressure', 0)} until={E[14]} x={1250} y={150} text="BELGIUM TAKES OVER" size={24} />
        <Note at={c(14, 'millions', 0)} until={E[14]} ll={[24, -10]} dy={100} text="millions died." size={70} ang={-4} />

        {/* 15 1914 */}
        <Card b={15} start={s[15]} until={E[15]} fig="FIG. 16" lines={[['1914:', s[15] + 6], ['~90%.', c(15, 'ninety', -4)]]} />
        <MapLabel at={c(15, '1914', 20)} until={E[15]} ll={[22, -26]} text="AFRICA" size={90} sp={26} />
        <Ransom at={c(15, 'ninety', -2)} until={E[15]} ll={[10, -14]} text="~90%" size={200} seed={27} />
        <Bar at={c(15, 'ninety', 12)} until={E[15]} x={1520} y={170} w={560} from={10} to={90} dur={70} label="CONTROLLED" left="1870s" right="1914" />
        <InkCircle at={c(15, 'ethiopia', -2)} until={E[15]} ll={ADD} r={[80, 60]} seed={28} w={6} />
        <Fig at={c(15, 'ethiopia', 2)} until={E[15]} ll={ADD} dx={70} dy={100} text="ETHIOPIA" size={26} />
        <InkCircle at={c(15, 'liberia', -2)} until={E[15]} ll={MON} r={[50, 40]} seed={29} w={6} />
        <Fig at={c(15, 'liberia', 2)} until={E[15]} ll={MON} dx={-40} dy={80} text="LIBERIA" size={26} />
        <Photo at={c(15, 'ethiopia', 8)} until={E[15]} k="menelik" w={230} ll={ADD} dx={330} dy={-250} ang={3} />
        <Note at={c(15, 'independent', 0)} until={E[15]} ll={[52, -4]} text="still free." size={70} ang={-4} />

        {/* 16 closing */}
        <Card b={16} start={s[16]} until={VO_END + 1} fig="FIG. 17" lines={[['Berlin: the rules.', s[16] + 6], ['Not the map.', c(16, 'borders', -4)]]} />
        <InkCircle at={c(16, 'berlin', -2)} until={VO_END + 1} ll={BER} r={[70, 52]} seed={30} w={6} />
        <Note at={c(16, 'deal', 0)} until={VO_END + 1} ll={[20, 26]} text="deal after deal." size={84} ang={-4} />
        <Sheet at={c(16, 'african', -10)} until={VO_END + 1} x={1180} y={790} w={1180} h={230} seed={91} ang={0.8} />
        <Ransom at={c(16, 'ruler', -2)} until={VO_END + 1} x={1180} y={790} text="NO SEAT AT THE TABLE" size={56} seed={31} />
        <InkPath at={c(16, 'first', 8)} until={VO_END + 1} pts={[[700, 860], [1180, 854], [1660, 862]]} w={22} color={YEL} hl dur={10} />

        <Sting />
        <Captions />
        <Progress />
        <EndCard />
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};
