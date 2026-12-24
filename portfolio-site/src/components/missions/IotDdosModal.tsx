import { useState, useEffect, useRef } from "react";
import { X, ShieldAlert, Cpu, Server, Play, RefreshCw, ExternalLink, ShieldCheck } from "lucide-react";
import { PROJECTS } from "../../data/portfolioData";
import { soundEngine } from "../../utils/soundEngine";

interface IotDdosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SimulationPhase = "IDLE" | "NORMAL_TRAFFIC" | "ATTACK_SURGE" | "ML_INSPECTING" | "MITIGATION_ACTIVE" | "RESTORED";

interface NetworkNode {
  ip: string;
  name: string;
  role: string;
  rate: number;
  status: "NORMAL" | "ATTACKING" | "BLOCKED";
}

const INITIAL_NODES: NetworkNode[] = [
  { ip: "10.0.0.1", name: "Surveillance Camera", role: "RTSP Video Stream", rate: 32, status: "NORMAL" },
  { ip: "10.0.0.2", name: "Smart Thermostat", role: "Telemetry Sensor", rate: 8, status: "NORMAL" },
  { ip: "10.0.0.3", name: "Industrial Meter", role: "Modbus/MQTT Telemetry", rate: 14, status: "NORMAL" },
  { ip: "10.0.0.4", name: "Compromised Edge Hub", role: "Target Node (Vector)", rate: 12, status: "NORMAL" }
];

