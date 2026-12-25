export interface ProjectData {
  id: string;
  missionNumber: string;
  destinationLabel: string;
  category: "AI_FINTECH" | "SEMANTIC_NLP" | "CIVIC_SPATIAL" | "CYBER_DEFENSE";
  title: string;
  subtitle: string;
  codename: string;
  academicContext: string;
  accentColor: string;
  themeColor: string;
  status: string;
  shortDescription: string;
  problemStatement: string;
  solution: string;
  verifiedFeatures: string[];
  verifiedTechStack: {
    category: string;
    technologies: string[];
  }[];
  architectureSummary: string;
  resultsAndMetrics: string[];
  githubUrl: string;
  liveDemoUrl?: string;
  isSimulatedDemo: boolean;
  simulationNote: string;
}

export interface SkillCategory {
  category: string;
  iconName: string;
  skills: {
    name: string;
    level: string;
    highlight?: boolean;
  }[];
}

export interface ExperienceMilestone {
  id: string;
  institution: string;
  title: string;
  subtitle: string;
  period: string;
  metricBadge: string;
  location: string;
  milestoneTag: string;
  highlights: string[];
}

export const DEVELOPER_PROFILE = {
  name: "Sagarsen Sethi",
  rollNo: "24MCF1R44",
  roleTitle: "AI & Systems Software Engineer",
  institutionLine: "MCA Scholar, National Institute of Technology Warangal",
  heroHeadline: "Driving Innovation Through Code.",
  heroSubtitle:
    "Building intelligent systems, exploring AI, and turning complex problems into meaningful solutions.",
  tagline: "Four Systems. One Engineer. Midnight Horizon Ahead.",
  bio: "Master of Computer Applications (MCA) scholar at the National Institute of Technology (NIT) Warangal and B.Sc. Physics graduate from Berhampur University. Focused on Agentic AI & Hybrid RAG, semantic retrieval, geospatial civic platforms, ML fraud & AML intelligence, and SDN cyber defense.",
  email: "sagarsen857@gmail.com",
  academicEmail: "ss24mcf1r44@nitw.ac.in",
  githubUrl: "https://github.com/Sagarsen2001",
  linkedinUrl: "https://www.linkedin.com/in/sagarsen-sethi-213403365",
  resumePath: `${import.meta.env.BASE_URL}assets/Sagarsen_Sethi_Resume.pdf?v=20261225`,
  stats: [
    { label: "LeetCode DSA Solved", value: "500+" },
    { label: "Verified Test Pass Rate", value: "100%" },
    { label: "Flagship Systems Built", value: "4" },
    { label: "NIT Warangal MCA", value: "2024–2027" }
  ],
  coursework: [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Database Management Systems",
    "Operating Systems",
    "Machine Learning",
    "Deep Learning",
    "Natural Language Processing"
  ]
};

/**
 * Prioritizes AI/ML, Financial AI, and Semantic NLP first, while keeping all 4 real projects authentic.
 */
