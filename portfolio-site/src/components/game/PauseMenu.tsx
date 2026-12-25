import { Play, RotateCcw, Compass, Volume2, VolumeX, MapPin } from "lucide-react";
import { WORLD_DESTINATIONS } from "./gameWorldData";
import { soundEngine } from "../../utils/soundEngine";

interface PauseMenuProps {
  discoveredIds: string[];
  isMuted: boolean;
  onResume: () => void;
  onRestart: () => void;
  onToggleAudio: () => void;
  onDriveToDestination: (destinationId: string) => void;
  onSkipToPortfolio: () => void;
}

export function PauseMenu({
  discoveredIds,
  isMuted,
  onResume,
  onRestart,
  onToggleAudio,
  onDriveToDestination,
  onSkipToPortfolio
}: PauseMenuProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-menu-heading"
      className="fixed inset-0 z-[45] bg-[#050914]/82 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="w-[min(95vw,34rem)] rounded-3xl bg-[#091426] border border-[#C9D9F0]/20 shadow-[0_32px_90px_-15px_rgba(0,0,0,0.92)] p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#C9D9F0]/12 pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#F5BD67]">
              THE ROAD TO AI ENGINEERING
            </div>
            <h2
              id="pause-menu-heading"
              className="font-display text-2xl font-bold text-[#F4F7FC] mt-1"
            >
              Journey Paused
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={isMuted ? "Enable game audio" : "Mute game audio"}
            className="p-2.5 rounded-xl bg-[#050914] border border-[#C9D9F0]/16 text-[#C9D9F0] hover:border-[#F5BD67]/50 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#F5BD67]" />}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(720, 0.05);
              onResume();
            }}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-display font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Driving</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(620, 0.05);
              onRestart();
            }}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#050914] hover:bg-[#10243D] border border-[#C9D9F0]/18 text-[#F4F7FC] font-mono text-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#70D6FF]" />
            <span>Restart at Berhampur</span>
          </button>
        </div>

        {/* Drive to Destination List */}
        <div className="space-y-2.5">
          <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA9BD]">
            Drive to Destination ({discoveredIds.length}/{WORLD_DESTINATIONS.length} Discovered)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {WORLD_DESTINATIONS.map((dest) => {
              const visited = discoveredIds.includes(dest.id);
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playBlip(740, 0.04);
                    onDriveToDestination(dest.id);
                  }}
                  className="p-2.5 rounded-xl bg-[#050914]/85 hover:bg-[#10243D] border border-[#C9D9F0]/14 hover:border-[#F5BD67]/45 text-left transition flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] text-[#9BA9BD]">{dest.missionCode}</div>
                    <div className="font-display text-xs font-semibold text-[#F4F7FC] truncate">
                      {dest.shortLabel}
                    </div>
                  </div>
                  <MapPin
                    className={`w-3.5 h-3.5 shrink-0 ${
                      visited ? "text-[#70D6FF]" : "text-[#F5BD67]/70"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playBlip(680, 0.05);
            onSkipToPortfolio();
          }}
          className="w-full py-3 rounded-xl bg-[#10243D]/70 hover:bg-[#10243D] border border-[#70D6FF]/35 text-[#70D6FF] font-mono text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>Switch to Conventional Portfolio Mode</span>
        </button>
      </div>
    </div>
  );
}
