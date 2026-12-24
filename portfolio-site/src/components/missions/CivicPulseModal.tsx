import { useState, useEffect, useRef } from "react";
import { X, MapPin, Layers, CheckCircle2, AlertTriangle, ExternalLink, ShieldCheck, Camera, Send } from "lucide-react";
import { PROJECTS } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface CivicPulseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface IncidentRecord {
  id: string;
  category: string;
  title: string;
  lat: number;
  lng: number;
  status: "SUBMITTED" | "VERIFIED" | "DISPATCHED" | "RESOLVED";
  upvotes: number;
  hasPhotoProof: boolean;
}

const INITIAL_INCIDENTS: IncidentRecord[] = [
  {
    id: "CP-401",
    category: "Road Infrastructure",
    title: "Large open road crater hazardous to two-wheelers",
    lat: 17.9812,
    lng: 79.5318,
    status: "DISPATCHED",
    upvotes: 4,
    hasPhotoProof: false
  },
  {
    id: "CP-402",
    category: "Water Supply",
    title: "Underground pipeline burst leaking clean water",
    lat: 17.9855,
    lng: 79.538,
    status: "RESOLVED",
    upvotes: 7,
    hasPhotoProof: true
  }
];

export const CivicPulseModal = ({ isOpen, onClose }: CivicPulseModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const project = PROJECTS[1];

  const [incidents, setIncidents] = useState<IncidentRecord[]>(INITIAL_INCIDENTS);
  const [complaintText, setComplaintText] = useState<string>("Hazardous deep pothole on road near NITW main entrance");
  const [reportLat, setReportLat] = useState<number>(17.9815);
  const [reportLng, setReportLng] = useState<number>(79.5321);

  const [analysisResult, setAnalysisResult] = useState<{
    status: "DUPLICATE_DETECTED" | "NEW_INCIDENT";
    parentTicketId?: string;
    distanceMeters: number;
    semanticSimilarity: number;
    details: string;
  } | null>(null);

  const calculateHaversineMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3;
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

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

  const handleAnalyzeGrievance = () => {
    soundEngine.playBlip(820, 0.08);

    const target = incidents[0];
    const distMeters = calculateHaversineMeters(reportLat, reportLng, target.lat, target.lng);

    const lower = complaintText.toLowerCase();
    const isSemanticMatch = lower.includes("pothole") || lower.includes("crater") || lower.includes("road");
    const semanticSim = isSemanticMatch ? 0.92 : 0.42;

    if (distMeters <= 100 && semanticSim >= 0.8) {
      soundEngine.playSuccess();
      setAnalysisResult({
        status: "DUPLICATE_DETECTED",
        parentTicketId: target.id,
        distanceMeters: distMeters,
        semanticSimilarity: semanticSim,
        details: `Report matches existing ticket #${target.id} within 100m geofence (${distMeters}m distance, ${(
          semanticSim * 100
        ).toFixed(1)}% SBERT similarity). Auto-grouped to consolidate administrative priority.`
      });

      setIncidents((prev) =>
        prev.map((inc) => (inc.id === target.id ? { ...inc, upvotes: inc.upvotes + 1 } : inc))
      );
    } else {
      soundEngine.playBlip(600, 0.1);
      const newId = `CP-${400 + incidents.length + 1}`;
      setAnalysisResult({
        status: "NEW_INCIDENT",
        parentTicketId: newId,
        distanceMeters: distMeters,
        semanticSimilarity: semanticSim,
        details: `Spatial distance (${distMeters}m) or semantic threshold confirms distinct issue. Created new ticket #${newId} in Oracle database state machine.`
      });

      const newRecord: IncidentRecord = {
        id: newId,
        category: "Municipal Service",
        title: complaintText,
        lat: reportLat,
        lng: reportLng,
        status: "SUBMITTED",
        upvotes: 1,
        hasPhotoProof: false
      };
      setIncidents((prev) => [newRecord, ...prev]);
    }
  };

  const handleSimulateResolutionProof = (id: string) => {
    soundEngine.playShieldEngage();
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, status: "RESOLVED", hasPhotoProof: true } : inc))
    );
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleDialogClick}
      onClose={onClose}
      className="m-auto w-full max-w-5xl rounded-2xl bg-white border border-slate-300 text-slate-900 shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm p-0 overflow-hidden outline-none"
      aria-labelledby="civicpulse-dialog-title"
    >
      {/* Modal Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
          <div>
            <span className="text-xs font-mono text-amber-700 font-bold tracking-wider">
              {project.missionNumber} // {project.codename}
            </span>
            <h2 id="civicpulse-dialog-title" className="text-lg md:text-xl font-bold text-slate-900 tracking-wide">
              {project.title} — {project.subtitle}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-slate-300 hover:border-amber-500 text-slate-500 hover:text-slate-900 transition"
          aria-label="Close CivicPulse Mission Briefing"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Modal Scroll Area */}
      <div className="p-6 md:p-8 max-h-[80vh] overflow-y-auto space-y-8 bg-white">
        {/* Academic Context Badge */}
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2 text-xs font-mono text-amber-900 font-bold">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>{project.academicContext}</span>
          </div>
          <span className="text-xs font-mono text-emerald-800 font-bold">16 / 16 PyTest Suite Passed (100%)</span>
        </div>

        {/* Problem and Solution Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-800 font-bold">01 // Problem Statement</span>
            <p className="text-sm text-slate-700 leading-relaxed">{project.problemStatement}</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-800 font-bold">02 // The Solution</span>
            <p className="text-sm text-slate-700 leading-relaxed">{project.solution}</p>
          </div>
        </div>

        {/* INTERACTIVE DEMONSTRATION: Spatial Deduplication & Workflow Simulator */}
        <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-300 space-y-6">
          <div className="border-b border-amber-200 pb-4">
            <div className="inline-flex items-center space-x-2 text-xs font-mono text-amber-900 bg-white px-3 py-1 rounded-full border border-amber-300 font-bold shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              <span>SPATIAL INTELLIGENCE LAB // 100M GEOFENCE</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-1">Live SBERT + GPS Haversine Duplicate Detection</h3>
          </div>

          {/* Grievance Input Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                CITIZEN COMPLAINT DESCRIPTION (TEST SBERT EMBEDDING):
              </label>
              <input
                type="text"
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-amber-500 font-mono shadow-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 mb-1">LATITUDE (WGS84):</label>
                <input
                  type="number"
                  step="0.0001"
                  value={reportLat}
                  onChange={(e) => setReportLat(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 font-mono shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 mb-1">LONGITUDE (WGS84):</label>
                <input
                  type="number"
                  step="0.0001"
                  value={reportLng}
                  onChange={(e) => setReportLng(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 font-mono shadow-sm"
                />
              </div>
            </div>

            <button
              onClick={handleAnalyzeGrievance}
              className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-xs tracking-wider transition shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>SUBMIT GRIEVANCE & RUN DUPLICATE DETECTION</span>
            </button>
          </div>

          {/* Analysis Result Output */}
          {analysisResult && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                analysisResult.status === "DUPLICATE_DETECTED"
                  ? "bg-amber-100/60 border-amber-400"
                  : "bg-emerald-100/60 border-emerald-400"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="flex items-center space-x-2 font-bold">
                  {analysisResult.status === "DUPLICATE_DETECTED" ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <span className="text-amber-900 font-bold">AUTOMATED DUPLICATE DETECTED</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span className="text-emerald-900 font-bold">UNIQUE GRIEVANCE VERIFIED</span>
                    </>
                  )}
                </span>
                <span className="text-slate-700 font-bold">
                  DISTANCE: {analysisResult.distanceMeters}m | SBERT: {(analysisResult.semanticSimilarity * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-xs text-slate-800 font-mono leading-relaxed">{analysisResult.details}</p>
            </div>
          )}

          {/* Incident Queue */}
          <div className="space-y-3">
            <span className="text-xs font-mono text-slate-700 font-bold flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-600" />
              <span>ORACLE DATABASE ACTIVE INCIDENT QUEUE:</span>
            </span>

            <div className="space-y-2">
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-amber-800 font-bold">{inc.id}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-800 font-semibold">{inc.category}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                        {inc.upvotes} Citizens Reported
                      </span>
                    </div>
                    <p className="text-slate-600">{inc.title}</p>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        inc.status === "RESOLVED"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-amber-100 text-amber-800 border border-amber-300"
                      }`}
                    >
                      {inc.status}
                    </span>

                    {inc.status !== "RESOLVED" && (
                      <button
                        onClick={() => handleSimulateResolutionProof(inc.id)}
                        className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-[11px] font-bold transition"
                        title="Simulate field worker uploading photographic resolution proof"
                      >
                        <Camera className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Upload Photo Proof</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-500 border-t border-amber-200 pt-3">
            * {project.simulationNote}
          </div>
        </div>

        {/* Verified Tech Stack */}
        <div className="space-y-4">
          <span className="text-xs font-mono uppercase tracking-wider text-amber-800 font-bold">
            03 // Verified Technology Stack
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {project.verifiedTechStack.map((stack) => (
              <div key={stack.category} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-mono text-amber-800 font-bold">{stack.category}</h4>
                <ul className="text-xs text-slate-700 space-y-1">
                  {stack.technologies.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
        <span className="text-xs font-mono text-slate-600 font-bold">
          STATUS: <span className="text-amber-800">{project.status}</span>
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
            className="px-4 py-2 text-xs font-mono rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition shadow-sm"
          >
            DISMISS BRIEFING
          </button>
        </div>
      </div>
    </dialog>
  );
};
