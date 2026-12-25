import type { MutableRefObject, PointerEvent } from "react";
import { ChevronLeft, ChevronRight, ArrowUp, ArrowDown, MapPin } from "lucide-react";
import type { VehicleInputState } from "./gameWorldData";

interface GameControlsProps {
  inputRef: MutableRefObject<VehicleInputState>;
  nearbyDestinationId: string | null;
  onInteract: () => void;
}

export function GameControls({
  inputRef,
  nearbyDestinationId,
  onInteract
}: GameControlsProps) {
  const bindHold = (field: keyof VehicleInputState) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      inputRef.current[field] = true;
    },
    onPointerUp: () => {
      inputRef.current[field] = false;
    },
    onPointerCancel: () => {
      inputRef.current[field] = false;
    },
    onLostPointerCapture: () => {
      inputRef.current[field] = false;
    }
  });

  return (
    <div className="md:hidden fixed inset-x-0 bottom-4 z-[25] px-4 flex items-end justify-between pointer-events-none select-none">
      {/* Left/Right Steering Cluster */}
      <div className="flex items-center gap-2.5 pointer-events-auto">
        <button
          type="button"
          aria-label="Steer left"
          {...bindHold("left")}
          className="w-14 h-14 rounded-2xl bg-[#050914]/88 active:bg-[#10243D] border border-[#C9D9F0]/25 active:border-[#F5BD67] text-[#F4F7FC] flex items-center justify-center backdrop-blur-md touch-none cursor-pointer"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
        <button
          type="button"
          aria-label="Steer right"
          {...bindHold("right")}
          className="w-14 h-14 rounded-2xl bg-[#050914]/88 active:bg-[#10243D] border border-[#C9D9F0]/25 active:border-[#F5BD67] text-[#F4F7FC] flex items-center justify-center backdrop-blur-md touch-none cursor-pointer"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      </div>

      {/* Brake / Interact / Accelerate Cluster */}
      <div className="flex items-center gap-2.5 pointer-events-auto">
        {nearbyDestinationId && (
          <button
            type="button"
            onClick={onInteract}
            aria-label="Interact with nearby destination"
            className="h-14 px-4 rounded-2xl bg-[#F5BD67] text-[#050914] font-mono text-xs font-bold flex items-center gap-1.5 shadow-[0_0_18px_rgba(245,189,103,0.45)] cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Explore</span>
          </button>
        )}

        <button
          type="button"
          aria-label="Brake or reverse"
          {...bindHold("backward")}
          className="w-14 h-14 rounded-2xl bg-[#050914]/88 active:bg-red-950/80 border border-[#C9D9F0]/25 active:border-red-400 text-[#F4F7FC] flex flex-col items-center justify-center backdrop-blur-md touch-none cursor-pointer"
        >
          <ArrowDown className="w-5 h-5" />
          <span className="font-mono text-[8px] uppercase text-[#9BA9BD]">Brk</span>
        </button>

        <button
          type="button"
          aria-label="Accelerate"
          {...bindHold("forward")}
          className="w-14 h-16 rounded-2xl bg-[#10243D]/90 active:bg-[#F5BD67] active:text-[#050914] border border-[#F5BD67]/55 text-[#F4F7FC] flex flex-col items-center justify-center backdrop-blur-md touch-none cursor-pointer"
        >
          <ArrowUp className="w-6 h-6" />
          <span className="font-mono text-[9px] uppercase font-bold">Gas</span>
        </button>
      </div>
    </div>
  );
}
