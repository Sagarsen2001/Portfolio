# OPERATION: ORIGIN // SAGARSEN SETHI (NITW)
## Cinematic AAA Game-Style Developer Portfolio

> **"Four Systems. One Engineer. An Entire World to Build."**  
> An extraordinary developer portfolio engineered with a **clean, modern light theme** and an **interactive daylight 3D environment** featuring lush green meadows, leafy trees, hometown residential buildings, and prominently branded university gates for **Berhampur University** and **NITW**. Built for **Sagarsen Sethi** (MCA Scholar at National Institute of Technology Warangal | B.Sc. Physics, Berhampur University).

---

## 🏛️ NITW Campus Plaza & The Four Project Buildings

When entering the **NITW Campus Plaza**, the visitor is welcomed into an open 3D daylight collegiate 2×2 quadrangle where all four project buildings are physically constructed off the central avenue around a manicured roundabout fountain plaza and prominently labeled:

1. 🏢 **Building 01: EGQAR LAB** (Deep Teal Banner — Front-West Wing)
   - *Entropy-Guided Quantum-Inspired Contextual Ambiguity Resolution for Semantic Retrieval*
   - Select by clicking the 3D building, clicking in the dock, or pressing `[1]`.
2. 🏢 **Building 02: CIVICPULSE CENTER** (Warm Amber Banner — Front-East Wing)
   - *Smart Citizen Grievance Management System & Spatial Platform*
   - Select by clicking the 3D building, clicking in the dock, or pressing `[2]`.
3. 🏢 **Building 03: IOT-DDOS DEFENSE OPS** (Deep Crimson Banner — Back-West Wing)
   - *Intelligent ML-Based Traffic Filtering System with Ryu SDN Mitigation*
   - Select by clicking the 3D building, clicking in the dock, or pressing `[3]`.
4. 🏢 **Building 04: LEDGERGUARD AI LAB** (Deep Indigo Banner — Back-East Wing)
   - *Agentic AI-Powered Financial Investigation & Intelligence Platform (ML + SHAP, NetworkX AML, pgvector Hybrid RAG, Bounded LangGraph & HITL)*
   - Select by clicking the 3D building, clicking in the dock, or pressing `[4]`.

---

## 🎯 How Building Selection & Presentations Work

1. **Campus Building Selection**:
   - As you navigate the campus plaza, each building features an illuminated rooftop beacon mast, an architectural signboard, and an interactive 3D waypoint.
   - At the bottom of the screen, the **Campus Building Selector Dock** allows you to choose any facility, track which buildings you have visited, and see high-level tech summaries.
2. **Smooth Entrance Transition**:
   - When you select a building, the camera glides smoothly through the plaza right up to that facility's glass entrance doors, accompanied by a synthesized security access chime.
3. **Executive Project Details Presentation**:
   - Once inside, you enter an executive full-screen presentation deck featuring:
     - **Hero Presentation Banner**: Displaying project title, academic context at NIT Warangal, status, and 3 key metrics.
     - **Interactive Live Simulation Console**: Test real Shannon entropy calculations and quantum-inspired state collapse (EGQAR), simulate GPS 100m geofencing duplicate detection (CivicPulse), trigger an attack flood and inspect real-time Ryu SDN OpenFlow 1.3 DROP flow rules (IoT-DDoS), or step through LedgerGuard's 6-node LangGraph workflow with SHAP attributions, NetworkX AML scan, Hybrid RAG policy citations, and mandatory Human-in-the-Loop (HITL) approval.
     - **Problem Statement vs. Engineering Architecture Solution**: High-contrast comparative breakdown.
     - **System Architecture Blueprint**: Visual data flow pipeline.
     - **Verified Production Technology Stack**: Categorized framework, machine learning, and database tools.
     - **Verified Engineering Features & Test Results**: Quantitative benchmarks and test pass verification.
     - **Top & Bottom Controls**: Return to the 3D campus plaza anytime with `[ESC]` or `[EXIT TO CAMPUS]`, or step directly to the next facility using `[NEXT FACILITY]`.

