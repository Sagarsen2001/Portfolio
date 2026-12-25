import { useState, useEffect, useCallback } from "react";
import { FileDown, Menu, X, Volume2, VolumeX, Compass, Gamepad2 } from "lucide-react";
import { DEVELOPER_PROFILE } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

export type NavSectionId = "home" | "about" | "projects" | "skills" | "experience" | "contact";

interface NavbarProps {
  activeSection: NavSectionId;
  isGameMode: boolean;
  isMuted: boolean;
  onNavigate: (sectionId: NavSectionId) => void;
  onToggleGameMode: () => void;
  onToggleAudio: () => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" }
];

export function Navbar({
  activeSection,
  isGameMode,
  isMuted,
  onNavigate,
  onToggleGameMode,
  onToggleAudio
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = useCallback(
    (id: NavSectionId) => {
      soundEngine.playBlip(620, 0.04);
      setMobileOpen(false);
      onNavigate(id);
    },
    [onNavigate]
  );

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled || isGameMode
          ? "bg-[#050914]/82 backdrop-blur-xl border-b border-[#C9D9F0]/12 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.85)]"
          : "bg-gradient-to-b from-[#050914]/75 via-[#050914]/35 to-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-18 flex items-center justify-between gap-4">
        {/* Identity Mark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick("home");
          }}
          className="flex items-center gap-3 group focus-visible:outline-none"
        >
          <span className="relative w-9 h-9 rounded-xl bg-[#091426]/90 border border-[#C9D9F0]/20 flex items-center justify-center font-display font-bold text-sm tracking-wider text-[#F4F7FC] group-hover:border-[#F5BD67]/60 transition-colors">
            SS
            <span
              className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#F5BD67] shadow-[0_0_8px_#F5BD67]"
              aria-hidden="true"
            />
          </span>
          <span className="flex flex-col">
            <span className="font-display font-semibold text-sm tracking-tight text-[#F4F7FC]">
              {DEVELOPER_PROFILE.name}
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA9BD] hidden sm:block">
              NIT Warangal • Systems &amp; AI
            </span>
          </span>
        </a>

        {/* Desktop Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-200 ${
                  isActive ? "text-[#F4F7FC]" : "text-[#9BA9BD] hover:text-[#F4F7FC]"
                }`}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "bg-[#F5BD67] shadow-[0_0_8px_#F5BD67] scale-100 opacity-100"
                        : "bg-[#70D6FF] scale-0 opacity-0"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 bottom-1 h-px rounded-full transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-transparent via-[#F5BD67] to-transparent opacity-90"
                      : "opacity-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(700, 0.04);
              setMobileOpen(false);
              onToggleGameMode();
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-mono font-medium transition-all duration-200 cursor-pointer ${
              isGameMode
                ? "bg-[#10243D]/90 border-[#70D6FF]/35 text-[#70D6FF] hover:border-[#70D6FF]"
                : "bg-[#F5BD67] border-[#F5BD67] text-[#050914] font-semibold hover:bg-[#f7c87e]"
            }`}
          >
            {isGameMode ? <Compass className="w-3.5 h-3.5" /> : <Gamepad2 className="w-3.5 h-3.5" />}
            <span>{isGameMode ? "Skip Game Mode" : "Play Driving Game"}</span>
          </button>

          <button
            type="button"
            data-audio-toggle="true"
            onClick={onToggleAudio}
            aria-label={isMuted ? "Enable night drive audio" : "Mute night drive audio"}
            aria-pressed={!isMuted}
            title={isMuted ? "Speaker Muted — Click to Unmute" : "Speaker On — Click to Mute"}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isMuted
                ? "bg-[#091426]/80 border-[#C9D9F0]/15 text-[#9BA9BD] hover:text-[#F4F7FC] hover:border-[#C9D9F0]/35"
                : "bg-[#10243D]/85 border-[#F5BD67]/45 text-[#F5BD67] hover:border-[#F5BD67]"
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <a
            href={DEVELOPER_PROFILE.resumePath}
            download="Sagarsen_Sethi_Resume.pdf"
            onClick={() => soundEngine.playBlip(760, 0.05)}
            className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#091426]/90 hover:bg-[#10243D] border border-[#C9D9F0]/20 hover:border-[#F5BD67]/50 text-xs font-mono font-medium text-[#F4F7FC] transition-all duration-200"
          >
            <FileDown className="w-3.5 h-3.5 text-[#F5BD67]" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden p-2 rounded-lg bg-[#091426]/90 border border-[#C9D9F0]/20 text-[#F4F7FC] hover:border-[#F5BD67]/50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#C9D9F0]/12 bg-[#050914]/95 backdrop-blur-xl px-4 py-4 space-y-1 animate-fade-in"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#10243D]/70 text-[#F4F7FC] border border-[#F5BD67]/30"
                    : "text-[#9BA9BD] hover:text-[#F4F7FC] hover:bg-[#091426]"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5BD67] shadow-[0_0_8px_#F5BD67]" />
                )}
              </a>
            );
          })}
          <div className="pt-2 border-t border-[#C9D9F0]/10 space-y-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(700, 0.04);
                setMobileOpen(false);
                onToggleGameMode();
              }}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#10243D] border border-[#70D6FF]/35 text-[#70D6FF] font-mono font-semibold text-xs cursor-pointer"
            >
              {isGameMode ? <Compass className="w-4 h-4" /> : <Gamepad2 className="w-4 h-4" />}
              <span>{isGameMode ? "Skip Game Mode (Portfolio View)" : "Play Driving Game"}</span>
            </button>

            <a
              href={DEVELOPER_PROFILE.resumePath}
              download="Sagarsen_Sethi_Resume.pdf"
              onClick={() => {
                soundEngine.playBlip(760, 0.05);
                setMobileOpen(false);
              }}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#F5BD67] text-[#050914] font-mono font-semibold text-xs"
            >
              <FileDown className="w-4 h-4" />
              <span>Download Verified Resume (PDF)</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
