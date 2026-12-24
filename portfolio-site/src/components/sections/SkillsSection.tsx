import { Cpu, Code2, BrainCircuit, Server, ShieldAlert, Database, Award, LayoutGrid } from "lucide-react";
import { SKILL_CATEGORIES } from "../../data/portfolioData";

export const SkillsSection = () => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Code2":
        return <Code2 className="w-4 h-4 text-emerald-600" />;
      case "BrainCircuit":
        return <BrainCircuit className="w-4 h-4 text-emerald-600" />;
      case "Server":
        return <Server className="w-4 h-4 text-emerald-600" />;
      case "LayoutGrid":
        return <LayoutGrid className="w-4 h-4 text-indigo-600" />;
      case "ShieldAlert":
        return <ShieldAlert className="w-4 h-4 text-red-600" />;
      case "Database":
        return <Database className="w-4 h-4 text-amber-600" />;
      default:
        return <Cpu className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <section id="skills-matrix" className="py-16 md:py-24 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-10">
      <div className="border-b border-emerald-500/20 pb-6">
        <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-300 mb-2 font-bold">
          <Award className="w-3.5 h-3.5 text-emerald-600" />
          <span>TECHNICAL ARSENAL // VERIFIED PROFICIENCIES</span>
        </div>
        <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Engineering Skills & Systems Competencies
        </h2>
        <p className="text-sm font-mono text-slate-600 mt-1">
          Directly derived from verified project repositories, academic coursework, and LeetCode algorithmic problem-solving.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SKILL_CATEGORIES.map((cat) => (
          <div
            key={cat.category}
            className="p-6 rounded-2xl bg-white/95 border border-slate-200 hover:border-emerald-400 transition space-y-4 tactical-card shadow-sm hover:shadow-md"
          >
            <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-200">
              {getIcon(cat.iconName)}
              <h3 className="text-sm font-mono font-bold text-slate-900 tracking-wide">{cat.category}</h3>
            </div>

            <div className="space-y-2.5">
              {cat.skills.map((skill) => (
                <div
                  key={skill.name}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono"
                >
                  <span className={`font-semibold ${skill.highlight ? "text-emerald-800" : "text-slate-700"}`}>
                    {skill.name}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-300 font-bold shrink-0">
                    {skill.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
