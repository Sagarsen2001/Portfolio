import { DEVELOPER_PROFILE, EXPERIENCE_TIMELINE, PROJECTS, type ProjectData } from "../../data/portfolioData";

export type GameModeState = "TITLE" | "PLAYING" | "PAUSED" | "PORTFOLIO";

export type DestinationKind = "UNIVERSITY" | "PROJECT" | "FINALE";

export interface WorldDestination {
  id: string;
  order: number;
  kind: DestinationKind;
  missionCode: string;
  missionName: string;
  title: string;
  subtitle: string;
  shortLabel: string;
  navSection: "about" | "projects" | "contact";
  projectId?: string;
  z: number;
  plazaSide: -1 | 1;
  plazaWidth: number;
  triggerRadius: number;
  parkTarget: { x: number; z: number; heading: number };
  accentColor: string;
  badgeText: string;
  quoteOrSummary: string;
  highlights: string[];
}

export interface CollectibleToken {
  id: string;
  destinationId: string;
  projectLabel: string;
  label: string;
  skillDetail: string;
  x: number;
  z: number;
  color: string;
}

export interface VehicleInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  handbrake: boolean;
}

export type DrivingStatus = "PARKED" | "MANUAL" | "CRUISING" | "DOCKING";

export interface GameTelemetry {
  x: number;
  z: number;
  heading: number;
  speedKmh: number;
  drivingStatus: DrivingStatus;
  autoTargetId: string | null;
  currentLocationLabel: string;
  nextDestination: WorldDestination | null;
  distanceToNextMeters: number;
  nearbyDestinationId: string | null;
  routeProgress: number;
  activeMissionName: string;
}

export const WORLD_START_Z = 8;
export const WORLD_END_Z = -1460;
export const ROAD_HALF_WIDTH = 7.4;

const getProjectById = (id: string): ProjectData | undefined =>
  PROJECTS.find((p) => p.id === id);

const berhampurExp = EXPERIENCE_TIMELINE.find((e) => e.id === "berhampur-bsc");
const nitwExp = EXPERIENCE_TIMELINE.find((e) => e.id === "nitw-mca");
const egqarProj = getProjectById("egqar");
const ledgerProj = getProjectById("ledgerguard");
const civicProj = getProjectById("civicpulse");
const ddosProj = getProjectById("iot-ddos");

