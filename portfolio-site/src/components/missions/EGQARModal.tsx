import { useState, useEffect, useRef } from "react";
import { X, Sparkles, Binary, CheckCircle2, RefreshCw, ExternalLink, Activity, ArrowRight } from "lucide-react";
import { PROJECTS } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface EGQARModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AmbiguousScenario {
  query: string;
  senses: {
    label: string;
    description: string;
    keywords: string[];
    baseProbability: number;
  }[];
  contextSnippets: {
    label: string;
    text: string;
    targetsSense: number;
  }[];
}

const AMBIGUOUS_SCENARIOS: AmbiguousScenario[] = [
  {
    query: "Python",
    senses: [
      {
        label: "Programming Language",
        description: "High-level interpreted object-oriented software development language.",
        keywords: ["compiler", "syntax", "code", "pip", "function", "interpreter", "runtime"],
        baseProbability: 0.5
      },
      {
        label: "Reptile (Serpentes)",
        description: "Non-venomous constrictor snake family native to tropics.",
        keywords: ["snake", "scales", "terrarium", "jungle", "species", "predator", "reptile"],
        baseProbability: 0.5
      }
    ],
    contextSnippets: [
      {
        label: "Developer Context",
        text: "Debugging asynchronous memory leaks in modern web backend runtime.",
        targetsSense: 0
      },
      {
        label: "Zoological Context",
        text: "Observed nocturnal feeding habits in the wet sub-tropical rainforest canopy.",
        targetsSense: 1
      }
    ]
  },
  {
    query: "Apple",
    senses: [
      {
        label: "Technology Corporation",
        description: "Multinational consumer hardware, iOS operating systems, and silicon.",
        keywords: ["silicon", "macbook", "ios", "iphone", "nasdaq", "cupertino", "developer"],
        baseProbability: 0.5
      },
      {
        label: "Pomaceous Fruit",
        description: "Edible fruit produced by the Malus domestica tree.",
        keywords: ["orchard", "harvest", "cider", "nutrition", "crisp", "tree", "fiber"],
        baseProbability: 0.5
      }
    ],
    contextSnippets: [
      {
        label: "Tech Hardware Context",
        text: "M-series neural engine architecture benchmarks with high memory bandwidth.",
        targetsSense: 0
      },
      {
        label: "Agricultural Context",
        text: "Organic orchard irrigation schedule for honeycrisp cultivar trees.",
        targetsSense: 1
      }
    ]
  },
  {
    query: "Bank",
    senses: [
      {
        label: "Financial Institution",
        description: "Licensed institution authorized to receive deposits and make loans.",
        keywords: ["ledger", "credit", "interest", "deposit", "treasury", "capital", "teller"],
        baseProbability: 0.5
      },
      {
        label: "River Embankment",
        description: "Sloping land bordering a natural flowing body of water.",
        keywords: ["sediment", "erosion", "riparian", "shore", "riverbed", "waterway", "drainage"],
        baseProbability: 0.5
      }
    ],
    contextSnippets: [
      {
        label: "Monetary Context",
        text: "High-frequency transaction clearance through interbank central liquidity nodes.",
        targetsSense: 0
      },
      {
        label: "Hydrological Context",
        text: "Strengthening riparian vegetation to counter seasonal monsoon flood erosion.",
        targetsSense: 1
      }
    ]
  }
];

