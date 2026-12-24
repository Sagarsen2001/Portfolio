import { useState } from "react";
import { Terminal, Send, Copy, Check, AlertCircle, ExternalLink } from "lucide-react";
import { DEVELOPER_PROFILE } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

export const ContactTerminal = () => {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [status, setStatus] = useState<"IDLE" | "ERROR" | "READY">("IDLE");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setErrorMessage("Agent Identification Error: Name field cannot be empty.");
      setStatus("ERROR");
      soundEngine.playAlert();
      return;
    }

    if (!validateEmail(email)) {
      setErrorMessage("Transmission Routing Error: Please specify a valid recipient email address.");
      setStatus("ERROR");
      soundEngine.playAlert();
      return;
    }

    if (!message.trim() || message.trim().length < 10) {
      setErrorMessage("Payload Validation Error: Message body must contain at least 10 characters.");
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

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
    setCopied(true);
    soundEngine.playBlip(900, 0.05);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="contact-terminal" className="py-16 md:py-24 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-10">
      <div className="border-b border-emerald-500/20 pb-6">
        <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-300 mb-2 font-bold">
          <Terminal className="w-3.5 h-3.5 text-emerald-600" />
          <span>SECURE UPLINK // COMMS TERMINAL</span>
        </div>
        <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Initialize Contact Transmission
        </h2>
        <p className="text-sm font-mono text-slate-600 mt-1">
          Direct communication uplink to Sagarsen Sethi. Form validation operates client-side with zero third-party tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Direct Contact Info */}
        <div className="p-6 md:p-8 rounded-2xl bg-white/95 border border-slate-200 space-y-6 tactical-card shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-emerald-700">AUTHENTICATED ENDPOINTS:</span>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div>
                <span className="text-[11px] font-mono text-slate-500 font-semibold">PRIMARY DIRECT EMAIL</span>
                <div className="flex items-center justify-between mt-1">
                  <a
                    href={`mailto:${DEVELOPER_PROFILE.email}`}
                    className="text-xs font-mono font-bold text-emerald-700 hover:underline truncate"
                  >
                    {DEVELOPER_PROFILE.email}
                  </a>
                  <button
                    onClick={handleCopyEmail}
                    className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 transition ml-2 shrink-0 border border-slate-200"
                    title="Copy Email"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2">
                <span className="text-[11px] font-mono text-slate-500 font-semibold">INSTITUTIONAL NITW EMAIL</span>
                <div className="text-xs font-mono font-medium text-slate-700 mt-0.5">{DEVELOPER_PROFILE.academicEmail}</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <span className="text-xs font-mono font-bold text-emerald-700">DIRECT REPOSITORY PROFILES:</span>
            <div className="space-y-2">
              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-400 text-xs font-mono font-semibold text-slate-700 hover:text-emerald-800 transition"
              >
                <span>GitHub Profile (Sagarsen2001)</span>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
              </a>

              <a
                href={DEVELOPER_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-400 text-xs font-mono font-semibold text-slate-700 hover:text-emerald-800 transition"
              >
                <span>LinkedIn Professional Network</span>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Contact Terminal Form */}
        <div className="lg:col-span-2 p-6 md:p-8 rounded-2xl bg-white/95 border border-emerald-500/30 space-y-6 tactical-card shadow-md">
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-mono font-bold text-slate-700 mb-1.5">
                  YOUR NAME / RECRUITER IDENTITY *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Technical Recruiter"
                  className="w-full px-4 py-2.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-mono font-bold text-slate-700 mb-1.5">
                  RETURN TRANSMISSION EMAIL *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@company.com"
                  className="w-full px-4 py-2.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-mono font-bold text-slate-700 mb-1.5">
                TRANSMISSION PAYLOAD (MESSAGE) *
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Discuss engineering opportunities, research collaboration, or system architecture inquiries..."
                className="w-full px-4 py-3 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white resize-none"
              />
            </div>

            {status === "ERROR" && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center space-x-2 text-xs font-mono text-red-700 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {status === "READY" && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-2 text-xs font-mono text-emerald-800">
                <div className="flex items-center space-x-2 font-bold">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>PAYLOAD VALIDATED // PREPARING MAIL CLIENT</span>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Your message has been validated. If your email client does not open automatically, you can send it directly to{" "}
                  <a href={`mailto:${DEVELOPER_PROFILE.email}`} className="text-emerald-700 underline font-bold">
                    {DEVELOPER_PROFILE.email}
                  </a>
                  .
                </p>
              </div>
            )}

            <button
              type="submit"
              className="flex items-center justify-center space-x-2 w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold text-xs tracking-wider transition shadow-md active:scale-98"
            >
              <Send className="w-4 h-4" />
              <span>DISPATCH TRANSMISSION</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