export const WORLD_DESTINATIONS: WorldDestination[] = [
  {
    id: "berhampur-university",
    order: 1,
    kind: "UNIVERSITY",
    missionCode: "MISSION 01",
    missionName: "THE BEGINNING",
    title: "Berhampur University",
    subtitle: berhampurExp?.title ?? "Bachelor of Science (B.Sc.) in Physics Honours",
    shortLabel: "Berhampur Univ.",
    navSection: "about",
    z: -18,
    plazaSide: 1,
    plazaWidth: 18,
    triggerRadius: 16,
    parkTarget: { x: 4.5, z: -14, heading: -0.25 },
    accentColor: "#F5BD67",
    badgeText: berhampurExp ? `2019 – 2022 • ${berhampurExp.metricBadge}` : "B.Sc. Physics • CGPA 7.43",
    quoteOrSummary:
      "My journey started with Physics, where I developed analytical thinking, mathematical reasoning, and problem-solving skills.",
    highlights: berhampurExp?.highlights ?? []
  },
  {
    id: "nit-warangal",
    order: 2,
    kind: "UNIVERSITY",
    missionCode: "MISSION 02",
    missionName: "THE NEXT CHAPTER",
    title: "National Institute of Technology Warangal",
    subtitle: `Master of Computer Applications (MCA) • Roll No: ${DEVELOPER_PROFILE.rollNo}`,
    shortLabel: "NIT Warangal",
    navSection: "about",
    z: -214,
    plazaSide: -1,
    plazaWidth: 20,
    triggerRadius: 17,
    parkTarget: { x: -4.8, z: -210, heading: 0.25 },
    accentColor: "#70D6FF",
    badgeText: nitwExp ? `${nitwExp.period} • ${nitwExp.metricBadge}` : "MCA 2024–2027 • 500+ LeetCode",
    quoteOrSummary:
      "Building on my analytical foundation, I moved into computer science to explore software development, artificial intelligence, and intelligent systems.",
    highlights: nitwExp?.highlights ?? []
  },
  {
    id: "egqar-lab",
    order: 3,
    kind: "PROJECT",
    missionCode: "PROJECT DESTINATION 01",
    missionName: "AI RESEARCH LAB",
    title: egqarProj?.title ?? "EGQAR",
    subtitle: egqarProj?.subtitle ?? "Entropy-Guided Quantum-Inspired Contextual Ambiguity Resolution",
    shortLabel: "EGQAR Lab",
    navSection: "projects",
    projectId: "egqar",
    z: -432,
    plazaSide: 1,
    plazaWidth: 19,
    triggerRadius: 16,
    parkTarget: { x: 4.8, z: -428, heading: -0.22 },
    accentColor: "#70D6FF",
    badgeText: "Semantic Retrieval & Shannon Entropy",
    quoteOrSummary: egqarProj?.shortDescription ?? "",
    highlights: egqarProj?.verifiedFeatures ?? []
  },
  {
    id: "ledgerguard-center",
    order: 4,
    kind: "PROJECT",
    missionCode: "PROJECT DESTINATION 02",
    missionName: "FINANCIAL INTELLIGENCE CENTER",
    title: ledgerProj?.title ?? "LedgerGuard",
    subtitle: ledgerProj?.subtitle ?? "Agentic AI-Powered Financial Investigation Platform",
    shortLabel: "LedgerGuard",
    navSection: "projects",
    projectId: "ledgerguard",
    z: -752,
    plazaSide: -1,
    plazaWidth: 19,
    triggerRadius: 16,
    parkTarget: { x: -4.8, z: -748, heading: 0.22 },
    accentColor: "#F5BD67",
    badgeText: "LangGraph • SHAP • NetworkX AML • Hybrid RAG",
    quoteOrSummary: ledgerProj?.shortDescription ?? "",
    highlights: ledgerProj?.verifiedFeatures ?? []
  },
  {
    id: "civicpulse-plaza",
    order: 5,
    kind: "PROJECT",
    missionCode: "PROJECT DESTINATION 03",
    missionName: "CIVIC & SPATIAL PLAZA",
    title: civicProj?.title ?? "CivicPulse",
    subtitle: civicProj?.subtitle ?? "Smart Citizen Grievance Management System & Spatial Platform",
    shortLabel: "CivicPulse",
    navSection: "projects",
    projectId: "civicpulse",
    z: -1032,
    plazaSide: 1,
    plazaWidth: 19,
    triggerRadius: 16,
    parkTarget: { x: 4.8, z: -1028, heading: -0.22 },
    accentColor: "#C9D9F0",
    badgeText: "OpenAI CLIP • SBERT • Oracle DB • Leaflet GIS",
    quoteOrSummary: civicProj?.shortDescription ?? "",
    highlights: civicProj?.verifiedFeatures ?? []
  },
  {
    id: "iot-ddos-arena",
    order: 6,
    kind: "PROJECT",
    missionCode: "PROJECT DESTINATION 04",
    missionName: "SDN CYBER DEFENSE ARENA",
    title: ddosProj?.title ?? "IoT DDoS Filtering",
    subtitle: ddosProj?.subtitle ?? "Intelligent ML-Based Traffic Filtering with Ryu SDN Mitigation",
    shortLabel: "IoT DDoS",
    navSection: "projects",
    projectId: "iot-ddos",
    z: -1292,
    plazaSide: -1,
    plazaWidth: 19,
    triggerRadius: 16,
    parkTarget: { x: -4.8, z: -1288, heading: 0.22 },
    accentColor: "#F5BD67",
    badgeText: "Random Forest • Zeek • Ryu OpenFlow 1.3",
    quoteOrSummary: ddosProj?.shortDescription ?? "",
    highlights: ddosProj?.verifiedFeatures ?? []
  },
  {
    id: "city-overlook",
    order: 7,
    kind: "FINALE",
    missionCode: "FINAL DESTINATION",
    missionName: "THE JOURNEY CONTINUES...",
    title: "Midnight City Overlook",
    subtitle: "A passionate developer exploring the world of AI, NLP, and intelligent systems.",
    shortLabel: "City Overlook",
    navSection: "contact",
    z: -1420,
    plazaSide: 1,
    plazaWidth: 22,
    triggerRadius: 18,
    parkTarget: { x: 0, z: -1412, heading: 0 },
    accentColor: "#70D6FF",
    badgeText: "Every destination is another opportunity to innovate.",
    quoteOrSummary: DEVELOPER_PROFILE.bio,
    highlights: [
      `Primary Email: ${DEVELOPER_PROFILE.email}`,
      `NITW Institutional Email: ${DEVELOPER_PROFILE.academicEmail}`,
      "Open to AI/ML Engineering, Backend Systems, and Research Collaborations."
    ]
  }
];

