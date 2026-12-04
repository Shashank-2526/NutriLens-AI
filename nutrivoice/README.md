# NutriVoice — Multilingual AI Nutrition & Dietitian Agent

NutriVoice is a full-stack MERN + Python AI nutrition platform supporting **English, Hindi, and Kannada** across voice and text, grounded in real food composition datasets (USDA FoodData Central, IFCT 2017, Open Food Facts, FAO/INFOODS) and authoritative clinical references (MedlinePlus, NIH ODS, WHO, ICMR-NIN).

## Folder Structure

```text
nutrivoice/
├── frontend/               # React + Vite + Tailwind + Framer Motion + Recharts
├── backend/                # Node.js + Express + MongoDB + Mongoose + Socket.IO + OpenAI + Tesseract
│   ├── config/
│   ├── middleware/
│   ├── models/             # 11 Mongoose schemas
│   ├── routes/             # 12 modular REST API routers
│   ├── scripts/            # Database seeding script (seedDatabase.js)
│   ├── services/           # AI agent, RAG, Voice STT/TTS, OCR, Lab Analyzer, Nutrition Calculator
│   └── tests/              # Unit tests (node --test)
├── data-processing/        # Python + Pandas dataset cleaning & RAG chunking pipeline
├── documentation/          # Architecture, API, and schema reference
├── .env.example
└── README.md
```

## Prerequisites

- **Node.js** >= 20
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/nutrivoice`) or MongoDB Atlas URI
- **Python** >= 3.10 (for `data-processing/` and optional local Whisper)
- **OpenAI API Key** (for GPT tool calling, Whisper STT, TTS, and embeddings; deterministic fallback is built in if not set)

## Quick Start (Local Execution)

### 1. Environment Setup
Copy `.env.example` to `.env` inside `nutrivoice/` and set `OPENAI_API_KEY` and `JWT_SECRET`.

### 2. Backend Setup & Seed
```bash
cd nutrivoice/backend
npm install
npm run seed      # Loads demo-labelled food items, 26 lab parameters, and RAG knowledge chunks
npm test          # Runs backend unit tests
npm run dev       # Starts API on http://localhost:5001
```

### 3. Frontend Setup
```bash
cd nutrivoice/frontend
npm install
npm run build     # Verifies production bundle
npm run dev       # Starts UI on http://localhost:5174
```

### 4. Python Dataset Pipeline
```bash
cd nutrivoice/data-processing
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python scripts/prepare_templates.py
python scripts/process_nutrition_datasets.py
```

## Medical & Safety Disclaimer
NutriVoice is an **educational nutrition assistant** and not a substitute for a registered dietitian or licensed medical professional. It never invents missing OCR nutrition values or laboratory results.
