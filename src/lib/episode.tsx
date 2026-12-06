import React, { createContext, useContext } from "react";
import echowickScript from "../videos/echowick/script.json";
import echowickTiming from "../videos/echowick/timing.json";
import mothwifeScript from "../videos/mothwife/script.json";
import mothwifeTiming from "../videos/mothwife/timing.json";
import usherScript from "../videos/usher/script.json";
import usherTiming from "../videos/usher/timing.json";
import knockbackScript from "../videos/knockback/script.json";
import knockbackTiming from "../videos/knockback/timing.json";
import tenantScript from "../videos/tenant/script.json";
import tenantTiming from "../videos/tenant/timing.json";
import gulletScript from "../videos/gullet/script.json";
import gulletTiming from "../videos/gullet/timing.json";
import stillchildScript from "../videos/stillchild/script.json";
import stillchildTiming from "../videos/stillchild/timing.json";
import deaconScript from "../videos/deacon/script.json";
import deaconTiming from "../videos/deacon/timing.json";
import choirScript from "../videos/choir/script.json";
import choirTiming from "../videos/choir/timing.json";
import tallowScript from "../videos/tallow/script.json";
import tallowTiming from "../videos/tallow/timing.json";
import tokolosheScript from "../videos/tokoloshe/script.json";
import tokolosheTiming from "../videos/tokoloshe/timing.json";
import kappaScript from "../videos/kappa/script.json";
import kappaTiming from "../videos/kappa/timing.json";
import wendigoScript from "../videos/wendigo/script.json";
import wendigoTiming from "../videos/wendigo/timing.json";
import babayagaScript from "../videos/babayaga/script.json";
import babayagaTiming from "../videos/babayaga/timing.json";
import krampusScript from "../videos/krampus/script.json";
import krampusTiming from "../videos/krampus/timing.json";

export type Timing = typeof echowickTiming;
export type Script = typeof echowickScript & { wheel: { colorful?: boolean } };
export type Episode = { id: string; compId: string; script: Script; timing: Timing; audio: string };

/** Every episode = storyboard (script.json) + audio-first timing (timing.json) + mixed audio. */
export const EPISODES: Record<string, Episode> = {
  echowick: { id: "echowick", compId: "Lanternwake", script: echowickScript as Script, timing: echowickTiming, audio: "audio/echowick/mix.wav" },
  mothwife: { id: "mothwife", compId: "Mothwife", script: mothwifeScript as unknown as Script, timing: mothwifeTiming as Timing, audio: "audio/mothwife/mix.wav" },
  usher: { id: "usher", compId: "DrownedUsher", script: usherScript as unknown as Script, timing: usherTiming as Timing, audio: "audio/usher/mix.wav" },
  knockback: { id: "knockback", compId: "KnockBack", script: knockbackScript as unknown as Script, timing: knockbackTiming as Timing, audio: "audio/knockback/mix.wav" },
  tenant: { id: "tenant", compId: "PaleTenant", script: tenantScript as unknown as Script, timing: tenantTiming as Timing, audio: "audio/tenant/mix.wav" },
  gullet: { id: "gullet", compId: "GulletTree", script: gulletScript as unknown as Script, timing: gulletTiming as Timing, audio: "audio/gullet/mix.wav" },
  stillchild: { id: "stillchild", compId: "StillChild", script: stillchildScript as unknown as Script, timing: stillchildTiming as Timing, audio: "audio/stillchild/mix.wav" },
  deacon: { id: "deacon", compId: "RainDeacon", script: deaconScript as unknown as Script, timing: deaconTiming as Timing, audio: "audio/deacon/mix.wav" },
  choir: { id: "choir", compId: "SaltChoir", script: choirScript as unknown as Script, timing: choirTiming as Timing, audio: "audio/choir/mix.wav" },
  tallow: { id: "tallow", compId: "TallowMan", script: tallowScript as unknown as Script, timing: tallowTiming as Timing, audio: "audio/tallow/mix.wav" },
  tokoloshe: { id: "tokoloshe", compId: "Tokoloshe", script: tokolosheScript as unknown as Script, timing: tokolosheTiming as unknown as Timing, audio: "audio/tokoloshe/mix.wav" },
  kappa: { id: "kappa", compId: "Kappa", script: kappaScript as unknown as Script, timing: kappaTiming as unknown as Timing, audio: "audio/kappa/mix.wav" },
  wendigo: { id: "wendigo", compId: "Wendigo", script: wendigoScript as unknown as Script, timing: wendigoTiming as unknown as Timing, audio: "audio/wendigo/mix.wav" },
  babayaga: { id: "babayaga", compId: "BabaYaga", script: babayagaScript as unknown as Script, timing: babayagaTiming as unknown as Timing, audio: "audio/babayaga/mix.wav" },
  krampus: { id: "krampus", compId: "Krampus", script: krampusScript as unknown as Script, timing: krampusTiming as unknown as Timing, audio: "audio/krampus/mix.wav" },
};

const Ctx = createContext<Episode>(EPISODES.echowick);
export const EpisodeProvider: React.FC<{ ep: Episode; children: React.ReactNode }> = ({ ep, children }) => <Ctx.Provider value={ep}>{children}</Ctx.Provider>;
export const useEpisode = () => useContext(Ctx);
