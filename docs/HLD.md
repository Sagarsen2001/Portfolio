# OPERATION: ORIGIN — HIGH-LEVEL DESIGN (HLD)
## Cinematic AAA Game-Style Developer Portfolio
**Author:** Sagarsen Sethi (MCA, NIT Warangal | B.Sc. Physics, Berhampur University)  
**Document Version:** 1.0.0  
**Status:** Approved for Implementation  

---

## 1. Product Goals & Target Audience

### 1.1 Product Vision
To build an extraordinary, high-impact developer portfolio structured as a cinematic action-adventure game experience fused with a futuristic cyber-intelligence operations center. The portfolio establishes Sagarsen Sethi's authentic engineering capabilities across Information Retrieval, Applied AI/NLP, Geospatial Civic Systems, and Distributed Cyber-Defense.

### 1.2 Core Objectives
1. **Unforgettable First Impression:** A 3-scene cinematic opening (*Berhampur Origin* → *Jeep Journey* → *NIT Warangal Arrival*) that contextualizes the developer's authentic academic journey into an immersive game-world narrative.
2. **Instant Professional Utility:** Zero friction for recruiters. A persistent "Skip Intro" option, quick-access conventional Project Directory, verified Skills Matrix, verified Education Timeline, validated Contact Terminal, and a one-click verified Resume Download.
3. **Deep Technical Substance:** Three fully interactive, verified project mission simulations (*EGQAR Semantic Lab*, *CivicPulse Civic Intelligence*, *IoT DDoS Cyber Defense*) demonstrating real underlying principles with 100% honesty regarding simulated vs. live aspects.
4. **Resilient Production Engineering:** 60fps performance on modern hardware, full graceful degradation when WebGL is absent, responsive design from 360px mobile to 4K ultra-wide, WCAG 2.1 AA accessibility, and zero broken links.

### 1.3 Target Audience
- **Elite Tech Recruiters & Talent Partners:** Seeking evidence of high agency, backend proficiency, and systems thinking.
- **Engineering Managers & Tech Leads:** Evaluating real architectural decisions, code quality, ML pipelines, and distributed systems logic.
- **Fellow Developers & Researchers:** Interested in semantic retrieval, quantum-inspired state modeling, and SDN network security.

---

## 2. Core User Journeys

```mermaid
journey
    title Recruiter & Visitor Journey
    section Cinematic Ingress
      Arrive on page: 5: Visitor
      View Berhampur University establishing shot: 5: Visitor
      Experience tactical Jeep sequence & journey: 5: Visitor
      Arrive at NIT Warangal Operations Center: 5: Visitor
      (Or click Skip Intro anytime): 5: Recruiter
    section Tactical Dashboard
      Browse Central Operations Hub: 5: Recruiter
      Select Mission 01 (EGQAR): 5: Tech Lead
      Select Mission 02 (CivicPulse): 5: Tech Lead
      Select Mission 03 (IoT DDoS): 5: Security Lead
    section Interactive Missions
      Run EGQAR Semantic Ambiguity Demo: 5: AI Engineer
      Inspect CivicPulse GIS & State Machine: 5: Backend Lead
      Trigger IoT DDoS Defense Simulation: 5: Security Lead
    section Verification & Contact
      Review Verified Skills & Coursework: 5: Recruiter
      Inspect NIT Warangal & Berhampur Timeline: 5: Recruiter
      Download Verified PDF Resume: 5: Recruiter
      Submit Validated Contact Message: 5: Recruiter
```

---

## 3. Storyboard of the Cinematic Introduction

### Scene 1 — Berhampur University: The Origin
- **Setting:** Bhanja Bihar, Berhampur University, Odisha. Atmospheric dawn/dusk, brooding overcast skies, subtle volumetric fog, silhouette of campus gates, and academic architecture.
- **Camera:** Widescreen 2.39:1 letterbox. Slow dramatic push-in toward the archway.
- **Narrative Display:**
  > `BERHAMPUR UNIVERSITY`  
  > `THE BEGINNING OF THE JOURNEY`