export const IotDdosModal = ({ isOpen, onClose }: IotDdosModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const project = PROJECTS[2];

  const [nodes, setNodes] = useState<NetworkNode[]>(INITIAL_NODES);
  const [phase, setPhase] = useState<SimulationPhase>("IDLE");
  const [totalPps, setTotalPps] = useState<number>(66);
  const [mlConfidence, setMlConfidence] = useState<number>(0.08);
  const [activeDropRule, setActiveDropRule] = useState<string | null>(null);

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

  const handleRunSimulation = () => {
    if (phase !== "IDLE" && phase !== "RESTORED") return;

    soundEngine.playBlip(800, 0.1);
    setPhase("NORMAL_TRAFFIC");
    setTotalPps(66);
    setMlConfidence(0.08);
    setActiveDropRule(null);

    setTimeout(() => {
      setPhase("ATTACK_SURGE");
      soundEngine.playAlert();
      setNodes((prev) =>
        prev.map((n) => (n.ip === "10.0.0.4" ? { ...n, rate: 1480, status: "ATTACKING" } : n))
      );
      setTotalPps(1534);
    }, 1500);

    setTimeout(() => {
      setPhase("ML_INSPECTING");
      soundEngine.playBlip(920, 0.08);
      setMlConfidence(0.994);
    }, 3200);

    setTimeout(() => {
      setPhase("MITIGATION_ACTIVE");
      soundEngine.playShieldEngage();
      setActiveDropRule("ovs-ofctl add-flow s1 priority=65535,dl_type=0x0800,nw_src=10.0.0.4,actions=drop");
      setNodes((prev) =>
        prev.map((n) => (n.ip === "10.0.0.4" ? { ...n, rate: 0, status: "BLOCKED" } : n))
      );
      setTotalPps(54);
    }, 4800);

    setTimeout(() => {
      setPhase("RESTORED");
      soundEngine.playSuccess();
    }, 6500);
  };

  const handleReset = () => {
    soundEngine.playBlip(500, 0.05);
    setNodes(INITIAL_NODES);
    setPhase("IDLE");
    setTotalPps(66);
    setMlConfidence(0.08);
    setActiveDropRule(null);
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleDialogClick}
      onClose={onClose}
      className="m-auto w-full max-w-5xl rounded-2xl bg-white border border-slate-300 text-slate-900 shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm p-0 overflow-hidden outline-none"
      aria-labelledby="iot-ddos-dialog-title"
    >
      {/* Modal Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
          <div>
            <span className="text-xs font-mono text-red-700 font-bold tracking-wider">
              {project.missionNumber} // {project.codename}
            </span>
            <h2 id="iot-ddos-dialog-title" className="text-lg md:text-xl font-bold text-slate-900 tracking-wide">
              {project.title} — {project.subtitle}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-slate-300 hover:border-red-500 text-slate-500 hover:text-slate-900 transition"
          aria-label="Close IoT DDoS Mission Briefing"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Modal Scroll Area */}
      <div className="p-6 md:p-8 max-h-[80vh] overflow-y-auto space-y-8 bg-white">
        {/* Project Context & Verified Repository */}
        <div className="p-4 rounded-xl bg-red-50 border border-red-300 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2 text-xs font-mono text-red-900 font-bold">
            <ShieldCheck className="w-4 h-4 text-red-600" />
            <span>Repository: Sagarsen2001/IOT-DDOS-Filtering</span>
          </div>
          <span className="text-xs font-mono text-emerald-800 font-bold">Ryu SDN OpenFlow 1.3 Controller</span>
        </div>

        {/* Problem and Solution Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-red-800 font-bold">01 // Threat Landscape</span>
            <p className="text-sm text-slate-700 leading-relaxed">{project.problemStatement}</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-red-800 font-bold">02 // Autonomous Defense</span>
            <p className="text-sm text-slate-700 leading-relaxed">{project.solution}</p>
          </div>
        </div>

        {/* INTERACTIVE DEMONSTRATION: Cyber Defense Command Center */}
        <div className="p-6 rounded-2xl bg-red-50/50 border border-red-300 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-red-200 pb-4">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-red-900 bg-white px-3 py-1 rounded-full border border-red-300 font-bold shadow-sm">
                <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                <span>CYBER COMMAND // CLOSED-LOOP SDN DEFENSE</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">Real-Time Threat Detection & OpenFlow Flow Mitigation</h3>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleRunSimulation}
                disabled={phase !== "IDLE" && phase !== "RESTORED"}
                className={`flex items-center space-x-1.5 px-4 py-2 text-xs font-mono font-bold rounded-lg transition shadow-sm ${
                  phase !== "IDLE" && phase !== "RESTORED"
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-700 text-white"
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>RUN DEFENSE SIMULATION</span>
              </button>

              <button
                onClick={handleReset}
                className="p-2 text-slate-600 hover:text-slate-900 rounded-lg bg-white border border-slate-300 transition"
                title="Reset Simulation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Defense Telemetry Gauges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-slate-500 font-bold">TOTAL NETWORK INGRESS RATE</span>
              <div
                className={`text-2xl font-mono font-bold ${
                  totalPps > 500 ? "text-red-600 animate-pulse" : "text-emerald-700"
                }`}
              >
                {totalPps} <span className="text-xs font-normal text-slate-500">pkts/sec</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-slate-500 font-bold">RANDOM FOREST CONFIDENCE</span>
              <div
                className={`text-2xl font-mono font-bold ${
                  mlConfidence >= 0.85 ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {(mlConfidence * 100).toFixed(1)}%{" "}
                <span className="text-xs font-normal text-slate-500 font-semibold">
                  {mlConfidence >= 0.85 ? "[DDOS ALERT]" : "[BENIGN]"}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-slate-500 font-bold">RYU OPENFLOW MITIGATION</span>
              <div className="text-sm font-mono font-bold text-amber-800">
                {activeDropRule ? "DROP RULE ACTIVE" : "MONITORING (PASS-THRU)"}
              </div>
            </div>
          </div>

          {/* Network Node Topology */}
          <div className="space-y-3">
            <span className="text-xs font-mono text-slate-700 font-bold flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              <span>MININET VIRTUAL IOT NODES & OPEN VSWITCH (OVS) TOPOLOGY:</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {nodes.map((node) => (
                <div
                  key={node.ip}
                  className={`p-3.5 rounded-xl border transition shadow-sm ${
                    node.status === "ATTACKING"
                      ? "bg-red-100 border-red-500 animate-pulse"
                      : node.status === "BLOCKED"
                      ? "bg-slate-100 border-amber-400 opacity-70"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="font-bold text-slate-900">{node.ip}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        node.status === "ATTACKING"
                          ? "bg-red-600 text-white"
                          : node.status === "BLOCKED"
                          ? "bg-amber-600 text-white"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-slate-800">{node.name}</div>
                  <div className="text-[11px] text-slate-600 mb-2">{node.role}</div>

                  <div className="text-[11px] font-mono font-semibold text-emerald-800">
                    FLOW: {node.rate} pkts/s
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ryu Controller Flow Rule Terminal */}
          {activeDropRule && (
            <div className="p-4 rounded-xl bg-slate-900 border border-red-400 space-y-2 text-white">
              <span className="text-xs font-mono text-red-400 flex items-center space-x-1.5 font-bold">
                <Server className="w-3.5 h-3.5" />
                <span>DYNAMIC OPENFLOW 1.3 FLOW RULE INSTALLED BY RYU CONTROLLER:</span>
              </span>
              <div className="p-2.5 rounded-lg bg-black border border-slate-800 font-mono text-xs text-red-300 overflow-x-auto">
                <code>{activeDropRule}</code>
              </div>
              <p className="text-[11px] font-mono text-emerald-400">
                ✓ Line-rate packet drop active at switch port. Legitimate devices (10.0.0.1 - 10.0.0.3) suffer 0% packet loss.
              </p>
            </div>
          )}

          <div className="text-[11px] font-mono text-slate-500 border-t border-red-200 pt-3">
            * {project.simulationNote}
          </div>
        </div>

        {/* Verified Tech Stack */}
        <div className="space-y-4">
          <span className="text-xs font-mono uppercase tracking-wider text-red-800 font-bold">
            03 // Verified Technology Stack
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {project.verifiedTechStack.map((stack) => (
              <div key={stack.category} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-mono text-red-800 font-bold">{stack.category}</h4>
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
          STATUS: <span className="text-red-700">{project.status}</span>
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
            className="px-4 py-2 text-xs font-mono rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition shadow-sm"
          >
            DISMISS BRIEFING
          </button>
        </div>
      </div>
    </dialog>
  );
};
