import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  FileDown,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Shield,
  Layers,
  MapPin,
  Cpu,
  AlertTriangle,
  GitBranch,
  FileSearch,
  Database
} from "lucide-react";
import { PROJECTS, DEVELOPER_PROFILE } from "../../data/portfolioData";
import type { ProjectData } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface ProjectPresentationViewProps {
  projectId: string;
  onExitToCampus: () => void;
  onSelectNextBuilding: (nextProjectId: string) => void;
}

// Scenarios for EGQAR simulator
const AMBIGUOUS_SCENARIOS = [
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
  }
];

// Synthetic Scenarios for LedgerGuard LangGraph Investigation Simulator
interface LedgerGuardCase {
  id: string;
  label: string;
  amount: string;
  corridor: string;
  summary: string;
  fraudProb: number;
  anomalyScore: number;
  riskTier: "HIGH" | "LOW";
  shapFeatures: { name: string; impact: number }[];
  amlPatterns: string[];
  amlAlertDetail: string;
  readonlySql: string;
  ragScore: number;
  ragCitation: string;
  ragExcerpt: string;
  observation: string;
  hypothesis: string;
}

const LEDGERGUARD_CASES: LedgerGuardCase[] = [
  {
    id: "LG-TX-9042",
    label: "Synthetic High-Risk Hub Transfer",
    amount: "$48,500.00",
    corridor: "acct_8841 → acct_4409 → acct_7712",
    summary: "Velocity burst (3 txns/1h) & 89% balance drain across shell hub accounts.",
    fraudProb: 0.942,
    anomalyScore: 0.81,
    riskTier: "HIGH",
    shapFeatures: [
      { name: "log_amount", impact: 0.34 },
      { name: "orig_balance_ratio (0.89)", impact: 0.29 },
      { name: "amount_deviation_z (+4.12σ)", impact: 0.18 },
      { name: "txn_velocity_1h (3 txns)", impact: 0.11 }
    ],
    amlPatterns: ["in_out_hub", "rapid_movement"],
    amlAlertDetail:
      "Alert AML-2041: 12-minute rapid outbound hop via high-degree intermediary acct_4409 within synthetic graph.",
    readonlySql:
      "SELECT transaction_ref, amount, timestamp FROM transactions WHERE source_account_id = 'acct_8841' ORDER BY timestamp DESC LIMIT 100;",
    ragScore: 0.84,
    ragCitation: "SOP-AML-204 // p.3 §4.2 (RRF Rank #1)",
    ragExcerpt:
      "Outbound transfers exceeding +3.0σ historical baseline paired with rapid intermediary pass-through hops must route to pending_human_review with verified evidence.",
    observation:
      "Verified LG-TX-9042, Platt-calibrated RF probability 0.942 (>= 0.225 threshold), AML-2041 patterns, and SOP-AML-204 citation (0 unsupported claims).",
    hypothesis:
      "Behavioral spike and pass-through graph topology indicate elevated layering risk; requires human investigator review before simulated escalation."
  },
  {
    id: "LG-TX-3118",
    label: "Synthetic Routine Vendor Settlement",
    amount: "$1,240.00",
    corridor: "acct_2104 → acct_5190",
    summary: "Recurring monthly supplier invoice consistent with 42 historical settlements.",
    fraudProb: 0.038,
    anomalyScore: 0.11,
    riskTier: "LOW",
    shapFeatures: [
      { name: "orig_txn_count_past (42)", impact: -0.28 },
      { name: "amount_deviation_z (+0.18σ)", impact: -0.14 },
      { name: "orig_balance_ratio (0.06)", impact: -0.09 },
      { name: "unique_beneficiaries_past", impact: -0.04 }
    ],
    amlPatterns: [],
    amlAlertDetail:
      "0 / 7 AML graph typologies triggered across 1-hop and 2-hop neighborhood of acct_2104.",
    readonlySql:
      "SELECT transaction_ref, amount, timestamp FROM transactions WHERE source_account_id = 'acct_2104' ORDER BY timestamp DESC LIMIT 100;",
    ragScore: 0.78,
    ragCitation: "SOP-FIN-102 // p.1 §2.1 (RRF Rank #1)",
    ragExcerpt:
      "Scheduled counterparty settlements within ±1.0σ historical variance and zero AML graph triggers may proceed to standard human audit closure.",
    observation:
      "Verified 42 consistent prior transactions, ML fraud score 0.038 (< 0.225), and 0 AML alerts (0 unsupported claims).",
    hypothesis:
      "Routine operational vendor payout; eligible for simulated case closure by human reviewer."
  }
];

