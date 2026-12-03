import React, { createContext, useContext } from "react";
import echowickScript from "../videos/echowick/script.json";
import echowickTiming from "../videos/echowick/timing.json";
import mothwifeScript from "../videos/mothwife/script.json";
import mothwifeTiming from "../videos/mothwife/timing.json";
import usherScript from "../videos/usher/script.json";
import usherTiming from "../videos/usher/timing.json";

export type Timing = typeof echowickTiming;
export type Script = typeof echowickScript & { wheel: { colorful?: boolean } };
export type Episode = { id: string; compId: string; script: Script; timing: Timing; audio: string };

/** Every episode = storyboard (script.json) + audio-first timing (timing.json) + mixed audio. */
export const EPISODES: Record<string, Episode> = {
  echowick: { id: "echowick", compId: "Lanternwake", script: echowickScript as Script, timing: echowickTiming, audio: "audio/echowick/mix.wav" },
  mothwife: { id: "mothwife", compId: "Mothwife", script: mothwifeScript as unknown as Script, timing: mothwifeTiming as Timing, audio: "audio/mothwife/mix.wav" },
  usher: { id: "usher", compId: "DrownedUsher", script: usherScript as unknown as Script, timing: usherTiming as Timing, audio: "audio/usher/mix.wav" },
};

const Ctx = createContext<Episode>(EPISODES.echowick);
export const EpisodeProvider: React.FC<{ ep: Episode; children: React.ReactNode }> = ({ ep, children }) => <Ctx.Provider value={ep}>{children}</Ctx.Provider>;
export const useEpisode = () => useContext(Ctx);
