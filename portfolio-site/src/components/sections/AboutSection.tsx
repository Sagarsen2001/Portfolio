import { Compass, FileDown, ArrowUpRight } from "lucide-react";
import { DEVELOPER_PROFILE } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";
import { RevealBlock } from "../common/RevealBlock";

interface AboutSectionProps {
  onViewExperience: () => void;
}

export function AboutSection({ onViewExperience }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-8"
    >
      {/* Quiet twilight gradient backdrop to keep prose calm and legible over the passing night horizon */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050914] via-[#050914]/82 to-[#050914]/88"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-14">
        <div className="horizon-divider" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Narrative Left Column */}
          <RevealBlock className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#F5BD67]">
              <Compass className="w-3.5 h-3.5" />
              <span>Stop 01 // The Engineer Behind the Wheel</span>
            </div>

            <h2
              id="about-heading"
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F4F7FC] leading-[1.12]"
            >
              From Physics &amp; Entropy to{" "}
              <span className="text-[#C9D9F0]">Intelligent Software Systems.</span>
            </h2>

            <div className="space-y-4 text-base text-[#9BA9BD] leading-relaxed">
              <p>{DEVELOPER_PROFILE.bio}</p>
              <p>
                Trained first in analytical Physics at{" "}
                <span className="text-[#F4F7FC] font-medium">Berhampur University (CGPA 7.43)</span>{" "}
                and now advancing through my Master of Computer Applications at{" "}
                <span className="text-[#F4F7FC] font-medium">
                  National Institute of Technology Warangal
                </span>
                , I design systems where mathematical rigor meets production reliability—from
                leakage-free ML fraud detection and bounded LangGraph orchestration to semantic
                ambiguity collapse, geospatial triage, and SDN traffic mitigation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playBlip(640, 0.04);
                  onViewExperience();
                }}
                className="inline-flex items-center gap-1.5 text-sm font-mono font-medium text-[#70D6FF] hover:text-[#F4F7FC] transition-colors cursor-pointer"
              >
                <span>Inspect Academic &amp; Research Timeline</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <span className="text-[#C9D9F0]/25 hidden sm:inline">•</span>

              <a
                href={DEVELOPER_PROFILE.resumePath}
                download="Sagarsen_Sethi_Resume.pdf"
                onClick={() => soundEngine.playBlip(760, 0.05)}
                className="inline-flex items-center gap-1.5 text-sm font-mono font-medium text-[#F5BD67] hover:text-[#F4F7FC] transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>Download Verified Resume PDF</span>
              </a>
            </div>
          </RevealBlock>

          {/* Right Column: Minimalist Architectural Telemetry Ledger (No repetitive glass card grid) */}
          <RevealBlock delayMs={110} className="lg:col-span-5 lg:pt-4">
            <div className="rounded-2xl bg-[#091426]/80 border border-[#C9D9F0]/14 divide-y divide-[#C9D9F0]/10 overflow-hidden">
              <div className="px-6 py-4 flex items-center justify-between bg-[#10243D]/35">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C9D9F0]">
                  Verified Engineering Profile
                </span>
                <span className="font-mono text-[11px] text-[#F5BD67]">
                  ID // {DEVELOPER_PROFILE.rollNo}
                </span>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[#C9D9F0]/10">
                {DEVELOPER_PROFILE.stats.slice(0, 2).map((stat) => (
                  <div key={stat.label} className="p-6">
                    <div className="font-display text-3xl sm:text-4xl font-bold text-[#F4F7FC]">
                      {stat.value}
                    </div>
                    <div className="font-mono text-[11px] text-[#9BA9BD] mt-1.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 divide-x divide-[#C9D9F0]/10">
                {DEVELOPER_PROFILE.stats.slice(2, 4).map((stat) => (
                  <div key={stat.label} className="p-6">
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#F5BD67]">
                      {stat.value}
                    </div>
                    <div className="font-mono text-[11px] text-[#9BA9BD] mt-1.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9BA9BD] bg-[#050914]/45">
                <span>Warangal, Telangana, India</span>
                <span className="text-[#70D6FF]">Open to SWE &amp; AI Roles</span>
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