export const PROJECTS: ProjectData[] = [
  {
    id: "ledgerguard",
    missionNumber: "DESTINATION 01",
    destinationLabel: "FINANCIAL INTELLIGENCE DISTRICT",
    category: "AI_FINTECH",
    title: "LedgerGuard",
    subtitle: "Agentic AI-Powered Financial Investigation & Intelligence Platform",
    codename: "LEDGERGUARD AI",
    academicContext: "MCA Placement Project at NIT Warangal (Nov 2026)",
    accentColor: "#F5BD67",
    themeColor: "amber",
    status: "HITL-GOVERNED PIPELINE",
    shortDescription:
      "A modular financial investigation decision-support platform unifying Platt-calibrated ML fraud detection with SHAP explainability, NetworkX 7-pattern AML graph analytics, 384-dim pgvector Hybrid RAG, bounded 6-node LangGraph AI orchestration, AST-guarded read-only SQL, and mandatory Human-in-the-Loop approvals.",
    problemStatement:
      "Financial compliance teams struggle with fragmented transaction alerts that lack causal behavioral context, money-laundering network visibility, grounded regulatory policy citations, and auditable AI guardrails—creating high false-positive review fatigue and governance risk.",
    solution:
      "LedgerGuard orchestrates five integrated intelligence modules atop a 16-table PostgreSQL 16 + pgvector schema: chronological leakage-free ML scoring (Logistic Regression, calibrated Random Forest, XGBoost + separate Isolation Forest anomaly score) with SHAP attributions, NetworkX directed multi-graph AML detection across 7 patterns, Hybrid RAG (vector + FTS + RRF + prompt-injection scrubbing + abstention), and a bounded 6-node LangGraph investigation workflow enforcing AST-validated read-only SQL and mandatory Human-in-the-Loop approval.",
    verifiedFeatures: [
      "Transaction Intelligence (ML + SHAP): Chronological leakage-free behavioral features over 2,238 synthetic transactions across LR, Platt-calibrated Random Forest (threshold 0.225), XGBoost, and Isolation Forest with shap.TreeExplainer attributions.",
      "NetworkX AML Graph Engine: Directed multi-graph scanning 7 configurable typologies (rapid_movement, in_out_hub, unusual_chain, circular_pattern, fan_in_common_dest, structuring_like, unusual_activity) with 100% evidence completeness across 105 alerts.",
      "Hybrid Financial RAG: .pdf/.docx/.md/.txt ingestion with 384-dim pgvector (HNSW) embeddings (all-MiniLM-L6-v2), PostgreSQL FTS (GIN), and Reciprocal Rank Fusion (k=60), with prompt-injection scrubbing and explicit abstention (< 0.25).",
      "Bounded 6-Node LangGraph Workflow: orchestrator → transaction_analysis → aml_investigation → policy_research → evidence_verification → investigation_report across 11 Pydantic tools (max 15 calls, 12 steps, 60s).",
      "AST-Guarded Read-Only SQL & Security: sqlglot single-SELECT validation over 9 allowlisted tables (excluding users/roles/audit_logs, LIMIT 100, 5s timeout), JWT (HS256) + bcrypt 3-role RBAC, and immutable audit logs.",
      "Investigation Reporting & HITL: Strictly decision-support boundary with mandatory human approval decisions (approved_simulated, rejected, request_followup, closed), 13-section ReportLab PDF/HTML/JSON exports, and 10/10 Pytest + 3/3 Vitest passing."
    ],
    verifiedTechStack: [
      { category: "Backend & Agentic AI", technologies: ["Python 3.12", "FastAPI", "LangGraph", "LangChain Core", "Pydantic v2", "sqlglot", "ReportLab"] },
      { category: "ML, XAI & Graph AML", technologies: ["Scikit-learn (RF / LR / IF)", "XGBoost", "SHAP", "Imbalanced-learn", "NetworkX", "Pandas & NumPy"] },
      { category: "Database & Hybrid RAG", technologies: ["PostgreSQL 16 + pgvector", "SQLAlchemy 2 + Alembic", "Sentence-Transformers", "PostgreSQL FTS (GIN)", "Redis 7"] },
      { category: "Frontend & Verification", technologies: ["React 18 + TypeScript", "Vite + Tailwind CSS", "Recharts", "JWT + bcrypt RBAC", "Pytest (10/10) + Vitest (3/3)"] }
    ],
    architectureSummary:
      "React 18 + TypeScript Dashboard (JWT/RBAC) → FastAPI Backend → [ML Fraud + SHAP | NetworkX AML Graph | Hybrid pgvector+FTS RAG | Bounded 6-Node LangGraph Agent + sqlglot Read-Only SQL] → PostgreSQL 16 (16 Tables + pgvector) + Redis → Mandatory HITL Review & PDF/HTML/JSON Export.",
    resultsAndMetrics: [
      "1.00 PR-AUC on 2,238 chronological synthetic transactions (1.0000 held-out PR-AUC / ROC-AUC / F1, N = 336 at 0.0262 ms/txn)",
      "100% evidence completeness across 105 NetworkX AML alerts covering 7 verified typologies",
      "1.00 Recall@5 & MRR in Hybrid RAG + 20/20 LangGraph task completion; 10/10 Pytest + 3/3 Vitest passing"
    ],
    githubUrl: "https://github.com/Sagarsen2001/LedgerGuard",
    isSimulatedDemo: true,
    simulationNote:
      "Client-side synthetic demonstration simulating LedgerGuard's 6-node LangGraph workflow, SHAP attributions, 7-pattern NetworkX AML check, Hybrid RAG citation check, and mandatory HITL approval—strictly decision-support on synthetic data without live PostgreSQL/FastAPI execution."
  },
  {
    id: "egqar",
    missionNumber: "DESTINATION 02",
    destinationLabel: "SEMANTIC RETRIEVAL RESEARCH",
    category: "SEMANTIC_NLP",
    title: "EGQAR",
    subtitle: "Entropy-Guided Quantum-Inspired Contextual Ambiguity Resolution",
    codename: "EGQAR SEMANTIC LAB",
    academicContext: "NITW Information Retrieval & Semantic State Modeling (May 2026 – Present)",
    accentColor: "#70D6FF",
    themeColor: "cyan",
    status: "ACTIVE RESEARCH",
    shortDescription:
      "A hybrid semantic retrieval architecture that detects multi-sense query ambiguity using Shannon entropy and collapses quantum-inspired state vectors onto relevant senses using contextual evidence.",
    problemStatement:
      "Traditional search systems fail when queries have multiple interpretations (e.g., 'Python', 'Apple', 'Bank'). Lexical search (BM25) produces fragmented keyword matches, while generic dense vector search collapses to the globally dominant statistical corpus sense, ignoring the user's specific informational intent.",
    solution:
      "EGQAR constructs a formal semantic state space where ambiguous queries exist in superposition across candidate sense eigenstates. Before retrieval, an Entropy Engine calculates Shannon entropy over sense probability distributions to identify ambiguity. When document context is retrieved, a Contextual Collapse operator projects the query state vector onto the mathematically consistent sense.",
    verifiedFeatures: [
      "Hybrid Retrieval Layer: Integrated BM25 lexical ranking + SBERT (sentence-transformers) dense vector embeddings + FAISS indexed search.",
      "Entropy-Based Ambiguity Detection: Quantifies uncertainty via Shannon entropy H(S) = -Σ p_i log2(p_i) to trigger disambiguation only when required.",
      "Quantum-Inspired State Space Modeling: Formalizes multi-sense query terms as vectors in a Hilbert-inspired semantic space with state probability distributions.",
      "Contextual Collapse Engine: Evaluates competing query interpretations against document context vectors and collapses superposition onto the maximum a posteriori sense.",
      "Empirical Evaluation Suite: Rigorously benchmarks retrieval quality using Precision@K, Recall@K, Mean Reciprocal Rank (MRR), and nDCG."
    ],
    verifiedTechStack: [
      { category: "Core Framework", technologies: ["Python", "Flask", "NumPy", "Pandas"] },
      { category: "Embeddings & Vector Search", technologies: ["Sentence-Transformers (SBERT)", "FAISS", "Rank-BM25"] },
      { category: "ML & Math", technologies: ["Scikit-learn", "Formal Semantic State Space", "Shannon Entropy Engine"] },
      { category: "Evaluation & Visualization", technologies: ["Precision@K", "Recall@K", "MRR", "nDCG", "Matplotlib"] }
    ],
    architectureSummary:
      "Query Intake → SBERT Encoder + BM25 Tokenizer → Ambiguity Layer (Entropy Engine + Specificity Engine) → Quantum Superposition State Space → Contextual Evidence Normalizer → Collapse onto Target Sense → FAISS Re-ranking.",
    resultsAndMetrics: [
      "Quantifiable ambiguity detection prior to dense retrieval execution",
      "Dynamic entropy drop across contextual evidence injection",
      "Evaluated across standard Information Retrieval benchmark qrels"
    ],
    githubUrl: "https://github.com/Sagarsen2001",
    isSimulatedDemo: true,
    simulationNote:
      "Interactive visual demonstration using real Shannon entropy equations and client-side sense space vectors. Demonstrates the mathematical principles without requiring the multi-gigabyte SBERT model in the browser."
  },
  {
    id: "civicpulse",
    missionNumber: "DESTINATION 03",
    destinationLabel: "CIVIC & MULTIMODAL GIS",
    category: "CIVIC_SPATIAL",
    title: "CivicPulse",
    subtitle: "Smart Citizen Grievance Management System & Spatial Platform",
    codename: "CIVICPULSE PLATFORM",
    academicContext: "MCA Final & Placement Project at NIT Warangal (Oct 2026)",
    accentColor: "#C9D9F0",
    themeColor: "silver",
    status: "VERIFIED WORKFLOW",
    shortDescription:
      "An enterprise-grade 3-role municipal grievance redressal platform uniting OpenAI CLIP (ViT-B/32) multimodal image validation, SBERT + TF-IDF duplicate detection, 100m Haversine proximity matching, server-side GeoJSON geofencing, Leaflet GIS maps, and photographic resolution proof.",
    problemStatement:
      "Municipal corporations are inundated with repetitive or mismatched complaints across city wards. Without automated deduplication, multimodal image relevance checks, and boundary enforcement, administrative triage bottlenecks occur and citizens lack transparent accountability through final resolution.",
    solution:
      "CivicPulse unifies 3-role civic workflows (Citizen, Admin, Field Worker) via Flask Blueprints, PBKDF2 authentication, RBAC middleware, and HTTP security hardening atop an 8-table Oracle Database (FREEPDB1). A multimodal AI pipeline combines OpenAI CLIP (ViT-B/32) for complaint image relevance and category-mismatch filtering with SBERT (all-MiniLM-L6-v2), TF-IDF cosine similarity, 100m Haversine matching, and server-side GeoJSON Polygon/MultiPolygon geofencing, backed by interactive Leaflet GIS maps, Chart.js dashboards, photographic resolution-proof verification, and one-click CSV exports.",
    verifiedFeatures: [
      "3-Role Secure Workflow & Persistence: Citizen, Admin, and Field Worker portals built with Flask Blueprints, PBKDF2 authentication, RBAC middleware, HTTP security hardening, and an 8-table Oracle Database (FREEPDB1) state machine.",
      "Multimodal AI Validation: OpenAI CLIP (ViT-B/32) evaluates complaint image relevance and detects category mismatches alongside SBERT (all-MiniLM-L6-v2) and TF-IDF cosine similarity for duplicate detection.",
      "Geospatial Geofencing & GIS Analytics: 100-meter Haversine proximity matching, server-side GeoJSON Polygon/MultiPolygon boundary geofencing, interactive Leaflet.js GIS maps, Chart.js dashboards, and one-click CSV exports.",
      "Photographic Resolution Proof: Enforces uploaded photographic verification before field workers can transition grievances through resolved lifecycle states.",
      "Automated Integration Suite: Verified 16-test PyTest integration suite with 100% pass rate (16/16 passed)."
    ],
    verifiedTechStack: [
      { category: "Backend & Security", technologies: ["Python", "Flask Blueprints", "PBKDF2 Auth", "RBAC Middleware", "HTTP Hardening"] },
      { category: "Database & Analytics", technologies: ["Oracle DB (FREEPDB1)", "Oracle SQL", "Chart.js", "CSV Exports"] },
      { category: "AI & Multimodal NLP", technologies: ["OpenAI CLIP (ViT-B/32)", "SBERT (all-MiniLM-L6-v2)", "TF-IDF", "Scikit-learn"] },
      { category: "Geospatial & Testing", technologies: ["Leaflet.js GIS", "GeoJSON Geofencing", "100m Haversine", "PyTest (16/16 Passed)"] }
    ],
    architectureSummary:
      "Client Browser / Leaflet.js GIS → Flask Blueprints + PBKDF2/RBAC + HTTP Hardening → Multimodal Validator (CLIP ViT-B/32) + Dedup & Geo Engine (SBERT + TF-IDF + 100m Haversine + GeoJSON Polygon Geofencing) → 8-Table Oracle Database (FREEPDB1) State Machine + Chart.js / CSV Exports.",
    resultsAndMetrics: [
      "16 / 16 PyTest integration test cases passed (100% pass rate)",
      "Multimodal CLIP (ViT-B/32) image/category validation + SBERT/TF-IDF & 100m Haversine deduplication",
      "Server-side GeoJSON Polygon/MultiPolygon geofencing, Leaflet GIS, and resolution proof verification"
    ],
    githubUrl: "https://github.com/Sagarsen2001",
    isSimulatedDemo: true,
    simulationNote:
      "Client-side interactive scenario using verified project data schemas and Haversine distance mathematics. Simulates Citizen dedup intake, Admin queue inspection, and Field Worker resolution proof without a live Oracle DB connection."
  },
  {
    id: "iot-ddos",
    missionNumber: "DESTINATION 04",
    destinationLabel: "SDN CYBER DEFENSE CORRIDOR",
    category: "CYBER_DEFENSE",
    title: "IoT DDoS Filtering",
    subtitle: "Intelligent ML-Based Traffic Filtering System with Ryu SDN Mitigation",
    codename: "IOT-DDOS DEFENSE",
    academicContext: "Academic Mid-Semester Project at NIT Warangal",
    accentColor: "#F5BD67",
    themeColor: "amber",
    status: "SDN DEFENSE ONLINE",
    shortDescription:
      "An end-to-end autonomous cyber-defense pipeline that analyzes simulated IoT network flows with a Random Forest classifier and pushes real-time OpenFlow 1.3 DROP rules via Ryu SDN Controller into Open vSwitch.",
    problemStatement:
      "Compromised Internet of Things (IoT) devices (surveillance cameras, smart thermostats, environmental sensors) are increasingly marshaled into massive botnets to launch crippling Distributed Denial of Service (DDoS) floods. Traditional static firewalls cannot dynamically distinguish malicious traffic at wire speed without dropping legitimate packets.",
    solution:
      "A closed-loop SDN defense architecture: IoT network traffic is monitored via Zeek flow logging, behavioral flow features are extracted, and a trained Random Forest model performs binary classification (NORMAL vs. DDOS). Upon threat detection (confidence ≥ 0.85), the Decision Engine invokes the Ryu SDN REST API to push OpenFlow 1.3 DROP flow rules directly into Open vSwitch (OVS), instantly blocking attack traffic while preserving benign device flows.",
    verifiedFeatures: [
      "End-to-End SDN Pipeline: Seamless integration between Mininet simulated network, Open vSwitch (OVS), Zeek flow monitor, and Ryu SDN Controller.",
      "Machine Learning Inference: Trained RandomForestClassifier evaluated on statistical network flow features (packet rate, byte variance, protocol distribution).",
      "Dynamic OpenFlow Rule Installation: Automatic push of OpenFlow 1.3 DROP flow entries into Open vSwitch to isolate offending IPs at line rate.",
      "Safe Built-In Demo Mode: Fully engineered standalone simulation mode allowing verification without requiring live Mininet or root Linux network privileges.",
      "RESTful Telemetry API: Flask backend providing real-time `/api/health`, `/api/predict`, `/api/mitigate`, and `/api/metrics` endpoints.",
      "Containerized Deployment: Complete Docker & Docker Compose orchestration for reproducible laboratory environments."
    ],
    verifiedTechStack: [
      { category: "Backend API", technologies: ["Python 3.11", "Flask 3.x", "SQLite (sqlite3)"] },
      { category: "Machine Learning", technologies: ["Scikit-learn (RandomForestClassifier)", "Joblib Serialization", "Feature Extraction"] },
      { category: "Software-Defined Networking", technologies: ["Ryu SDN Controller", "OpenFlow 1.3", "Open vSwitch (OVS)", "Mininet"] },
      { category: "Network Monitoring & IoT", technologies: ["Zeek (conn.log parser)", "Mosquitto MQTT", "Docker Compose"] }
    ],
    architectureSummary:
      "IoT Hosts (Mininet) → Open vSwitch → Zeek Flow Monitor → Feature Extractor → RandomForest ML Model → Decision Engine (threshold ≥ 0.85) → Ryu Controller REST API → OVS Drop Rule.",
    resultsAndMetrics: [
      "Automated line-rate attack isolation via OpenFlow 1.3 flow matching",
      "Deterministic Decision Engine preventing false-positive rule thrashing",
      "Verified standalone DEMO MODE running identical logic locally"
    ],
    githubUrl: "https://github.com/Sagarsen2001/IOT-DDOS-Filtering",
    isSimulatedDemo: true,
    simulationNote:
      "Safe, self-contained client-side simulation replicating the repository's verified DEMO MODE. Does not emit live network packets or modify network configurations."
  }
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    category: "Programming Languages",
    iconName: "Code2",
    skills: [
      { name: "C++", level: "Core / DSA", highlight: true },
      { name: "Python (3.11 – 3.13)", level: "Backend, ML & Agents", highlight: true },
      { name: "TypeScript / JavaScript", level: "Frontend & Interactive UI", highlight: true },
      { name: "SQL (PostgreSQL & Oracle)", level: "Relational & Vector Schemas", highlight: true },
      { name: "HTML5 / CSS3", level: "Semantic & Modern Web" }
    ]
  },
  {
    category: "AI, ML, RAG & Agentic Systems",
    iconName: "BrainCircuit",
    skills: [
      { name: "LangGraph & LangChain Core", level: "Bounded Agentic Workflows", highlight: true },
      { name: "Hybrid RAG (pgvector + FTS + RRF)", level: "Grounded Retrieval & Abstention", highlight: true },
      { name: "XGBoost, Scikit-learn & SHAP", level: "Calibrated ML & Explainability", highlight: true },
      { name: "OpenAI CLIP (ViT-B/32)", level: "Multimodal Image Validation", highlight: true },
      { name: "Sentence-Transformers (SBERT)", level: "Dense Semantic Embeddings", highlight: true },
      { name: "LLMs, Deep Learning & NLP", level: "Semantic Search & IR", highlight: true },
      { name: "FAISS & BM25 Retrieval", level: "Hybrid Lexical + Vector Search" }
    ]
  },
  {
    category: "Backend, APIs & Testing",
    iconName: "Server",
    skills: [
      { name: "FastAPI & Pydantic v2", level: "Typed REST APIs & Schemas", highlight: true },
      { name: "Python Flask 3.x & Blueprints", level: "Modular Web Services & Jinja2", highlight: true },
      { name: "SQLAlchemy 2 & Alembic", level: "ORM Models & Migrations", highlight: true },
      { name: "RBAC Security (JWT, bcrypt, PBKDF2)", level: "Role-Gated Access & Audit Logs" },
      { name: "NetworkX & ReportLab", level: "AML Graphs & PDF Generation" },
      { name: "PyTest & Vitest Suites", level: "Automated Integration Testing" }
    ]
  },
  {
    category: "Frontend & Visualization",
    iconName: "LayoutGrid",
    skills: [
      { name: "React 18 / 19 & Vite", level: "SPA & Dashboard Engineering", highlight: true },
      { name: "Tailwind CSS", level: "Design Systems & Responsive UI", highlight: true },
      { name: "Recharts, Chart.js & Matplotlib", level: "Telemetry & Evaluation Plots" },
      { name: "Leaflet.js GIS & GeoJSON", level: "Interactive Maps & Geofencing" },
      { name: "Three.js / WebGL", level: "Interactive 3D Night Scene" }
    ]
  },
  {
    category: "Databases & Vector Stores",
    iconName: "Database",
    skills: [
      { name: "PostgreSQL 16 + pgvector", level: "384-dim HNSW & GIN FTS Indexing", highlight: true },
      { name: "Oracle Database Free / XE", level: "FREEPDB1 Schemas & Pooling", highlight: true },
      { name: "Redis 7 & SQLite", level: "Caching & Lightweight Storage" },
      { name: "FAISS Index Storage", level: "Dense Vector Persistence" }
    ]
  },
  {
    category: "Cybersecurity, Networking & DevOps",
    iconName: "ShieldAlert",
    skills: [
      { name: "Ryu SDN Controller & OpenFlow 1.3", level: "Dynamic DDoS Flow Mitigation", highlight: true },
      { name: "Open vSwitch, Mininet & Zeek", level: "SDN Emulation & Flow Parsing", highlight: true },
      { name: "sqlglot AST SQL Guard", level: "Read-Only Agent Query Safety", highlight: true },
      { name: "Docker & Docker Compose", level: "Multi-Service Containers" },
      { name: "Data Structures & Algorithms", level: "500+ LeetCode Solved", highlight: true }
    ]
  }
];

