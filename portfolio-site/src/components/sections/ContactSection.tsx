import { useState, useRef, useEffect, type FormEvent } from "react";
import { AlertCircle, Check, Copy, ExternalLink, FileDown, Mail, Send } from "lucide-react";
import { DEVELOPER_PROFILE } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";
import { GitHubIcon, LinkedInIcon } from "../common/BrandIcons";
import { RevealBlock } from "../common/RevealBlock";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"IDLE" | "ERROR" | "READY">("IDLE");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setErrorMessage("Please enter your name or organization.");
      setStatus("ERROR");
      soundEngine.playAlert();
      return;
    }

    if (!validateEmail(email)) {
      setErrorMessage("Please enter a valid return email address.");
      setStatus("ERROR");
      soundEngine.playAlert();
      return;
    }

    if (!message.trim() || message.trim().length < 10) {
      setErrorMessage("Please include a brief message (at least 10 characters).");
      setStatus("ERROR");
      soundEngine.playAlert();
      return;
    }

    setStatus("READY");
    setErrorMessage("");
    soundEngine.playSuccess();

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    window.location.href = `mailto:${DEVELOPER_PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
      } else {
        const helper = document.createElement("textarea");
        helper.value = DEVELOPER_PROFILE.email;
        helper.setAttribute("readonly", "");
        helper.style.position = "absolute";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      setCopied(true);
      soundEngine.playBlip(780, 0.04);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative pt-24 pb-16 md:pt-32 md:pb-20 px-4 sm:px-6 lg:px-8"
    >
      {/* Leaves upper band subtle so the city skyline & moonlit overlook shine behind heading */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050914]/88 via-[#050914]/70 to-[#050914]"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-14">
        <div className="horizon-divider" />

        {/* Header */}
        <RevealBlock className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#F5BD67]">
            <Mail className="w-3.5 h-3.5" />
            <span>Final Destination // Midnight City Overlook</span>
          </div>
          <h2
            id="contact-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F4F7FC]"
          >
            Let&rsquo;s Build Something Meaningful.
          </h2>
          <p className="text-sm sm:text-base text-[#9BA9BD]">
            Open to software engineering, AI/ML engineering, and research collaborations. Reach out
            directly or inspect my verified code and resume below.
          </p>
        </RevealBlock>

        <RevealBlock delayMs={90} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Channels Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#091426]/85 border border-[#C9D9F0]/14 p-6 space-y-5">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9BA9BD]">
                  Primary Direct Email
                </span>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${DEVELOPER_PROFILE.email}`}
                    className="font-mono text-sm font-medium text-[#F5BD67] hover:underline truncate"
                  >
                    {DEVELOPER_PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    aria-label="Copy primary email address"
                    className="p-2 rounded-lg bg-[#050914] border border-[#C9D9F0]/16 text-[#C9D9F0] hover:border-[#F5BD67]/50 transition-colors shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[#70D6FF]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[#C9D9F0]/10">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9BA9BD]">
                  Institutional NITW Email
                </span>
                <div className="mt-1 font-mono text-sm text-[#C9D9F0]">
                  {DEVELOPER_PROFILE.academicEmail}
                </div>
              </div>

              <div className="pt-4 border-t border-[#C9D9F0]/10 space-y-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9BA9BD] block">
                  Verified Profiles &amp; Resume
                </span>

                <a
                  href={DEVELOPER_PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#050914]/80 border border-[#C9D9F0]/12 hover:border-[#C9D9F0]/35 text-xs font-mono text-[#C9D9F0] hover:text-[#F4F7FC] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <GitHubIcon className="w-4 h-4" />
                    <span>GitHub — Sagarsen2001</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#9BA9BD]" />
                </a>

                <a
                  href={DEVELOPER_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#050914]/80 border border-[#C9D9F0]/12 hover:border-[#70D6FF]/45 text-xs font-mono text-[#C9D9F0] hover:text-[#F4F7FC] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LinkedInIcon className="w-4 h-4 text-[#70D6FF]" />
                    <span>LinkedIn — Sagarsen Sethi</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#9BA9BD]" />
                </a>

                <a
                  href={DEVELOPER_PROFILE.resumePath}
                  download="Sagarsen_Sethi_Resume.pdf"
                  onClick={() => soundEngine.playBlip(760, 0.05)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#10243D]/60 border border-[#F5BD67]/30 hover:border-[#F5BD67]/65 text-xs font-mono text-[#F5BD67] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FileDown className="w-4 h-4" />
                    <span>Download Verified Resume (PDF)</span>
                  </span>
                  <span className="text-[10px] text-[#C9D9F0]">NITW</span>
                </a>
              </div>
            </div>
          </div>

          {/* Validated Direct Contact Form */}
          <div className="lg:col-span-7 rounded-2xl midnight-panel p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#C9D9F0] mb-2"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-4 py-3 rounded-xl bg-[#050914]/90 border border-[#C9D9F0]/18 text-sm text-[#F4F7FC] placeholder-[#9BA9BD]/50 focus:border-[#F5BD67] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#C9D9F0] mb-2"
                  >
                    Return Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#050914]/90 border border-[#C9D9F0]/18 text-sm text-[#F4F7FC] placeholder-[#9BA9BD]/50 focus:border-[#F5BD67] outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#C9D9F0] mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about engineering roles, AI collaborations, or technical questions..."
                  className="w-full px-4 py-3 rounded-xl bg-[#050914]/90 border border-[#C9D9F0]/18 text-sm text-[#F4F7FC] placeholder-[#9BA9BD]/50 focus:border-[#F5BD67] outline-none transition-colors resize-none"
                />
              </div>

              {status === "ERROR" && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-500/12 border border-red-400/35 flex items-center gap-2.5 text-xs font-mono text-red-200"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {status === "READY" && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-[#10243D]/70 border border-[#70D6FF]/35 space-y-1.5 text-xs font-mono text-[#C9D9F0]"
                >
                  <div className="flex items-center gap-2 text-[#70D6FF] font-semibold">
                    <Check className="w-4 h-4" />
                    <span>Message validated — opening your default email client.</span>
                  </div>
                  <p className="text-[#9BA9BD]">
                    If it doesn&rsquo;t launch automatically, send directly to{" "}
                    <a href={`mailto:${DEVELOPER_PROFILE.email}`} className="text-[#F5BD67] underline">
                      {DEVELOPER_PROFILE.email}
                    </a>
                    .
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2.5 w-full py-3.5 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-semibold text-sm tracking-wide transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </RevealBlock>

        {/* Footer */}
        <footer className="pt-10 border-t border-[#C9D9F0]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#9BA9BD]">
          <div>
            &copy; {new Date().getFullYear()} {DEVELOPER_PROFILE.name} • {DEVELOPER_PROFILE.institutionLine}
          </div>
          <div className="flex items-center gap-4">
            <a href="#home" className="hover:text-[#F5BD67] transition-colors">
              Back to Top
            </a>
            <span>•</span>
            <a
              href={DEVELOPER_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F7FC] transition-colors"
            >
              GitHub
            </a>
            <span>•</span>
            <a
              href={DEVELOPER_PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#70D6FF] transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
