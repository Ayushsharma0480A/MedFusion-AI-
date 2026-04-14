<div align="center">
  <img src="public/favicon.svg" width="80" height="80" alt="MedFusion AI Logo" />
  <h1>MedFusion AI</h1>
  <p><strong>Multi-Source Medical Intelligence · Powered by Gemma 4</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Gemma_4-26B_MoE-blue?style=for-the-badge&logo=google" alt="Gemma 4" />
    <img src="https://img.shields.io/badge/Track-Health_%26_Sciences-green?style=for-the-badge" alt="Track" />
    <img src="https://img.shields.io/badge/Hackathon-Gemma_4_Good-purple?style=for-the-badge" alt="Hackathon" />
  </p>
</div>

---

## 🧬 The Problem

Modern clinical diagnosis relies on **multiple disconnected data sources** — lab reports, imaging, patient history — analyzed in isolation. A radiologist reads the X-ray. A pathologist reads the lab panel. But **no system correlates them together** in real time.

> *"A high WBC count alone is non-specific. A lung opacity alone could be many things. But WBC 18.2 + CRP 145 + bilateral ground-glass opacities together? That's severe bacterial pneumonia with 94% confidence."*

**MedFusion AI** bridges this gap by performing **multi-source fusion analysis** — combining lab reports (PDFs) and medical images (X-rays, dermoscopy) into a unified diagnostic intelligence system.

## 🚀 What MedFusion AI Does

```
┌─────────────────────┐     ┌─────────────────────┐
│   📄 Lab Report     │     │   🖼️ Medical Image   │
│   (PDF/TXT)         │     │   (X-ray/Dermoscopy) │
└─────────┬───────────┘     └────────┬────────────┘
          │                          │
          ▼                          ▼
┌─────────────────────┐     ┌─────────────────────┐
│ Biomarker Extraction│     │ Gemma 4 Vision      │
│ (pdfplumber + AI)   │     │ Analysis            │
└─────────┬───────────┘     └────────┬────────────┘
          │                          │
          └──────────┬───────────────┘
                     ▼
          ┌─────────────────────┐
          │  🧠 Fusion Engine   │
          │  Multi-Source       │
          │  Correlation        │
          └─────────┬───────────┘
                    │
        ┌───────────┼───────────┐
        ▼           ▼           ▼
  ┌──────────┐ ┌──────────┐ ┌──────────────┐
  │ Combined │ │   Risk   │ │  Clinical    │
  │ Diagnosis│ │ Analysis │ │ Recommend.   │
  └──────────┘ └──────────┘ └──────────────┘
```

### Key Features

| Feature | Description |
|---------|-------------|
| **Multi-Source Fusion** | Correlates lab biochemistry with imaging findings — most projects use only one data source |
| **3 Clinical Specialties** | Pulmonology (Pneumonia), Dermatology (Melanoma), Cardiology (Heart Failure) |
| **Dual Mode** | **Live AI** (real Gemma 4 backend) + **Demo Mode** (synthetic clinical personas) |
| **Risk Stratification** | Color-coded risk charts across 6 clinical dimensions |
| **Evidence Links** | Shows exactly which lab finding maps to which image finding with confidence % |
| **Edge-Ready** | Designed for local Gemma 4 E2B/E4B processing — no patient data leaves the device |

## 🛠️ Technical Architecture

### Frontend (React + TypeScript + Vite)
- **Framer Motion** — Fluid page transitions and micro-interactions
- **Recharts** — Risk stratification visualization
- **Glassmorphism CSS** — Premium "Clinical Futurism" design system
- **react-dropzone** — Drag-and-drop file uploads

### Backend (Python + FastAPI)
- **pdfplumber** — Intelligent PDF text and table extraction
- **Google GenAI SDK** — Gemma 4 (26B MoE) for:
  - Structured biomarker extraction from raw text
  - Medical image analysis via Vision
  - Multi-source fusion reasoning
- **3-Stage Pipeline**: Extract → Analyze → Fuse

### Model Usage
| Stage | Model | Purpose |
|-------|-------|---------|
| PDF Extraction | `gemma-4-27b-it` | Extract structured biomarkers from free-text lab reports |
| Image Analysis | `gemma-4-27b-it` | Analyze X-rays, dermoscopy for visual findings |
| Fusion Diagnosis | `gemma-4-27b-it` | Correlate lab + image findings into unified diagnosis |

