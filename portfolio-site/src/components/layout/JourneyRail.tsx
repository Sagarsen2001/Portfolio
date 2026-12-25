import type { NavSectionId } from "../layout/Navbar";
import { soundEngine } from "../../utils/soundEngine";

interface JourneyRailProps {
  activeSection: NavSectionId;
  scrollProgress: number;
  onNavigate: (id: NavSectionId) => void;
}

const WAYPOINTS: { id: NavSectionId; label: string }[] = [
  { id: "home", label: "Highway" },
  { id: "about", label: "About" },
  { id: "experience", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Overlook" }
];

/**
 * Quiet vertical highway progress rail on wide viewports for effortless section orientation.
 */
export function JourneyRail({ activeSection, scrollProgress, onNavigate }: JourneyRailProps) {
  return (
    <aside
      aria-label="Section progress rail"
      className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-4 pointer-events-auto"
    >
      <div className="relative flex flex-col items-end gap-4 py-1">
        {/* Background hairline track */}
        <div
          aria-hidden="true"
          className="absolute right-[5px] top-2 bottom-2 w-px bg-[#C9D9F0]/15"
        />
        {/* Illuminated amber progress line */}
        <div
          aria-hidden="true"
          className="absolute right-[5px] top-2 w-px bg-gradient-to-b from-[#F5BD67] to-[#70D6FF] transition-all duration-150"
          style={{ height: `${Math.round(scrollProgress * 92)}%` }}
        />

        {WAYPOINTS.map((wp) => {
          const isActive = activeSection === wp.id;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => {
                soundEngine.playBlip(640, 0.04);
                onNavigate(wp.id);
              }}
              aria-label={`Jump to ${wp.label}`}
              aria-current={isActive ? "location" : undefined}
              className="group relative flex items-center gap-2.5 cursor-pointer py-0.5"
            >
              <span
                className={`font-mono text-[10px] tracking-[0.14em] uppercase transition-all duration-200 ${
                  isActive
                    ? "text-[#F5BD67] opacity-100 translate-x-0"
                    : "text-[#9BA9BD] opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0"
                }`}
              >
                {wp.label}
              </span>
              <span
                className={`relative z-10 w-[11px] h-[11px] rounded-full border transition-all duration-200 ${
                  isActive
                    ? "bg-[#F5BD67] border-[#050914] shadow-[0_0_12px_#F5BD67] scale-110"
                    : "bg-[#091426] border-[#C9D9F0]/35 group-hover:border-[#70D6FF]"
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