- **Dramatic Inciting Event:** A stylized, non-graphic tactical crisis—an ominous dark tactical reconnaissance jeep approaches with headlights cutting through the mist. Distant EMP energy flash, dust cloud, subtle camera tremor.
- **Telemetry Readout:**
  > `[CRITICAL ALERT] ORIGIN EVENT DETECTED`  
  > `TARGET LOCUS: NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL`  
  > `INITIATING TACTICAL RELOCATION PROTOCOL...`
- **Transition:** Digital CRT scanline distortion and high-speed telemetry pulse wiping into Scene 2. Visible "SKIP INTRO" HUD button active at all times.

### Scene 2 — The Jeep Journey
- **Setting:** Rugged highway traverse under a dynamic twilight sky.
- **Visual Mechanics:** Low-angle 3D/parallax tracking shot of a matte-black tactical off-road vehicle with rotating wheels, directional headlight cones, dynamic dust trail, passing road markers, and telemetry coordinates shifting from Odisha (`19.30° N, 84.88° E`) toward Telangana (`17.98° N, 79.53° E`).
- **Pacing:** High kinetic energy, synchronized bass drone / engine hum, accelerating perspective.
- **Cinematic Message:**
  > `TRANSIT DISTANCE: 850 KM`  
  > `ACADEMIC VECTOR: ADVANCED SYSTEMS & INTELLIGENCE ARCHITECTURE`

### Scene 3 — NIT Warangal: The Arrival & Operations Center Reveal
- **Setting:** Iconic entrance and academic complex of National Institute of Technology Warangal at night.
- **Visual Mechanics:** Soft deep-blue atmospheric haze, amber streetlights, wet pavement reflections. The tactical vehicle sweeps into the campus perimeter. The camera orbits smoothly from vehicle rear to a majestic upward pan revealing the campus.
- **HUD Convergence:** Tactical military HUD elements transform into a sophisticated Developer Intelligence Operations Center interface.
- **Display:**
  > `WELCOME TO THE OPERATIONS CENTER`  
  > `THREE PROJECTS. THREE MISSIONS. ONE PORTFOLIO.`
- **Call-to-Action:** Seamless camera dolly into the holographic tactical map, landing on the Main Operations Dashboard.

---

## 4. Major Application Components & Architecture

```mermaid
flowchart TD
    subgraph UI_Layer["Presentation & Interface Tier"]
        HUD["Tactical HUD Overlay<br/>(System Status, Sound Toggle, Mode Switcher)"]
        Nav["Navigation Bar<br/>(Missions, Directory, Skills, Timeline, Contact)"]
        CinematicEngine["Cinematic Storyline Controller<br/>(Scene 1, Scene 2, Scene 3, Transitions)"]
        OperationsHub["Operations Center Dashboard<br/>(Tactical Globe, Project Holo-Cards, Telemetry)"]
        MissionModal["Mission Deep-Dive Workspaces<br/>(Full Screen Tactical Briefing & Interactive Simulators)"]
        StandardPortfolio["Conventional Portfolio Views<br/>(Filterable Directory, Skills Matrix, Timeline, Contact Form)"]
    end

    subgraph Sim_Layer["Interactive Simulation Engines"]
        EGQAR_Sim["EGQAR Semantic Lab<br/>Ambiguity Entropy, SBERT vectors, Contextual Collapse"]
        Civic_Sim["CivicPulse GIS Simulator<br/>SBERT+TF-IDF Duplicate Detection, 100m Geofence, State Machine"]
        DDoS_Sim["IoT DDoS Defense Simulator<br/>Packet Surge, RandomForest Detection, Ryu OpenFlow Drop Rules"]
    end

    subgraph Core_Layer["State & Audio Management"]
        SoundEngine["Web Audio API Synthesizer<br/>(Procedural tactical clicks, hums, alarms, mute safety)"]
        GameState["Global Portfolio State<br/>(Current Scene, Active Mission, Audio Muted, Reduced Motion)"]
        DataStore["Verified Developer Data Store<br/>(Sagarsen Sethi profile, verified repos, skills, education)"]
    end

    subgraph Render_Layer["Render Pipeline & Fallbacks"]
      ThreeCanvas["Three.js / React Three Fiber<br/>(WebGL 3D Environment, Lights, Post-processing)"]
      Canvas2DFallback["2D Canvas / CSS3 Matrix Fallback<br/>(Ultra-fast, zero-WebGL mobile fallback)"]
    end

    CinematicEngine --> ThreeCanvas
    CinematicEngine --> Canvas2DFallback
    OperationsHub --> ThreeCanvas
    OperationsHub --> Canvas2DFallback
    HUD --> GameState
    Nav --> GameState
    OperationsHub --> MissionModal
    MissionModal --> EGQAR_Sim
    MissionModal --> Civic_Sim
    MissionModal --> DDoS_Sim
    GameState --> SoundEngine
    DataStore --> StandardPortfolio
    DataStore --> OperationsHub
```