/**
 * Full per-destination road collectibles placed smoothly along the drivable lane corridor
 * so the coupe strikes and collects every tool used in the approaching project.
 */
export const COLLECTIBLE_TOKENS: CollectibleToken[] = [
  // Destination 02: NIT Warangal (z=-18 -> z=-214) — MCA Foundations & Coursework (8)
  { id: "tok-nitw-cpp", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "C++", skillDetail: "NITW: Core Systems & Data Structures", x: -1.6, z: -48, color: "#C9D9F0" },
  { id: "tok-nitw-dsa", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "DSA 500+", skillDetail: "NITW: 500+ LeetCode Algorithmic Problems", x: 1.7, z: -68, color: "#F5BD67" },
  { id: "tok-nitw-python", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "PYTHON", skillDetail: "NITW: Core AI & Backend Language", x: -1.7, z: -88, color: "#70D6FF" },
  { id: "tok-nitw-sql", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "SQL", skillDetail: "NITW: Relational Query Design", x: 1.6, z: -108, color: "#70D6FF" },
  { id: "tok-nitw-oop", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "OOP", skillDetail: "NITW Coursework: Object-Oriented Programming", x: -1.5, z: -128, color: "#C9D9F0" },
  { id: "tok-nitw-dbms", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "DBMS", skillDetail: "NITW Coursework: Database Management Systems", x: 1.7, z: -148, color: "#70D6FF" },
  { id: "tok-nitw-os", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "OS", skillDetail: "NITW Coursework: Operating Systems", x: -1.4, z: -168, color: "#C9D9F0" },
  { id: "tok-nitw-mldl", destinationId: "nit-warangal", projectLabel: "NIT Warangal MCA", label: "ML & DL", skillDetail: "NITW Coursework: Machine & Deep Learning", x: 1.2, z: -186, color: "#F5BD67" },

  // Destination 03: EGQAR (z=-214 -> z=-432) — Complete EGQAR Verified Stack (9)
  { id: "tok-egqar-python", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "PYTHON", skillDetail: "EGQAR: Core Research Pipeline", x: -1.6, z: -244, color: "#70D6FF" },
  { id: "tok-egqar-flask", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "FLASK", skillDetail: "EGQAR: Semantic Query Web API", x: 1.7, z: -264, color: "#C9D9F0" },
  { id: "tok-egqar-sbert", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "SBERT", skillDetail: "EGQAR: Dense Sentence-Transformer Embeddings", x: -1.8, z: -284, color: "#70D6FF" },
  { id: "tok-egqar-faiss", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "FAISS", skillDetail: "EGQAR: Dense Vector Index Search", x: 1.8, z: -304, color: "#C9D9F0" },
  { id: "tok-egqar-bm25", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "BM25", skillDetail: "EGQAR: Rank-BM25 Lexical Retrieval", x: -1.6, z: -324, color: "#F5BD67" },
  { id: "tok-egqar-entropy", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "ENTROPY", skillDetail: "EGQAR: Shannon Entropy Ambiguity Engine", x: 1.6, z: -344, color: "#70D6FF" },
  { id: "tok-egqar-numpy", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "NUMPY", skillDetail: "EGQAR: State Space Vector Operations", x: -1.5, z: -364, color: "#C9D9F0" },
  { id: "tok-egqar-pandas", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "PANDAS", skillDetail: "EGQAR: Benchmark Qrel Evaluation", x: 1.4, z: -384, color: "#F5BD67" },
  { id: "tok-egqar-sklearn", destinationId: "egqar-lab", projectLabel: "EGQAR", label: "SKLEARN", skillDetail: "EGQAR: Semantic State Similarity & Metrics", x: -1.1, z: -404, color: "#70D6FF" },

  // Destination 04: LedgerGuard (z=-432 -> z=-752) — Complete LedgerGuard Verified Stack (14)
  { id: "tok-lg-python", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "PYTHON", skillDetail: "LedgerGuard: Python 3.12 Investigation Backend", x: -1.6, z: -462, color: "#F5BD67" },
  { id: "tok-lg-fastapi", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "FASTAPI", skillDetail: "LedgerGuard: High-Speed Typed REST API", x: 1.7, z: -482, color: "#70D6FF" },
  { id: "tok-lg-langgraph", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "LANGGRAPH", skillDetail: "LedgerGuard: Bounded 6-Node Agent Workflow", x: -1.8, z: -502, color: "#F5BD67" },
  { id: "tok-lg-langchain", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "LANGCHAIN", skillDetail: "LedgerGuard: LangChain Core Tool Contracts", x: 1.8, z: -522, color: "#70D6FF" },
  { id: "tok-lg-pydantic", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "PYDANTIC", skillDetail: "LedgerGuard: Pydantic v2 Strict Tool Validation", x: -1.7, z: -542, color: "#C9D9F0" },
  { id: "tok-lg-sqlglot", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "SQLGLOT", skillDetail: "LedgerGuard: AST-Guarded Read-Only SQL", x: 1.6, z: -562, color: "#F5BD67" },
  { id: "tok-lg-xgboost", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "XGBOOST", skillDetail: "LedgerGuard: Chronological Fraud Scoring", x: -1.7, z: -582, color: "#70D6FF" },
  { id: "tok-lg-shap", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "SHAP", skillDetail: "LedgerGuard: TreeExplainer Local Attributions", x: 1.7, z: -602, color: "#F5BD67" },
  { id: "tok-lg-networkx", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "NETWORKX", skillDetail: "LedgerGuard: 7-Pattern Multi-Graph AML Engine", x: -1.6, z: -622, color: "#C9D9F0" },
  { id: "tok-lg-postgres", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "POSTGRES", skillDetail: "LedgerGuard: PostgreSQL 16 (16 Tables + FTS)", x: 1.6, z: -642, color: "#70D6FF" },
  { id: "tok-lg-pgvector", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "PGVECTOR", skillDetail: "LedgerGuard: 384-dim HNSW Hybrid RAG + RRF", x: -1.5, z: -662, color: "#F5BD67" },
  { id: "tok-lg-redis", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "REDIS 7", skillDetail: "LedgerGuard: Session & Investigation Cache", x: 1.5, z: -682, color: "#C9D9F0" },
  { id: "tok-lg-react", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "REACT 18", skillDetail: "LedgerGuard: Investigator HITL Dashboard UI", x: -1.4, z: -702, color: "#70D6FF" },
  { id: "tok-lg-ts", destinationId: "ledgerguard-center", projectLabel: "LedgerGuard", label: "TYPESCRIPT", skillDetail: "LedgerGuard: Type-Safe Client & Recharts", x: 1.1, z: -722, color: "#F5BD67" },

  // Destination 05: CivicPulse (z=-752 -> z=-1032) — Complete CivicPulse Verified Stack (12)
  { id: "tok-cp-python", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "PYTHON", skillDetail: "CivicPulse: Backend Civic Service Engine", x: -1.6, z: -782, color: "#C9D9F0" },
  { id: "tok-cp-flask", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "FLASK", skillDetail: "CivicPulse: Modular Flask Blueprints", x: 1.6, z: -802, color: "#F5BD67" },
  { id: "tok-cp-pbkdf2", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "PBKDF2", skillDetail: "CivicPulse: Salted Password Hash Authentication", x: -1.7, z: -822, color: "#70D6FF" },
  { id: "tok-cp-rbac", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "RBAC", skillDetail: "CivicPulse: Citizen, Admin & Field Worker Portals", x: 1.7, z: -842, color: "#C9D9F0" },
  { id: "tok-cp-oracle", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "ORACLE DB", skillDetail: "CivicPulse: 8-Table FREEPDB1 State Machine", x: -1.7, z: -862, color: "#F5BD67" },
  { id: "tok-cp-clip", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "CLIP", skillDetail: "CivicPulse: OpenAI CLIP ViT-B/32 Image Relevance", x: 1.7, z: -882, color: "#70D6FF" },
  { id: "tok-cp-sbert", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "SBERT", skillDetail: "CivicPulse: Semantic Grievance Deduplication", x: -1.6, z: -902, color: "#C9D9F0" },
  { id: "tok-cp-tfidf", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "TF-IDF", skillDetail: "CivicPulse: Lexical Cosine Duplicate Filtering", x: 1.6, z: -922, color: "#F5BD67" },
  { id: "tok-cp-leaflet", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "LEAFLET", skillDetail: "CivicPulse: Interactive Leaflet.js GIS Maps", x: -1.6, z: -942, color: "#70D6FF" },
  { id: "tok-cp-geojson", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "GEOJSON", skillDetail: "CivicPulse: Polygon Geofencing & 100m Haversine", x: 1.6, z: -962, color: "#C9D9F0" },
  { id: "tok-cp-chartjs", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "CHART.JS", skillDetail: "CivicPulse: Civic Telemetry & CSV Exports", x: -1.3, z: -982, color: "#F5BD67" },
  { id: "tok-cp-pytest", destinationId: "civicpulse-plaza", projectLabel: "CivicPulse", label: "PYTEST", skillDetail: "CivicPulse: 16/16 Integration Test Suite", x: 1.1, z: -1002, color: "#70D6FF" },

  // Destination 06: IoT DDoS Filtering (z=-1032 -> z=-1292) — Complete IoT DDoS Verified Stack (11)
  { id: "tok-ddos-python", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "PYTHON", skillDetail: "IoT DDoS: Python 3.11 Defense Service", x: -1.6, z: -1062, color: "#F5BD67" },
  { id: "tok-ddos-flask", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "FLASK", skillDetail: "IoT DDoS: REST Telemetry & Mitigation API", x: 1.6, z: -1082, color: "#70D6FF" },
  { id: "tok-ddos-sqlite", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "SQLITE", skillDetail: "IoT DDoS: Lightweight Flow & Alert Log Store", x: -1.7, z: -1102, color: "#C9D9F0" },
  { id: "tok-ddos-rf", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "SKLEARN RF", skillDetail: "IoT DDoS: RandomForestClassifier Flow Scoring", x: 1.7, z: -1122, color: "#F5BD67" },
  { id: "tok-ddos-joblib", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "JOBLIB", skillDetail: "IoT DDoS: Serialized ML Model Inference", x: -1.6, z: -1142, color: "#70D6FF" },
  { id: "tok-ddos-ryu", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "RYU SDN", skillDetail: "IoT DDoS: Ryu SDN Controller REST Integration", x: 1.6, z: -1162, color: "#F5BD67" },
  { id: "tok-ddos-openflow", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "OPENFLOW", skillDetail: "IoT DDoS: Dynamic OpenFlow 1.3 DROP Rules", x: -1.6, z: -1182, color: "#70D6FF" },
  { id: "tok-ddos-ovs", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "OVS", skillDetail: "IoT DDoS: Open vSwitch Line-Rate Isolation", x: 1.6, z: -1202, color: "#C9D9F0" },
  { id: "tok-ddos-mininet", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "MININET", skillDetail: "IoT DDoS: Software-Defined Topology Emulation", x: -1.5, z: -1222, color: "#F5BD67" },
  { id: "tok-ddos-zeek", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "ZEEK", skillDetail: "IoT DDoS: conn.log Network Flow Monitor", x: 1.5, z: -1242, color: "#70D6FF" },
  { id: "tok-ddos-docker", destinationId: "iot-ddos-arena", projectLabel: "IoT DDoS", label: "DOCKER", skillDetail: "IoT DDoS: Docker Compose & MQTT Containers", x: -1.1, z: -1262, color: "#C9D9F0" },

  // Destination 07: Midnight City Overlook (z=-1292 -> z=-1420) — Portfolio Experience Craft (4)
  { id: "tok-fin-three", destinationId: "city-overlook", projectLabel: "City Overlook", label: "THREE.JS", skillDetail: "Portfolio: Real-Time 3D WebGL Highway Scene", x: -1.5, z: -1324, color: "#F5BD67" },
  { id: "tok-fin-react", destinationId: "city-overlook", projectLabel: "City Overlook", label: "REACT 19", skillDetail: "Portfolio: Interactive Game & Modal UI", x: 1.5, z: -1346, color: "#70D6FF" },
  { id: "tok-fin-tailwind", destinationId: "city-overlook", projectLabel: "City Overlook", label: "TAILWIND", skillDetail: "Portfolio: Midnight Aesthetic Design System", x: -1.4, z: -1368, color: "#C9D9F0" },
  { id: "tok-fin-vite", destinationId: "city-overlook", projectLabel: "City Overlook", label: "VITE", skillDetail: "Portfolio: Production Bundled Web App", x: 1.1, z: -1388, color: "#70D6FF" }
];

export const TOTAL_ROUTE_SPAN = Math.abs(
  WORLD_DESTINATIONS[WORLD_DESTINATIONS.length - 1].z - WORLD_START_Z
);
