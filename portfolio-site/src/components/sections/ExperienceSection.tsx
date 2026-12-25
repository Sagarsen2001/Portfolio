import { Calendar, GraduationCap, MapPin } from "lucide-react";
import { EXPERIENCE_TIMELINE } from "../../data/portfolioData";
import { RevealBlock } from "../common/RevealBlock";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050914]/88 via-[#050914]/82 to-[#050914]/88"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-14">
        <div className="horizon-divider" />

        {/* Header */}
        <RevealBlock className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#70D6FF]">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Stop 04 // Academic &amp; Research Trajectory</span>
          </div>
          <h2
            id="experience-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F4F7FC]"
          >
            Milestones Along the Highway
          </h2>
          <p className="text-sm sm:text-base text-[#9BA9BD]">
            From foundational physics in Odisha to systems engineering and semantic retrieval
            research at NIT Warangal.
          </p>
        </RevealBlock>

        {/* Illuminated Vertical Journey Timeline */}
        <div className="relative pl-6 sm:pl-10 space-y-10">
          {/* Glowing vertical spine */}
          <div
            aria-hidden="true"
            className="absolute left-2 sm:left-3.5 top-2 bottom-2 w-px bg-gradient-to-b from-[#F5BD67] via-[#70D6FF]/60 to-[#C9D9F0]/15"
          />

          {EXPERIENCE_TIMELINE.map((item, idx) => (
            <RevealBlock key={item.id} delayMs={idx * 80}>
              <article className="relative">
              {/* Illuminated Beacon Marker */}
              <div
                aria-hidden="true"
                className={`absolute -left-[22px] sm:-left-[33px] top-6 w-3.5 h-3.5 rounded-full border-2 ${
                  idx === 0
                    ? "bg-[#F5BD67] border-[#050914] shadow-[0_0_14px_#F5BD67]"
                    : "bg-[#091426] border-[#70D6FF] shadow-[0_0_10px_rgba(112,214,255,0.45)]"
                }`}
              />

              <div className="rounded-2xl bg-[#091426]/82 border border-[#C9D9F0]/14 hover:border-[#C9D9F0]/28 transition-colors p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                {/* Left Metadata Ledger */}
                <div className="lg:col-span-4 space-y-3 lg:border-r lg:border-[#C9D9F0]/10 lg:pr-6">
                  <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#F5BD67]">
                    {item.milestoneTag}
                  </div>
                  <div className="font-display text-lg font-bold text-[#F4F7FC]">
                    {item.institution}
                  </div>
                  <div className="space-y-1.5 font-mono text-xs text-[#9BA9BD]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#70D6FF] shrink-0" />
                      <span>{item.period}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#F5BD67] shrink-0" />
                      <span>{item.location}</span>
                    </div>
                  </div>
                  <div className="pt-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#10243D] border border-[#70D6FF]/30 font-mono text-xs font-semibold text-[#C9D9F0]">
                      {item.metricBadge}
                    </span>
                  </div>
                </div>

                {/* Right Contributions & Outcomes */}
                <div className="lg:col-span-8 space-y-4">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FC]">
                      {item.title}
                    </h3>
                    <p className="font-mono text-xs text-[#70D6FF] mt-1">{item.subtitle}</p>
                  </div>

                  <ul className="space-y-2.5">
                    {item.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-[#9BA9BD] leading-relaxed"
                      >
                        <span className="text-[#F5BD67] font-mono mt-0.5 shrink-0">›</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
