import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile} from 'remotion';
import {SHOTS, VO, ALIBIS} from './timeline';
import {PLAYERS} from './three/cast';
import {
  ArenaShot,
  TrophyShot,
  LineupShot,
  CoachAloneShot,
  CoachShockShot,
  TeamShot,
  CoachLooksShot,
  CoachLineShot,
  DefendShot,
  AlibiShot,
  HidingShot,
} from './scenes/Shots3D';
import {TitleCard, Stamp, SeriesTag, Caption, LaptopCloseup, NameTag, FilmLook, Flash, ANTON, Quote} from './scenes/Overlays';
import {VoteScreen} from './scenes/VoteScreen';

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load('400 64px Anton'),
      document.fonts.load('700 64px Oswald'),
      document.fonts.load('500 64px Oswald'),
    ]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};

const Shot: React.FC<{range: readonly [number, number]; children: React.ReactNode}> = ({range, children}) => (
  <Sequence from={range[0]} durationInFrames={range[1] - range[0]}>
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.12)'}}>{children}</AbsoluteFill>
  </Sequence>
);

const BigWord: React.FC<{text: string; color?: string}> = ({text, color = '#fff'}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
    <div style={{fontFamily: ANTON, fontSize: 124, color, letterSpacing: 4, whiteSpace: 'pre-line', textShadow: '0 0 30px rgba(0,0,0,0.9), 0 6px 0 #000', textAlign: 'center', lineHeight: 1}}>{text}</div>
  </AbsoluteFill>
);

const vo = (id: string) => VO.find((v) => v.id === id)!;

const Cap: React.FC<{id: string; highlight?: string[]; top?: number; size?: number}> = ({id, highlight, top, size}) => {
  const v = vo(id);
  return (
    <Sequence from={v.at} durationInFrames={Math.ceil(v.dur * 30) + 7}>
      <Caption text={v.text} dur={v.dur} highlight={highlight} top={top} size={size} />
    </Sequence>
  );
};

export const NbaBetrayal: React.FC = () => {
  const fontsReady = useFonts();
  if (!fontsReady) return null;
  const S = SHOTS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* ---------- picture ---------- */}
      <Shot range={S.arena}><ArenaShot /></Shot>
      <Shot range={S.trophy}><TrophyShot /></Shot>
      <Shot range={S.lineup}><LineupShot /></Shot>
      <Shot range={S.coachAlone}><CoachAloneShot /></Shot>
      <Shot range={S.laptop}><LaptopCloseup /></Shot>
      <Shot range={S.coachShock}><CoachShockShot /></Shot>
      <Shot range={S.team}><TeamShot /></Shot>
      <Shot range={S.coachLooks}><CoachLooksShot /></Shot>
      <Shot range={S.coachLine}><CoachLineShot /></Shot>
      <Shot range={S.defend}><DefendShot /></Shot>
      {ALIBIS.map((r, i) => (
        <Shot key={i} range={r}><AlibiShot index={i} range={r} /></Shot>
      ))}
      <Shot range={S.hiding}><HidingShot /></Shot>
      <Sequence from={S.blackout[0]} durationInFrames={S.blackout[1] - S.blackout[0]}>
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
      <Sequence from={S.vote[0]} durationInFrames={S.vote[1] - S.vote[0]}>
        <VoteScreen />
      </Sequence>

      <FilmLook />

      {/* ---------- text ---------- */}
      <Sequence from={0} durationInFrames={126}><TitleCard /></Sequence>
      <Sequence from={30} durationInFrames={108}><Stamp lines={['TITANS ARENA', '11:47 PM · THE NIGHT BEFORE']} end={108} top={1560} /></Sequence>
      <Sequence from={S.trophy[0]} durationInFrames={57}><Stamp lines={['NBA FINALS · GAME 1', 'TOMORROW · 8:00 PM']} end={57} top={1560} /></Sequence>
      <Sequence from={S.coachAlone[0]} durationInFrames={96}><Stamp lines={['LOCKER ROOM', '11:52 PM']} end={96} top={1560} /></Sequence>
      <Sequence from={S.lineup[0]} durationInFrames={37}><BigWord text="FIVE PLAYERS." /></Sequence>
      <Sequence from={S.lineup[0] + 37} durationInFrames={34}><BigWord text="ONE DREAM." /></Sequence>
      <Sequence from={S.lineup[0] + 71} durationInFrames={34}><BigWord text={'ONE\nCHAMPIONSHIP.'} color="#ffcf5a" /></Sequence>
      <Sequence from={S.arena[1]} durationInFrames={S.blackout[0] - S.arena[1]}><SeriesTag /></Sequence>

      <Cap id="n01" highlight={['BIGGEST']} />
      <Cap id="n02" highlight={['FINALS']} />
      <Cap id="n04" highlight={['TERRIBLY', 'WRONG']} />
      <Cap id="n05" highlight={['LEAKED', 'SECRET']} />
      <Cap id="n06" highlight={['FIVE', 'PLAYERS']} />
      <Cap id="n07" />
      <Cap id="c01" highlight={['BETRAYED']} top={1230} size={92} />
      <Cap id="n08" highlight={['DEFEND']} />
      <Cap id="n09" highlight={['LYING']} />

      {PLAYERS.map((p, i) => {
        const v = vo(`p_${p.id}`);
        return (
          <React.Fragment key={p.id}>
            <Sequence from={ALIBIS[i][0]} durationInFrames={ALIBIS[i][1] - ALIBIS[i][0]}>
              <NameTag look={p} />
            </Sequence>
            <Sequence from={v.at} durationInFrames={ALIBIS[i][1] - v.at}>
              <Quote text={v.text} dur={v.dur} look={p} />
            </Sequence>
          </React.Fragment>
        );
      })}

      {/* ---------- flashes on hits ---------- */}
      <Sequence from={0} durationInFrames={6}><Flash color="#000" peak={1} len={6} /></Sequence>
      <Sequence from={S.laptop[0] + 24} durationInFrames={6}><Flash color="#ff1f35" peak={0.45} /></Sequence>
      <Sequence from={S.coachShock[0]} durationInFrames={5}><Flash peak={0.7} len={5} /></Sequence>
      <Sequence from={S.team[0]} durationInFrames={5}><Flash peak={0.5} len={5} /></Sequence>
      {ALIBIS.map((r, i) => (
        <Sequence key={i} from={r[0]} durationInFrames={4}><Flash peak={0.3} len={4} /></Sequence>
      ))}
      <Sequence from={S.hiding[0]} durationInFrames={4}><Flash color="#ff1f35" peak={0.35} len={4} /></Sequence>
      <Sequence from={S.vote[0]} durationInFrames={6}><Flash color="#ff1f35" peak={0.6} len={6} /></Sequence>

      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
