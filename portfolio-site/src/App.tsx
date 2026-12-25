import { useState, useEffect, useCallback, useRef } from "react";
import { GameScene, type AutoDriveRequest } from "./components/game/GameScene";
import { TitleOverlay } from "./components/game/TitleOverlay";
import { GameHUD } from "./components/game/GameHUD";
import { GameControls } from "./components/game/GameControls";
import { DestinationPanel } from "./components/game/DestinationPanel";
import { PauseMenu } from "./components/game/PauseMenu";
import {
  WORLD_DESTINATIONS,
  type CollectibleToken,
  type GameModeState,
  type GameTelemetry,
  type VehicleInputState,
  type WorldDestination
} from "./components/game/gameWorldData";
import { Navbar, type NavSectionId } from "./components/layout/Navbar";
import { JourneyRail } from "./components/layout/JourneyRail";
import { HeroSection } from "./components/sections/HeroSection";
import { AboutSection } from "./components/sections/AboutSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { SkillsSection } from "./components/sections/SkillsSection";
import { ExperienceSection } from "./components/sections/ExperienceSection";
import { ContactSection } from "./components/sections/ContactSection";
import { ProjectLabModal } from "./components/projects/ProjectLabModal";
import { soundEngine } from "./utils/soundEngine";

const SECTION_IDS: NavSectionId[] = [
  "home",
  "about",
  "projects",
  "skills",
  "experience",
  "contact"
];

const INITIAL_TELEMETRY: GameTelemetry = {
  x: 0,
  z: 2.5,
  heading: -0.06,
  speedKmh: 0,
  drivingStatus: "PARKED",
  autoTargetId: null,
  currentLocationLabel: "Berhampur University Gate",
  nextDestination: WORLD_DESTINATIONS[0],
  distanceToNextMeters: 20,
  nearbyDestinationId: "berhampur-university",
  routeProgress: 0,
  activeMissionName: "MISSION 01: THE BEGINNING"
};