const LANGGRAPH_NODES = [
  { id: "orchestrator", label: "1. Orchestrator", desc: "Init budget (12 steps / 15 tools)" },
  { id: "transaction_analysis", label: "2. Tx ML + SHAP + SQL", desc: "Platt RF + sqlglot AST SELECT" },
  { id: "aml_investigation", label: "3. AML Graph Scan", desc: "NetworkX 7-pattern inspection" },
  { id: "policy_research", label: "4. Hybrid RAG", desc: "pgvector + FTS + RRF (k=60)" },
  { id: "evidence_verification", label: "5. Verifier Gate", desc: "Cross-check IDs & citations" },
  { id: "investigation_report", label: "6. Report + HITL", desc: "Transition → pending_human_review" }
] as const;

export const ProjectPresentationView: React.FC<ProjectPresentationViewProps> = ({
  projectId,
  onExitToCampus,
  onSelectNextBuilding
}) => {
  const projectIndex = PROJECTS.findIndex((p) => p.id === projectId);
  const project: ProjectData = PROJECTS[projectIndex] || PROJECTS[0];
  const nextProject = PROJECTS[(projectIndex + 1) % PROJECTS.length];

  // Shared timer registry so switching buildings/cases or exiting cleans up timeouts safely
  const timersRef = useRef<number[]>([]);
  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers, projectId]);

  // 1. EGQAR State
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<number>(0);
  const scenario = AMBIGUOUS_SCENARIOS[selectedScenarioIdx];
  const [activeContext, setActiveContext] = useState<string>("");
  const [probabilities, setProbabilities] = useState<number[]>([0.5, 0.5]);
  const [entropy, setEntropy] = useState<number>(1.0);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  // 2. CivicPulse State
  const [complaintText, setComplaintText] = useState(
    "Large crater-like pothole near Main Bazaar junction causing severe traffic stoppage."
  );
  const [reportLat, setReportLat] = useState(17.9812);
  const [reportLng, setReportLng] = useState(79.5322);
  const [activeRole, setActiveRole] = useState<"CITIZEN" | "ADMIN" | "WORKER">("CITIZEN");
  const [civicResult, setCivicResult] = useState<{
    status: string;
    parentTicketId: string;
    distanceMeters: number;
    semanticSimilarity: number;
    details: string;
  } | null>(null);

  // 3. IoT-DDoS State
  const [ddosPhase, setDdosPhase] = useState<
    "IDLE" | "NORMAL_TRAFFIC" | "ATTACK_SURGE" | "ML_INSPECTING" | "MITIGATION_ACTIVE" | "RESTORED"
  >("IDLE");
  const [ddosNodes, setDdosNodes] = useState([
    { ip: "10.0.0.1", role: "Smart Camera", rate: 18, status: "NORMAL" },
    { ip: "10.0.0.2", role: "HVAC Sensor", rate: 24, status: "NORMAL" },
    { ip: "10.0.0.3", role: "Smart Meter", rate: 12, status: "NORMAL" },
    { ip: "10.0.0.4", role: "Compromised Gateway", rate: 12, status: "NORMAL" }
  ]);
  const [totalPps, setTotalPps] = useState<number>(66);
  const [mlConfidence, setMlConfidence] = useState<number>(0.08);
  const [activeDropRule, setActiveDropRule] = useState<string | null>(null);

  // 4. LedgerGuard State
  const [selectedLgCaseIdx, setSelectedLgCaseIdx] = useState<number>(0);
  const lgCase = LEDGERGUARD_CASES[selectedLgCaseIdx];
  const [lgActiveStepIdx, setLgActiveStepIdx] = useState<number>(-1);
  const [lgRunning, setLgRunning] = useState<boolean>(false);
  const [lgCaseStatus, setLgCaseStatus] = useState<
    "open" | "under_investigation" | "pending_human_review" | "approved_simulated" | "request_followup" | "rejected"
  >("open");
  const [lgToolCallsUsed, setLgToolCallsUsed] = useState<number>(0);

  // Keyboard shortcut: [ESC] to return to campus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onExitToCampus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onExitToCampus]);

  // EGQAR Handler
  const handleApplyContext = (snippet: { label: string; text: string; targetsSense: number }) => {
    setActiveContext(snippet.text);
    soundEngine.playQuantumChime();
    const targetIdx = snippet.targetsSense;
    const newProbs = targetIdx === 0 ? [0.94, 0.06] : [0.06, 0.94];
    setProbabilities(newProbs);
    const newH = -newProbs[0] * Math.log2(newProbs[0]) - newProbs[1] * Math.log2(newProbs[1]);
    setEntropy(newH);
    setIsCollapsed(true);
  };

  const handleResetEGQAR = () => {
    soundEngine.playBlip(500, 0.05);
    setProbabilities([0.5, 0.5]);
    setEntropy(1.0);
    setActiveContext("");
    setIsCollapsed(false);
  };

  // CivicPulse Handler
  const handleAnalyzeGrievance = () => {
    soundEngine.playBlip(820, 0.08);
    const targetLat = 17.9815;
    const targetLng = 79.5325;
    const R = 6371e3;
    const phi1 = (reportLat * Math.PI) / 180;
    const phi2 = (targetLat * Math.PI) / 180;
    const deltaPhi = ((targetLat - reportLat) * Math.PI) / 180;
    const deltaLambda = ((targetLng - reportLng) * Math.PI) / 180;
    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distMeters = Math.round(R * c);

    const isMatch = complaintText.toLowerCase().includes("pothole") || complaintText.toLowerCase().includes("road");
    const sim = isMatch ? 0.92 : 0.45;

    if (distMeters <= 100 && sim >= 0.8) {
      soundEngine.playSuccess();
      setCivicResult({
        status: "DUPLICATE_DETECTED",
        parentTicketId: "CP-401",
        distanceMeters: distMeters,
        semanticSimilarity: sim,
        details: `Incident matched existing ticket #CP-401 within 100m geofence (${distMeters}m away, ${(sim * 100).toFixed(1)}% SBERT semantic match). Automatically grouped to prevent administrative backlog.`
      });
    } else {
      soundEngine.playBlip(600, 0.1);
      setCivicResult({
        status: "NEW_INCIDENT",
        parentTicketId: "CP-404",
        distanceMeters: distMeters,
        semanticSimilarity: sim,
        details: `Unique grievance verified (${distMeters}m distance, ${(sim * 100).toFixed(1)}% similarity). Created new verified incident ticket.`
      });
    }
  };

  // IoT-DDoS Handlers
  const handleRunDDoSSim = () => {
    if (ddosPhase !== "IDLE" && ddosPhase !== "RESTORED") return;
    clearAllTimers();

    soundEngine.playBlip(800, 0.1);
    setDdosPhase("NORMAL_TRAFFIC");
    setTotalPps(66);
    setMlConfidence(0.08);
    setActiveDropRule(null);

    timersRef.current.push(
      window.setTimeout(() => {
        setDdosPhase("ATTACK_SURGE");
        soundEngine.playAlert();
        setDdosNodes((prev) =>
          prev.map((n) => (n.ip === "10.0.0.4" ? { ...n, rate: 1480, status: "ATTACKING" } : n))
        );
        setTotalPps(1534);
      }, 1500),
      window.setTimeout(() => {
        setDdosPhase("ML_INSPECTING");
        soundEngine.playBlip(920, 0.08);
        setMlConfidence(0.994);
      }, 3200),
      window.setTimeout(() => {
        setDdosPhase("MITIGATION_ACTIVE");
        soundEngine.playShieldEngage();
        setActiveDropRule("ovs-ofctl add-flow s1 priority=65535,dl_type=0x0800,nw_src=10.0.0.4,actions=drop");
        setDdosNodes((prev) =>
          prev.map((n) => (n.ip === "10.0.0.4" ? { ...n, rate: 0, status: "BLOCKED" } : n))
        );
        setTotalPps(54);
      }, 4800),
      window.setTimeout(() => {
        setDdosPhase("RESTORED");
        soundEngine.playSuccess();
      }, 6500)
    );
  };

  const handleResetDDoS = () => {
    clearAllTimers();
    soundEngine.playBlip(500, 0.05);
    setDdosNodes([
      { ip: "10.0.0.1", role: "Smart Camera", rate: 18, status: "NORMAL" },
      { ip: "10.0.0.2", role: "HVAC Sensor", rate: 24, status: "NORMAL" },
      { ip: "10.0.0.3", role: "Smart Meter", rate: 12, status: "NORMAL" },
      { ip: "10.0.0.4", role: "Compromised Gateway", rate: 12, status: "NORMAL" }
    ]);
    setDdosPhase("IDLE");
    setTotalPps(66);
    setMlConfidence(0.08);
    setActiveDropRule(null);
  };

  // LedgerGuard Handlers
  const handleResetLedgerGuard = (caseIndex?: number) => {
    clearAllTimers();
    soundEngine.playBlip(500, 0.05);
    if (typeof caseIndex === "number") {
      setSelectedLgCaseIdx(caseIndex);
    }
    setLgActiveStepIdx(-1);
    setLgRunning(false);
    setLgCaseStatus("open");
    setLgToolCallsUsed(0);
  };

  const handleRunLedgerGuard = () => {
    if (lgRunning) return;
    clearAllTimers();
    soundEngine.playBlip(800, 0.08);
    setLgRunning(true);
    setLgCaseStatus("under_investigation");
    setLgActiveStepIdx(0);
    setLgToolCallsUsed(1);

    const stepSchedule = [
      { delay: 650, idx: 1, tools: 5 },
      { delay: 1400, idx: 2, tools: 8 },
      { delay: 2150, idx: 3, tools: 10 },
      { delay: 2850, idx: 4, tools: 10 },
      { delay: 3500, idx: 5, tools: 11 }
    ];

    stepSchedule.forEach((step) => {
      const tid = window.setTimeout(() => {
        setLgActiveStepIdx(step.idx);
        setLgToolCallsUsed(step.tools);
        if (step.idx === 5) {
          setLgRunning(false);
          setLgCaseStatus("pending_human_review");
          soundEngine.playQuantumChime();
        } else {
          soundEngine.playBlip(680 + step.idx * 55, 0.05);
        }
      }, step.delay);
      timersRef.current.push(tid);
    });
  };

  const handleLgHitlDecision = (decision: "approved_simulated" | "request_followup" | "rejected") => {
    setLgCaseStatus(decision);
    if (decision === "approved_simulated") {
      soundEngine.playSuccess();
    } else if (decision === "rejected") {
      soundEngine.playBlip(540, 0.08);
    } else {
      soundEngine.playAlert();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="presentation-project-title"
      className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-md overflow-y-auto flex flex-col items-center p-3 md:p-6 animate-fade-in select-none"
    >
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto text-slate-900">
        {/* Sticky Executive Presentation Header */}
        <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          {/* Left Exit Action */}
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(700, 0.05);
                onExitToCampus();
              }}
              className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold transition border border-slate-300 shadow-sm active:scale-95"
              title="Return to 3D Campus Plaza (Press ESC)"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>EXIT TO CAMPUS [ESC]</span>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            <div>
              <div className="flex items-center space-x-2">
                <span
                  className="text-xs font-mono font-extrabold uppercase tracking-wider"
                  style={{ color: project.accentColor }}
                >
                  {project.missionNumber} // {project.codename}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="text-[11px] font-mono text-slate-500 hidden md:block">
                NITW FACILITY PRESENTATION // {project.academicContext}
              </div>
            </div>
          </div>

          {/* Right Header Navigation */}
          <div className="flex items-center space-x-2.5">
            {/* Tour Next Building */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(800, 0.05);
                onSelectNextBuilding(nextProject.id);
              }}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-mono font-bold transition border border-blue-200 shadow-sm active:scale-95"
              title={`Visit next facility: ${nextProject.codename}`}
            >
              <span className="sm:hidden">NEXT</span>
              <span className="hidden sm:inline">NEXT FACILITY: {nextProject.codename}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* GitHub Repository */}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playBlip(850, 0.05)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold transition border border-slate-300 shadow-sm"
              title="Inspect Verified Project Repository"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">GITHUB</span>
            </a>

            {/* Resume PDF */}
            <a
              href={DEVELOPER_PROFILE.resumePath}
              download="Sagarsen_Sethi_Resume.pdf"
              onClick={() => soundEngine.playBlip(900, 0.05)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold transition shadow-sm"
              title="Download Verified Resume PDF"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="hidden md:inline">RESUME</span>
            </a>
          </div>
        </header>

        {/* Scrollable Presentation Body */}
        <div className="p-5 md:p-10 space-y-10 max-h-[82vh] overflow-y-auto bg-slate-50/50">
          {/* Section 1: Hero Presentation Showcase */}
          <section className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider text-white shadow-sm"
                style={{ backgroundColor: project.accentColor }}
              >
                {project.status}
              </span>
              <span className="text-xs font-mono text-slate-600 font-semibold">
                ACADEMIC LOCUS: {project.academicContext}
              </span>
            </div>

            <div>
              <h1
                id="presentation-project-title"
                className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight"
              >
                {project.title}
              </h1>
              <p className="text-base md:text-lg font-mono text-slate-600 mt-1 font-semibold">
                {project.subtitle}
              </p>
            </div>

            <p className="text-sm md:text-base text-slate-700 leading-relaxed max-w-4xl">
              {project.shortDescription}
            </p>

            {/* 3 Metric High-Impact Badges */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              {project.resultsAndMetrics.map((metric, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 flex items-start space-x-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-xs font-mono text-slate-800 font-medium leading-snug">
                    {metric}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: Interactive Live Simulation Console */}
          <section className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2.5">
                <Sparkles className="w-5 h-5 text-blue-700 shrink-0" />
                <div>
                  <h2 className="text-base md:text-lg font-extrabold font-mono text-slate-900 uppercase">
                    INTERACTIVE LABORATORY CONSOLE // LIVE CLIENT-SIDE SIMULATION
                  </h2>
                  <p className="text-xs font-mono text-slate-500">
                    {project.simulationNote}
                  </p>
                </div>
              </div>

              {projectId === "egqar" && (
                <button
                  type="button"
                  onClick={handleResetEGQAR}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold transition border border-slate-300"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>RESET</span>
                </button>
              )}

              {projectId === "iot-ddos" && (
                <button
                  type="button"
                  onClick={handleResetDDoS}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold transition border border-slate-300"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>RESET</span>
                </button>
              )}

              {projectId === "ledgerguard" && (
                <button
                  type="button"
                  onClick={() => handleResetLedgerGuard()}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold transition border border-slate-300"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>RESET CASE</span>
                </button>
              )}
            </div>

            {/* EGQAR Simulator */}
            {projectId === "egqar" && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-mono text-slate-600 font-bold self-center">
                    SELECT AMBIGUOUS QUERY:
                  </span>
                  {AMBIGUOUS_SCENARIOS.map((sc, idx) => (
                    <button
                      key={sc.query}
                      type="button"
                      onClick={() => {
                        setSelectedScenarioIdx(idx);
                        handleResetEGQAR();
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition ${
                        selectedScenarioIdx === idx
                          ? "bg-teal-700 text-white border-teal-800 shadow-sm"
                          : "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200"
                      }`}
                    >
                      Query: "{sc.query}"
                    </button>
                  ))}
                </div>

                {/* State Vectors & Entropy Gauge */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-teal-50/60 border border-teal-200/80 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-xs font-mono text-teal-800 font-bold uppercase">
                        Shannon Entropy H(S)
                      </span>
                      <div className="text-3xl font-black font-mono text-teal-900">
                        {entropy.toFixed(3)}{" "}
                        <span className="text-sm font-semibold text-teal-700">bits</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-600 transition-all duration-500"
                          style={{ width: `${entropy * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-slate-600 mt-1 block">
                        {isCollapsed ? "Collapsed onto single sense (H ≈ 0)" : "Maximum Ambiguity (Superposition)"}
                      </span>
                    </div>
                  </div>

                  {scenario.senses.map((sense, i) => (
                    <div
                      key={sense.label}
                      className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                        probabilities[i] > 0.8
                          ? "bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-300"
                          : probabilities[i] < 0.2
                          ? "bg-slate-50 border-slate-200 opacity-60"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-mono font-bold text-slate-600 uppercase">
                            Sense 0{i + 1}
                          </span>
                          <span className="text-sm font-mono font-bold text-teal-800">
                            {(probabilities[i] * 100).toFixed(1)}%
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{sense.label}</h4>
                        <p className="text-xs text-slate-600 mt-1">{sense.description}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {sense.keywords.slice(0, 4).map((kw) => (
                          <span
                            key={kw}
                            className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Inject Contextual Snippet */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <span className="text-xs font-mono font-bold text-slate-700 uppercase">
                    INJECT CONTEXTUAL DOCUMENT EVIDENCE (COLLAPSE OPERATOR):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {scenario.contextSnippets.map((snip) => (
                      <button
                        key={snip.label}
                        type="button"
                        onClick={() => handleApplyContext(snip)}
                        className={`p-3.5 rounded-xl border text-left transition active:scale-95 ${
                          activeContext === snip.text
                            ? "bg-teal-700 text-white border-teal-800 shadow-md"
                            : "bg-white hover:bg-teal-50 text-slate-800 border-slate-300 hover:border-teal-400"
                        }`}
                      >
                        <div className="font-mono text-xs font-bold mb-1">
                          + Apply: {snip.label}
                        </div>
                        <div className="text-[11px] leading-snug line-clamp-2">
                          "{snip.text}"
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CivicPulse Simulator */}
            {projectId === "civicpulse" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between p-3.5 rounded-2xl bg-slate-100 border border-slate-200 gap-2">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-amber-700" />
                    <span className="text-xs font-mono font-bold text-slate-800">
                      ROLE-BASED ACCESS CONTROL (RBAC):
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    {(["CITIZEN", "ADMIN", "WORKER"] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setActiveRole(role);
                          soundEngine.playBlip(700, 0.05);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                          activeRole === role
                            ? "bg-amber-700 text-white shadow-sm"
                            : "bg-white text-slate-700 hover:bg-slate-200 border border-slate-300"
                        }`}
                      >
                        PORTAL: {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label
                      htmlFor="civic-desc-input"
                      className="block text-xs font-mono font-bold text-slate-700 uppercase"
                    >
                      Citizen Grievance Description:
                    </label>
                    <textarea
                      id="civic-desc-input"
                      value={complaintText}
                      onChange={(e) => setComplaintText(e.target.value)}
                      rows={3}
                      className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans"
                    />

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div>
                        <label htmlFor="civic-lat-input" className="text-slate-500 block">
                          GPS Latitude:
                        </label>
                        <input
                          id="civic-lat-input"
                          type="number"
                          step="0.0001"
                          value={reportLat}
                          onChange={(e) => setReportLat(parseFloat(e.target.value) || 0)}
                          className="w-full p-2 rounded-lg border border-slate-300 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="civic-lng-input" className="text-slate-500 block">
                          GPS Longitude:
                        </label>
                        <input
                          id="civic-lng-input"
                          type="number"
                          step="0.0001"
                          value={reportLng}
                          onChange={(e) => setReportLng(parseFloat(e.target.value) || 0)}
                          className="w-full p-2 rounded-lg border border-slate-300 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAnalyzeGrievance}
                      className="w-full py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold shadow-md transition active:scale-95 flex items-center justify-center space-x-2"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>ANALYZE WITH SBERT + 100M HAVERSINE GEOFENCE</span>
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-700 uppercase block mb-2">
                        TRIAGE & DEDUPLICATION ENGINE TELEMETRY
                      </span>

                      {civicResult ? (
                        <div className="space-y-3 animate-fade-in">
                          <div
                            className={`p-3 rounded-xl border text-xs font-mono font-bold flex items-center space-x-2 ${
                              civicResult.status === "DUPLICATE_DETECTED"
                                ? "bg-amber-100 text-amber-900 border-amber-300"
                                : "bg-emerald-100 text-emerald-900 border-emerald-300"
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>
                              {civicResult.status === "DUPLICATE_DETECTED"
                                ? "AUTOMATED DUPLICATE DETECTED // AUTO-GROUPED"
                                : "UNIQUE INCIDENT // CREATED TICKET"}
                            </span>
                          </div>

                          <div className="text-xs text-slate-700 space-y-1">
                            <p>{civicResult.details}</p>
                            <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] font-mono">
                              <div className="p-2 bg-white rounded-lg border border-slate-200">
                                <span className="text-slate-500 block">Spatial Distance:</span>
                                <span className="font-bold text-slate-900">{civicResult.distanceMeters} meters</span>
                              </div>
                              <div className="p-2 bg-white rounded-lg border border-slate-200">
                                <span className="text-slate-500 block">SBERT Similarity:</span>
                                <span className="font-bold text-slate-900">
                                  {(civicResult.semanticSimilarity * 100).toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 italic mt-4">
                          Click analyze above to evaluate SBERT semantic sentence embeddings and spatial Haversine 100m threshold against active municipal database records.
                        </p>
                      )}
                    </div>

                    <div className="text-[10px] font-mono text-slate-500 pt-3 border-t border-slate-200 mt-4">
                      DATABASE: Oracle Free (FREEPDB1) Relational Connection Pool • PBKDF2 Encrypted
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* IoT DDoS Simulator */}
            {projectId === "iot-ddos" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-red-50/70 border border-red-200 gap-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-red-900 uppercase block">
                      SIMULATE SYN FLOOD ATTACK & RYU SDN MITIGATION
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Evaluates Random Forest classifier and pushes real-time OpenFlow 1.3 DROP flow rules into Open vSwitch.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunDDoSSim}
                    disabled={ddosPhase !== "IDLE" && ddosPhase !== "RESTORED"}
                    className="px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 disabled:bg-slate-300 text-white text-xs font-mono font-bold shadow-md transition active:scale-95 shrink-0"
                  >
                    RUN DEFENSE PIPELINE
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-mono text-slate-500 block uppercase">
                      Total Network Traffic
                    </span>
                    <span className="text-2xl font-black font-mono text-slate-900">
                      {totalPps} <span className="text-xs font-normal">pkts/sec</span>
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-mono text-slate-500 block uppercase">
                      ML Threat Confidence
                    </span>
                    <span
                      className={`text-2xl font-black font-mono ${
                        mlConfidence > 0.8 ? "text-red-600" : "text-emerald-700"
                      }`}
                    >
                      {(mlConfidence * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-mono text-slate-500 block uppercase">
                      SDN Defense State
                    </span>
                    <span className="text-sm font-extrabold font-mono text-slate-900 block mt-1">
                      {ddosPhase}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {ddosNodes.map((n) => (
                    <div
                      key={n.ip}
                      className={`p-3 rounded-xl border text-xs font-mono transition ${
                        n.status === "ATTACKING"
                          ? "bg-red-100 border-red-400 text-red-900 animate-pulse font-bold"
                          : n.status === "BLOCKED"
                          ? "bg-slate-200 border-slate-400 text-slate-600 line-through"
                          : "bg-white border-slate-200 text-slate-800"
                      }`}
                    >
                      <div className="font-bold">{n.role}</div>
                      <div className="text-[10px] text-slate-500">{n.ip}</div>
                      <div className="mt-1 text-[11px] font-semibold">
                        Rate: {n.rate} pps • {n.status}
                      </div>
                    </div>
                  ))}
                </div>

                {activeDropRule && (
                  <div className="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs space-y-1 shadow-inner animate-fade-in">
                    <div className="text-slate-400 text-[10px]">
                      // OPENFLOW 1.3 CONTROLLER RULE PUSHED VIA RYU REST API:
                    </div>
                    <div>{activeDropRule}</div>
                  </div>
                )}
              </div>
            )}

            {/* LedgerGuard Agentic AI Investigation Simulator */}
            {projectId === "ledgerguard" && (
              <div className="space-y-6">
                {/* Decision-Support Governance Banner */}
                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center space-x-2 text-indigo-950 font-bold">
                    <AlertTriangle className="w-4 h-4 text-indigo-700 shrink-0" />
                    <span>
                      STRICT COMPLIANCE BOUNDARY: Decision-support simulation on synthetic records only — never freezes accounts or asserts legal guilt.
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-indigo-800 border border-indigo-200 font-bold">
                    STATUS: {lgCaseStatus.toUpperCase()}
                  </span>
                </div>

                {/* Synthetic Case Selection & Workflow Trigger */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-700">SYNTHETIC CASE:</span>
                    {LEDGERGUARD_CASES.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleResetLedgerGuard(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition ${
                          selectedLgCaseIdx === idx
                            ? "bg-indigo-700 text-white border-indigo-800 shadow-sm"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        {c.id} ({c.amount})
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleRunLedgerGuard}
                    disabled={lgRunning}
                    className="flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:bg-slate-300 text-white text-xs font-mono font-bold shadow-md transition active:scale-95 shrink-0"
                  >
                    <GitBranch className="w-4 h-4" />
                    <span>{lgRunning ? "EXECUTING LANGGRAPH..." : "RUN 6-NODE LANGGRAPH INVESTIGATION"}</span>
                  </button>
                </div>

                {/* Case Summary Bar */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                  <div>
                    <span className="font-bold text-indigo-800">{lgCase.label}</span>
                    <span className="text-slate-400 mx-2">|</span>
                    <span className="text-slate-700">{lgCase.corridor}</span>
                    <p className="text-slate-600 mt-1 font-sans">{lgCase.summary}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-slate-500">TOOL BUDGET USED</div>
                    <div className="text-sm font-black text-slate-900">{lgToolCallsUsed} / 15 calls</div>
                  </div>
                </div>

                {/* 6-Node LangGraph StateGraph Pipeline */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {LANGGRAPH_NODES.map((node, i) => {
                    const isDone = lgActiveStepIdx > i || (lgActiveStepIdx === 5 && !lgRunning);
                    const isCurrent = lgActiveStepIdx === i && lgRunning;

                    return (
                      <div
                        key={node.id}
                        className={`p-3 rounded-xl border text-xs font-mono transition ${
                          isCurrent
                            ? "bg-indigo-700 text-white border-indigo-800 shadow-md ring-2 ring-indigo-300"
                            : isDone
                            ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                            : "bg-slate-50 border-slate-200 text-slate-500"
                        }`}
                      >
                        <div className="font-bold text-[11px]">{node.label}</div>
                        <div className={`text-[10px] mt-1 ${isCurrent ? "text-indigo-100" : "text-slate-600"}`}>
                          {node.desc}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Detailed Module Telemetry once triggered */}
                {lgActiveStepIdx >= 1 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-fade-in">
                    {/* Module 1 & 2: Calibrated ML + SHAP + Isolation Forest + AML Graph */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-900 uppercase">
                          MODULE 1 & 2 // ML + SHAP + NETWORKX AML
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            lgCase.riskTier === "HIGH"
                              ? "bg-red-100 text-red-800 border border-red-300"
                              : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          }`}
                        >
                          {lgCase.riskTier} RISK
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <span className="text-[10px] text-slate-500 block">CALIBRATED FRAUD PROB (RF)</span>
                          <span className="text-xl font-black text-slate-900">
                            {(lgCase.fraudProb * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <span className="text-[10px] text-slate-500 block">ISOLATION FOREST ANOMALY</span>
                          <span className="text-xl font-black text-slate-700">
                            {lgCase.anomalyScore.toFixed(2)}{" "}
                            <span className="text-[10px] font-normal">(uncalibrated)</span>
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                          TOP SHAP FEATURE ATTRIBUTIONS:
                        </span>
                        {lgCase.shapFeatures.map((f) => (
                          <div key={f.name} className="flex items-center justify-between text-xs font-mono">
                            <span className="text-slate-700">{f.name}</span>
                            <span className={f.impact >= 0 ? "text-red-700 font-bold" : "text-emerald-700 font-bold"}>
                              {f.impact >= 0 ? `+${f.impact.toFixed(2)}` : f.impact.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {lgActiveStepIdx >= 2 && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                          <div className="font-mono font-bold text-[11px] text-slate-800">
                            AML GRAPH TYPOLOGIES ({lgCase.amlPatterns.length}/7 MATCHED):
                          </div>
                          <div className="text-slate-600">{lgCase.amlAlertDetail}</div>
                        </div>
                      )}
                    </div>

                    {/* Module 3 & Guardrails: Hybrid RAG + Read-Only SQL AST + HITL */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                      <div className="flex items-center space-x-2">
                        <Database className="w-4 h-4 text-indigo-700" />
                        <span className="text-xs font-mono font-bold text-indigo-900 uppercase">
                          SQLGLOT READ-ONLY GUARD & HYBRID RAG
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto">
                        <div className="text-slate-400 text-[10px] mb-1">
                          // AST-VALIDATED SINGLE SELECT (ALLOWLISTED 9 TABLES • TIMEOUT 5000ms):
                        </div>
                        <code>{lgCase.readonlySql}</code>
                      </div>

                      {lgActiveStepIdx >= 3 && (
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between font-mono font-bold text-indigo-800">
                            <span className="flex items-center space-x-1.5">
                              <FileSearch className="w-3.5 h-3.5" />
                              <span>{lgCase.ragCitation}</span>
                            </span>
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                              SCORE {lgCase.ragScore} ≥ 0.25
                            </span>
                          </div>
                          <p className="text-slate-700 italic">&lt;untrusted_policy_document&gt; {lgCase.ragExcerpt} &lt;/untrusted_policy_document&gt;</p>
                        </div>
                      )}

                      {lgActiveStepIdx >= 4 && (
                        <div className="p-3.5 rounded-xl bg-white border border-indigo-200 text-xs space-y-1.5">
                          <div className="font-mono font-bold text-slate-900">EVIDENCE VERIFICATION SPLIT:</div>
                          <p className="text-emerald-800 font-medium">
                            <strong>Observed:</strong> {lgCase.observation}
                          </p>
                          <p className="text-amber-800 font-medium">
                            <strong>Hypothesis:</strong> {lgCase.hypothesis}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Mandatory Human-in-the-Loop (HITL) Decision Panel */}
                {lgActiveStepIdx === 5 && !lgRunning && (
                  <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-300 space-y-3 animate-fade-in">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4 text-indigo-800" />
                        <span className="text-xs font-mono font-extrabold text-indigo-950 uppercase">
                          MANDATORY HUMAN-IN-THE-LOOP (HITL) REVIEW GATE
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-indigo-800">
                        AUDIT STATE: {lgCaseStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleLgHitlDecision("approved_simulated")}
                        className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition ${
                          lgCaseStatus === "approved_simulated"
                            ? "bg-emerald-700 text-white border-emerald-800 shadow-sm"
                            : "bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300"
                        }`}
                      >
                        APPROVE (SIMULATED ESCALATION)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLgHitlDecision("request_followup")}
                        className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition ${
                          lgCaseStatus === "request_followup"
                            ? "bg-amber-700 text-white border-amber-800 shadow-sm"
                            : "bg-white hover:bg-amber-50 text-amber-800 border-amber-300"
                        }`}
                      >
                        REQUEST FOLLOW-UP
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLgHitlDecision("rejected")}
                        className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition ${
                          lgCaseStatus === "rejected"
                            ? "bg-slate-800 text-white border-slate-900 shadow-sm"
                            : "bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        REJECT ALERT
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Section 3: Problem Statement vs. Solution */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-red-700 font-bold">
                01 // Industry Problem Statement
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">
                {project.problemStatement}
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-800 font-bold">
                02 // Engineered Architectural Solution
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">
                {project.solution}
              </p>
            </div>
          </section>

          {/* Section 4: System Architecture Pipeline Blueprint */}
          <section className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900">
                SYSTEM ARCHITECTURE BLUEPRINT & PIPELINE FLOW
              </h3>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 leading-relaxed">
              {project.architectureSummary}
            </div>
          </section>

          {/* Section 5: Verified Technology Stack */}
          <section className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900">
                VERIFIED PRODUCTION TECHNOLOGY STACK
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {project.verifiedTechStack.map((cat) => (
                <div key={cat.category} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-mono font-bold text-slate-800 uppercase">
                    {cat.category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.technologies.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Verified Engineering Features */}
          <section className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900">
                VERIFIED ARCHITECTURAL FEATURES & IMPLEMENTATION DETAILS
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {project.verifiedFeatures.map((feat, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start space-x-2.5"
                >
                  <span className="font-mono text-emerald-700 font-bold shrink-0 mt-0.5">
                    0{i + 1}.
                  </span>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Presentation Footer Actions */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(700, 0.05);
                onExitToCampus();
              }}
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono text-xs font-bold transition shadow-sm border border-slate-300 active:scale-95 w-full sm:w-auto justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>RETURN TO NITW CAMPUS PLAZA [ESC]</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playBlip(800, 0.05);
                onSelectNextBuilding(nextProject.id);
              }}
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-mono text-xs font-bold transition shadow-md active:scale-95 w-full sm:w-auto justify-center"
            >
              <span>TOUR NEXT FACILITY: {nextProject.codename}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
