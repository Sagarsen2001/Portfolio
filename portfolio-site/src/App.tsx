import { useState, useEffect, useRef, useCallback } from "react";
import { FileDown } from "lucide-react";
import { CinematicCanvas } from "./components/cinematic/CinematicCanvas";
import { CinematicController } from "./components/cinematic/CinematicController";
import { CampusPlazaView } from "./components/campus/CampusPlazaView";
import { ProjectPresentationView } from "./components/presentation/ProjectPresentationView";
import { ProjectsDirectory } from "./components/sections/ProjectsDirectory";
import { SkillsSection } from "./components/sections/SkillsSection";
import { EducationTimeline } from "./components/sections/EducationTimeline";
import { ContactTerminal } from "./components/sections/ContactTerminal";
import { DEVELOPER_PROFILE } from "./data/portfolioData";
import { soundEngine } from "./utils/soundEngine";

export function App() {
  const [mode, setMode] = useState<"CINEMATIC" | "CAMPUS">(() => {
    const hasSeenIntro = sessionStorage.getItem("operation_origin_intro_seen");
    return hasSeenIntro === "true" ? "CAMPUS" : "CINEMATIC";
  });

  const [currentScene, setCurrentScene] = useState<number>(1);
  const [crisisTriggered, setCrisisTriggered] = useState<boolean>(false);
  const [activeBuilding, setActiveBuilding] = useState<string | null>(null);
  const [presentationProjectId, setPresentationProjectId] = useState<string | null>(null);
  const [exploredBuildings, setExploredBuildings] = useState<Set<string>>(new Set());
  const [showRecruiterView, setShowRecruiterView] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const buildingTransitionTimerRef = useRef<number | null>(null);

  const clearBuildingTransitionTimer = useCallback(() => {
    if (buildingTransitionTimerRef.current !== null) {
      window.clearTimeout(buildingTransitionTimerRef.current);
      buildingTransitionTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearBuildingTransitionTimer();
  }, [clearBuildingTransitionTimer]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (mode !== "CAMPUS" || !showRecruiterView || presentationProjectId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        soundEngine.playBlip(700, 0.05);
        setShowRecruiterView(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, showRecruiterView, presentationProjectId]);

  const handleEnterCampus = useCallback(() => {
    clearBuildingTransitionTimer();
    sessionStorage.setItem("operation_origin_intro_seen", "true");
    setMode("CAMPUS");
    setCurrentScene(4);
    soundEngine.playSuccess();
  }, [clearBuildingTransitionTimer]);

  const handleRestartIntro = useCallback(() => {
    clearBuildingTransitionTimer();
    setCurrentScene(1);
    setCrisisTriggered(false);
    setActiveBuilding(null);
    setPresentationProjectId(null);
    setMode("CINEMATIC");
  }, [clearBuildingTransitionTimer]);

  const handleSelectBuilding = useCallback(
    (buildingId: string) => {
      clearBuildingTransitionTimer();
      setShowRecruiterView(false);
      setActiveBuilding(buildingId);
      soundEngine.playBlip(950, 0.08);

      // Smooth camera glide into building entrance before opening the presentation
      buildingTransitionTimerRef.current = window.setTimeout(() => {
        buildingTransitionTimerRef.current = null;
        setPresentationProjectId(buildingId);
        setExploredBuildings((prev) => new Set([...prev, buildingId]));
      }, 550);
    },
    [clearBuildingTransitionTimer]
  );

  const handleToggleRecruiterView = useCallback(() => {
    setShowRecruiterView((prev) => !prev);
  }, []);

  const handleExitPresentation = useCallback(() => {
    clearBuildingTransitionTimer();
    setPresentationProjectId(null);
    setActiveBuilding(null); // Camera smoothly resets to full campus plaza overview
    soundEngine.playBlip(700, 0.05);
  }, [clearBuildingTransitionTimer]);

  const handleSelectNextBuilding = useCallback(
    (nextBuildingId: string) => {
      clearBuildingTransitionTimer();
      setActiveBuilding(nextBuildingId);
      setPresentationProjectId(nextBuildingId);
      setExploredBuildings((prev) => new Set([...prev, nextBuildingId]));
      soundEngine.playBlip(850, 0.06);
    },
    [clearBuildingTransitionTimer]
  );

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-slate-900 font-sans overflow-x-hidden">
      {/* Background 3D Three.js WebGL & 2D Canvas Scene (Daylight with Trees & Buildings) */}
      <CinematicCanvas
        currentScene={mode === "CINEMATIC" ? currentScene : 4}
        crisisTriggered={crisisTriggered}
        reducedMotion={reducedMotion}
        activeBuilding={activeBuilding}
        isInteractive={mode === "CAMPUS" && !presentationProjectId && !showRecruiterView}
        onEnterBuilding={handleSelectBuilding}
      />

      {/* Subtle Light Tactical CRT Scanline & Grid Overlays */}
      <div className="fixed inset-0 pointer-events-none z-10 scanline-overlay opacity-30" />
      <div className="fixed inset-0 pointer-events-none z-10 grid-bg opacity-40" />

      {/* Mode A: Cinematic Opening Cutscene */}
      {mode === "CINEMATIC" && (
        <CinematicController
          currentScene={currentScene}
          crisisTriggered={crisisTriggered}
          onSceneChange={setCurrentScene}
          onTriggerCrisis={setCrisisTriggered}
          onSkip={handleEnterCampus}
        />
      )}

      {/* Mode B: Full 3D NITW Campus Plaza View & Building Selector Dock */}
      {mode === "CAMPUS" && !presentationProjectId && (
        <CampusPlazaView
          onSelectBuilding={handleSelectBuilding}
          onRestartIntro={handleRestartIntro}
          onToggleRecruiterView={handleToggleRecruiterView}
          showRecruiterView={showRecruiterView}
          exploredBuildings={exploredBuildings}
        />
      )}

      {/* Mode C: Detailed Project Presentation View when a building is chosen */}
      {presentationProjectId && (
        <ProjectPresentationView
          key={presentationProjectId}
          projectId={presentationProjectId}
          onExitToCampus={handleExitPresentation}
          onSelectNextBuilding={handleSelectNextBuilding}
        />
      )}

      {/* Optional Recruiter Dossier Sections (full-screen overlay when requested) */}
      {mode === "CAMPUS" && showRecruiterView && !presentationProjectId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recruiter-dossier-title"
          className="fixed inset-0 z-40 bg-white/95 backdrop-blur-md overflow-y-auto shadow-2xl animate-fade-in"
        >
          <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 id="recruiter-dossier-title" className="text-xl md:text-2xl font-extrabold text-slate-900 font-mono">
                  RECRUITER DOSSIER // SAGARSEN SETHI
                </h2>
                <p className="text-xs font-mono text-slate-600">
                  Full engineering portfolio, academic timeline, LeetCode metrics, and verified contact terminal
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={DEVELOPER_PROFILE.resumePath}
                  download="Sagarsen_Sethi_Resume.pdf"
                  onClick={() => soundEngine.playBlip(900, 0.05)}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold transition shadow-sm active:scale-95"
                  title="Download Latest Resume PDF"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>DOWNLOAD RESUME [PDF]</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playBlip(700, 0.05);
                    setShowRecruiterView(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-mono font-bold transition shadow-sm active:scale-95"
                >
                  HIDE DOSSIER [ESC]
                </button>
              </div>
            </div>
          </div>

          {/* Verified Candidate Summary & Stats Banner */}
          <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8">
            <div className="p-6 md:p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              <div className="lg:col-span-2 space-y-2.5">
                <div className="inline-flex items-center space-x-2 text-[11px] font-mono font-bold text-blue-800 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                  <span>ROLL NO: {DEVELOPER_PROFILE.rollNo}</span>
                  <span>•</span>
                  <span>{DEVELOPER_PROFILE.roleTitle}</span>
                </div>
                <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {DEVELOPER_PROFILE.headline}
                </h3>
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                  {DEVELOPER_PROFILE.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {DEVELOPER_PROFILE.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs text-center"
                  >
                    <div className="text-xl md:text-2xl font-black font-mono text-emerald-700">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 font-semibold mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <ProjectsDirectory onOpenMission={handleSelectBuilding} />
          <SkillsSection />
          <EducationTimeline />
          <ContactTerminal />
        </div>
      )}
    </div>
  );
}

export default App;
