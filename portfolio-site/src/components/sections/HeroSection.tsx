import { ArrowDown, ArrowRight, FileDown, Mail } from "lucide-react";
import { DEVELOPER_PROFILE } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";
import { GitHubIcon, LinkedInIcon } from "../common/BrandIcons";

interface HeroSectionProps {
  onExploreJourney: () => void;
  onViewProjects: () => void;
}

export function HeroSection({ onExploreJourney, onViewProjects }: HeroSectionProps) {
  return (
    <section
      id="home"
      aria-label="Hero introduction"
      className="relative min-h-[100svh] flex items-center pt-20 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Editorial directional dark scrim so text stays razor-sharp while moonlight, highway & coupe stay clear on right */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#050914]/90 via-[#050914]/55 to-transparent md:w-3/4"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-44 pointer-events-none bg-gradient-to-t from-[#050914] via-[#050914]/55 to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        <div className="max-w-2xl space-y-7 animate-fade-up">
          {/* Minimal IdentityEyebrow */}
          <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#091426]/80 border border-[#C9D9F0]/18 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#F5BD67] shadow-[0_0_8px_#F5BD67]" />
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#C9D9F0]">
              {DEVELOPER_PROFILE.name} • {DEVELOPER_PROFILE.roleTitle}
            </span>
          </div>

          {/* Primary Editorial Headline */}
          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F7FC]">
              {DEVELOPER_PROFILE.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-[#C9D9F0]/90 font-normal leading-relaxed max-w-xl">
              {DEVELOPER_PROFILE.heroSubtitle}
            </p>
          </div>

          {/* Grounded Profile Context */}
          <p className="text-sm text-[#9BA9BD] leading-relaxed max-w-lg">
            {DEVELOPER_PROFILE.institutionLine} (Roll No.{" "}
            <span className="font-mono text-[#C9D9F0]">{DEVELOPER_PROFILE.rollNo}</span>) — crafting
            agentic AI pipelines, semantic retrieval engines, geospatial civic software, and SDN
            security systems.
          </p>

          {/* Primary CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(700, 0.05);
                onExploreJourney();
              }}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-semibold text-sm tracking-wide shadow-[0_12px_32px_-10px_rgba(245,189,103,0.55)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span>Explore My Journey</span>
              <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(760, 0.05);
                onViewProjects();
              }}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#091426]/85 hover:bg-[#10243D]/90 text-[#F4F7FC] border border-[#C9D9F0]/22 hover:border-[#70D6FF]/55 font-semibold text-sm tracking-wide backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span>View My Projects</span>
              <ArrowRight className="w-4 h-4 text-[#70D6FF] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Direct Verified Links */}
          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono text-[#9BA9BD]">
            <a
              href={DEVELOPER_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#091426]/70 border border-[#C9D9F0]/12 hover:border-[#C9D9F0]/35 hover:text-[#F4F7FC] transition-colors"
            >
              <GitHubIcon className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>

            <a
              href={DEVELOPER_PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#091426]/70 border border-[#C9D9F0]/12 hover:border-[#70D6FF]/45 hover:text-[#F4F7FC] transition-colors"
            >
              <LinkedInIcon className="w-3.5 h-3.5 text-[#70D6FF]" />
              <span>LinkedIn</span>
            </a>

            <a
              href={`mailto:${DEVELOPER_PROFILE.email}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#091426]/70 border border-[#C9D9F0]/12 hover:border-[#F5BD67]/45 hover:text-[#F4F7FC] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#F5BD67]" />
              <span>{DEVELOPER_PROFILE.email}</span>
            </a>

            <a
              href={DEVELOPER_PROFILE.resumePath}
              download="Sagarsen_Sethi_Resume.pdf"
              onClick={() => soundEngine.playBlip(800, 0.05)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#091426]/70 border border-[#C9D9F0]/12 hover:border-[#F5BD67]/45 hover:text-[#F5BD67] transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#F5BD67]" />
              <span>Resume PDF</span>
            </a>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <button
        type="button"
        onClick={onExploreJourney}
        aria-label="Scroll down to About section"
        className="hidden md:flex flex-col items-center gap-2 absolute bottom-7 left-1/2 -translate-x-1/2 z-10 text-[#9BA9BD] hover:text-[#F5BD67] transition-colors cursor-pointer"
      >
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase">Scroll to Drive</span>
        <span className="w-px h-7 bg-gradient-to-b from-[#F5BD67]/80 to-transparent" />
      </button>

      {/* Whisper-quiet midnight locus cue */}
      <div
        aria-hidden="true"
        className="hidden lg:flex items-center gap-2.5 absolute bottom-8 right-8 z-10 font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9D9F0]/65"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#70D6FF] shadow-[0_0_8px_#70D6FF]" />
        <span>17.98° N, 79.53° E • MIDNIGHT CRUISE</span>
      </div>
    </section>
  );
}