---

## 5. Screen & Navigation Flow

1. **Root Screen (`/`):**
   - Automatically loads Cinematic Intro if first visit; persists user preference in `sessionStorage`.
   - "SKIP INTRO" directly bypasses to **Operations Center**.
2. **Operations Center (`#operations`):**
   - 3D Holographic Project Terminal featuring Mission 01, 02, and 03.
   - Quick access tabs: `[MISSIONS]`, `[ALL PROJECTS]`, `[TECHNICAL SKILLS]`, `[ACADEMIC TIMELINE]`, `[CONTACT TERMINAL]`, `[RESUME PDF]`.
3. **Mission Overlays (`#mission-01`, `#mission-02`, `#mission-03`):**
   - Immersive fullscreen tactical dossier.
   - Verified Problem, Architecture, Stack, Results, GitHub Link.
   - Live interactive simulation widget with step-by-step telemetry.
4. **Accessible Modal Architecture:** Built using HTML `<dialog>` elements or semantic ARIA modal dialogs with focus trapping, `Escape` key listeners, and inert background handling.

---

## 6. Technology Choices & Rationale

| Layer | Technology | Rationale |
|---|---|---|
| **Core Framework** | React 18 + TypeScript | Type safety, clean state management, modular component boundaries. |
| **Build Tool** | Vite 5 | Instant HMR, optimized production bundling, rapid asset resolution. |
| **Styling** | Tailwind CSS + Custom CSS Variables | Utility-first rapid styling, dark-mode graphite theme, custom tactical grid overlays. |
| **3D Rendering** | Three.js + React Three Fiber / Drei | Industry standard for WebGL, declarative scene graphs, camera choreography. |
| **Motion & Cinematics** | GSAP (GreenSock) + Canvas 2D | Frame-accurate cinematic sequencing, easing curves, camera pan interpolations. |
| **Icons** | Lucide React | Clean, high-tech, geometric vector icons. |
| **Audio** | Procedural Web Audio API | Zero external audio asset download overhead; instant, latency-free tactical SFX; strictly obeys mute state and never autoplays without user interaction. |

---

## 7. Verified Project-Data Model

All personal data, project details, metrics, and URLs are strictly centralized in `src/data/portfolioData.ts`. No fabricated statistics or fictional employment claims.

### Projects
1. **EGQAR:**
   - **Title:** Entropy-Guided Quantum-Inspired Contextual Ambiguity Resolution for Semantic Retrieval
   - **Research Timeline:** May 2026 – Present
   - **Verified Stack:** Python, SBERT (`sentence-transformers`), FAISS, BM25 (`rank-bm25`), NumPy, Pandas, Scikit-learn, Flask.
   - **Verified Features:** Hybrid lexical+dense retrieval, Shannon entropy ambiguity quantification, contextual collapse onto sense eigenstates, Precision@K, Recall@K, MRR, nDCG benchmarks.