## 📦 Quick Start

### Frontend Only (Demo Mode)
```bash
# Clone and install
git clone https://github.com/YOUR_USERNAME/medfusion-ai.git
cd medfusion-ai
npm install

# Start dev server
npm run dev
# → Opens at http://localhost:5173
```

### Full Stack (Live AI Mode)
```bash
# 1. Install Python dependencies
cd backend
pip install -r requirements.txt

# 2. Set your Gemini API key (for Gemma 4 access)
# Windows:
set GEMINI_API_KEY=your_api_key_here
# Linux/Mac:
export GEMINI_API_KEY=your_api_key_here

# 3. Start backend
python server.py
# → Backend at http://localhost:8000

# 4. Start frontend (in another terminal)
cd ..
npm run dev
# → Frontend at http://localhost:5173
# → Will auto-detect backend and switch to Live AI mode
```

## 🎯 Clinical Scenarios

### 1. Respiratory Distress 🫁
- **Image**: Chest X-ray showing bilateral ground-glass opacities
- **Lab**: WBC 18.2, CRP 145, Procalcitonin 2.8, SpO2 91%
- **Fusion Result**: Community-Acquired Pneumonia (94% confidence, HIGH risk)
- **Key Correlation**: High WBC + Neutrophilia ↔ Consolidation = Bacterial pneumonia (96%)

### 2. Suspicious Skin Lesion 🔬
- **Image**: Dermoscopy showing ABCDE-positive lesion with blue-white veil
- **Lab**: S100B 0.18 µg/L, MIA 12.5 ng/mL, Low Vitamin D
- **Fusion Result**: Melanoma Cannot Be Excluded (91% confidence, HIGH risk)
- **Key Correlation**: Elevated S100B + MIA ↔ ABCDE-positive = Melanoma concordance (93%)

### 3. Cardiac Decompensation ❤️
- **Image**: Chest X-ray showing cardiomegaly (CTR 0.58), Kerley B lines
- **Lab**: BNP 450, Troponin I 0.08, eGFR 52, HbA1c 7.2%
- **Fusion Result**: Acute Decompensated Heart Failure (93% confidence, HIGH risk)
- **Key Correlation**: BNP elevation ↔ Cardiomegaly + Cephalization = HF confirmed (96%)

## 🎨 Design Philosophy: "Clinical Futurism"

- **Palette**: Obsidian backgrounds with neon cyan/purple accents
- **Components**: Frosted glass (glassmorphism) with micro-interactions
- **Typography**: Inter (UI) + JetBrains Mono (data)
- **Animations**: Spring-based transitions, pulsing indicators, scanning overlays

## 📁 Project Structure

```
medfusion-ai/
├── backend/
│   ├── server.py          # FastAPI backend with Gemma 4
│   └── requirements.txt   # Python dependencies
├── src/
│   ├── App.tsx            # Main application (Upload/Processing/Results/About)
│   ├── fusionEngine.ts    # Synthetic clinical personas & processing logic
│   ├── apiClient.ts       # Backend API integration
│   ├── RiskChart.tsx      # Risk stratification visualization
│   ├── index.css          # Complete design system
│   └── main.tsx           # Entry point
├── index.html             # HTML shell with Google Fonts
└── package.json
```

## 🏆 Why This Stands Out

1. **Fusion AI** — Most hackathon projects analyze ONE data source. We fuse TWO heterogeneous sources.
2. **Multi-Source Correlations** — We show exactly HOW and WHY lab findings link to image findings.
3. **Edge-Ready** — Designed for local Gemma 4 E2B/E4B deployment (privacy-first healthcare).
4. **Production-Quality UI** — Not a prototype. A polished, animated, glassmorphic interface.
5. **3 Complete Specialties** — Pulmonology, Dermatology, Cardiology with medically accurate data.

## ⚠️ Disclaimer

MedFusion AI is a **research demonstration tool** built for the Gemma 4 Good Hackathon. It should **NOT** be used for actual clinical decisions. Always consult a qualified healthcare provider.

## 📄 License

MIT License — See [LICENSE](LICENSE) for details.

---

<div align="center">
  <p>Built with ❤️ for the <strong>Gemma 4 Good Hackathon</strong></p>
  <p>Track: Health & Sciences · Model: Gemma 4 26B MoE / 31B Dense</p>
</div>