export const EGQARModal = ({ isOpen, onClose }: EGQARModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const project = PROJECTS[0];

  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<number>(0);
  const scenario = AMBIGUOUS_SCENARIOS[selectedScenarioIdx];

  const [activeContext, setActiveContext] = useState<string>("");
  const [probabilities, setProbabilities] = useState<number[]>([0.5, 0.5]);
  const [entropy, setEntropy] = useState<number>(1.0);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [retrievedDocuments, setRetrievedDocuments] = useState<string[]>([]);

  const calculateShannonEntropy = (probs: number[]) => {
    return probs.reduce((acc, p) => {
      if (p <= 0.00001) return acc;
      return acc - p * Math.log2(p);
    }, 0);
  };

  useEffect(() => {
    setProbabilities([0.5, 0.5]);
    setEntropy(1.0);
    setActiveContext("");
    setIsCollapsed(false);
    setRetrievedDocuments([]);
  }, [selectedScenarioIdx]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
        soundEngine.playBlip(750, 0.08);
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (e.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      const inDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inDialog) {
        onClose();
      }
    }
  };

  const handleApplyContext = (snippet: { label: string; text: string; targetsSense: number }) => {
    setActiveContext(snippet.text);
    soundEngine.playQuantumChime();

    const targetIdx = snippet.targetsSense;
    const newProbs = scenario.senses.map((_, i) => (i === targetIdx ? 0.985 : 0.015));
    const newEntropy = calculateShannonEntropy(newProbs);

    setProbabilities(newProbs);
    setEntropy(Number(newEntropy.toFixed(3)));
    setIsCollapsed(true);

    if (targetIdx === 0) {
      setRetrievedDocuments([
        `[DOC-A1 // RELEVANCE 0.96] Deep dive into ${scenario.query} syntax parsing and runtime memory management.`,
        `[DOC-A2 // RELEVANCE 0.92] Optimizing execution threads and standard library performance in ${scenario.query}.`
      ]);
    } else {
      setRetrievedDocuments([
        `[DOC-B1 // RELEVANCE 0.95] Habitat conservation guidelines and thermal regulation in ${scenario.query} specimens.`,
        `[DOC-B2 // RELEVANCE 0.89] Morphological evolutionary adaptations of ${scenario.query} within tropical ecosystems.`
      ]);
    }
  };

  const handleResetSimulation = () => {
    soundEngine.playBlip(500, 0.05);
    setProbabilities([0.5, 0.5]);
    setEntropy(1.0);
    setActiveContext("");
    setIsCollapsed(false);
    setRetrievedDocuments([]);
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleDialogClick}
      onClose={onClose}
      className="m-auto w-full max-w-5xl rounded-2xl bg-white border border-slate-300 text-slate-900 shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm p-0 overflow-hidden outline-none"
      aria-labelledby="egqar-dialog-title"
    >
      {/* Modal Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
          <div>
            <span className="text-xs font-mono text-emerald-800 font-bold tracking-wider">
              {project.missionNumber} // {project.codename}
            </span>
            <h2 id="egqar-dialog-title" className="text-lg md:text-xl font-bold text-slate-900 tracking-wide">
              {project.title} — {project.subtitle}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-slate-300 hover:border-emerald-600 text-slate-500 hover:text-slate-900 transition"
          aria-label="Close EGQAR Mission Briefing"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Modal Content Scroll Area */}
      <div className="p-6 md:p-8 max-h-[80vh] overflow-y-auto space-y-8 bg-white">
        {/* Project Overview & Problem Statement */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-800 font-bold">01 // Problem Statement</span>
            <p className="text-sm text-slate-700 leading-relaxed">{project.problemStatement}</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-800 font-bold">02 // The Solution</span>
            <p className="text-sm text-slate-700 leading-relaxed">{project.solution}</p>
          </div>
        </div>

        {/* INTERACTIVE DEMONSTRATION: The Semantic Lab */}
        <div className="p-6 rounded-2xl bg-emerald-50/50 border border-emerald-300 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-emerald-200 pb-4">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-800 bg-white px-3 py-1 rounded-full border border-emerald-300 font-bold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>INTERACTIVE LAB // AMBIGUITY RESOLVER</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">Live Quantum-Inspired Superposition & Collapse</h3>
            </div>

            <button
              onClick={handleResetSimulation}
              className="inline-flex items-center space-x-1.5 text-xs font-mono text-slate-600 hover:text-emerald-700 transition font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset State Space</span>
            </button>
          </div>

          {/* Scenario Selector */}
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-slate-600">SELECT AMBIGUOUS QUERY TEST CASE:</span>
            <div className="flex flex-wrap gap-2">
              {AMBIGUOUS_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.query}
                  onClick={() => setSelectedScenarioIdx(idx)}
                  className={`px-4 py-2 text-xs font-mono rounded-lg border transition font-bold ${
                    selectedScenarioIdx === idx
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                      : "bg-white border-slate-300 text-slate-700 hover:border-emerald-400"
                  }`}
                >
                  "{sc.query}"
                </button>
              ))}
            </div>
          </div>

          {/* Superposition & Probability State Visualizer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scenario.senses.map((sense, idx) => {
              const prob = probabilities[idx];
              const isDominant = prob > 0.8;
              return (
                <div
                  key={sense.label}
                  className={`p-4 rounded-xl border transition ${
                    isDominant
                      ? "bg-emerald-100/60 border-emerald-500 shadow-sm"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[11px] font-mono text-emerald-800 font-bold">SENSE |ψ_{idx + 1}⟩</span>
                      <h4 className="text-base font-bold text-slate-900">{sense.label}</h4>
                    </div>
                    <span className="text-lg font-mono font-bold text-emerald-800">
                      {(prob * 100).toFixed(1)}%
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mb-3">{sense.description}</p>

                  {/* Probability Bar */}
                  <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden mb-3">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                      style={{ width: `${prob * 100}%` }}
                    />
                  </div>

                  {/* Characteristic Keywords */}
                  <div className="flex flex-wrap gap-1.5">
                    {sense.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Real-Time Entropy Gauge */}
          <div className="p-4 rounded-xl bg-white border border-emerald-200 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <span className="text-xs font-mono text-slate-600 font-bold flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                <span>SHANNON ENTROPY H(S) = -Σ p_i log₂(p_i)</span>
              </span>
              <div className="text-2xl font-mono font-extrabold text-emerald-800">
                {entropy.toFixed(3)} <span className="text-xs font-normal text-slate-500">bits</span>
              </div>
            </div>

            <div className="text-xs font-mono max-w-md font-semibold">
              {entropy > 0.7 ? (
                <span className="text-amber-800">
                  [HIGH UNCERTAINTY] Query is ambiguous. Retrieval would produce mixed noisy results without context.
                </span>
              ) : (
                <span className="text-emerald-800">
                  [COLLAPSED STATE] Ambiguity resolved. Superposition collapsed onto target semantic eigenstate.
                </span>
              )}
            </div>
          </div>

          {/* Contextual Evidence Injection Controls */}
          <div className="space-y-3">
            <span className="text-xs font-mono text-slate-700 font-bold">
              INJECT CONTEXTUAL DOCUMENT EVIDENCE TO TRIGGER COLLAPSE:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scenario.contextSnippets.map((snip) => (
                <button
                  key={snip.label}
                  onClick={() => handleApplyContext(snip)}
                  className="p-3.5 text-left rounded-xl bg-white border border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40 transition group space-y-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-emerald-800 font-bold">
                    <span>{snip.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition text-emerald-600" />
                  </div>
                  <p className="text-xs text-slate-700 italic">"{snip.text}"</p>
                </button>
              ))}
            </div>
          </div>

          {/* Retrieved Filtered Results */}
          {isCollapsed && retrievedDocuments.length > 0 && (
            <div className="p-4 rounded-xl bg-emerald-100/50 border border-emerald-400 space-y-2">
              <span className="text-xs font-mono text-emerald-900 font-bold flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>POST-COLLAPSE FAISS DENSE RETRIEVAL RESULTS (ACTIVE CONTEXT: "{activeContext}"):</span>
              </span>
              <div className="space-y-1.5">
                {retrievedDocuments.map((doc, i) => (
                  <div key={i} className="text-xs font-mono text-slate-800 bg-white p-2.5 rounded-lg border border-emerald-200">
                    {doc}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-[11px] font-mono text-slate-500 border-t border-emerald-200 pt-3">
            * {project.simulationNote}
          </div>
        </div>

        {/* Verified Technical Stack & Features */}
        <div className="space-y-4">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-800 font-bold">
            03 // Verified Architecture & Stack
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {project.verifiedTechStack.map((stack) => (
              <div key={stack.category} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-mono text-emerald-800 font-bold">{stack.category}</h4>
                <ul className="text-xs text-slate-700 space-y-1">
                  {stack.technologies.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Feature Checklist */}
        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-800 font-bold">
            04 // Verified System Capabilities
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {project.verifiedFeatures.map((feat, i) => (
              <div key={i} className="flex items-start space-x-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <Binary className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
        <span className="text-xs font-mono text-slate-600 font-bold">
          STATUS: <span className="text-emerald-700">{project.status}</span>
        </span>

        <div className="flex items-center space-x-3">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2 text-xs font-mono rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition font-bold"
          >
            <span>VIEW SOURCE ON GITHUB</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-mono rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-sm"
          >
            DISMISS BRIEFING
          </button>
        </div>
      </div>
    </dialog>
  );
};
