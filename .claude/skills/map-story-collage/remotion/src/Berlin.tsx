import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {W, H, INK, YEL, M, MW, MH, cue, STARTS, ENDB, camAt, CHUNKS, DUR60} from './data';
import {CamCtx, Card, Fig, MapLabel, Note, Ransom, InkCircle, InkPath, Piece, Photo, belowPiece} from './parts';

type LL = [number, number];
const BER: LL = [13.4, 52.52], BRU: LL = [4.35, 50.85], BRZ: LL = [15.28, -4.27], CGM: LL = [12.4, -6.05];
const GAB: LL = [9.4, 0.4], ALG: LL = [3.06, 36.77], CAPE: LL = [18.42, -33.92], LUA: LL = [13.23, -8.84], MAP: LL = [32.58, -25.97];

const fonts = `
@font-face{font-family:anton;src:url(${staticFile('fonts/anton.ttf')})}
@font-face{font-family:caslon;src:url(${staticFile('fonts/caslon.ttf')})}
@font-face{font-family:elite;src:url(${staticFile('fonts/elite.ttf')})}
@font-face{font-family:marker;src:url(${staticFile('fonts/marker.ttf')})}`;

const MapLayer: React.FC<{cam: [number, number, number]}> = ({cam}) => {
  const f = useCurrentFrame();
  const [cx, cy, z] = cam;
  const tr = `translate(${W / 2 - cx * z}px, ${H / 2 - cy * z}px) scale(${z})`;
  const t0 = cue(1, 'ten', -8), dur = 70;
  const p = Math.min(1, Math.max(0, (f - t0) / dur)), e = p * p * (3 - 2 * p);
  const yLo = M(0, 40)[1], yHi = M(0, -36)[1], thr = yLo + (yHi - yLo) * e;
  const mask = `linear-gradient(to bottom, #000 ${thr}px, transparent ${thr + 90}px)`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, transformOrigin: '0 0', transform: tr}}>
      <div style={{position: 'absolute', width: MW, height: MH, background: 'linear-gradient(180deg,#9ec4cc 0%,#b4d3d6 45%,#8fb8c4 100%)'}} />
      <Img src={staticFile('img/land.png')} style={{position: 'absolute', width: MW, height: MH}} />
      <Img src={staticFile('img/map0.png')} style={{position: 'absolute', width: MW, height: MH, mixBlendMode: 'multiply'}} />
      {f >= t0 && <Img src={staticFile('img/y_coast.png')} style={{position: 'absolute', width: MW, height: MH, mixBlendMode: 'multiply', WebkitMaskImage: mask, maskImage: mask}} />}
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
          return (
            <span key={i} style={{color: on ? '#f3efe6' : 'rgba(243,239,230,.42)', background: cur ? 'rgba(237,189,46,.32)' : 'transparent', borderRadius: 6, padding: '0 3px', marginRight: 10}}>
              {w.raw}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(29,28,32,.18)'}}>
      <div style={{width: `${(f / DUR60) * 100}%`, height: '100%', background: YEL}} />
      {STARTS.slice(1).map((s, i) => <div key={i} style={{position: 'absolute', left: `${(s / DUR60) * 100}%`, top: 0, width: 3, height: '100%', background: INK}} />)}
    </div>
  );
};

