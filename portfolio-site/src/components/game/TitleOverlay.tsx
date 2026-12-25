import { Play, Compass, FileDown, Keyboard } from "lucide-react";
import { DEVELOPER_PROFILE } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface TitleOverlayProps {
  onStartJourney: () => void;
  onSkipToPortfolio: () => void;
}

export function TitleOverlay({
  onStartJourney,
  onSkipToPortfolio
}: TitleOverlayProps) {
  return (
    <section
      aria-label="Opening game screen"
      className="fixed inset-0 z-30 flex items-center px-4 sm:px-8 lg:px-14 pt-16 pb-10 pointer-events-none"
    >
      {/* Directional dark gradient scrim keeping moon, highway, gate & coupe visible on right */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-r from-[#050914]/92 via-[#050914]/64 to-transparent md:w-3/4 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#050914] to-transparent pointer-events-none"
      />

      <div className="relative z-10 max-w-2xl space-y-6 pointer-events-auto animate-fade-up">
        <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#091426]/85 border border-[#C9D9F0]/20 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-[#F5BD67] shadow-[0_0_8px_#F5BD67]" />
          <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-[#C9D9F0]">
            {DEVELOPER_PROFILE.name} • {DEVELOPER_PROFILE.roleTitle}
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-[#F4F7FC]">
            THE ROAD TO{" "}
            <span className="text-[#F5BD67]">AI ENGINEERING</span>
          </h1>
          <p className="font-mono text-xs sm:text-sm tracking-[0.12em] uppercase text-[#70D6FF]">
            One Journey. Two Universities. Four Projects. One Destination.
          </p>
          <p className="text-base sm:text-lg text-[#C9D9F0]/90 max-w-xl leading-relaxed">
            A journey from Physics to Artificial Intelligence. Drive from{" "}
            <span className="text-[#F4F7FC] font-medium">Berhampur University</span> across the
            midnight highway to{" "}
            <span className="text-[#F4F7FC] font-medium">NIT Warangal</span> and explore four real
            AI, RAG, Geospatial GIS, and SDN Security systems.
          </p>
        </div>

        {/* Primary Action Controls */}
        <div className="flex flex-wrap items-center gap-3.5 pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playShieldEngage();
              onStartJourney();
            }}
            className="group inline-flex items-center gap-3 px-7 py-4 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-display font-bold text-sm tracking-wide shadow-[0_14px_36px_-10px_rgba(245,189,103,0.6)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>START YOUR JOURNEY</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(680, 0.04);
              onSkipToPortfolio();
            }}
            className="inline-flex items-center gap-2.5 px-6 py-4 rounded-xl bg-[#091426]/88 hover:bg-[#10243D] text-[#F4F7FC] border border-[#C9D9F0]/22 hover:border-[#70D6FF]/55 font-mono text-xs tracking-wider uppercase backdrop-blur-md transition-all duration-200 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#70D6FF]" />
            <span>Skip Game Mode</span>
          </button>

          <a
            href={DEVELOPER_PROFILE.resumePath}
            download="Sagarsen_Sethi_Resume.pdf"
            onClick={() => soundEngine.playBlip(760, 0.05)}
            className="inline-flex items-center gap-2 px-4 py-4 rounded-xl bg-[#091426]/70 hover:bg-[#10243D] text-[#C9D9F0] border border-[#C9D9F0]/14 hover:border-[#F5BD67]/50 font-mono text-xs transition-colors"
          >
            <FileDown className="w-4 h-4 text-[#F5BD67]" />
            <span>Resume PDF</span>
          </a>
        </div>

        {/* Clean Controls Hint */}
        <div className="hidden sm:flex flex-wrap items-center gap-3 pt-2 text-[11px] font-mono text-[#9BA9BD]">
          <span className="inline-flex items-center gap-1.5 text-[#C9D9F0]">
            <Keyboard className="w-3.5 h-3.5 text-[#F5BD67]" />
            <span>CONTROLS:</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#091426]/85 border border-[#C9D9F0]/15">W / A / S / D</span>
          <span>or Arrows to Drive</span>
          <span className="px-2 py-0.5 rounded bg-[#091426]/85 border border-[#C9D9F0]/15">SPACE</span>
          <span>Handbrake</span>
          <span className="px-2 py-0.5 rounded bg-[#091426]/85 border border-[#C9D9F0]/15">E</span>
          <span>Explore Checkpoint</span>
          <span className="px-2 py-0.5 rounded bg-[#091426]/85 border border-[#C9D9F0]/15">ESC</span>
          <span>Pause</span>
        </div>
      </div>
    </section>
  );
}
