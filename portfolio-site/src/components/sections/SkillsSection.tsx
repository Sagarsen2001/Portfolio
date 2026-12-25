import { Cpu, Code2, BrainCircuit, Server, ShieldAlert, Database, LayoutGrid } from "lucide-react";
import { DEVELOPER_PROFILE, SKILL_CATEGORIES } from "../../data/portfolioData";
import { RevealBlock } from "../common/RevealBlock";

export function SkillsSection() {
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "Code2":
        return <Code2 className="w-4 h-4 text-[#F5BD67]" />;
      case "BrainCircuit":
        return <BrainCircuit className="w-4 h-4 text-[#70D6FF]" />;
      case "Server":
        return <Server className="w-4 h-4 text-[#F5BD67]" />;
      case "LayoutGrid":
        return <LayoutGrid className="w-4 h-4 text-[#70D6FF]" />;
      case "ShieldAlert":
        return <ShieldAlert className="w-4 h-4 text-[#F5BD67]" />;
      case "Database":
        return <Database className="w-4 h-4 text-[#70D6FF]" />;
      default:
        return <Cpu className="w-4 h-4 text-[#C9D9F0]" />;
    }
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050914]/88 via-[#050914]/92 to-[#050914]/88"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        <div className="horizon-divider" />

        {/* Header */}
        <RevealBlock className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#F5BD67]">
            <Cpu className="w-3.5 h-3.5" />
            <span>Stop 03 // Engineering Architecture Matrix</span>
          </div>
          <h2
            id="skills-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F4F7FC]"
          >
            Technical Stack &amp; Core Systems
          </h2>
          <p className="text-sm sm:text-base text-[#9BA9BD]">
            Tools, frameworks, and mathematical foundations verified directly across my repositories,
            research benchmarks, and NIT Warangal coursework.
          </p>
        </RevealBlock>

        {/* Structured Hairline Specification Grid (distinct from glass cards) */}
        <RevealBlock delayMs={80}>
          <div className="rounded-2xl border border-[#C9D9F0]/14 bg-[#091426]/88 overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:gap-px md:bg-[#C9D9F0]/10">
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.category}
              className="bg-[#081223] p-6 sm:p-7 space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-[#C9D9F0]/10">
                  {renderIcon(category.iconName)}
                  <h3 className="font-display text-base font-semibold text-[#F4F7FC]">
                    {category.category}
                  </h3>
                </div>

                <ul className="space-y-2.5">
                  {category.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between gap-3 py-1.5 border-b border-[#C9D9F0]/6 last:border-b-0"
                    >
                      <span
                        className={`text-xs sm:text-[13px] font-medium ${
                          skill.highlight ? "text-[#F4F7FC]" : "text-[#9BA9BD]"
                        }`}
                      >
                        {skill.name}
                      </span>
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 rounded shrink-0 ${
                          skill.highlight
                            ? "bg-[#10243D] text-[#70D6FF] border border-[#70D6FF]/25"
                            : "bg-[#050914] text-[#9BA9BD] border border-[#C9D9F0]/10"
                        }`}
                      >
                        {skill.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
          </div>
        </RevealBlock>

        {/* Verified NIT Warangal Coursework Strip */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#091426]/75 border border-[#C9D9F0]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="font-mono text-xs uppercase tracking-[0.14em] text-[#C9D9F0] shrink-0">
            Academic Coursework // NITW
          </div>
          <div className="flex flex-wrap gap-2">
            {DEVELOPER_PROFILE.coursework.map((course) => (
              <span
                key={course}
                className="px-3 py-1 rounded-lg bg-[#050914]/80 border border-[#C9D9F0]/12 font-mono text-xs text-[#9BA9BD]"
              >
                {course}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
