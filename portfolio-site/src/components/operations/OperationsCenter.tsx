import { useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  FileDown,
  RotateCcw,
  CheckCircle2,
  Activity,
  Layers,
  ArrowRight
} from "lucide-react";
import { DEVELOPER_PROFILE, PROJECTS } from "../../data/portfolioData";
import type { ProjectData } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface OperationsCenterProps {
  onOpenMission: (projectId: string) => void;
  onRestartIntro: () => void;
  exploredMissions: Set<string>;
}

export const OperationsCenter: React.FC<OperationsCenterProps> = ({
  onOpenMission,
  onRestartIntro,
  exploredMissions
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getMuted());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hoveredMission, setHoveredMission] = useState<string | null>(null);

  // Audio Toggle
  const toggleAudio = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  // Fullscreen Toggle
  const toggleFullscreen = () => {
    soundEngine.playBlip(700, 0.05);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Keyboard navigation shortcuts: 1, 2, 3 to open missions, M to mute
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === "1") {
        onOpenMission("egqar");
      } else if (e.key === "2") {
        onOpenMission("civicpulse");
      } else if (e.key === "3") {
        onOpenMission("iot-ddos");
      } else if (e.key === "m" || e.key === "M") {
        toggleAudio();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenMission]);

  return (
    <div className="relative min-h-screen flex flex-col justify-between text-slate-900 z-10 select-none">
      {/* Top Operations HUD Bar (Light Theme) */}
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-sm">
        {/* Left Identity */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 border border-emerald-500 flex items-center justify-center font-mono font-bold text-sm text-white shadow-sm">
            SS
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-mono font-bold text-slate-900 tracking-wider">
                {DEVELOPER_PROFILE.name.toUpperCase()}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[11px] font-mono text-emerald-700 font-bold tracking-wider">
                SYSTEM ONLINE
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-600 hidden sm:block">
              NITW CAMPUS OPERATIONS // THREE PROJECT BUILDINGS
            </div>
          </div>
        </div>

        {/* Center Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-6 text-xs font-mono font-semibold text-slate-600">
          <a
            href="#missions-hub"
            onClick={() => soundEngine.playBlip(600, 0.03)}
            className="hover:text-emerald-700 transition"
          >
            // BUILDINGS
          </a>
          <a
            href="#projects-directory"
            onClick={() => soundEngine.playBlip(600, 0.03)}
            className="hover:text-emerald-700 transition"
          >
            // ALL PROJECTS
          </a>
          <a
            href="#skills-matrix"
            onClick={() => soundEngine.playBlip(600, 0.03)}
            className="hover:text-emerald-700 transition"
          >
            // SKILLS
          </a>
          <a
            href="#education-timeline"
            onClick={() => soundEngine.playBlip(600, 0.03)}
            className="hover:text-emerald-700 transition"
          >
            // TIMELINE
          </a>
          <a
            href="#contact-terminal"
            onClick={() => soundEngine.playBlip(600, 0.03)}
            className="hover:text-emerald-700 transition"
          >
            // CONTACT
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center space-x-2.5">
          {/* Resume PDF Download */}
          <a
            href={DEVELOPER_PROFILE.resumePath}
            download="Sagarsen_Sethi_Resume.pdf"
            onClick={() => soundEngine.playBlip(900, 0.05)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold transition shadow-sm active:scale-95"
            title="Download Verified Resume PDF"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RESUME [PDF]</span>
          </a>

          {/* Sound Toggle */}
          <button
            onClick={toggleAudio}
            className="p-2 rounded-lg bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 transition"
            title="Toggle Sound (Press M)"
            aria-label="Toggle Audio"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 transition hidden sm:flex"
            title="Toggle Fullscreen"
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Replay Cinematic Intro */}
          <button
            onClick={() => {
              soundEngine.playBlip(750, 0.05);
              onRestartIntro();
            }}
            className="p-2 rounded-lg bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 transition"
            title="Replay Cinematic Origin Story"
            aria-label="Replay Cinematic Origin Story"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Operations Grid Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Dossier Panel (cols 1-3) */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="p-6 rounded-2xl bg-white/95 border border-slate-200/90 shadow-md space-y-4 tactical-card">
            <div>
              <span className="text-[11px] font-mono text-emerald-700 font-bold uppercase tracking-widest">
                PERSONNEL FILE // {DEVELOPER_PROFILE.rollNo}
              </span>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
                {DEVELOPER_PROFILE.name}
              </h1>
              <p className="text-xs font-mono font-semibold text-slate-600 mt-0.5">{DEVELOPER_PROFILE.roleTitle}</p>
            </div>

            <div className="text-xs text-slate-700 leading-relaxed space-y-2 border-t border-slate-200 pt-3">
              <p className="font-bold text-emerald-800 font-mono text-[13px]">
                "{DEVELOPER_PROFILE.headline}"
              </p>
              <p className="text-slate-600">{DEVELOPER_PROFILE.subtitle}</p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
              {DEVELOPER_PROFILE.stats.map((stat) => (
                <div key={stat.label} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-base font-mono font-bold text-emerald-700">{stat.value}</div>
                  <div className="text-[10px] font-mono text-slate-600 leading-tight">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <a
                href="#projects-directory"
                className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-xs font-mono font-bold text-emerald-800 transition border border-emerald-300 shadow-sm"
              >
                <span>EXPLORE ALL PROJECTS</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </aside>

        {/* Central Operations Arena (cols 4-9): 3 Project Buildings */}
        <section id="missions-hub" className="lg:col-span-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-emerald-500/20 pb-3 gap-2">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              <div>
                <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900">
                  NITW CAMPUS // THREE PROJECT BUILDINGS
                </h2>
                <p className="text-[11px] font-mono text-emerald-700">
                  Click any building in the 3D plaza or choose below to enter:
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-600">
              BUILDINGS VISITED: {exploredMissions.size} / 3
            </span>
          </div>

          <div className="space-y-4">
            {PROJECTS.map((project: ProjectData, idx: number) => {
              const isExplored = exploredMissions.has(project.id);
              const isHovered = hoveredMission === project.id;

              return (
                <div
                  key={project.id}
                  onMouseEnter={() => {
                    setHoveredMission(project.id);
                    soundEngine.playBlip(600 + idx * 80, 0.02);
                  }}
                  onMouseLeave={() => setHoveredMission(null)}
                  className={`p-6 rounded-2xl border transition-all duration-300 tactical-card relative overflow-hidden group ${
                    isHovered
                      ? "border-emerald-500 bg-white shadow-xl -translate-y-1"
                      : "border-slate-200 bg-white/95 hover:border-emerald-400"
                  }`}
                >
                  {/* Accent Top Border Stripe */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1.5"
                    style={{ backgroundColor: project.accentColor }}
                  />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span
                          className="text-xs font-mono font-bold tracking-wider"
                          style={{ color: project.accentColor }}
                        >
                          {project.missionNumber} // {project.codename}
                        </span>
                        {isExplored && (
                          <span className="flex items-center space-x-1 text-[10px] font-mono text-emerald-700 font-bold">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>EXPLORED</span>
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                        {project.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition">
                        {project.title}
                      </h3>
                      <p className="text-xs font-mono text-slate-600 mt-0.5">{project.subtitle}</p>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{project.shortDescription}</p>

                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.verifiedTechStack.flatMap((s) => s.technologies).slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Enter Mission Button */}
                    <div className="pt-3 flex items-center justify-between">
                      <button
                        onClick={() => {
                          soundEngine.playBlip(850, 0.08);
                          onOpenMission(project.id);
                        }}
                        className="flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-mono font-bold transition shadow-sm active:scale-95 text-white"
                        style={{
                          backgroundColor: project.accentColor === "#00f0ff" ? "#0d9488" : project.accentColor
                        }}
                      >
                        <span>ENTER BUILDING [{project.codename}]</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <span className="text-[11px] font-mono text-slate-500 font-semibold">
                        HOTKEY: [{idx + 1}]
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Telemetry Panel (cols 10-12) */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="p-6 rounded-2xl bg-white/95 border border-slate-200/90 shadow-md space-y-4 tactical-card">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-mono font-bold text-emerald-800">SESSION TELEMETRY</span>
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-700">
                <span>CAMPUS BUILDINGS VISITED</span>
                <span className="font-bold text-emerald-700">
                  {Math.round((exploredMissions.size / 3) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                  style={{ width: `${(exploredMissions.size / 3) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono pt-2">
              {PROJECTS.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => onOpenMission(p.id)}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition"
                >
                  <span className="text-slate-800 font-medium truncate">
                    0{idx + 1}. {p.codename}
                  </span>
                  {exploredMissions.has(p.id) ? (
                    <span className="text-[10px] text-emerald-700 font-bold">VISITED</span>
                  ) : (
                    <span className="text-[10px] text-amber-700 font-bold">READY</span>
                  )}
                </div>
              ))}
            </div>

            {/* Keyboard Shortcuts Hint */}
            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-[11px] font-mono text-slate-600">
              <span className="text-slate-800 block font-bold mb-1">INTERACTION CONTROLS:</span>
              <div>• [1] / [2] / [3] — Enter Building 01, 02, or 03</div>
              <div>• [CLICK 3D BUILDING] — Walk Inside Facility</div>
              <div>• [ESC] — Return to Campus Plaza</div>
              <div>• [M] — Toggle Procedural Sound</div>
            </div>
          </div>
        </aside>
      </main>

      {/* Bottom Status Bar */}
      <footer className="w-full bg-white/95 border-t border-slate-200 px-4 md:px-8 py-3 text-xs font-mono text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2 z-20 shadow-sm">
        <div className="flex items-center space-x-3">
          <span className="text-emerald-800 font-bold">SAGARSEN SETHI</span>
          <span>|</span>
          <span>MCA, NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL (NITW)</span>
        </div>

        <div className="flex items-center space-x-4 text-[11px]">
          <span>ORACLE RELATIONAL + SBERT + RYU SDN</span>
          <span className="text-slate-300">•</span>
          <span className="text-emerald-700 font-bold">ALL SYSTEMS VERIFIED & ONLINE</span>
        </div>
      </footer>
    </div>
  );
};