export const EXPERIENCE_TIMELINE: ExperienceMilestone[] = [
  {
    id: "egqar-research",
    institution: "NIT Warangal — Information Retrieval Research",
    title: "Entropy-Guided Ambiguity Resolution for Semantic Retrieval (EGQAR)",
    subtitle: "Independent Research & Retrieval Benchmarking",
    period: "May 2026 – Present",
    metricBadge: "Research Active",
    location: "Warangal, Telangana",
    milestoneTag: "MILESTONE 03 // RESEARCH HORIZON",
    highlights: [
      "Developed a hybrid semantic retrieval pipeline combining BM25 lexical search, SBERT embeddings, and FAISS vector indexing.",
      "Implemented Shannon entropy-based ambiguity quantification and a contextual query-resolution framework that collapses multi-intent queries onto context-aligned senses.",
      "Evaluated retrieval quality against baseline models using Precision@K, Recall@K, MRR, and nDCG on benchmark datasets."
    ]
  },
  {
    id: "nitw-mca",
    institution: "National Institute of Technology (NIT) Warangal",
    title: "Master of Computer Applications (MCA)",
    subtitle: "Department of Computer Science and Engineering • Roll No: 24MCF1R44",
    period: "2024 – 2027 (Expected)",
    metricBadge: "CGPA: 6.87",
    location: "Warangal, Telangana",
    milestoneTag: "MILESTONE 02 // SYSTEMS & AI ENGINEERING",
    highlights: [
      "Engineered LedgerGuard: full-stack financial investigation platform orchestrating a bounded 6-node LangGraph workflow, XGBoost/SHAP ML, NetworkX AML detection, and pgvector Hybrid RAG.",
      "Engineered CivicPulse: 3-role civic grievance platform with OpenAI CLIP (ViT-B/32) validation, SBERT/TF-IDF dedup, Oracle Database (FREEPDB1), and GeoJSON geofencing (16/16 PyTest passed).",
      "Built IoT DDoS Filtering: autonomous Random Forest traffic classifier integrated with Ryu OpenFlow 1.3 SDN drop-rule mitigation.",
      "Solved 500+ Data Structures & Algorithms problems on LeetCode alongside core CS coursework."
    ]
  },
  {
    id: "berhampur-bsc",
    institution: "Berhampur University",
    title: "Bachelor of Science (B.Sc.) — Physics Honours",
    subtitle: "Foundational Physics, Quantum Mechanics & Mathematical Modeling",
    period: "2019 – 2022",
    metricBadge: "CGPA: 7.43",
    location: "Berhampur, Odisha",
    milestoneTag: "MILESTONE 01 // THE ORIGIN",
    highlights: [
      "Graduated in Physics (Honours) from Bhanja Bihar campus with CGPA 7.43.",
      "Built mathematical intuition in quantum state modeling, Shannon/thermodynamic entropy, and linear algebra that directly inspired EGQAR's semantic state space.",
      "Transitioned analytical problem-solving from physical systems into computer science and software engineering at NIT Warangal."
    ]
  }
];