export const Berlin: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const E = ENDB, s = STARTS, c = cue;
  const camB: [number, number, number] = [cam[0] + (Math.sin(f / 55) * 5) / cam[2], cam[1] + (Math.cos(f / 70) * 4) / cam[2], cam[2]];
  const grainX = (-camB[0] * camB[2] * 0.12) % 1920, grainY = (-camB[1] * camB[2] * 0.12) % 1080;
  return (
    <CamCtx.Provider value={camB}>
      <AbsoluteFill style={{background: '#efebe3'}}>
        <style>{fonts}</style>
        <MapLayer cam={camB} />
        <AbsoluteFill style={{background: '#f6f1e7', mixBlendMode: 'multiply'}} />
        <AbsoluteFill style={{backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundPosition: `${grainX}px ${grainY}px`, mixBlendMode: 'soft-light', opacity: 0.3}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 62%, rgba(18,48,64,.34) 100%)'}} />

        <AbsoluteFill style={{background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,.10) 50%, transparent 65%)', backgroundSize: '260% 100%', backgroundPosition: `${(f * 0.35) % 260}% 0`, mixBlendMode: 'soft-light'}} />

        {/* beat 0: the hook */}
        <Card b={0} start={s[0]} until={E[0]} fig="FIG. 01" lines={[['Who drew', 4], ['the lines?', c(0, 'borders', -4)]]} />
        <MapLabel at={c(0, 'africas', -2)} until={E[0]} ll={[18, 4]} text="AFRICA" size={96} sp={28} />
        <Note at={c(0, 'repeated', -2)} until={c(0, 'myth', -6)} x={900} y={520} text="the usual story." size={70} ang={-3} />
        <InkCircle at={c(0, 'berlin', -6)} until={E[0]} ll={BER} r={[70, 50]} seed={3} w={6} dur={14} />
        <Ransom at={c(0, 'berlin', 0)} until={c(0, 'repeated', -10)} x={1300} y={330} text="BERLIN?" size={112} seed={5} />
        <Fig at={c(0, '1884', -2)} until={E[0]} x={1300} y={440} text="BERLIN, 1884" size={26} />
        <Note at={c(0, 'myth', -4)} until={E[0]} x={900} y={520} text="mostly a myth." size={76} ang={-4} />
        <InkPath at={c(0, 'myth', 8)} until={E[0]} pts={[[910, 612], [1180, 604], [1450, 616]]} w={26} color={YEL} hl dur={14} />

        <Photo at={c(0, '1884', 6)} until={E[0]} k="berlin_conference" w={380} ll={BER} dx={750} dy={650} ang={2} />

        {/* beat 1: the 1870s */}
        <Card b={1} start={s[1]} until={E[1]} fig="FIG. 02" lines={[['The 1870s:', s[1] + 6], ['coast only.', c(1, 'coast', -8)]]} />
        <MapLabel at={s[1] + 30} until={E[1]} ll={[12, 22]} text="AFRICA" size={100} sp={30} />
        <Ransom at={c(1, '1870s', -2)} until={c(1, 'ten', -6)} x={1590} y={250} text="1870s" size={130} seed={6} />
        <Ransom at={c(1, 'ten', 0)} until={E[1]} x={1590} y={250} text="10%" size={170} seed={7} />
        <InkCircle at={c(1, 'algeria', -2)} until={E[1]} ll={ALG} r={[46, 34]} seed={4} w={5} />
        <Fig at={c(1, 'algeria', 2)} until={E[1]} ll={ALG} dx={60} dy={36} text="FRANCE" size={24} />
        <InkCircle at={c(1, 'cape', -2)} until={E[1]} ll={CAPE} r={[46, 34]} seed={5} w={5} />
        <Fig at={c(1, 'cape', 2)} until={E[1]} ll={CAPE} dx={-90} dy={-70} text="BRITAIN (CAPE COLONY)" size={22} />
        <InkCircle at={c(1, 'portugal', -2)} until={E[1]} ll={LUA} r={[40, 30]} seed={6} w={5} />
        <Fig at={c(1, 'portugal', 2)} until={E[1]} ll={LUA} dx={-110} dy={-60} text="PORTUGAL: ANGOLA" size={22} />
        <InkCircle at={c(1, 'mozambique', -2)} until={E[1]} ll={MAP} r={[40, 30]} seed={7} w={5} />
        <Fig at={c(1, 'mozambique', 2)} until={E[1]} ll={MAP} dx={140} dy={-30} text="PORTUGAL: MOZAMBIQUE" size={22} />
        <Note at={c(1, 'interior', 0)} until={E[1]} ll={[14, 12]} text={'inland:\nnot yet.'} size={84} ang={-4} />

        <Photo at={c(1, 'algeria', 6)} until={E[1]} k="algeria_france" w={270} ll={ALG} dx={-420} dy={520} ang={-3} />
        <Photo at={c(1, 'cape', 6)} until={E[1]} k="cape_colony" w={270} ll={CAPE} dx={-430} dy={-250} ang={2} />
        <Photo at={c(1, 'mozambique', 6)} until={E[1]} k="mozambique" w={270} ll={MAP} dx={330} dy={-210} ang={3} />

        {/* beat 2: Leopold, 1876 */}
        <Card b={2} start={s[2]} until={E[2]} fig="FIG. 03" lines={[['1876:', s[2] + 6], ['a king.', c(2, 'king', -4)]]} />
        <Ransom at={c(2, '1876', -2)} until={E[2]} x={1450} y={520} text="1876" size={130} seed={9} />
        <Photo at={c(2, 'king', 0)} until={E[2]} k="leopold" w={250} ll={BRU} dx={170} dy={250} ang={-3} />
        <Fig at={c(2, 'belgium', 0)} until={E[2]} ll={BRU} dx={-10} dy={-50} text="LEOPOLD II OF BELGIUM" size={24} />
        <InkPath at={c(2, 'founds', 0)} until={E[2]} ll={[BRU, [8, 38], [13, 22], [18, 8], [21, -2]]} dashed arrow w={5} dur={70} />
        <Photo at={c(2, 'stanley', 0)} until={E[2]} k="stanley" w={230} ll={[21, -2]} dx={270} dy={-310} ang={3} />

        {/* beat 3: Brazza vs Stanley */}
        <Card b={3} start={s[3]} until={E[3]} fig="FIG. 04" lines={[['A race', s[3] + 6], ['up the Congo.', c(3, 'congo', -4)]]} />
        <InkPath at={c(3, 'brazza', -2)} until={E[3]} ll={[GAB, [11.5, -1.2], [13.5, -3.0], BRZ]} arrow w={6} dur={26} />
        <Fig at={c(3, 'brazza', 4)} until={E[3]} ll={GAB} dx={-40} dy={70} text="DE BRAZZA (FRANCE)" size={24} />
        <InkCircle at={c(3, 'treaty', -6)} until={E[3]} ll={BRZ} r={[48, 36]} seed={8} w={5} />
        <Fig at={c(3, 'brazzaville', 0)} until={E[3]} ll={BRZ} dx={130} dy={-40} text="BRAZZAVILLE" size={26} />
        <Piece at={c(3, 'treaty', 0)} until={E[3]} name="treaty" scale={0.3} ll={BRZ} dx={300} dy={120} ang={5} />
        <Fig at={c(3, 'makoko', 0)} until={E[3]} ll={BRZ} dx={300} dy={120 + belowPiece('treaty', 0.3)} text="TREATY WITH MAKOKO" size={24} />
        <InkPath at={c(3, 'stanley', -2)} until={E[3]} ll={[CGM, [13.6, -5.8], [15.0, -4.6]]} arrow w={6} dur={18} />
        <Photo at={c(3, 'brazza', 10)} until={E[3]} k="brazza" w={300} ll={GAB} dx={-470} dy={230} ang={-3} />
        <Photo at={c(3, 'makoko', 8)} until={E[3]} k="makoko" w={220} ll={BRZ} dx={640} dy={-20} ang={3} />
        <Photo at={c(3, 'brazzaville', 14)} until={E[3]} k="brazzaville" w={230} ll={BRZ} dx={700} dy={330} ang={-2} />
        <Note at={c(3, 'lost', -2)} until={E[3]} ll={CGM} dx={-330} dy={130} text={'Stanley:\nlate.'} size={76} ang={-5} />

        <Captions />
        <Progress />
        <Audio src={staticFile('audio/mix60.mp3')} />
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};
