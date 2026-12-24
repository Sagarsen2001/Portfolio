import { useState, useEffect, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  RotateCcw,
  FileDown,
  Building2,
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles
} from "lucide-react";
import { DEVELOPER_PROFILE, PROJECTS } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface CampusPlazaViewProps {
  onSelectBuilding: (buildingId: string) => void;
  onRestartIntro: () => void;
  onToggleRecruiterView: () => void;
  showRecruiterView: boolean;
  exploredBuildings: Set<string>;
}

export const CampusPlazaView: React.FC<CampusPlazaViewProps> = ({
  onSelectBuilding,
  onRestartIntro,
  onToggleRecruiterView,
  showRecruiterView,
  exploredBuildings
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getMuted());
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);

  const toggleAudio = useCallback(() => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  // Keyboard shortcuts [1], [2], [3], [4], [M]
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === "1") {
        onSelectBuilding("egqar");
      } else if (e.key === "2") {
        onSelectBuilding("civicpulse");
      } else if (e.key === "3") {
        onSelectBuilding("iot-ddos");
      } else if (e.key === "4") {
        onSelectBuilding("ledgerguard");
      } else if (e.key === "m" || e.key === "M") {
        toggleAudio();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSelectBuilding, toggleAudio]);

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 md:p-6 select-none">
      {/* Top Campus Navigation Bar */}
      <header className="w-full max-w-7xl mx-auto flex items-center justify-between px-4 py-3 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md pointer-events-auto">
        {/* Left: NITW Identity */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center font-black font-mono text-sm shadow-sm tracking-wider shrink-0">
            NITW
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-sm text-slate-900 tracking-wide font-mono">
                {DEVELOPER_PROFILE.name.toUpperCase()}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[11px] font-mono text-emerald-700 font-bold tracking-wider hidden sm:inline">
                CAMPUS PLAZA
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-600 hidden sm:block">
              NIT WARANGAL // FOUR PROJECT FACILITIES ONLINE
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center space-x-2">
          {/* Toggle Recruiter Dossier */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(750, 0.05);
              onToggleRecruiterView();
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition shadow-sm border ${
              showRecruiterView
                ? "bg-blue-700 text-white border-blue-800"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
            }`}
            title="Toggle Full Recruiter Resume & Skills Dossier"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="sm:hidden">
              {showRecruiterView ? "HIDE" : "DOSSIER"}
            </span>
            <span className="hidden sm:inline">
              {showRecruiterView ? "HIDE DOSSIER" : "RECRUITER DOSSIER"}
            </span>
          </button>

          {/* Download Verified Resume PDF */}
          <a
            href={DEVELOPER_PROFILE.resumePath}
            download="Sagarsen_Sethi_Resume.pdf"
            onClick={() => soundEngine.playBlip(900, 0.05)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold transition shadow-sm active:scale-95"
            title="Download Verified Resume PDF"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden md:inline">RESUME [PDF]</span>
          </a>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleAudio}
            className="p-2 rounded-lg bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 transition"
            title="Toggle Sound (Press M)"
            aria-label="Toggle Audio"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>

          {/* Replay Cinematic Intro */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(750, 0.05);
              onRestartIntro();
            }}
            className="p-2 rounded-lg bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 transition"
            title="Replay Cinematic Journey"
            aria-label="Replay Cinematic Journey"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Floating 3D Waypoint Labels over the 4 campus buildings (desktop/tablet) */}
      <div className="w-full max-w-7xl mx-auto hidden md:grid md:grid-cols-4 gap-3 pointer-events-auto my-auto pt-4 px-2">
        {PROJECTS.map((proj, idx) => {
          const isExplored = exploredBuildings.has(proj.id);
          const isHovered = hoveredBuilding === proj.id;

          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => onSelectBuilding(proj.id)}
              onMouseEnter={() => {
                setHoveredBuilding(proj.id);
                soundEngine.playBlip(650 + idx * 80, 0.03);
              }}
              onMouseLeave={() => setHoveredBuilding(null)}
              className={`cursor-pointer transform transition-all duration-300 text-center bg-transparent border-0 p-0 ${
                isHovered ? "scale-105 -translate-y-2" : "hover:-translate-y-1"
              }`}
            >
              <div
                className={`inline-flex flex-col items-center px-3.5 py-2.5 rounded-2xl backdrop-blur-md border shadow-lg transition w-full max-w-[240px] ${
                  isHovered
                    ? "bg-white border-blue-500 shadow-blue-200/60 ring-2 ring-blue-400"
                    : "bg-white/90 border-slate-200 hover:border-slate-300 shadow-md"
                }`}
              >
                <div className="flex items-center space-x-1.5 mb-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full animate-ping"
                    style={{ backgroundColor: proj.accentColor }}
                  />
                  <span
                    className="text-[11px] font-mono font-bold tracking-wider uppercase"
                    style={{ color: proj.accentColor }}
                  >
                    {proj.missionNumber}
                  </span>
                  {isExplored && <CheckCircle2 className="w-3 h-3 text-emerald-600 inline" />}
                </div>

                <div className="font-extrabold text-sm text-slate-900 tracking-tight">
                  {proj.codename}
                </div>
                <div className="text-[11px] font-mono text-slate-600 mt-0.5 truncate max-w-full">
                  {proj.title}
                </div>

                <div
                  className="mt-2 text-[10px] font-mono font-bold px-3 py-1 rounded-full text-white shadow-sm flex items-center space-x-1"
                  style={{ backgroundColor: proj.accentColor }}
                >
                  <span>ENTER FACILITY</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Floating Interactive Building Selector Dock */}
      <footer className="w-full max-w-7xl mx-auto rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-2xl p-4 md:p-5 pointer-events-auto max-h-[54vh] md:max-h-none overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-2">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-blue-700 shrink-0" />
            <div>
              <h2 className="text-sm md:text-base font-extrabold text-slate-900 font-mono tracking-wide uppercase">
                NITW CAMPUS // SELECT A PROJECT BUILDING TO ENTER
              </h2>
              <p className="text-xs font-mono text-slate-600">
                Click any 3D facility in the campus quad or select below to enter and inspect the system:
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono shrink-0">
            <span className="text-slate-600 font-semibold">FACILITIES VISITED:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300">
              {exploredBuildings.size} / {PROJECTS.length}
            </span>
          </div>
        </div>

        {/* 4 Building Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3.5">
          {PROJECTS.map((project, idx) => {
            const isExplored = exploredBuildings.has(project.id);
            const isHovered = hoveredBuilding === project.id;

            return (
              <div
                key={project.id}
                onMouseEnter={() => {
                  setHoveredBuilding(project.id);
                  soundEngine.playBlip(600 + idx * 80, 0.02);
                }}
                onMouseLeave={() => setHoveredBuilding(null)}
                className={`p-3.5 rounded-2xl border transition-all duration-300 relative overflow-hidden group cursor-pointer flex flex-col justify-between ${
                  isHovered
                    ? "border-blue-500 bg-white shadow-xl -translate-y-1 ring-1 ring-blue-400"
                    : "border-slate-200 bg-slate-50/80 hover:bg-white hover:border-slate-300"
                }`}
                onClick={() => onSelectBuilding(project.id)}
              >
                {/* Accent Top Border */}
                <div
                  className="absolute top-0 left-0 right-0 h-1.5"
                  style={{ backgroundColor: project.accentColor }}
                />

                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[11px] font-mono font-bold tracking-wider"
                      style={{ color: project.accentColor }}
                    >
                      {project.missionNumber}
                    </span>
                    {isExplored ? (
                      <span className="flex items-center space-x-1 text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>VISITED</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
                        READY
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm md:text-base font-extrabold text-slate-900 group-hover:text-blue-900 transition truncate">
                      {project.codename}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-600 line-clamp-1">
                      {project.subtitle}
                    </p>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {project.verifiedTechStack
                      .flatMap((s) => s.technologies)
                      .slice(0, 3)
                      .map((t) => (
                        <span
                          key={t}
                          className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200"
                        >
                          {t}
                        </span>
                      ))}
                  </div>
                </div>

                {/* Enter Button */}
                <div className="pt-2.5 flex items-center justify-between mt-2 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBuilding(project.id);
                    }}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition shadow-sm text-white active:scale-95"
                    style={{ backgroundColor: project.accentColor }}
                  >
                    <span>ENTER [{idx + 1}]</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  <span className="text-[10px] font-mono text-slate-500 font-bold">
                    HOTKEY [{idx + 1}]
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interaction Hint Bar */}
        <div className="mt-3 pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-slate-500 gap-1">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Click any 3D building in the campus scene, or press keyboard keys [1]–[4]</span>
          </div>
          <div className="text-slate-600 font-semibold">
            PRESS [M] FOR SOUND • [ESC] TO RETURN TO PLAZA
          </div>
        </div>
      </footer>
    </div>
  );
};