---

## ⚡ Quick Start & Local Development Commands

### Prerequisites
- **Node.js:** v18.x or v20.x (`v20.16.0` tested)
- **npm:** v9.x or v10.x (`10.8.1` tested)

### 1. Open Terminal and Navigate to Project
```powershell
cd e:\PortFolio\portfolio-site
```

### 2. Install Dependencies (if not already installed)
```powershell
npm install
```

### 3. Launch Development Server
```powershell
npm run dev
```
Open **`http://localhost:5173`** in any modern web browser.

### 4. Build for Production
```powershell
npm run build
```
Generates an optimized production bundle inside `dist/` with chunk splitting.

### 5. Preview Production Build
```powershell
npm run preview
```
Serves the production build locally at `http://localhost:4173`.

---

## 🎮 Key Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `[1]` | Choose and enter **Building 01: EGQAR LAB** |
| `[2]` | Choose and enter **Building 02: CIVICPULSE CENTER** |
| `[3]` | Choose and enter **Building 03: IOT-DDOS DEFENSE OPS** |
| `[4]` | Choose and enter **Building 04: LEDGERGUARD AI LAB** |
| `[ESC]` | Return to the 3D Campus Plaza from any presentation or skip cinematic intro |
| `[M]` | Toggle procedural Web Audio API tactical sound effects |
| `[SPACE]` | Skip cinematic intro sequence |

---

## 🛠️ How to Customize Personal Information & Assets

All personal details, project metrics, education entries, and links are centralized in a single file:  
👉 **[`portfolio-site/src/data/portfolioData.ts`](portfolio-site/src/data/portfolioData.ts)**

- **Update Name, Bio, or Social Links:** Edit `DEVELOPER_PROFILE`.
- **Add or Modify Project Features:** Edit `PROJECTS`.
- **Update Skills or LeetCode Stats:** Edit `SKILL_CATEGORIES`.
- **Update Education or CGPA:** Edit `EDUCATION_CHAPTERS`.
- **Replace Resume PDF:** Overwrite `portfolio-site/public/assets/Sagarsen_Sethi_Resume.pdf`.

---

## 📁 Repository Directory Structure

```
e:\PortFolio\
├── docs/
│   └── HLD.md                          # High-Level Design Document
├── portfolio-site/
│   ├── public/
│   │   └── assets/
│   │       └── Sagarsen_Sethi_Resume.pdf # Verified NIT Warangal Resume PDF
│   ├── src/
│   │   ├── components/
│   │   │   ├── campus/
│   │   │   │   └── CampusPlazaView.tsx   # 3D Campus HUD & Building Selector Dock
│   │   │   ├── presentation/
│   │   │   │   └── ProjectPresentationView.tsx # Executive Project Presentation Deck
│   │   │   ├── cinematic/
│   │   │   │   ├── CinematicCanvas.tsx   # Three.js 3D Daylight Green Environment
│   │   │   │   └── CinematicController.tsx # Cinematic Storyboard & Subtitles
│   │   │   └── sections/
│   │   │       ├── ProjectsDirectory.tsx # All Projects Table
│   │   │       ├── SkillsSection.tsx     # Categorized Skills Matrix
│   │   │       ├── EducationTimeline.tsx # Academic Timeline (Berhampur & NITW)
│   │   │       └── ContactTerminal.tsx   # Validated Contact Terminal
│   │   ├── data/
│   │   │   └── portfolioData.ts          # Centralized Developer & Project Data
│   │   ├── utils/
│   │   │   └── soundEngine.ts            # Procedural Web Audio API Synthesizer
│   │   ├── App.tsx                       # Main Reactive Orchestrator
│   │   ├── index.css                     # Light Theme Styling
│   │   └── main.tsx                      # Root Entrypoint
│   ├── index.html                        # Semantic HTML
│   └── vite.config.ts                    # Vite 5 + Rollup Chunk Optimization
└── README.md
```
