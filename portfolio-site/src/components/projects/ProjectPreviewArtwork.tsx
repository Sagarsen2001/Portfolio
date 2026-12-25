interface ProjectPreviewArtworkProps {
  projectId: string;
}

/**
 * Bespoke dark-mode architectural SVG previews tailored to each project's real pipeline.
 */
export function ProjectPreviewArtwork({ projectId }: ProjectPreviewArtworkProps) {
  if (projectId === "ledgerguard") {
    return (
      <svg
        viewBox="0 0 420 180"
        className="w-full h-full"
        role="img"
        aria-label="LedgerGuard 6-node LangGraph, SHAP and NetworkX AML pipeline preview"
      >
        <defs>
          <linearGradient id="lg-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10243D" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#050914" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" rx="12" fill="url(#lg-grad)" />
        {/* Subtle coordinate grid */}
        <g stroke="#C9D9F0" strokeOpacity="0.06" strokeWidth="1">
          <line x1="0" y1="45" x2="420" y2="45" />
          <line x1="0" y1="90" x2="420" y2="90" />
          <line x1="0" y1="135" x2="420" y2="135" />
          <line x1="105" y1="0" x2="105" y2="180" />
          <line x1="210" y1="0" x2="210" y2="180" />
          <line x1="315" y1="0" x2="315" y2="180" />
        </g>

        {/* Bounded LangGraph Node Chain */}
        <path
          d="M 44 52 L 116 52 L 188 52 L 260 52 L 332 52 L 382 52"
          stroke="#F5BD67"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          fill="none"
        />
        {[
          { x: 44, label: "ORCH" },
          { x: 116, label: "ML+SHAP" },
          { x: 188, label: "AML" },
          { x: 260, label: "RAG" },
          { x: 332, label: "VERIFY" },
          { x: 382, label: "HITL" }
        ].map((n, idx) => (
          <g key={n.label}>
            <circle
              cx={n.x}
              cy={52}
              r={idx === 5 ? 11 : 9}
              fill="#091426"
              stroke={idx === 5 ? "#F5BD67" : "#70D6FF"}
              strokeWidth="1.5"
            />
            <circle cx={n.x} cy={52} r={3} fill={idx === 5 ? "#F5BD67" : "#C9D9F0"} />
            <text
              x={n.x}
              y={33}
              textAnchor="middle"
              fill="#9BA9BD"
              fontSize="8"
              fontFamily="monospace"
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* SHAP Feature Impact Bars */}
        <g transform="translate(28, 86)">
          <text x="0" y="10" fill="#C9D9F0" fontSize="9" fontFamily="monospace">
            CALIBRATED ML + SHAP (PR-AUC 1.00)
          </text>
          <rect x="0" y="18" width="160" height="7" rx="3" fill="#10243D" />
          <rect x="0" y="18" width="132" height="7" rx="3" fill="#F5BD67" />
          <rect x="0" y="32" width="160" height="7" rx="3" fill="#10243D" />
          <rect x="0" y="32" width="108" height="7" rx="3" fill="#70D6FF" />
          <rect x="0" y="46" width="160" height="7" rx="3" fill="#10243D" />
          <rect x="0" y="46" width="84" height="7" rx="3" fill="#C9D9F0" />
          <text x="0" y="70" fill="#9BA9BD" fontSize="8" fontFamily="monospace">
            sqlglot AST Guard • pgvector RRF
          </text>
        </g>

        {/* AML Network Graph Mini Cluster */}
        <g transform="translate(245, 86)">
          <text x="0" y="10" fill="#C9D9F0" fontSize="9" fontFamily="monospace">
            NETWORKX AML (7 PATTERNS)
          </text>
          <line x1="25" y1="45" x2="72" y2="28" stroke="#70D6FF" strokeOpacity="0.6" strokeWidth="1.2" />
          <line x1="72" y1="28" x2="128" y2="45" stroke="#F5BD67" strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="25" y1="45" x2="72" y2="62" stroke="#C9D9F0" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="72" y1="62" x2="128" y2="45" stroke="#70D6FF" strokeOpacity="0.6" strokeWidth="1.2" />
          <circle cx="25" cy="45" r="6" fill="#091426" stroke="#C9D9F0" strokeWidth="1.5" />
          <circle cx="72" cy="28" r="7" fill="#091426" stroke="#F5BD67" strokeWidth="1.5" />
          <circle cx="72" cy="62" r="5" fill="#091426" stroke="#70D6FF" strokeWidth="1.5" />
          <circle cx="128" cy="45" r="7" fill="#091426" stroke="#F5BD67" strokeWidth="1.5" />
        </g>
      </svg>
    );
  }

  if (projectId === "egqar") {
    return (
      <svg
        viewBox="0 0 420 180"
        className="w-full h-full"
        role="img"
        aria-label="EGQAR Shannon entropy and contextual semantic collapse diagram"
      >
        <defs>
          <linearGradient id="eg-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#091426" />
            <stop offset="100%" stopColor="#050914" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" rx="12" fill="url(#eg-grad)" />
        {/* Superposition waves collapsing into a single eigenstate */}
        <path
          d="M 24 92 Q 70 42 120 92 T 210 92"
          fill="none"
          stroke="#70D6FF"
          strokeWidth="1.8"
          strokeOpacity="0.85"
        />
        <path
          d="M 24 92 Q 70 142 120 92 T 210 92"
          fill="none"
          stroke="#C9D9F0"
          strokeWidth="1.4"
          strokeOpacity="0.55"
          strokeDasharray="4 4"
        />
        {/* Collapse Operator Node */}
        <rect
          x="196"
          y="64"
          width="42"
          height="56"
          rx="8"
          fill="#10243D"
          stroke="#F5BD67"
          strokeWidth="1.5"
        />
        <text x="217" y="96" textAnchor="middle" fill="#F5BD67" fontSize="13" fontFamily="monospace" fontWeight="bold">
          H(S)
        </text>
        {/* Collapsed Target Sense Trajectory */}
        <path d="M 238 92 L 386 64" stroke="#F5BD67" strokeWidth="2.2" fill="none" />
        <path d="M 238 92 L 386 124" stroke="#C9D9F0" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="3 3" fill="none" />
        <circle cx="386" cy="64" r="6" fill="#F5BD67" />
        <circle cx="386" cy="124" r="4" fill="#9BA9BD" fillOpacity="0.4" />
        <text x="28" y="28" fill="#70D6FF" fontSize="9" fontFamily="monospace">
          SUPERPOSITION |Ψ⟩ = α|S₁⟩ + β|S₂⟩
        </text>
        <text x="255" y="48" fill="#F5BD67" fontSize="9" fontFamily="monospace">
          COLLAPSED SENSE • FAISS RE-RANK
        </text>
        <text x="28" y="160" fill="#9BA9BD" fontSize="8.5" fontFamily="monospace">
          BM25 + SBERT + SHANNON ENTROPY RESOLUTION
        </text>
      </svg>
    );
  }

  if (projectId === "civicpulse") {
    return (
      <svg
        viewBox="0 0 420 180"
        className="w-full h-full"
        role="img"
        aria-label="CivicPulse GeoJSON ward geofencing and 100m Haversine map preview"
      >
        <rect width="420" height="180" rx="12" fill="#071022" />
        {/* Stylized Ward Map Streets */}
        <g stroke="#C9D9F0" strokeOpacity="0.1" strokeWidth="1">
          <path d="M 20 140 L 160 40 L 360 70" fill="none" />
          <path d="M 60 20 L 210 165" fill="none" />
          <path d="M 240 20 L 310 160" fill="none" />
        </g>
        {/* GeoJSON Polygon Ward Boundary */}
        <polygon
          points="75,45 205,32 255,95 190,148 88,125"
          fill="#10243D"
          fillOpacity="0.65"
          stroke="#70D6FF"
          strokeWidth="1.5"
          strokeDasharray="5 3"
        />
        {/* 100m Haversine Radius */}
        <circle
          cx="165"
          cy="88"
          r="32"
          fill="#F5BD67"
          fillOpacity="0.12"
          stroke="#F5BD67"
          strokeWidth="1.4"
        />
        <circle cx="165" cy="88" r="5" fill="#F5BD67" />
        <circle cx="176" cy="94" r="3.5" fill="#C9D9F0" />
        <text x="275" y="50" fill="#F4F7FC" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
          100m HAVERSINE
        </text>
        <text x="275" y="66" fill="#9BA9BD" fontSize="8.5" fontFamily="monospace">
          GeoJSON Geofence
        </text>
        <text x="275" y="92" fill="#70D6FF" fontSize="8.5" fontFamily="monospace">
          CLIP (ViT-B/32)
        </text>
        <text x="275" y="108" fill="#9BA9BD" fontSize="8.5" fontFamily="monospace">
          SBERT + TF-IDF Dedup
        </text>
        <text x="275" y="134" fill="#F5BD67" fontSize="8.5" fontFamily="monospace">
          Oracle DB • 16/16 PyTest
        </text>
      </svg>
    );
  }

  // IoT DDoS Filtering
  return (
    <svg
      viewBox="0 0 420 180"
      className="w-full h-full"
      role="img"
      aria-label="IoT DDoS Filtering Random Forest and Ryu OpenFlow 1.3 SDN mitigation diagram"
    >
      <rect width="420" height="180" rx="12" fill="#071022" />
      {/* IoT Edge Nodes */}
      {[36, 90, 144].map((ny, i) => (
        <g key={ny}>
          <rect
            x="24"
            y={ny - 12}
            width="68"
            height="24"
            rx="6"
            fill="#091426"
            stroke={i === 2 ? "#ef4444" : "#70D6FF"}
            strokeWidth="1.2"
          />
          <text
            x="58"
            y={ny + 3}
            textAnchor="middle"
            fill={i === 2 ? "#fca5a5" : "#C9D9F0"}
            fontSize="8.5"
            fontFamily="monospace"
          >
            10.0.0.{i + 1}
          </text>
          <line
            x1="92"
            y1={ny}
            x2="165"
            y2="90"
            stroke={i === 2 ? "#ef4444" : "#70D6FF"}
            strokeOpacity={i === 2 ? 0.8 : 0.45}
            strokeDasharray={i === 2 ? "3 3" : undefined}
            strokeWidth="1.4"
          />
        </g>
      ))}
      {/* Open vSwitch + Ryu SDN */}
      <rect x="165" y="64" width="84" height="52" rx="10" fill="#10243D" stroke="#F5BD67" strokeWidth="1.5" />
      <text x="207" y="86" textAnchor="middle" fill="#F4F7FC" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
        OVS + RYU
      </text>
      <text x="207" y="102" textAnchor="middle" fill="#F5BD67" fontSize="8" fontFamily="monospace">
        OpenFlow 1.3
      </text>

      {/* ML Classifier & DROP Output */}
      <line x1="249" y1="90" x2="288" y2="90" stroke="#F5BD67" strokeWidth="1.5" />
      <rect x="288" y="42" width="108" height="96" rx="10" fill="#091426" stroke="#C9D9F0" strokeOpacity="0.22" />
      <text x="300" y="66" fill="#70D6FF" fontSize="8.5" fontFamily="monospace">
        RandomForest ML
      </text>
      <text x="300" y="86" fill="#F5BD67" fontSize="8.5" fontFamily="monospace">
        conf ≥ 0.85
      </text>
      <text x="300" y="106" fill="#ef4444" fontSize="8.5" fontFamily="monospace">
        actions=DROP
      </text>
      <text x="300" y="124" fill="#9BA9BD" fontSize="8" fontFamily="monospace">
        Zeek + Mininet
      </text>
    </svg>
  );
}
