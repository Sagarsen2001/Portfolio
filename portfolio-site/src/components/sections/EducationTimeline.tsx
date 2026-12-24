import { GraduationCap, MapPin, Calendar, CheckCircle2 } from "lucide-react";
import { EDUCATION_CHAPTERS } from "../../data/portfolioData";

export const EducationTimeline = () => {
  return (
    <section id="education-timeline" className="py-16 md:py-24 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-10">
      <div className="border-b border-emerald-500/20 pb-6">
        <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-300 mb-2 font-bold">
          <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
          <span>ACADEMIC TRAJECTORY // TWO INSTITUTIONS</span>
        </div>
        <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          The Educational Journey
        </h2>
        <p className="text-sm font-mono text-slate-600 mt-1">
          Where the story began and where advanced systems engineering was forged.
        </p>
      </div>

      <div className="relative border-l-2 border-emerald-500/40 ml-4 md:ml-8 pl-6 md:pl-10 space-y-12">
        {EDUCATION_CHAPTERS.map((edu) => (
          <div key={edu.institution} className="relative group">
            {/* Timeline Node Beacon */}
            <div className="absolute -left-[31px] md:-left-[47px] top-1.5 w-4 h-4 rounded-full bg-white border-2 border-emerald-600 group-hover:bg-emerald-600 group-hover:scale-125 transition duration-300 shadow-md" />

            <div className="p-6 md:p-8 rounded-2xl bg-white/95 border border-slate-200 hover:border-emerald-500 transition duration-300 space-y-4 tactical-card shadow-sm hover:shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <span className="text-xs font-mono font-bold text-emerald-700 tracking-wider">
                  {edu.badge}
                </span>
                <div className="flex items-center space-x-4 text-xs font-mono text-slate-600">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{edu.period}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{edu.location}</span>
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">{edu.institution}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-sm font-mono font-bold text-emerald-800">{edu.degree}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-sm font-mono text-slate-600">{edu.specialization}</span>
                  <span className="text-slate-400">•</span>
                  <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
                    {edu.score}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">Key Highlights:</span>
                <ul className="space-y-2">
                  {edu.highlights.map((h, i) => (
                    <li key={i} className="flex items-start space-x-2 text-xs md:text-sm text-slate-700 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
