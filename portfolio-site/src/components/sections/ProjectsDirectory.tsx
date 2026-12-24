import { useState } from "react";
import { FolderGit2, ExternalLink, ArrowUpRight } from "lucide-react";
import { PROJECTS } from "../../data/portfolioData";
import type { ProjectData } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface ProjectsDirectoryProps {
  onOpenMission: (projectId: string) => void;
}

export const ProjectsDirectory = ({ onOpenMission }: ProjectsDirectoryProps) => {
  const [filter, setFilter] = useState<string>("ALL");

  const categories = ["ALL", "AI & NLP", "CIVIC SYSTEMS", "CYBER DEFENSE", "AGENTIC AI & FINTECH"];

  const filteredProjects = PROJECTS.filter((p) => {
    if (filter === "ALL") return true;
    if (filter === "AI & NLP") return p.id === "egqar";
    if (filter === "CIVIC SYSTEMS") return p.id === "civicpulse";
    if (filter === "CYBER DEFENSE") return p.id === "iot-ddos";
    if (filter === "AGENTIC AI & FINTECH") return p.id === "ledgerguard";
    return true;
  });

  return (
    <section id="projects-directory" className="py-16 md:py-24 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-emerald-500/20 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-300 mb-2 font-bold">
            <FolderGit2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>CONVENTIONAL PROJECT DIRECTORY</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Verified Systems & Engineering Work
          </h2>
          <p className="text-sm font-mono text-slate-600 mt-1">
            Complete architectural dossiers, verified tech stacks, and source repositories.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundEngine.playBlip(700, 0.04);
                setFilter(cat);
              }}
              className={`px-3.5 py-1.5 text-xs font-mono rounded-lg border transition ${
                filter === cat
                  ? "bg-emerald-600 border-emerald-600 text-white font-bold shadow-sm"
                  : "bg-white border-slate-300 text-slate-600 hover:border-emerald-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredProjects.map((project: ProjectData) => (
          <div
            key={project.id}
            className="p-6 rounded-2xl bg-white/95 border border-slate-200 hover:border-emerald-500 transition duration-300 flex flex-col justify-between group space-y-6 tactical-card shadow-sm hover:shadow-md"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-mono font-bold tracking-wider"
                  style={{ color: project.accentColor }}
                >
                  {project.missionNumber}
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-slate-100 border border-slate-200 text-slate-700">
                  {project.status}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition">
                  {project.title}
                </h3>
                <p className="text-xs font-mono text-slate-600 mt-1">{project.subtitle}</p>
                <p className="text-xs font-mono text-emerald-700 mt-0.5 italic font-semibold">{project.academicContext}</p>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">{project.shortDescription}</p>

              {/* Technologies Pills */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {project.verifiedTechStack.flatMap((s) => s.technologies).slice(0, 6).map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  soundEngine.playBlip(800, 0.08);
                  onOpenMission(project.id);
                }}
                className="flex items-center space-x-1.5 text-xs font-mono font-bold text-emerald-700 hover:text-emerald-800 transition group/btn"
              >
                <span>OPEN FACILITY BRIEFING</span>
                <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition text-emerald-600" />
              </button>

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition border border-slate-200"
                title={`View ${project.title} GitHub Repository`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
