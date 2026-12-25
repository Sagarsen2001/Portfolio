import {
  X,
  ArrowRight,
  ExternalLink,
  Sparkles,
  GraduationCap,
  FileDown,
  Mail,
  Send
} from "lucide-react";
import {
  DEVELOPER_PROFILE,
  PROJECTS,
  type ProjectData
} from "../../data/portfolioData";
import {
  COLLECTIBLE_TOKENS,
  WORLD_DESTINATIONS,
  type WorldDestination
} from "./gameWorldData";
import { GitHubIcon, LinkedInIcon } from "../common/BrandIcons";
import { ProjectPreviewArtwork } from "../projects/ProjectPreviewArtwork";
import { soundEngine } from "../../utils/soundEngine";

interface DestinationPanelProps {
  destination: WorldDestination | null;
  collectedIds: string[];
  onDismiss: () => void;
  onDriveToNext: (nextDestId: string) => void;
  onOpenInteractiveLab: (projectId: string) => void;
  onOpenFullContact: () => void;
}

export function DestinationPanel({
  destination,
  collectedIds,
  onDismiss,
  onDriveToNext,
  onOpenInteractiveLab,
  onOpenFullContact
}: DestinationPanelProps) {
  if (!destination) return null;

  const project: ProjectData | undefined = destination.projectId
    ? PROJECTS.find((p) => p.id === destination.projectId)
    : undefined;

  const nextDest = WORLD_DESTINATIONS.find((d) => d.order === destination.order + 1);
  const destStackTokens = COLLECTIBLE_TOKENS.filter((t) => t.destinationId === destination.id);
  const collectedCountForDest = destStackTokens.filter((t) => collectedIds.includes(t.id)).length;

  return (
    <aside
      aria-label={`${destination.title} destination panel`}
      className="fixed inset-x-3 bottom-24 sm:bottom-auto sm:top-24 sm:right-6 sm:left-auto z-[35] sm:w-[min(92vw,31rem)] max-h-[68vh] sm:max-h-[76vh] rounded-3xl bg-[#050914]/94 border border-[#C9D9F0]/22 backdrop-blur-xl shadow-[0_28px_80px_-15px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden animate-fade-up"
    >
      {/* Panel Top Bar */}
      <div className="px-5 py-4 border-b border-[#C9D9F0]/12 flex items-start justify-between gap-3 shrink-0 bg-[#091426]/85">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: destination.accentColor }}
            />
            <span style={{ color: destination.accentColor }}>
              {destination.missionCode} — {destination.missionName}
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F4F7FC] truncate">
            {destination.title}
          </h2>
          <p className="font-mono text-[11px] text-[#70D6FF] truncate">{destination.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playBlip(580, 0.04);
            onDismiss();
          }}
          aria-label="Dismiss destination panel and keep driving"
          className="p-2 rounded-xl bg-[#050914]/90 hover:bg-[#10243D] border border-[#C9D9F0]/18 text-[#9BA9BD] hover:text-[#F4F7FC] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 overflow-y-auto space-y-4">
        {/* Badge / Verification Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10243D]/70 border border-[#C9D9F0]/16 font-mono text-[11px] text-[#F4F7FC]">
          <GraduationCap className="w-3.5 h-3.5 text-[#F5BD67]" />
          <span>{destination.badgeText}</span>
        </div>

        {/* Project Artwork Preview Banner when at a Project Destination */}
        {project && (
          <div className="h-32 w-full rounded-xl overflow-hidden border border-[#C9D9F0]/12 bg-[#050914]">
            <ProjectPreviewArtwork projectId={project.id} />
          </div>
        )}

        {/* Narrative Intro / Project Summary */}
        <p className="text-xs sm:text-sm text-[#C9D9F0]/90 leading-relaxed">
          {project ? project.shortDescription : destination.quoteOrSummary}
        </p>

        {/* Project Specific Problem & Technical Approach */}
        {project && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-[#091426]/85 border border-[#C9D9F0]/12 space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#F5BD67]">
                Problem &amp; Engineering Challenge
              </div>
              <p className="text-xs text-[#9BA9BD] leading-relaxed">{project.problemStatement}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#091426]/85 border border-[#C9D9F0]/12 space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#70D6FF]">
                Technical Approach &amp; Architecture
              </div>
              <p className="text-xs text-[#9BA9BD] leading-relaxed">
                {project.architectureSummary}
              </p>
            </div>

            <div className="space-y-1.5">
              {destStackTokens.length > 0 && (
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#F5BD67]">
                  Road Stack Collected ({collectedCountForDest}/{destStackTokens.length})
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {destStackTokens.map((tok) => {
                  const collected = collectedIds.includes(tok.id);
                  return (
                    <span
                      key={tok.id}
                      className={`px-2 py-0.5 rounded font-mono text-[10px] border ${
                        collected
                          ? "bg-[#F5BD67]/20 border-[#F5BD67]/55 text-[#F5BD67] font-semibold"
                          : "bg-[#091426] border-[#C9D9F0]/14 text-[#9BA9BD]"
                      }`}
                    >
                      {tok.label}
                    </span>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.verifiedTechStack
                  .flatMap((c) => c.technologies)
                  .slice(0, 10)
                  .map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded bg-[#091426] border border-[#C9D9F0]/14 font-mono text-[10px] text-[#C9D9F0]"
                    >
                      {tech}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* University Milestones Highlights */}
        {destination.kind === "UNIVERSITY" && (
          <div className="space-y-2 pt-1">
            {destination.highlights.slice(0, 3).map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 text-xs text-[#9BA9BD] leading-relaxed"
              >
                <span className="font-mono text-[#F5BD67] shrink-0">›</span>
                <span>{item}</span>
              </div>
            ))}
            {destination.id === "nit-warangal" && (
              <div className="p-3 rounded-xl bg-[#10243D]/60 border border-[#70D6FF]/35 font-mono text-[11px] text-[#70D6FF]">
                CHECKPOINT CLEARED — PROJECT EXPLORATION AREA (4 SYSTEMS) UNLOCKED AHEAD.
              </div>
            )}
          </div>
        )}

        {/* Final Destination Contact Actions */}
        {destination.kind === "FINALE" && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#091426] hover:bg-[#10243D] border border-[#C9D9F0]/18 text-[#F4F7FC] transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
                <span>GitHub</span>
              </a>

              <a
                href={DEVELOPER_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#091426] hover:bg-[#10243D] border border-[#70D6FF]/30 text-[#F4F7FC] transition-colors"
              >
                <LinkedInIcon className="w-4 h-4 text-[#70D6FF]" />
                <span>LinkedIn</span>
              </a>

              <a
                href={`mailto:${DEVELOPER_PROFILE.email}`}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#091426] hover:bg-[#10243D] border border-[#F5BD67]/30 text-[#F5BD67] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </a>

              <a
                href={DEVELOPER_PROFILE.resumePath}
                download="Sagarsen_Sethi_Resume.pdf"
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#F5BD67] text-[#050914] font-semibold transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>Resume PDF</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onOpenFullContact}
              className="w-full py-2.5 rounded-xl bg-[#10243D] hover:bg-[#153052] border border-[#70D6FF]/45 text-[#F4F7FC] font-mono text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-[#70D6FF]" />
              <span>Open Full Contact Message Form</span>
            </button>

            <p className="text-center font-mono text-[11px] italic text-[#C9D9F0]/80 pt-1">
              &ldquo;Every destination is another opportunity to innovate.&rdquo;
            </p>
          </div>
        )}
      </div>

      {/* Footer Actions — Keep Driving / Explore Lab / Next Destination */}
      <div className="px-5 py-3.5 border-t border-[#C9D9F0]/12 bg-[#050914]/90 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          {project && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playBlip(760, 0.05);
                  onOpenInteractiveLab(project.id);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-mono text-xs font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explore Project Lab</span>
              </button>

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#091426] hover:bg-[#10243D] border border-[#C9D9F0]/18 text-[#C9D9F0] font-mono text-xs transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {nextDest && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(700, 0.05);
                onDriveToNext(nextDest.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10243D] hover:bg-[#163254] border border-[#70D6FF]/35 text-[#70D6FF] font-mono text-xs cursor-pointer"
            >
              <span>Drive to Next Stop</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            className="px-3.5 py-2 rounded-xl bg-[#091426] hover:bg-[#10243D] border border-[#C9D9F0]/20 text-[#F4F7FC] font-mono text-xs cursor-pointer"
          >
            Keep Driving
          </button>
        </div>
      </div>
    </aside>
  );
}