2. **CivicPulse:**
   - **Title:** Smart Citizen Grievance Management System & Spatial Workflow Platform
   - **Academic Locus:** MCA Final & Placement Project, NIT Warangal (July 2026 – Present)
   - **Verified Stack:** Python 3.13, Flask 3.x, Oracle Database Free (`FREEPDB1`), SBERT (`all-MiniLM-L6-v2`) + TF-IDF, Leaflet GIS, Haversine 100m radius threshold, PBKDF2 password hashing, 16/16 PyTest suite.
   - **Verified Features:** Automated duplicate detection combining semantic similarity and spatial geofence, 3-tier RBAC (Citizen, Admin, Field Worker), photographic resolution proof upload, SLA tracking.
3. **IoT DDoS Filtering:**
   - **Title:** Intelligent ML-Based Traffic Filtering System with Ryu SDN Mitigation
   - **Academic Locus:** Academic Mid-Semester Project, NIT Warangal
   - **Verified Repository:** `https://github.com/Sagarsen2001/IOT-DDOS-Filtering`
   - **Verified Stack:** Python 3.11, Flask, Scikit-learn RandomForestClassifier, Zeek flow monitor, Ryu SDN Controller, OpenFlow 1.3, Open vSwitch (OVS), Mininet, Mosquitto MQTT, SQLite, Docker.
   - **Verified Features:** Real-time flow classification, automatic `DROP` flow-rule push via Ryu REST API to OVS switch, self-contained safe DEMO MODE.
4. **LedgerGuard:**
   - **Title:** Agentic AI-Powered Financial Investigation & Intelligence Platform
   - **Academic Locus:** MCA Placement Project at NIT Warangal
   - **Verified Repository:** `https://github.com/Sagarsen2001/LedgerGuard`
   - **Verified Stack:** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, PostgreSQL 16 + `pgvector`, Redis 7, Scikit-learn (RF/LR/IF), XGBoost, SHAP, NetworkX, Sentence-Transformers, LangGraph, `sqlglot`, ReportLab, React 18, TypeScript, Vite, Tailwind CSS, Recharts.
   - **Verified Features:** Calibrated fraud scoring + separate anomaly scoring + SHAP attributions, 7-pattern NetworkX AML detection, Hybrid RAG (`pgvector` + FTS + RRF + abstention), bounded 6-node LangGraph workflow with AST-validated read-only SQL, mandatory HITL approval gates, PDF/HTML/JSON reports, 10/10 Pytest & 3/3 Vitest passing.

### Verified Academic Credentials
- **NIT Warangal (National Institute of Technology Warangal):**
  - Master of Computer Applications (MCA) | Expected 2027 (Roll No: 24MCF1R44) | CGPA: 6.8
- **Berhampur University, Odisha:**
  - Bachelor of Science (B.Sc.), Physics | Graduated 2022 | CGPA: 7.43
- **LeetCode:** 400+ Data Structures & Algorithms problems solved.

---

## 8. Animation & 3D Asset Strategy

1. **Zero-Dependency Procedural Aesthetics:**
   - Rather than relying on multi-megabyte external GLTF models that risk network stalls or 404s, all 3D scenes (tactical jeep silhouette, Berhampur gate, NIT Warangal archway, rotating quantum data core, IoT network node grid) are authored with precision procedural geometry, dynamic point lights, particulate atmospheric dust, and volumetric shadow shaders.
2. **Layered Parallax + Camera Interpolation:**
   - GSAP timeline-driven camera position (`Vector3`) and lookAt interpolation.
   - Smooth dampening on mouse move (desktop) and touch pan (mobile).
3. **Reduced Motion Adaptation:**
   - Query `@media (prefers-reduced-motion: reduce)`.
   - When active, all cutscene movements are immediately skipped or converted to instant soft fades; all continuous canvas rotations are frozen to static angles.

---

## 9. Performance & Progressive Enhancement

