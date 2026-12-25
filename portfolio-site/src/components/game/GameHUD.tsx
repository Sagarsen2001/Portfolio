import { Sparkles, Pause, Navigation, Compass, MapPin, Award, ArrowRight } from "lucide-react";
import {
  COLLECTIBLE_TOKENS,
  WORLD_DESTINATIONS,
  type CollectibleToken,
  type GameTelemetry,
  type WorldDestination
} from "./gameWorldData";
import { soundEngine } from "../../utils/soundEngine";

interface GameHUDProps {
  telemetry: GameTelemetry;
  discoveredIds: string[];
  collectedIds: string[];
  activeToast: { title: string; subtitle: string; color: string } | null;
  panelOpen: boolean;
  onInspectNearby: () => void;
  onDriveToDestination: (destinationId: string) => void;
  onPause: () => void;
  onSkipToPortfolio: () => void;
}

export function GameHUD({
  telemetry,
  discoveredIds,
  collectedIds,
  activeToast,
  panelOpen,
  onInspectNearby,
  onDriveToDestination,
  onPause,
  onSkipToPortfolio
}: GameHUDProps) {
  const nearbyDest: WorldDestination | undefined = telemetry.nearbyDestinationId
    ? WORLD_DESTINATIONS.find((d) => d.id === telemetry.nearbyDestinationId)
    : undefined;

  const focusDestId =
    telemetry.nextDestination?.id === "berhampur-university"
      ? "nit-warangal"
      : telemetry.nextDestination?.id ?? "nit-warangal";
  const focusDest = WORLD_DESTINATIONS.find((d) => d.id === focusDestId);
  const routeTokens = COLLECTIBLE_TOKENS.filter((t) => t.destinationId === focusDestId);
  const collectedForRoute = routeTokens.filter((t) => collectedIds.includes(t.id)).length;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Top Centered Achievement / Discovery Banner */}
      {activeToast && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-30 px-5 py-3 rounded-2xl bg-[#050914]/92 border backdrop-blur-xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.85)] animate-fade-up text-center max-w-[92vw]"
          style={{ borderColor: `${activeToast.color}66` }}
        >
          <div
            className="font-mono text-[10px] tracking-[0.2em] uppercase font-bold flex items-center justify-center gap-1.5"
            style={{ color: activeToast.color }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{activeToast.title}</span>
          </div>
          <div className="font-display text-sm sm:text-base font-semibold text-[#F4F7FC] mt-0.5">
            {activeToast.subtitle}
          </div>
        </div>
      )}

      {/* Active Highway Collector / Auto-Arrive Indicator */}
      {(telemetry.drivingStatus === "CRUISING" || telemetry.drivingStatus === "DOCKING") && (
        <div
          role="status"
          className="fixed bottom-28 md:bottom-10 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full bg-[#091426]/92 border border-[#F5BD67]/50 backdrop-blur-xl text-center shadow-[0_14px_34px_-10px_rgba(245,189,103,0.4)] animate-fade-in max-w-[92vw]"
        >
          {telemetry.drivingStatus === "CRUISING" ? (
            <>
              <span className="font-mono text-[10px] sm:text-xs tracking-[0.12em] uppercase text-[#F5BD67] font-semibold">
                Collector Run → {telemetry.nextDestination?.shortLabel ?? "Destination"}
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-[#C9D9F0] ml-2">
                • Steer A / D freely to collect skills • Hold S / Space to stop &amp; arrive
              </span>
            </>
          ) : (
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.14em] uppercase text-[#70D6FF] font-semibold">
              Stopping — Auto-Arriving at {telemetry.nextDestination?.shortLabel ?? "Destination"}...
            </span>
          )}
        </div>
      )}

      {/* Contextual Checkpoint Explore Prompt (when parked/slow near a landmark) */}
      {nearbyDest &&
        !panelOpen &&
        telemetry.drivingStatus !== "CRUISING" &&
        telemetry.drivingStatus !== "DOCKING" && (
        <div className="fixed bottom-28 md:bottom-10 left-1/2 -translate-x-1/2 z-30 pointer-events-auto animate-fade-up">
          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(740, 0.05);
              onInspectNearby();
            }}
            className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#091426]/95 hover:bg-[#10243D] border border-[#F5BD67]/60 text-[#F4F7FC] shadow-[0_18px_40px_-12px_rgba(245,189,103,0.45)] backdrop-blur-xl transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#F5BD67] shrink-0" />
            <div className="text-left">
              <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#F5BD67]">
                Parked Near {nearbyDest.missionCode}
              </div>
              <div className="font-display text-xs sm:text-sm font-semibold text-[#F4F7FC]">
                Explore {nearbyDest.shortLabel}{" "}
                <span className="hidden sm:inline font-mono text-xs text-[#70D6FF]">
                  [Press E]
                </span>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Bottom-Left Compact Telemetry Card (Full width below navbar on mobile, corner card on desktop) */}
      <div className="fixed top-20 left-3 right-3 sm:right-auto sm:top-auto sm:bottom-6 sm:left-6 z-20 pointer-events-auto sm:w-80">
        <div className="rounded-2xl bg-[#050914]/82 border border-[#C9D9F0]/16 backdrop-blur-xl p-3.5 sm:p-4 space-y-2.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between gap-2 border-b border-[#C9D9F0]/10 pb-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#9BA9BD]">
                  Location
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-mono text-[8px] tracking-wider uppercase ${
                    telemetry.drivingStatus === "CRUISING"
                      ? "bg-[#F5BD67]/20 text-[#F5BD67]"
                      : telemetry.drivingStatus === "DOCKING" || telemetry.drivingStatus === "MANUAL"
                      ? "bg-[#70D6FF]/18 text-[#70D6FF]"
                      : "bg-[#10243D] text-[#C9D9F0]"
                  }`}
                >
                  {telemetry.drivingStatus}
                </span>
                <span className="sm:hidden font-mono text-[9px] text-[#F5BD67]">
                  • {collectedForRoute}/{routeTokens.length}
                </span>
              </div>
              <div className="font-display text-xs sm:text-sm font-semibold text-[#F4F7FC] truncate">
                {telemetry.currentLocationLabel}
              </div>
            </div>

            <div className="text-right shrink-0 pl-2 border-l border-[#C9D9F0]/10">
              <div className="font-display text-xl sm:text-2xl font-bold leading-none text-[#F5BD67] tabular-nums">
                {telemetry.speedKmh}
              </div>
              <div className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#9BA9BD]">
                KM/H
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="truncate">
              <span className="text-[#9BA9BD] block text-[9px] uppercase tracking-wider">
                Destination
              </span>
              <span className="text-[#70D6FF] font-semibold">
                {telemetry.nextDestination ? telemetry.nextDestination.shortLabel : "Finale"}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[#9BA9BD] block text-[9px] uppercase tracking-wider">
                Distance Remaining
              </span>
              <span className="text-[#F4F7FC] font-semibold tabular-nums">
                {telemetry.distanceToNextMeters} m
              </span>
            </div>
          </div>

          {/* Route Progress */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.12em] uppercase text-[#9BA9BD]">
              <span className="truncate">{telemetry.activeMissionName}</span>
              <span className="text-[#F5BD67] shrink-0 ml-2">
                {discoveredIds.length}/{WORLD_DESTINATIONS.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#10243D] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#70D6FF] to-[#F5BD67] transition-all duration-150"
                style={{ width: `${Math.round(telemetry.routeProgress * 100)}%` }}
              />
            </div>
          </div>

          {/* Quick Action Strip */}
          <div className="flex items-center justify-between pt-1 border-t border-[#C9D9F0]/10 gap-1.5">
            {telemetry.nextDestination && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playBlip(720, 0.05);
                  onDriveToDestination(telemetry.nextDestination!.id);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5BD67] hover:bg-[#f7c87e] text-[10px] font-mono font-semibold text-[#050914] cursor-pointer"
              >
                <span>Drive Next</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#091426] hover:bg-[#10243D] border border-[#C9D9F0]/14 text-[10px] font-mono text-[#C9D9F0] cursor-pointer"
            >
              <Pause className="w-3 h-3 text-[#F5BD67]" />
              <span>Pause</span>
            </button>

            <button
              type="button"
              onClick={onSkipToPortfolio}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#091426] hover:bg-[#10243D] border border-[#C9D9F0]/14 text-[10px] font-mono text-[#70D6FF] cursor-pointer"
            >
              <Compass className="w-3 h-3" />
              <span>Skip</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top-Right Tech Collectibles + Interactive Minimap (hidden on narrow mobile to preserve driving viewport) */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-20 pointer-events-auto flex-col items-end gap-2.5">
        {/* Target Destination Project Stack Collectibles */}
        <div className="rounded-xl bg-[#050914]/82 border border-[#C9D9F0]/16 backdrop-blur-xl px-3 py-2 flex flex-col items-end gap-1.5 shadow-lg max-w-[32rem]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#F5BD67] shrink-0" />
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#C9D9F0]">
              {focusDest?.shortLabel ?? "Stack"} ({collectedForRoute}/{routeTokens.length} Tools Collected)
            </span>
          </div>
          <div className="flex flex-wrap gap-1 justify-end">
            {routeTokens.map((tok: CollectibleToken) => {
              const hasTok = collectedIds.includes(tok.id);
              return (
                <span
                  key={tok.id}
                  title={tok.skillDetail}
                  className={`px-1.5 py-0.5 rounded font-mono text-[9px] border transition ${
                    hasTok
                      ? "bg-[#F5BD67]/20 border-[#F5BD67]/60 text-[#F5BD67] font-bold"
                      : "bg-[#091426]/80 border-[#C9D9F0]/12 text-[#9BA9BD]/65"
                  }`}
                >
                  {tok.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Interactive Open-World Route Minimap (Click any stop to travel there immediately) */}
        <nav
          aria-label="Route minimap"
          className="hidden sm:block w-56 rounded-2xl bg-[#050914]/82 border border-[#C9D9F0]/16 backdrop-blur-xl p-3 space-y-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]"
        >
          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.15em] uppercase text-[#9BA9BD] pb-1 border-b border-[#C9D9F0]/10">
            <span className="inline-flex items-center gap-1">
              <Navigation className="w-3 h-3 text-[#70D6FF]" />
              <span>Route Minimap</span>
            </span>
            <span className="text-[#F5BD67]">Click to Drive</span>
          </div>

          <div className="relative pl-4 space-y-1">
            <div
              aria-hidden="true"
              className="absolute left-1.5 top-2 bottom-2 w-px bg-[#C9D9F0]/20"
            />
            {/* Live Player Position Indicator */}
            <div
              aria-hidden="true"
              className="absolute left-[2px] w-2.5 h-2.5 rounded-full bg-[#F5BD67] shadow-[0_0_8px_#F5BD67] transition-all duration-150"
              style={{
                top: `calc(${Math.min(92, Math.max(4, telemetry.routeProgress * 88))}% )`
              }}
            />

            {WORLD_DESTINATIONS.map((dest) => {
              const visited = discoveredIds.includes(dest.id);
              const isNear = telemetry.nearbyDestinationId === dest.id;
              const isAutoTarget = telemetry.autoTargetId === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playBlip(700, 0.04);
                    onDriveToDestination(dest.id);
                  }}
                  className={`w-full text-left px-2 py-1 rounded-lg font-mono text-[10px] flex items-center justify-between transition cursor-pointer ${
                    isAutoTarget
                      ? "bg-[#F5BD67]/20 text-[#F5BD67] font-semibold border border-[#F5BD67]/50"
                      : isNear
                      ? "bg-[#10243D] text-[#F5BD67] font-semibold border border-[#F5BD67]/40"
                      : visited
                      ? "text-[#F4F7FC] hover:bg-[#091426]"
                      : "text-[#9BA9BD] hover:text-[#F4F7FC] hover:bg-[#091426]"
                  }`}
                >
                  <span className="truncate">
                    0{dest.order}. {dest.shortLabel}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      visited ? "bg-[#70D6FF]" : "bg-[#C9D9F0]/25"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
