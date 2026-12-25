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

export type DrivingStatus = "PARKED" | "MANUAL" | "AUTOPILOT";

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
export const WORLD_END_Z = -625;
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
    triggerRadius: 15,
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
    z: -148,
    plazaSide: -1,
    plazaWidth: 20,
    triggerRadius: 16,
    parkTarget: { x: -4.8, z: -144, heading: 0.25 },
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
    z: -238,
    plazaSide: 1,
    plazaWidth: 19,
    triggerRadius: 15,
    parkTarget: { x: 4.8, z: -234, heading: -0.22 },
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
    z: -328,
    plazaSide: -1,
    plazaWidth: 19,
    triggerRadius: 15,
    parkTarget: { x: -4.8, z: -324, heading: 0.22 },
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
    z: -418,
    plazaSide: 1,
    plazaWidth: 19,
    triggerRadius: 15,
    parkTarget: { x: 4.8, z: -414, heading: -0.22 },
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
    z: -508,
    plazaSide: -1,
    plazaWidth: 19,
    triggerRadius: 15,
    parkTarget: { x: -4.8, z: -504, heading: 0.22 },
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
    z: -598,
    plazaSide: 1,
    plazaWidth: 22,
    triggerRadius: 18,
    parkTarget: { x: 0, z: -590, heading: 0 },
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

export const COLLECTIBLE_TOKENS: CollectibleToken[] = [
  { id: "tok-dsa", label: "DSA", skillDetail: "500+ LeetCode Algorithmic Problem Solving", x: -3.2, z: -48, color: "#F5BD67" },
  { id: "tok-sql", label: "SQL", skillDetail: "PostgreSQL 16 + pgvector & Oracle FREEPDB1", x: 3.6, z: -84, color: "#70D6FF" },
  { id: "tok-ml", label: "ML", skillDetail: "Scikit-learn, XGBoost & SHAP Explainability", x: -3.4, z: -116, color: "#F5BD67" },
  { id: "tok-nlp", label: "NLP", skillDetail: "SBERT, BM25, OpenAI CLIP & Shannon Entropy", x: 3.2, z: -194, color: "#70D6FF" },
  { id: "tok-ai", label: "AI", skillDetail: "Bounded 6-Node LangGraph Orchestration", x: -3.2, z: -284, color: "#F5BD67" },
  { id: "tok-rag", label: "RAG", skillDetail: "Hybrid pgvector HNSW + FTS Reciprocal Rank Fusion", x: 3.4, z: -374, color: "#70D6FF" },
  { id: "tok-gis", label: "GIS", skillDetail: "Leaflet Maps, GeoJSON Geofencing & Haversine", x: -3.2, z: -462, color: "#C9D9F0" },
  { id: "tok-sdn", label: "SDN", skillDetail: "Ryu OpenFlow 1.3 & Open vSwitch Mitigation", x: 3.2, z: -552, color: "#F5BD67" }
];

export const TOTAL_ROUTE_SPAN = Math.abs(WORLD_DESTINATIONS[WORLD_DESTINATIONS.length - 1].z - WORLD_START_Z);
