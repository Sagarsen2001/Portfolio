import React, { useEffect, useState } from "react";
import { Volume2, VolumeX, FastForward, ShieldAlert, Navigation } from "lucide-react";
import { soundEngine } from "../../utils/soundEngine";

interface CinematicControllerProps {
  currentScene: number;
  crisisTriggered: boolean;
  onSceneChange: (scene: number) => void;
  onTriggerCrisis: (triggered: boolean) => void;
  onSkip: () => void;
}

export const CinematicController: React.FC<CinematicControllerProps> = ({
  currentScene,
  crisisTriggered,
  onSceneChange,
  onTriggerCrisis,
  onSkip
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getMuted());
  const [seconds, setSeconds] = useState<number>(0);

  // Audio Toggle
  const toggleAudio = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  // Scene progression timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Storyboard choreography based on elapsed seconds
  useEffect(() => {
    if (seconds === 4) {
      onTriggerCrisis(true);
      soundEngine.playAlert();
    } else if (seconds === 7) {
      onSceneChange(2);
      onTriggerCrisis(false);
      soundEngine.playEngineRumble();
    } else if (seconds === 13) {
      onSceneChange(3);
      soundEngine.playBlip(600, 0.1);
    } else if (seconds >= 19) {
      onSkip();
    }
  }, [seconds, onSceneChange, onTriggerCrisis, onSkip]);

  // Global keyboard shortcuts for cinematic sequence
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.code === "Space") {
        e.preventDefault();
        onSkip();
      } else if (e.key === "m" || e.key === "M") {
        toggleAudio();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSkip]);

  return (
    <div className="fixed inset-0 pointer-events-none z-30 flex flex-col justify-between p-4 md:p-8 select-none">
      {/* 2.39:1 Cinematic Widescreen Letterbox Bars (Light Theme) */}
      <div className="fixed top-0 left-0 right-0 h-12 md:h-16 bg-white/90 backdrop-blur-md z-40 border-b border-emerald-500/20 flex items-center justify-between px-4 md:px-8 pointer-events-auto shadow-sm">
        <div className="flex items-center space-x-3 text-xs md:text-sm tracking-wider font-mono text-emerald-800">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping inline-block" />
          <span className="font-bold">ORIGIN PROTOCOL // DAYLIGHT SEQUENCE</span>
          <span className="hidden sm:inline-block text-slate-300">|</span>
          <span className="hidden sm:inline-block text-slate-600">
            {currentScene === 1 ? "LOCUS: BERHAMPUR UNIVERSITY" : currentScene === 2 ? "VECTOR: TRANSIT (850 KM)" : "LOCUS: NIT WARANGAL"}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {/* Sound Toggle */}
          <button
            onClick={toggleAudio}
            className="flex items-center space-x-2 px-3 py-1.5 text-xs font-mono rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 transition"
            title="Toggle Audio (Press M)"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            <span className="hidden sm:inline font-semibold">{isMuted ? "MUTED [M]" : "AUDIO ON [M]"}</span>
          </button>

          {/* Persistent Skip Intro Button */}
          <button
            onClick={() => {
              soundEngine.playBlip(900, 0.08);
              onSkip();
            }}
            className="flex items-center space-x-2 px-4 py-1.5 text-xs font-mono font-bold tracking-wider rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition active:scale-95"
            title="Skip Intro to Operations Center (Press ESC or Space)"
          >
            <FastForward className="w-4 h-4" />
            <span>SKIP INTRO [ESC]</span>
          </button>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 h-10 md:h-12 bg-white/90 backdrop-blur-md z-40 border-t border-emerald-500/20 flex items-center justify-between px-4 md:px-8 pointer-events-auto shadow-sm">
        <div className="text-[11px] font-mono font-bold text-emerald-800">
          CHAPTER: 0{currentScene} / 03 | TIME: {seconds}s
        </div>
        <div className="text-[11px] font-mono text-slate-600 tracking-widest hidden sm:block">
          SAGARSEN SETHI // OPERATION: ORIGIN
        </div>
      </div>

      {/* Cinematic Narrative Telemetry Subtitles (Light Card Floating) */}
      <div className="mt-auto mb-16 md:mb-20 mx-auto max-w-3xl w-full text-center pointer-events-auto px-4">
        {currentScene === 1 && (
          <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-500/30 shadow-xl space-y-2 animate-fade-in">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-mono font-bold tracking-widest uppercase">
              <Navigation className="w-3.5 h-3.5" />
              <span>Chapter 01 — Berhampur University Gate</span>
            </div>

            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 uppercase">
              BERHAMPUR UNIVERSITY
            </h1>
            <p className="text-sm md:text-base font-mono text-emerald-700 font-semibold tracking-wide">
              THE BEGINNING OF THE JOURNEY • BHANJA BIHAR, ODISHA
            </p>
            <p className="text-xs font-mono text-slate-600 max-w-lg mx-auto">
              Passing through the green village outskirts and hometown homes towards the university campus.
            </p>

            {crisisTriggered && (
              <div className="mt-4 p-3 rounded-xl bg-red-100 border border-red-300 text-red-800 text-xs md:text-sm font-mono flex items-center justify-center space-x-2 animate-bounce font-bold">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span>ORIGIN EVENT DETECTED // DESTINATION: NIT WARANGAL</span>
              </div>
            )}
          </div>
        )}

        {currentScene === 2 && (
          <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-500/30 shadow-xl space-y-2 animate-fade-in">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-mono font-bold tracking-widest uppercase">
              <Navigation className="w-3.5 h-3.5" />
              <span>Chapter 01.5 — The Green Highway Journey</span>
            </div>

            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 uppercase">
              THE JEEP JOURNEY
            </h1>
            <p className="text-sm md:text-base font-mono text-emerald-700 font-semibold tracking-wide">
              TRANSIT VECTOR: 850 KM ACROSS GREEN HILLS & RESIDENTIAL CORRIDORS
            </p>
            <p className="text-xs font-mono text-slate-600 max-w-md mx-auto">
              From foundational physical sciences to advanced systems architecture and distributed intelligence.
            </p>
          </div>
        )}

        {currentScene === 3 && (
          <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-500/30 shadow-xl space-y-2 animate-fade-in">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-mono font-bold tracking-widest uppercase">
              <Navigation className="w-3.5 h-3.5" />
              <span>Chapter 02 — NITW Main Entrance</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-blue-900 uppercase">
              NITW
            </h1>
            <p className="text-sm md:text-base font-mono text-blue-800 font-bold tracking-wide">
              NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL
            </p>
            <p className="text-xs font-mono text-slate-600 max-w-md mx-auto">
              CAMPUS ARRIVAL // FOUR PROJECT BUILDINGS LOCATED AHEAD IN THE PLAZA
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