- **Adaptive Quality Tiering:**
  - Standard/High (Desktop WebGL enabled): Three.js canvas with particle dust, dynamic shadows, and 60fps camera choreography.
  - Low/Fallback (Mobile / WebGL disabled): High-performance CSS3 3D transforms and 2D Canvas vector renders with zero GPU memory overhead.
- **Lazy Rendering & Loop Throttling:**
  - Three.js render loop suspends automatically when tab is hidden (`document.visibilityState === 'hidden'`).
  - WebGL context loss listener (`webglcontextlost`) provides instant graceful fallback to the 2D HUD without crashing.
- **Resource Cleanup:**
  - Proper disposal of geometries, materials, textures, and requestAnimationFrame timers upon component unmount.

---

## 10. Safe Handling of Demo Simulations

1. **EGQAR Demo:** Self-contained client-side ambiguity solver testing queries (e.g., "Python", "Apple", "Bank", "Mercury") against sense clusters with real mathematical Shannon entropy computation $H(S) = -\sum p_i \log_2(p_i)$ and cosine similarity collapse. Transparently labeled: *"Interactive Visual Demonstration with Example Sense Space"*.
2. **CivicPulse Demo:** Simulated municipal grievance intake demonstrating duplicate detection when a citizen reports an issue within 100 meters with matching semantic embeddings. Explicitly labeled: *"Client-Side Demonstration Mode with Synthetic Incident Records"*.
3. **IoT DDoS Demo:** Simulated IoT device packet generator with adjustable traffic rate. Upon clicking *"RUN DEFENSE SIMULATION"*, packets surge, the Random Forest decision threshold (0.85) is breached, and simulated OpenFlow DROP rules isolate attacker IP `10.0.0.4`. Explicitly labeled: *"Self-Contained Safe Simulation Mode (Identical to Project DEMO MODE; no live packets or network modifications)"*.
4. **LedgerGuard Demo:** Client-side synthetic simulation stepping through the bounded 6-node LangGraph investigation pipeline (`orchestrator` → `transaction_analysis` → `aml_investigation` → `policy_research` → `evidence_verification` → `investigation_report`) with SHAP attributions, `sqlglot` AST read-only SQL display, Hybrid RAG citation verification, and mandatory HITL approval gate (`approved_simulated` / `request_followup` / `rejected`). Explicitly labeled as synthetic decision-support only.

---

## 11. Testing & Acceptance Matrix

- [x] Application compiles cleanly with TypeScript (`tsc --noEmit`).
- [x] Vite builds production bundle without warnings (`npm run build`).
- [x] All 3 cinematic scenes render smoothly and sequence correctly.
- [x] Skip Intro button immediately mounts Operations Center.
- [x] All 3 Mission dossiers open, render details, and execute interactive simulations.
- [x] Conventional views (All Projects, Skills, Timeline, Contact, Resume) function flawlessly.
- [x] Audio synthesizer responds to sound toggle; defaults to muted; zero unconsented autoplay.
- [x] Responsive layout verified at 360px, 768px, 1024px, and 1920px.
- [x] Verified resume PDF copied to public assets and downloads correctly.

---

## 12. Implementation Milestones

- **Phase 1: Foundation & Project Data:** Project initialization, Tailwind configuration, centralized `portfolioData.ts`, Web Audio sound engine.
- **Phase 2: 3D Scene & Cinematic Pipeline:** Berhampur origin, tactical jeep traverse, NIT Warangal arrival, camera director.
- **Phase 3: Operations Center & HUD:** Tactical UI overlay, mission selection cards, telemetry HUD, status bar.
- **Phase 4: Mission Workspaces:** Interactive simulators for EGQAR, CivicPulse, and IoT DDoS Filtering.
- **Phase 5: Professional Portfolio Sections:** Project directory, Skills matrix, Education timeline, Contact terminal with validation, Resume download.
- **Phase 6: Verification & Documentation:** Build validation, responsive tests, README with local run instructions.

