import { useState, useEffect, useRef, useCallback, type MouseEvent } from "react";
import {
  X,
  ArrowRight,
  ExternalLink,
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
  Database,
  Camera
} from "lucide-react";
import { PROJECTS, type ProjectData } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface ProjectLabModalProps {
  projectId: string | null;
  onClose: () => void;
  onSelectProject: (nextProjectId: string) => void;
}

// Scenarios for EGQAR simulator
const AMBIGUOUS_SCENARIOS = [
  {
    query: "Python",
    senses: [
      {
        label: "Programming Language",
        description: "High-level interpreted object-oriented software development language.",
        keywords: ["compiler", "syntax", "code", "pip", "function", "interpreter", "runtime"]
      },
      {
        label: "Reptile (Serpentes)",
        description: "Non-venomous constrictor snake family native to tropics.",
        keywords: ["snake", "scales", "terrarium", "jungle", "species", "predator", "reptile"]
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
        keywords: ["silicon", "macbook", "ios", "iphone", "nasdaq", "cupertino", "developer"]
      },
      {
        label: "Pomaceous Fruit",
        description: "Edible fruit produced by the Malus domestica tree.",
        keywords: ["orchard", "harvest", "cider", "nutrition", "crisp", "tree", "fiber"]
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
        description: "Licensed institution authorized to receive deposits and settle ledgers.",
        keywords: ["ledger", "credit", "interest", "deposit", "treasury", "capital", "settlement"]
      },
      {
        label: "River Embankment",
        description: "Sloping land bordering a natural flowing body of water.",
        keywords: ["sediment", "erosion", "riparian", "shore", "riverbed", "waterway", "drainage"]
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
  { id: "investigation_report", label: "6. Report + HITL", desc: "Route → pending_human_review" }
] as const;

interface CivicIncident {
  id: string;
  category: string;
  title: string;
  lat: number;
  lng: number;
  status: "DISPATCHED" | "RESOLVED" | "SUBMITTED";
  upvotes: number;
  hasPhotoProof: boolean;
}

const INITIAL_CIVIC_INCIDENTS: CivicIncident[] = [
  {
    id: "CP-401",
    category: "Road Infrastructure",
    title: "Deep crater pothole near Main Bazaar junction",
    lat: 17.9815,
    lng: 79.5325,
    status: "DISPATCHED",
    upvotes: 4,
    hasPhotoProof: false
  },
  {
    id: "CP-402",
    category: "Water Supply",
    title: "Pipeline leakage along Ward 12 feeder lane",
    lat: 17.9852,
    lng: 79.5378,
    status: "RESOLVED",
    upvotes: 7,
    hasPhotoProof: true
  }
];

interface DDoSNode {
  ip: string;
  role: string;
  rate: number;
  status: "NORMAL" | "ATTACKING" | "BLOCKED";
}

const INITIAL_DDOS_NODES: DDoSNode[] = [
  { ip: "10.0.0.1", role: "Smart Camera", rate: 18, status: "NORMAL" },
  { ip: "10.0.0.2", role: "HVAC Sensor", rate: 24, status: "NORMAL" },
  { ip: "10.0.0.3", role: "Smart Meter", rate: 12, status: "NORMAL" },
  { ip: "10.0.0.4", role: "Compromised Gateway", rate: 12, status: "NORMAL" }
];

export function ProjectLabModal({
  projectId,
  onClose,
  onSelectProject
}: ProjectLabModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const timersRef = useRef<number[]>([]);

  // EGQAR State
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);
  const scenario = AMBIGUOUS_SCENARIOS[selectedScenarioIdx];
  const [activeContext, setActiveContext] = useState("");
  const [probabilities, setProbabilities] = useState<number[]>([0.5, 0.5]);
  const [entropy, setEntropy] = useState<number>(1.0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // CivicPulse State (genuinely supports Citizen, Admin, Field Worker views)
  const [activeRole, setActiveRole] = useState<"CITIZEN" | "ADMIN" | "WORKER">("CITIZEN");
  const [incidents, setIncidents] = useState<CivicIncident[]>(INITIAL_CIVIC_INCIDENTS);
  const [complaintText, setComplaintText] = useState(
    "Large crater-like pothole near Main Bazaar junction causing severe traffic stoppage."
  );
  const [reportLat, setReportLat] = useState(17.9812);
  const [reportLng, setReportLng] = useState(79.5322);
  const [civicResult, setCivicResult] = useState<{
    status: "DUPLICATE_DETECTED" | "NEW_INCIDENT";
    parentTicketId: string;
    distanceMeters: number;
    semanticSimilarity: number;
    details: string;
  } | null>(null);

  // IoT DDoS State
  const [ddosPhase, setDdosPhase] = useState<
    "IDLE" | "NORMAL_TRAFFIC" | "ATTACK_SURGE" | "ML_INSPECTING" | "MITIGATION_ACTIVE" | "RESTORED"
  >("IDLE");
  const [ddosNodes, setDdosNodes] = useState<DDoSNode[]>(INITIAL_DDOS_NODES);
  const [totalPps, setTotalPps] = useState(66);
  const [mlConfidence, setMlConfidence] = useState(0.08);
  const [activeDropRule, setActiveDropRule] = useState<string | null>(null);

  // LedgerGuard State
  const [selectedLgCaseIdx, setSelectedLgCaseIdx] = useState(0);
  const lgCase = LEDGERGUARD_CASES[selectedLgCaseIdx];
  const [lgActiveStepIdx, setLgActiveStepIdx] = useState(-1);
  const [lgRunning, setLgRunning] = useState(false);
  const [lgCaseStatus, setLgCaseStatus] = useState<
    "open" | "under_investigation" | "pending_human_review" | "approved_simulated" | "request_followup" | "rejected"
  >("open");
  const [lgToolCallsUsed, setLgToolCallsUsed] = useState(0);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    setLgRunning(false);
    setDdosPhase((prev) => (prev === "IDLE" || prev === "RESTORED" ? prev : "IDLE"));
    return () => clearAllTimers();
  }, [clearAllTimers, projectId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (projectId) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [projectId]);

  if (!projectId) {
    return (
      <dialog
        ref={dialogRef}
        onClose={onClose}
        className="hidden"
        aria-hidden="true"
      />
    );
  }

  const projectIndex = PROJECTS.findIndex((p) => p.id === projectId);
  const project: ProjectData = PROJECTS[projectIndex] || PROJECTS[0];
  const nextProject = PROJECTS[(projectIndex + 1) % PROJECTS.length];

  // Handlers
  const handleApplyContext = (snippet: { label: string; text: string; targetsSense: number }) => {
    setActiveContext(snippet.text);
    soundEngine.playQuantumChime();
    const newProbs = snippet.targetsSense === 0 ? [0.97, 0.03] : [0.03, 0.97];
    setProbabilities(newProbs);
    const newH = -newProbs[0] * Math.log2(newProbs[0]) - newProbs[1] * Math.log2(newProbs[1]);
    setEntropy(newH);
    setIsCollapsed(true);
  };

  const handleResetEGQAR = () => {
    soundEngine.playBlip(520, 0.04);
    setProbabilities([0.5, 0.5]);
    setEntropy(1.0);
    setActiveContext("");
    setIsCollapsed(false);
  };

  const handleAnalyzeGrievance = () => {
    soundEngine.playBlip(760, 0.06);
    const target = incidents[0];
    const R = 6371e3;
    const phi1 = (reportLat * Math.PI) / 180;
    const phi2 = (target.lat * Math.PI) / 180;
    const deltaPhi = ((target.lat - reportLat) * Math.PI) / 180;
    const deltaLambda = ((target.lng - reportLng) * Math.PI) / 180;
    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distMeters = Math.round(R * c);

    const lower = complaintText.toLowerCase();
    const isMatch = lower.includes("pothole") || lower.includes("crater") || lower.includes("road");
    const sim = isMatch ? 0.92 : 0.45;

    if (distMeters <= 100 && sim >= 0.8) {
      soundEngine.playSuccess();
      setCivicResult({
        status: "DUPLICATE_DETECTED",
        parentTicketId: target.id,
        distanceMeters: distMeters,
        semanticSimilarity: sim,
        details: `Matched #${target.id} within 100m Haversine geofence (${distMeters}m distance, ${(sim * 100).toFixed(1)}% SBERT match). Grouped automatically to prevent duplicate dispatch.`
      });
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === target.id ? { ...inc, upvotes: inc.upvotes + 1 } : inc))
      );
    } else {
      const newId = `CP-${400 + incidents.length + 1}`;
      setCivicResult({
        status: "NEW_INCIDENT",
        parentTicketId: newId,
        distanceMeters: distMeters,
        semanticSimilarity: sim,
        details: `Verified distinct incident (${distMeters}m distance, ${(sim * 100).toFixed(1)}% semantic similarity). Created #${newId} in Oracle state machine.`
      });
      setIncidents((prev) => [
        {
          id: newId,
          category: "Municipal Service",
          title: complaintText,
          lat: reportLat,
          lng: reportLng,
          status: "SUBMITTED",
          upvotes: 1,
          hasPhotoProof: false
        },
        ...prev
      ]);
    }
  };

  const handleDispatchTicket = (id: string) => {
    soundEngine.playBlip(700, 0.05);
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id && inc.status === "SUBMITTED" ? { ...inc, status: "DISPATCHED" } : inc))
    );
  };

  const handleResolveWithPhoto = (id: string) => {
    soundEngine.playShieldEngage();
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, status: "RESOLVED", hasPhotoProof: true } : inc))
    );
  };

  const handleRunDDoSSim = () => {
    if (ddosPhase !== "IDLE" && ddosPhase !== "RESTORED") return;
    clearAllTimers();

    soundEngine.playBlip(720, 0.06);
    setDdosNodes(INITIAL_DDOS_NODES); // Reset nodes cleanly even when restarting from RESTORED
    setDdosPhase("NORMAL_TRAFFIC");
    setTotalPps(66);
    setMlConfidence(0.08);
    setActiveDropRule(null);

    timersRef.current.push(
      window.setTimeout(() => {
        setDdosPhase("ATTACK_SURGE");
        soundEngine.playAlert();
        setDdosNodes(
          INITIAL_DDOS_NODES.map((n) =>
            n.ip === "10.0.0.4" ? { ...n, rate: 1480, status: "ATTACKING" } : n
          )
        );
        setTotalPps(1534);
      }, 1400),
      window.setTimeout(() => {
        setDdosPhase("ML_INSPECTING");
        soundEngine.playBlip(840, 0.05);
        setMlConfidence(0.994);
      }, 2900),
      window.setTimeout(() => {
        setDdosPhase("MITIGATION_ACTIVE");
        soundEngine.playShieldEngage();
        setActiveDropRule(
          "ovs-ofctl add-flow s1 priority=65535,dl_type=0x0800,nw_src=10.0.0.4,actions=drop"
        );
        setDdosNodes(
          INITIAL_DDOS_NODES.map((n) =>
            n.ip === "10.0.0.4" ? { ...n, rate: 0, status: "BLOCKED" } : n
          )
        );
        setTotalPps(54);
      }, 4300),
      window.setTimeout(() => {
        setDdosPhase("RESTORED");
        soundEngine.playSuccess();
      }, 5700)
    );
  };

  const handleResetDDoS = () => {
    clearAllTimers();
    soundEngine.playBlip(520, 0.04);
    setDdosNodes(INITIAL_DDOS_NODES);
    setDdosPhase("IDLE");
    setTotalPps(66);
    setMlConfidence(0.08);
    setActiveDropRule(null);
  };

  const handleResetLedgerGuard = (caseIndex?: number) => {
    clearAllTimers();
    soundEngine.playBlip(520, 0.04);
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
    soundEngine.playBlip(740, 0.06);
    setLgRunning(true);
    setLgCaseStatus("under_investigation");
    setLgActiveStepIdx(0);
    setLgToolCallsUsed(1);

    const schedule = [
      { delay: 600, idx: 1, tools: 5 },
      { delay: 1300, idx: 2, tools: 8 },
      { delay: 2000, idx: 3, tools: 10 },
      { delay: 2650, idx: 4, tools: 10 },
      { delay: 3250, idx: 5, tools: 11 }
    ];

    schedule.forEach((step) => {
      const tid = window.setTimeout(() => {
        setLgActiveStepIdx(step.idx);
        setLgToolCallsUsed(step.tools);
        if (step.idx === 5) {
          setLgRunning(false);
          setLgCaseStatus("pending_human_review");
          soundEngine.playQuantumChime();
        } else {
          soundEngine.playBlip(650 + step.idx * 45, 0.04);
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
      soundEngine.playBlip(520, 0.05);
    } else {
      soundEngine.playAlert();
    }
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      onClose={onClose}
      aria-labelledby="lab-modal-title"
      className="m-auto w-[min(96vw,72rem)] max-h-[90vh] rounded-3xl bg-[#091426] border border-[#C9D9F0]/18 text-[#F4F7FC] shadow-[0_32px_90px_-15px_rgba(0,0,0,0.9)] backdrop:bg-[#050914]/80 backdrop:backdrop-blur-md p-0 overflow-hidden outline-none animate-fade-in"
    >
      {/* Modal Header */}
      <header className="sticky top-0 z-20 px-5 sm:px-8 py-4 bg-[#050914]/92 backdrop-blur-xl border-b border-[#C9D9F0]/12 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: project.accentColor }}
            />
            <span
              className="font-mono text-[11px] font-semibold tracking-[0.15em] uppercase"
              style={{ color: project.accentColor }}
            >
              {project.missionNumber} // {project.codename}
            </span>
          </div>
          <h2 id="lab-modal-title" className="font-display text-lg sm:text-xl font-bold text-[#F4F7FC]">
            {project.title} — {project.academicContext}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(720, 0.04);
              onSelectProject(nextProject.id);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10243D] hover:bg-[#163152] text-[#C9D9F0] border border-[#C9D9F0]/16 font-mono text-xs transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">Next: {nextProject.title}</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F5BD67]" />
          </button>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#091426] hover:bg-[#10243D] text-[#C9D9F0] border border-[#C9D9F0]/16 font-mono text-xs transition-colors"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => {
              soundEngine.playBlip(600, 0.04);
              onClose();
            }}
            aria-label="Close project lab"
            className="p-2 rounded-xl bg-[#091426] hover:bg-[#10243D] text-[#9BA9BD] hover:text-[#F4F7FC] border border-[#C9D9F0]/16 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="p-5 sm:p-8 max-h-[calc(90vh-4.75rem)] overflow-y-auto space-y-8 bg-[#050914]/65">
        {/* Interactive Simulation Console */}
        <section className="p-5 sm:p-7 rounded-2xl midnight-panel space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9D9F0]/10 pb-4">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#F5BD67] shrink-0 mt-1" />
              <div>
                <h3 className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#F4F7FC]">
                  Interactive Simulation Console
                </h3>
                <p className="text-xs text-[#9BA9BD] mt-0.5">{project.simulationNote}</p>
              </div>
            </div>

            {projectId === "egqar" && (
              <button
                type="button"
                onClick={handleResetEGQAR}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050914] hover:bg-[#10243D] text-[#C9D9F0] border border-[#C9D9F0]/16 font-mono text-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            {projectId === "iot-ddos" && (
              <button
                type="button"
                onClick={handleResetDDoS}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050914] hover:bg-[#10243D] text-[#C9D9F0] border border-[#C9D9F0]/16 font-mono text-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            {projectId === "ledgerguard" && (
              <button
                type="button"
                onClick={() => handleResetLedgerGuard()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050914] hover:bg-[#10243D] text-[#C9D9F0] border border-[#C9D9F0]/16 font-mono text-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Case</span>
              </button>
            )}
          </div>

          {/* 1. LEDGERGUARD SIMULATOR */}
          {projectId === "ledgerguard" && (
            <div className="space-y-5">
              <div className="p-3.5 rounded-xl bg-[#10243D]/45 border border-[#F5BD67]/25 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-[#C9D9F0]">
                  <AlertTriangle className="w-4 h-4 text-[#F5BD67] shrink-0" />
                  <span>
                    Decision-support simulation on synthetic data — never freezes accounts or asserts legal guilt.
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#050914] text-[#F5BD67] border border-[#F5BD67]/30">
                  {lgCaseStatus.toUpperCase()}
                </span>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-xl bg-[#050914]/70 border border-[#C9D9F0]/12">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#9BA9BD]">SYNTHETIC CASE:</span>
                  {LEDGERGUARD_CASES.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleResetLedgerGuard(idx)}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition cursor-pointer ${
                        selectedLgCaseIdx === idx
                          ? "bg-[#F5BD67] text-[#050914] border-[#F5BD67] font-semibold"
                          : "bg-[#091426] text-[#C9D9F0] border-[#C9D9F0]/15 hover:border-[#F5BD67]/50"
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
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] disabled:bg-[#10243D] disabled:text-[#9BA9BD] text-[#050914] font-mono text-xs font-semibold transition cursor-pointer shrink-0"
                >
                  <GitBranch className="w-4 h-4" />
                  <span>{lgRunning ? "Executing LangGraph..." : "Run 6-Node LangGraph"}</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#050914]/65 border border-[#C9D9F0]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-semibold text-[#F5BD67]">{lgCase.label}</span>
                  <span className="text-[#9BA9BD] mx-2">|</span>
                  <span className="font-mono text-[#70D6FF]">{lgCase.corridor}</span>
                  <p className="text-[#9BA9BD] mt-1">{lgCase.summary}</p>
                </div>
                <div className="font-mono text-right shrink-0">
                  <div className="text-[10px] text-[#9BA9BD]">TOOL BUDGET</div>
                  <div className="text-sm font-semibold text-[#F4F7FC]">{lgToolCallsUsed} / 15 calls</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {LANGGRAPH_NODES.map((node, i) => {
                  const isDone = lgActiveStepIdx > i || (lgActiveStepIdx === 5 && !lgRunning);
                  const isCurrent = lgActiveStepIdx === i && lgRunning;
                  return (
                    <div
                      key={node.id}
                      className={`p-3 rounded-xl border font-mono text-xs transition ${
                        isCurrent
                          ? "bg-[#F5BD67]/18 border-[#F5BD67] text-[#F4F7FC]"
                          : isDone
                          ? "bg-[#10243D]/70 border-[#70D6FF]/45 text-[#F4F7FC]"
                          : "bg-[#050914]/60 border-[#C9D9F0]/10 text-[#9BA9BD]"
                      }`}
                    >
                      <div className="font-semibold text-[11px]">{node.label}</div>
                      <div className="text-[10px] text-[#9BA9BD] mt-1">{node.desc}</div>
                    </div>
                  );
                })}
              </div>

              {lgActiveStepIdx >= 1 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-fade-in">
                  <div className="p-4 rounded-xl bg-[#050914]/75 border border-[#C9D9F0]/12 space-y-4">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[#70D6FF] font-semibold">ML + SHAP + NETWORKX AML</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] ${
                          lgCase.riskTier === "HIGH"
                            ? "bg-red-500/15 text-red-300 border border-red-400/30"
                            : "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                        }`}
                      >
                        {lgCase.riskTier} RISK
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                      <div className="p-3 rounded-lg bg-[#091426] border border-[#C9D9F0]/10">
                        <span className="text-[10px] text-[#9BA9BD] block">CALIBRATED FRAUD (RF)</span>
                        <span className="text-xl font-bold text-[#F5BD67]">
                          {(lgCase.fraudProb * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-[#091426] border border-[#C9D9F0]/10">
                        <span className="text-[10px] text-[#9BA9BD] block">ISOLATION FOREST</span>
                        <span className="text-xl font-bold text-[#C9D9F0]">
                          {lgCase.anomalyScore.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 font-mono text-xs">
                      <div className="text-[10px] text-[#9BA9BD]">SHAP FEATURE ATTRIBUTIONS</div>
                      {lgCase.shapFeatures.map((f) => (
                        <div key={f.name} className="flex items-center justify-between">
                          <span className="text-[#C9D9F0]">{f.name}</span>
                          <span className={f.impact >= 0 ? "text-[#F5BD67]" : "text-[#70D6FF]"}>
                            {f.impact >= 0 ? `+${f.impact.toFixed(2)}` : f.impact.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {lgActiveStepIdx >= 2 && (
                      <div className="p-3 rounded-lg bg-[#091426] border border-[#C9D9F0]/10 text-xs space-y-1">
                        <div className="font-mono text-[11px] text-[#F5BD67]">
                          AML GRAPH ({lgCase.amlPatterns.length}/7 TYPOLOGIES)
                        </div>
                        <p className="text-[#9BA9BD]">{lgCase.amlAlertDetail}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-[#050914]/75 border border-[#C9D9F0]/12 space-y-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#70D6FF] font-semibold">
                      <Database className="w-4 h-4" />
                      <span>SQLGLOT READ-ONLY GUARD &amp; HYBRID RAG</span>
                    </div>

                    <div className="p-3 rounded-lg bg-[#050914] border border-[#C9D9F0]/12 font-mono text-[11px] text-[#70D6FF] overflow-x-auto">
                      <div className="text-[10px] text-[#9BA9BD] mb-1">
                        // Single SELECT • 9 allowlisted tables • 5s timeout
                      </div>
                      <code>{lgCase.readonlySql}</code>
                    </div>

                    {lgActiveStepIdx >= 3 && (
                      <div className="p-3 rounded-lg bg-[#091426] border border-[#C9D9F0]/12 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between font-mono text-[#F5BD67]">
                          <span className="inline-flex items-center gap-1.5">
                            <FileSearch className="w-3.5 h-3.5" />
                            <span>{lgCase.ragCitation}</span>
                          </span>
                          <span className="text-[10px] text-[#70D6FF]">
                            SCORE {lgCase.ragScore} ≥ 0.25
                          </span>
                        </div>
                        <p className="text-[#C9D9F0] italic">{lgCase.ragExcerpt}</p>
                      </div>
                    )}

                    {lgActiveStepIdx >= 4 && (
                      <div className="p-3 rounded-lg bg-[#091426] border border-[#70D6FF]/25 text-xs space-y-1.5">
                        <div className="font-mono text-[#F4F7FC]">EVIDENCE VERIFICATION SPLIT</div>
                        <p className="text-[#70D6FF]">
                          <strong>Observed:</strong> {lgCase.observation}
                        </p>
                        <p className="text-[#F5BD67]">
                          <strong>Hypothesis:</strong> {lgCase.hypothesis}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {lgActiveStepIdx === 5 && !lgRunning && (
                <div className="p-4 rounded-xl bg-[#10243D]/60 border border-[#F5BD67]/35 space-y-3 animate-fade-in">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <span className="inline-flex items-center gap-2 text-[#F5BD67] font-semibold">
                      <Shield className="w-4 h-4" />
                      <span>MANDATORY HUMAN-IN-THE-LOOP (HITL) REVIEW GATE</span>
                    </span>
                    <span className="text-[#C9D9F0]">STATE: {lgCaseStatus}</span>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleLgHitlDecision("approved_simulated")}
                      className={`px-4 py-2 rounded-lg font-mono text-xs border transition cursor-pointer ${
                        lgCaseStatus === "approved_simulated"
                          ? "bg-[#F5BD67] text-[#050914] border-[#F5BD67] font-semibold"
                          : "bg-[#091426] text-[#C9D9F0] border-[#C9D9F0]/20 hover:border-[#F5BD67]/60"
                      }`}
                    >
                      Approve (Simulated Escalation)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLgHitlDecision("request_followup")}
                      className={`px-4 py-2 rounded-lg font-mono text-xs border transition cursor-pointer ${
                        lgCaseStatus === "request_followup"
                          ? "bg-[#70D6FF] text-[#050914] border-[#70D6FF] font-semibold"
                          : "bg-[#091426] text-[#C9D9F0] border-[#C9D9F0]/20 hover:border-[#70D6FF]/60"
                      }`}
                    >
                      Request Follow-Up
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLgHitlDecision("rejected")}
                      className={`px-4 py-2 rounded-lg font-mono text-xs border transition cursor-pointer ${
                        lgCaseStatus === "rejected"
                          ? "bg-[#C9D9F0] text-[#050914] border-[#C9D9F0] font-semibold"
                          : "bg-[#091426] text-[#C9D9F0] border-[#C9D9F0]/20 hover:border-[#C9D9F0]/50"
                      }`}
                    >
                      Reject Alert
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. EGQAR SIMULATOR */}
          {projectId === "egqar" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-[#9BA9BD]">AMBIGUOUS QUERY:</span>
                {AMBIGUOUS_SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.query}
                    type="button"
                    onClick={() => {
                      setSelectedScenarioIdx(idx);
                      handleResetEGQAR();
                    }}
                    className={`px-3.5 py-1.5 rounded-lg font-mono text-xs border transition cursor-pointer ${
                      selectedScenarioIdx === idx
                        ? "bg-[#70D6FF] text-[#050914] border-[#70D6FF] font-semibold"
                        : "bg-[#050914] text-[#C9D9F0] border-[#C9D9F0]/18 hover:border-[#70D6FF]/50"
                    }`}
                  >
                    &ldquo;{sc.query}&rdquo;
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-[#050914]/75 border border-[#70D6FF]/25 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[11px] uppercase text-[#70D6FF]">
                      Shannon Entropy H(S)
                    </span>
                    <div className="font-display text-3xl font-bold text-[#F4F7FC] mt-1">
                      {entropy.toFixed(3)}{" "}
                      <span className="font-mono text-xs text-[#9BA9BD]">bits</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="w-full h-2 rounded-full bg-[#10243D] overflow-hidden">
                      <div
                        className="h-full bg-[#70D6FF] transition-all duration-500"
                        style={{ width: `${entropy * 100}%` }}
                      />
                    </div>
                    <span className="block font-mono text-[10px] text-[#9BA9BD] mt-1.5">
                      {isCollapsed
                        ? `Collapsed to single sense (${entropy.toFixed(3)} bits)`
                        : "Maximum Ambiguity (Superposition)"}
                    </span>
                  </div>
                </div>

                {scenario.senses.map((sense, i) => (
                  <div
                    key={sense.label}
                    className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                      probabilities[i] > 0.8
                        ? "bg-[#10243D]/70 border-[#F5BD67]/60"
                        : probabilities[i] < 0.2
                        ? "bg-[#050914]/50 border-[#C9D9F0]/10 opacity-55"
                        : "bg-[#050914]/75 border-[#C9D9F0]/16"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                        <span className="text-[#9BA9BD]">SENSE 0{i + 1}</span>
                        <span className="text-[#F5BD67] font-semibold">
                          {(probabilities[i] * 100).toFixed(1)}%
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-sm text-[#F4F7FC]">{sense.label}</h4>
                      <p className="text-xs text-[#9BA9BD] mt-1">{sense.description}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {sense.keywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#091426] text-[#C9D9F0] border border-[#C9D9F0]/12"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#050914]/65 border border-[#C9D9F0]/12 space-y-3">
                <div className="font-mono text-xs text-[#C9D9F0]">
                  INJECT CONTEXTUAL EVIDENCE (COLLAPSE OPERATOR)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scenario.contextSnippets.map((snip) => (
                    <button
                      key={snip.label}
                      type="button"
                      onClick={() => handleApplyContext(snip)}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        activeContext === snip.text
                          ? "bg-[#10243D] border-[#F5BD67] text-[#F4F7FC]"
                          : "bg-[#091426] border-[#C9D9F0]/14 hover:border-[#70D6FF]/50 text-[#C9D9F0]"
                      }`}
                    >
                      <div className="font-mono text-xs font-semibold text-[#F5BD67] mb-1">
                        + {snip.label}
                      </div>
                      <div className="text-xs text-[#9BA9BD]">&ldquo;{snip.text}&rdquo;</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. CIVICPULSE SIMULATOR */}
          {projectId === "civicpulse" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between p-3.5 rounded-xl bg-[#050914]/70 border border-[#C9D9F0]/12 gap-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[#C9D9F0]">
                  <Shield className="w-4 h-4 text-[#F5BD67]" />
                  <span>RBAC PORTAL VIEW:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["CITIZEN", "ADMIN", "WORKER"] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setActiveRole(role);
                        soundEngine.playBlip(680, 0.04);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition cursor-pointer ${
                        activeRole === role
                          ? "bg-[#F5BD67] text-[#050914] border-[#F5BD67] font-semibold"
                          : "bg-[#091426] text-[#C9D9F0] border-[#C9D9F0]/15 hover:border-[#F5BD67]/50"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {activeRole === "CITIZEN" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <label
                      htmlFor="civic-desc-input"
                      className="block font-mono text-xs text-[#C9D9F0]"
                    >
                      CITIZEN GRIEVANCE DESCRIPTION
                    </label>
                    <textarea
                      id="civic-desc-input"
                      value={complaintText}
                      onChange={(e) => setComplaintText(e.target.value)}
                      rows={3}
                      className="w-full p-3 rounded-xl bg-[#050914] border border-[#C9D9F0]/18 text-sm text-[#F4F7FC] focus:border-[#F5BD67] outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                      <div>
                        <label htmlFor="civic-lat-input" className="text-[#9BA9BD] block mb-1">
                          Latitude
                        </label>
                        <input
                          id="civic-lat-input"
                          type="number"
                          step="0.0001"
                          value={reportLat}
                          onChange={(e) => setReportLat(parseFloat(e.target.value) || 0)}
                          className="w-full p-2 rounded-lg bg-[#050914] border border-[#C9D9F0]/18 text-[#F4F7FC]"
                        />
                      </div>
                      <div>
                        <label htmlFor="civic-lng-input" className="text-[#9BA9BD] block mb-1">
                          Longitude
                        </label>
                        <input
                          id="civic-lng-input"
                          type="number"
                          step="0.0001"
                          value={reportLng}
                          onChange={(e) => setReportLng(parseFloat(e.target.value) || 0)}
                          className="w-full p-2 rounded-lg bg-[#050914] border border-[#C9D9F0]/18 text-[#F4F7FC]"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAnalyzeGrievance}
                      className="w-full py-2.5 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] text-[#050914] font-mono text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>Run SBERT + 100m Haversine Check</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#050914]/70 border border-[#C9D9F0]/12 flex flex-col justify-between">
                    <div className="space-y-3">
                      <span className="font-mono text-xs text-[#70D6FF] block">
                        DEDUPLICATION &amp; GEO TELEMETRY
                      </span>
                      {civicResult ? (
                        <div className="space-y-3 animate-fade-in">
                          <div
                            className={`p-3 rounded-lg border font-mono text-xs flex items-center gap-2 ${
                              civicResult.status === "DUPLICATE_DETECTED"
                                ? "bg-[#F5BD67]/12 border-[#F5BD67]/45 text-[#F5BD67]"
                                : "bg-[#70D6FF]/12 border-[#70D6FF]/45 text-[#70D6FF]"
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>
                              {civicResult.status === "DUPLICATE_DETECTED"
                                ? `DUPLICATE GROUPED → #${civicResult.parentTicketId}`
                                : `NEW TICKET CREATED → #${civicResult.parentTicketId}`}
                            </span>
                          </div>
                          <p className="text-xs text-[#C9D9F0] leading-relaxed">{civicResult.details}</p>
                          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                            <div className="p-2.5 rounded-lg bg-[#091426] border border-[#C9D9F0]/10">
                              <span className="text-[10px] text-[#9BA9BD] block">DISTANCE</span>
                              <span className="font-semibold text-[#F4F7FC]">
                                {civicResult.distanceMeters} m
                              </span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#091426] border border-[#C9D9F0]/10">
                              <span className="text-[10px] text-[#9BA9BD] block">SBERT MATCH</span>
                              <span className="font-semibold text-[#F4F7FC]">
                                {(civicResult.semanticSimilarity * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#9BA9BD]">
                          Submit a synthetic grievance on the left to compute Haversine distance against active records or switch to ADMIN / WORKER portals above.
                        </p>
                      )}
                    </div>
                    <div className="font-mono text-[10px] text-[#9BA9BD] pt-3 border-t border-[#C9D9F0]/10 mt-3">
                      Oracle Database Free (FREEPDB1) • PBKDF2 Auth • 16/16 PyTest
                    </div>
                  </div>
                </div>
              )}

              {activeRole !== "CITIZEN" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="font-mono text-xs text-[#C9D9F0]">
                    {activeRole === "ADMIN"
                      ? "ADMIN TRIAGE QUEUE — DISPATCH OPEN INCIDENTS"
                      : "FIELD WORKER DISPATCH — UPLOAD RESOLUTION PHOTO PROOF"}
                  </div>
                  <div className="space-y-2.5">
                    {incidents.map((inc) => (
                      <div
                        key={inc.id}
                        className="p-4 rounded-xl bg-[#050914]/70 border border-[#C9D9F0]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-mono">
                            <span className="text-[#F5BD67] font-semibold">{inc.id}</span>
                            <span className="text-[#C9D9F0]">{inc.category}</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#091426] text-[#70D6FF] border border-[#70D6FF]/30 text-[10px]">
                              {inc.upvotes} reports
                            </span>
                          </div>
                          <p className="text-[#9BA9BD]">{inc.title}</p>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0 font-mono">
                          <span className="px-2.5 py-1 rounded-full bg-[#10243D] text-[#C9D9F0] text-[10px]">
                            {inc.status}
                          </span>

                          {activeRole === "ADMIN" && inc.status === "SUBMITTED" && (
                            <button
                              type="button"
                              onClick={() => handleDispatchTicket(inc.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#70D6FF] text-[#050914] font-semibold text-[11px] cursor-pointer"
                            >
                              Dispatch Field Unit
                            </button>
                          )}

                          {activeRole === "WORKER" && inc.status !== "RESOLVED" && (
                            <button
                              type="button"
                              onClick={() => handleResolveWithPhoto(inc.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5BD67] text-[#050914] font-semibold text-[11px] cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Upload Photo Proof</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. IOT-DDOS SIMULATOR */}
          {projectId === "iot-ddos" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-[#050914]/75 border border-[#C9D9F0]/12 gap-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#F5BD67] block">
                    SIMULATE IOT FLOOD &amp; RYU OPENFLOW 1.3 MITIGATION
                  </span>
                  <p className="text-xs text-[#9BA9BD] mt-0.5">
                    Evaluates Random Forest flow scores and installs simulated DROP rules into Open vSwitch.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRunDDoSSim}
                  disabled={ddosPhase !== "IDLE" && ddosPhase !== "RESTORED"}
                  className="px-5 py-2.5 rounded-xl bg-[#F5BD67] hover:bg-[#f7c87e] disabled:bg-[#10243D] disabled:text-[#9BA9BD] text-[#050914] font-mono text-xs font-semibold transition cursor-pointer shrink-0"
                >
                  Run Defense Pipeline
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 font-mono">
                <div className="p-4 rounded-xl bg-[#050914]/65 border border-[#C9D9F0]/10">
                  <span className="text-[10px] text-[#9BA9BD] block">INGRESS RATE</span>
                  <span className="text-2xl font-bold text-[#F4F7FC]">
                    {totalPps} <span className="text-xs font-normal text-[#9BA9BD]">pps</span>
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#050914]/65 border border-[#C9D9F0]/10">
                  <span className="text-[10px] text-[#9BA9BD] block">RANDOM FOREST SCORE</span>
                  <span
                    className={`text-2xl font-bold ${
                      mlConfidence > 0.8 ? "text-[#F5BD67]" : "text-[#70D6FF]"
                    }`}
                  >
                    {(mlConfidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#050914]/65 border border-[#C9D9F0]/10">
                  <span className="text-[10px] text-[#9BA9BD] block">SDN STATE</span>
                  <span className="text-sm font-semibold text-[#F4F7FC] block mt-1.5">
                    {ddosPhase}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
                {ddosNodes.map((n) => (
                  <div
                    key={n.ip}
                    className={`p-3 rounded-xl border transition ${
                      n.status === "ATTACKING"
                        ? "bg-red-500/15 border-red-400/50 text-red-200"
                        : n.status === "BLOCKED"
                        ? "bg-[#050914] border-[#F5BD67]/40 text-[#9BA9BD] opacity-75"
                        : "bg-[#091426] border-[#C9D9F0]/12 text-[#C9D9F0]"
                    }`}
                  >
                    <div className="font-semibold text-[#F4F7FC]">{n.role}</div>
                    <div className="text-[10px] text-[#9BA9BD]">{n.ip}</div>
                    <div className="mt-1.5 text-[11px]">
                      {n.rate} pps • {n.status}
                    </div>
                  </div>
                ))}
              </div>

              {activeDropRule && (
                <div className="p-3.5 rounded-xl bg-[#050914] border border-[#F5BD67]/35 font-mono text-xs text-[#F5BD67] overflow-x-auto animate-fade-in">
                  <div className="text-[10px] text-[#9BA9BD] mb-1">
                    // OpenFlow 1.3 rule pushed via Ryu REST API:
                  </div>
                  <code>{activeDropRule}</code>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Problem vs Solution */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 sm:p-6 rounded-2xl midnight-surface space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#F5BD67]">
              01 // Problem Statement
            </span>
            <p className="text-sm text-[#C9D9F0]/90 leading-relaxed">{project.problemStatement}</p>
          </div>
          <div className="p-5 sm:p-6 rounded-2xl midnight-surface space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[#70D6FF]">
              02 // Engineered Architecture
            </span>
            <p className="text-sm text-[#C9D9F0]/90 leading-relaxed">{project.solution}</p>
          </div>
        </section>

        {/* Architecture Blueprint */}
        <section className="p-5 sm:p-6 rounded-2xl midnight-surface space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#C9D9F0]">
            <Layers className="w-4 h-4 text-[#70D6FF]" />
            <span>System Architecture Pipeline</span>
          </div>
          <div className="p-4 rounded-xl bg-[#050914] border border-[#C9D9F0]/12 font-mono text-xs text-[#C9D9F0] leading-relaxed">
            {project.architectureSummary}
          </div>
        </section>

        {/* Verified Stack */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#C9D9F0]">
            <Cpu className="w-4 h-4 text-[#F5BD67]" />
            <span>Verified Production Technology Stack</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {project.verifiedTechStack.map((cat) => (
              <div key={cat.category} className="p-4 rounded-xl midnight-surface space-y-2.5">
                <div className="font-mono text-[11px] font-semibold uppercase text-[#F5BD67]">
                  {cat.category}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.technologies.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#050914] text-[#C9D9F0] border border-[#C9D9F0]/12"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Complete Features */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#C9D9F0]">
            <CheckCircle2 className="w-4 h-4 text-[#70D6FF]" />
            <span>Verified System Capabilities</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {project.verifiedFeatures.map((feat, idx) => (
              <div
                key={feat}
                className="p-4 rounded-xl midnight-surface text-xs text-[#C9D9F0]/90 flex items-start gap-2.5 leading-relaxed"
              >
                <span className="font-mono text-[#F5BD67] shrink-0">0{idx + 1}.</span>
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </dialog>
  );
}
