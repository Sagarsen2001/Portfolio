import { useState, type MouseEvent } from "react";
import { ArrowUpRight, ExternalLink, Layers, Sparkles } from "lucide-react";
import { PROJECTS, type ProjectData } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";
import { RevealBlock } from "../common/RevealBlock";
import { ProjectPreviewArtwork } from "../projects/ProjectPreviewArtwork";

interface ProjectsSectionProps {
  reducedMotion: boolean;
  onInspectProject: (projectId: string) => void;
}

type ProjectFilter = "ALL" | ProjectData["category"];

const FILTER_OPTIONS: { id: ProjectFilter; label: string }[] = [
  { id: "ALL", label: "All Destinations" },
  { id: "AI_FINTECH", label: "AI & Financial" },
  { id: "SEMANTIC_NLP", label: "Semantic NLP" },
  { id: "CIVIC_SPATIAL", label: "Civic & GIS" },
  { id: "CYBER_DEFENSE", label: "SDN Cyber Defense" }
];

function ProjectShowcaseCard({
  project,
  reducedMotion,
  onInspect
}: {
  project: ProjectData;
  reducedMotion: boolean;
  onInspect: () => void;
}) {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 4).toFixed(2)),
      ry: Number((px * 4).toFixed(2))
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            }
      }
      className="group relative h-full rounded-3xl midnight-panel p-6 sm:p-8 flex flex-col justify-between gap-7 transition-all duration-300 hover:border-[#F5BD67]/45 hover:shadow-[0_28px_70px_-24px_rgba(245,189,103,0.18)]"
    >
      {/* Subtle Top Rim Accent */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-8 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${project.accentColor}, transparent)`
        }}
      />

      <div className="space-y-6">
        {/* Destination Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: project.accentColor,
                boxShadow: `0 0 10px ${project.accentColor}`
              }}
            />
            <span
              className="font-mono text-[11px] font-semibold tracking-[0.15em] uppercase"
              style={{ color: project.accentColor }}
            >
              {project.missionNumber} • {project.destinationLabel}
            </span>
          </div>

          <span className="px-2.5 py-1 rounded-full font-mono text-[10px] tracking-wider uppercase bg-[#050914]/75 text-[#C9D9F0] border border-[#C9D9F0]/14">
            {project.status}
          </span>
        </div>

        {/* Bespoke Visual Preview */}
        <div className="rounded-2xl overflow-hidden border border-[#C9D9F0]/12 bg-[#050914]/90 aspect-[21/9] transition-transform duration-300 group-hover:scale-[1.01]">
          <ProjectPreviewArtwork projectId={project.id} />
        </div>

        {/* Title, Subtitle & Academic Context */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FC] tracking-tight group-hover:text-[#F5BD67] transition-colors">
              {project.title}
            </h3>
            <span className="font-mono text-[11px] text-[#70D6FF]">{project.academicContext}</span>
          </div>
          <p className="text-sm font-medium text-[#C9D9F0]">{project.subtitle}</p>
        </div>

        {/* Description */}
        <p className="text-sm text-[#9BA9BD] leading-relaxed">{project.shortDescription}</p>

        {/* Key Verified Features */}
        <div className="space-y-2 pt-1">
          <div className="font-mono text-[10px] tracking-[0.15em] uppercase text-[#9BA9BD]">
            Key Verified Highlights
          </div>
          <ul className="space-y-1.5">
            {project.resultsAndMetrics.map((metric) => (
              <li key={metric} className="flex items-start gap-2 text-xs text-[#C9D9F0] leading-snug">
                <span className="text-[#F5BD67] font-mono mt-0.5">—</span>
                <span>{metric}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Technology Stack Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.verifiedTechStack
            .flatMap((group) => group.technologies)
            .slice(0, 8)
            .map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#050914]/70 text-[#C9D9F0] border border-[#C9D9F0]/12"
              >
                {tech}
              </span>
            ))}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="pt-5 border-t border-[#C9D9F0]/10 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playBlip(740, 0.05);
            onInspect();
          }}
          className="group/btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-semibold text-xs tracking-wide transition-all duration-200 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Lab &amp; Architecture</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </button>

        <div className="flex items-center gap-2">
          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10243D]/70 hover:bg-[#10243D] text-[#70D6FF] border border-[#70D6FF]/30 text-xs font-mono font-medium transition-colors"
            >
              <span>Live Demo</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playBlip(680, 0.04)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#050914]/80 hover:bg-[#10243D]/80 text-[#C9D9F0] hover:text-[#F4F7FC] border border-[#C9D9F0]/18 text-xs font-mono font-medium transition-colors"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection({ reducedMotion, onInspectProject }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<ProjectFilter>("ALL");

  const visibleProjects = PROJECTS.filter((p) => (filter === "ALL" ? true : p.category === filter));

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050914]/88 via-[#050914]/78 to-[#050914]/88"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        <div className="horizon-divider" />

        {/* Section Header + Category Filters */}
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#70D6FF]">
              <Layers className="w-3.5 h-3.5" />
              <span>Stop 02 // Illuminated City Destinations</span>
            </div>
            <h2
              id="projects-heading"
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F4F7FC]"
            >
              Featured Engineering &amp; AI Systems
            </h2>
            <p className="text-sm sm:text-base text-[#9BA9BD]">
              Leading with financial AI agents and semantic retrieval research, alongside geospatial
              civic infrastructure and SDN cyber defense. Open any destination for its full
              architecture and interactive client-side simulation.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter projects by domain"
            className="flex flex-wrap gap-2"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playBlip(640, 0.04);
                    setFilter(opt.id);
                  }}
                  aria-pressed={active}
                  className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all cursor-pointer border ${
                    active
                      ? "bg-[#F5BD67] text-[#050914] border-[#F5BD67] font-semibold"
                      : "bg-[#091426]/80 text-[#9BA9BD] border-[#C9D9F0]/14 hover:text-[#F4F7FC] hover:border-[#C9D9F0]/35"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* Large Project Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {visibleProjects.map((project, idx) => (
            <RevealBlock key={project.id} delayMs={idx * 70} className="h-full">
              <ProjectShowcaseCard
                project={project}
                reducedMotion={reducedMotion}
                onInspect={() => onInspectProject(project.id)}
              />
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