export function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [gameMode, setGameMode] = useState<GameModeState>("TITLE");
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getMuted());

  // Conventional Portfolio Navigation State
  const [activeSection, setActiveSection] = useState<NavSectionId>("home");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Playable Driving Game Progression State
  const [telemetry, setTelemetry] = useState<GameTelemetry>(INITIAL_TELEMETRY);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [activePanelDest, setActivePanelDest] = useState<WorldDestination | null>(null);
  const [activeToast, setActiveToast] = useState<{
    title: string;
    subtitle: string;
    color: string;
  } | null>(null);
  const [autoDriveRequest, setAutoDriveRequest] = useState<AutoDriveRequest | null>(null);
  const [resetNonce, setResetNonce] = useState<number>(0);

  const inputRef = useRef<VehicleInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    handbrake: false
  });
  const toastTimerRef = useRef<number | null>(null);

  const clearInputs = useCallback(() => {
    inputRef.current.forward = false;
    inputRef.current.backward = false;
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.handbrake = false;
  }, []);

  const showToast = useCallback((title: string, subtitle: string, color: string) => {
    setActiveToast({ title, subtitle, color });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setActiveToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    const unlock = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-audio-toggle]")) {
        return;
      }
      soundEngine.unlockOnUserGesture();
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Reduced motion preference listener
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  // Failsafe loading curtain release
  useEffect(() => {
    if (reducedMotion) {
      setSceneReady(true);
      return;
    }
    const timer = window.setTimeout(() => setSceneReady(true), 450);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // Keyboard Vehicle Controls + E Interaction + ESC Pause
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };

    const setKeyFlag = (code: string, keyLower: string, pressed: boolean): boolean => {
      if (code === "KeyW" || code === "ArrowUp" || keyLower === "w") {
        inputRef.current.forward = pressed;
        return true;
      }
      if (code === "KeyS" || code === "ArrowDown" || keyLower === "s") {
        inputRef.current.backward = pressed;
        return true;
      }
      if (code === "KeyA" || code === "ArrowLeft" || keyLower === "a") {
        inputRef.current.left = pressed;
        return true;
      }
      if (code === "KeyD" || code === "ArrowRight" || keyLower === "d") {
        inputRef.current.right = pressed;
        return true;
      }
      if (code === "Space") {
        inputRef.current.handbrake = pressed;
        return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProjectId !== null || isTypingTarget(e.target)) return;

      if (gameMode === "PLAYING") {
        const lower = e.key.toLowerCase();
        if (setKeyFlag(e.code, lower, true)) {
          if (e.code === "Space" || e.code.startsWith("Arrow")) {
            e.preventDefault();
          }
          return;
        }

        if (e.code === "KeyE" || lower === "e") {
          if (telemetry.nearbyDestinationId) {
            const dest = WORLD_DESTINATIONS.find((d) => d.id === telemetry.nearbyDestinationId);
            if (dest) {
              soundEngine.playBlip(740, 0.05);
              setActivePanelDest((prev) => (prev?.id === dest.id ? null : dest));
            }
          }
          return;
        }

        if (e.key === "Escape") {
          if (activePanelDest) {
            setActivePanelDest(null);
          } else {
            clearInputs();
            setGameMode("PAUSED");
          }
        }
      } else if (gameMode === "PAUSED" && e.key === "Escape") {
        setGameMode("PLAYING");
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setKeyFlag(e.code, e.key.toLowerCase(), false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearInputs);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearInputs);
    };
  }, [gameMode, selectedProjectId, telemetry.nearbyDestinationId, activePanelDest, clearInputs]);

  // Smooth scroll progress for Conventional Portfolio Mode
  useEffect(() => {
    if (gameMode !== "PORTFOLIO") return;
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    const handleScroll = () => {
      if (rafId === 0) rafId = requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId !== 0) cancelAnimationFrame(rafId);
    };
  }, [gameMode]);

  // Section tracking via IntersectionObserver in Conventional Portfolio Mode
  useEffect(() => {
    if (gameMode !== "PORTFOLIO") return;
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.05, 0.25, 0.5] }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [gameMode]);

  const handleToggleAudio = useCallback(() => {
    setIsMuted(soundEngine.toggleMute());
  }, []);

  const handleTelemetry = useCallback(
    (nextTelemetry: GameTelemetry) => {
      setTelemetry(nextTelemetry);
      soundEngine.setEngineSpeed(gameMode === "PLAYING" ? nextTelemetry.speedKmh : 0);
    },
    [gameMode]
  );

  const handleDiscoverDestination = useCallback(
    (dest: WorldDestination) => {
      setDiscoveredIds((prev) => (prev.includes(dest.id) ? prev : [...prev, dest.id]));
      soundEngine.playBlip(760, 0.05);
      showToast(
        "CHECKPOINT REACHED",
        `${dest.shortLabel.toUpperCase()} — STOP CAR TO INSPECT OR PRESS [E]`,
        dest.accentColor
      );
    },
    [showToast]
  );

  const handleStopAtDestination = useCallback(
    (dest: WorldDestination) => {
      setDiscoveredIds((prev) => (prev.includes(dest.id) ? prev : [...prev, dest.id]));
      setActivePanelDest(dest);
      soundEngine.playCheckpointUnlock();
      const nextDest = WORLD_DESTINATIONS.find((d) => d.order === dest.order + 1);
      showToast(
        "MISSION COMPLETED",
        nextDest
          ? `PARKED AT ${dest.shortLabel.toUpperCase()} • NEXT: ${nextDest.shortLabel.toUpperCase()}`
          : "DESTINATION REACHED — MIDNIGHT CITY OVERLOOK",
        dest.accentColor
      );
    },
    [showToast]
  );

  const handleAutoDriveArrived = useCallback(
    (dest: WorldDestination) => {
      setAutoDriveRequest(null);
      setDiscoveredIds((prev) => (prev.includes(dest.id) ? prev : [...prev, dest.id]));
      setActivePanelDest(dest);
      soundEngine.playCheckpointUnlock();
      const nextDest = WORLD_DESTINATIONS.find((d) => d.order === dest.order + 1);
      showToast(
        "ARRIVED AT DESTINATION",
        nextDest
          ? `${dest.shortLabel.toUpperCase()} • NEXT UNLOCKED: ${nextDest.shortLabel.toUpperCase()}`
          : "ALL DESTINATIONS EXPLORED — CITY OVERLOOK",
        dest.accentColor
      );
    },
    [showToast]
  );

  const handleAutoDockStarted = useCallback(
    (dest: WorldDestination) => {
      soundEngine.playBlip(680, 0.04);
      showToast(
        "STOPPED ON HIGHWAY",
        `Auto-guiding into next destination: ${dest.shortLabel.toUpperCase()}`,
        dest.accentColor
      );
    },
    [showToast]
  );

  const handleCollectToken = useCallback(
    (token: CollectibleToken) => {
      setCollectedIds((prev) => (prev.includes(token.id) ? prev : [...prev, token.id]));
      soundEngine.playTokenCollect();
      showToast(`SKILL COLLECTED: ${token.label}`, token.skillDetail, token.color);
    },
    [showToast]
  );

  const handleDriveToDestination = useCallback(
    (destinationId: string) => {
      const dest = WORLD_DESTINATIONS.find((d) => d.id === destinationId);
      if (!dest) return;
      clearInputs();
      setActivePanelDest(null);
      setAutoDriveRequest((prev) => ({ destinationId, nonce: (prev?.nonce ?? 0) + 1 }));
      setGameMode("PLAYING");
    },
    [clearInputs]
  );

  const handleRestartJourney = useCallback(() => {
    clearInputs();
    setDiscoveredIds([]);
    setCollectedIds([]);
    setActivePanelDest(null);
    setActiveToast(null);
    setAutoDriveRequest(null);
    setResetNonce((n) => n + 1);
    setGameMode("PLAYING");
  }, [clearInputs]);

  const scrollToSection = useCallback(
    (sectionId: NavSectionId) => {
      clearInputs();
      setActivePanelDest(null);
      setGameMode("PORTFOLIO");
      setActiveSection(sectionId);
      window.setTimeout(() => {
        const target = document.getElementById(sectionId);
        target?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start"
        });
      }, 60);
    },
    [clearInputs, reducedMotion]
  );

  const handleToggleGameMode = useCallback(() => {
    clearInputs();
    setActivePanelDest(null);
    if (gameMode === "PORTFOLIO") {
      setGameMode("PLAYING");
      window.scrollTo({ top: 0, behavior: "auto" });
    } else {
      setGameMode("PORTFOLIO");
    }
  }, [clearInputs, gameMode]);

  const handleInspectNearby = useCallback(() => {
    if (!telemetry.nearbyDestinationId) return;
    const dest = WORLD_DESTINATIONS.find((d) => d.id === telemetry.nearbyDestinationId);
    if (dest) {
      setActivePanelDest(dest);
    }
  }, [telemetry.nearbyDestinationId]);

  const isGameInterfaceVisible = gameMode !== "PORTFOLIO";

  return (
    <div
      className={`relative min-h-screen bg-[#050914] text-[#F4F7FC] font-sans overflow-x-hidden ${
        isGameInterfaceVisible ? "h-screen overflow-hidden" : ""
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#F5BD67] focus:text-[#050914] focus:font-mono focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Unified Open-World 3D Driving Scene & Seamless Scroll Backdrop */}
      <GameScene
        mode={gameMode}
        inputRef={inputRef}
        reducedMotion={reducedMotion}
        portfolioScrollProgress={scrollProgress}
        discoveredIds={discoveredIds}
        collectedIds={collectedIds}
        autoDriveRequest={autoDriveRequest}
        resetNonce={resetNonce}
        onTelemetry={handleTelemetry}
        onDiscoverDestination={handleDiscoverDestination}
        onStopAtDestination={handleStopAtDestination}
        onAutoDriveArrived={handleAutoDriveArrived}
        onAutoDockStarted={handleAutoDockStarted}
        onCollectToken={handleCollectToken}
        onReady={() => setSceneReady(true)}
      />

      {/* Non-blocking subtle midnight entry curtain */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-[#050914] pointer-events-none transition-opacity duration-700 ${
          sceneReady ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Persistent Clean Top Navigation (supports both Game & Conventional Website Navigation) */}
      <Navbar
        activeSection={activeSection}
        isGameMode={isGameInterfaceVisible}
        isMuted={isMuted}
        onNavigate={scrollToSection}
        onToggleGameMode={handleToggleGameMode}
        onToggleAudio={handleToggleAudio}
      />

      {/* 1. Opening Screen Over Parked Coupe at Berhampur University */}
      {isGameInterfaceVisible && (
        <main id="main-content" className="contents">
          {gameMode === "TITLE" && (
            <TitleOverlay
              onStartJourney={() => {
                setGameMode("PLAYING");
                const first = WORLD_DESTINATIONS[0];
                if (first && !discoveredIds.includes(first.id)) {
                  setDiscoveredIds([first.id]);
                  setActivePanelDest(first);
                }
              }}
              onSkipToPortfolio={() => setGameMode("PORTFOLIO")}
            />
          )}

          {/* 2. Playable Open-World HUD + Dismissible Checkpoint Panel + Touch Controls */}
          {gameMode === "PLAYING" && (
            <>
              <GameHUD
                telemetry={telemetry}
                discoveredIds={discoveredIds}
                collectedIds={collectedIds}
                activeToast={activeToast}
                panelOpen={activePanelDest !== null}
                onInspectNearby={handleInspectNearby}
                onDriveToDestination={handleDriveToDestination}
                onPause={() => {
                  clearInputs();
                  setGameMode("PAUSED");
                }}
                onSkipToPortfolio={() => setGameMode("PORTFOLIO")}
              />

              <GameControls
                inputRef={inputRef}
                nearbyDestinationId={telemetry.nearbyDestinationId}
                onInteract={handleInspectNearby}
              />

              <DestinationPanel
                destination={activePanelDest}
                collectedIds={collectedIds}
                onDismiss={() => setActivePanelDest(null)}
                onDriveToNext={handleDriveToDestination}
                onOpenInteractiveLab={(projectId) => setSelectedProjectId(projectId)}
                onOpenFullContact={() => scrollToSection("contact")}
              />
            </>
          )}

          {/* 3. Pause Menu Overlay */}
          {gameMode === "PAUSED" && (
            <PauseMenu
              discoveredIds={discoveredIds}
              isMuted={isMuted}
              onResume={() => setGameMode("PLAYING")}
              onRestart={handleRestartJourney}
              onToggleAudio={handleToggleAudio}
              onDriveToDestination={handleDriveToDestination}
              onSkipToPortfolio={() => setGameMode("PORTFOLIO")}
            />
          )}
        </main>
      )}

      {/* 4. Conventional Night Drive Portfolio View (Skip Game Mode / Recruiter Sections) */}
      {gameMode === "PORTFOLIO" && (
        <>
          <JourneyRail
            activeSection={activeSection}
            scrollProgress={scrollProgress}
            onNavigate={scrollToSection}
          />
          <main id="main-content" className="relative z-10">
            <HeroSection
              onExploreJourney={() => scrollToSection("about")}
              onViewProjects={() => scrollToSection("projects")}
            />
            <AboutSection onViewExperience={() => scrollToSection("experience")} />
            <ProjectsSection
              reducedMotion={reducedMotion}
              onInspectProject={(id) => setSelectedProjectId(id)}
            />
            <SkillsSection />
            <ExperienceSection />
            <ContactSection />
          </main>
        </>
      )}

      {/* Accessible Interactive Simulation Modal (Shared across both Game Destinations & Portfolio Cards) */}
      <ProjectLabModal
        projectId={selectedProjectId}
        onClose={() => setSelectedProjectId(null)}
        onSelectProject={(nextId) => setSelectedProjectId(nextId)}
      />
    </div>
  );
}

export default App;
