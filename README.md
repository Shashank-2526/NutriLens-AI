NutriLens AI

An AI-Powered Personalized Nutrition and Health Intelligence Platform

NutriLens AI combines deterministic nutrition & biomarker logic, optical character recognition (OCR), PDF document parsing, and retrieval-augmented generation (RAG) to help users decode packaged food labels, track laboratory reports, discover allergy-safe meals, and ask context-aware nutrition questions.

Architecture Overview

NutriLens AI uses a strict three-tier architecture so API keys, database credentials, and internal AI endpoints are never exposed to the browser:

text
NutriLens-AI/
├── client/        # React 19 + TypeScript + Vite + Tailwind CSS + Recharts frontend
├── server/        # Node.js + Express + TypeScript + MongoDB/Mongoose backend
├── ai-service/    # Python + FastAPI + Tesseract OCR + PyMuPDF + OpenCV + RAG service
└── docs/          # Architecture, API contract, database design, and testing docs
Frontend (client/): Communicates exclusively with server/ via /api/*.
Backend (server/): Handles JWT authentication, strict per-user ownership checks, Zod validation, Multer file upload validation, deterministic BMI & nutrition scoring, allergy filtering, feedback persistence, and orchestration to ai-service/.
AI Microservice (ai-service/): Performs image quality assessment, Tesseract OCR, PyMuPDF PDF extraction, structured field parsing, and RAG-grounded explanations/chat.
Core Features
1. Smart NutriScan AI (Packaged Food Label & Barcode Analysis)
Multi-Image & Camera Upload: Drag-and-drop or capture up to 5 images per product (JPG, JPEG, PNG, WebP up to 5 MB) with live image previews and upload progress.
Pre-OCR Image Quality Validation: Automatically checks resolution, blur (Laplacian variance), brightness, and glare/overexposure before running OCR, returning clear suggestions (e.g., "The image appears blurry. Please upload a clearer image.").
Structured Label Extraction: Extracts product name, brand, serving size, calories, protein, carbohydrates, total sugar, added sugar, total fat, saturated fat, trans fat, sodium, dietary fiber, ingredients, and declared allergens. Unavailable fields remain null (never invented or defaulted to 0) and are tracked in missingFields.
Barcode Scanning & Indian Packaged Food Search: Scan barcodes via camera or manual entry (Open Food Facts & Barcode List), with manual label OCR fallback if a product is not found.
2. Nutrition Result Verification System
Editable Verification Screen: Review every extracted field before scoring.
Visual Confidence Indicators: Clearly distinguishes High Confidence, Low Confidence, Missing, and User Corrected fields.
User Controls: Edit values, mark fields as unreadable, upload a replacement image to re-run OCR, and confirm when ready.
Data Integrity: Original OCR values (extractedNutrition) are preserved separately from user-verified values (confirmedNutrition), and final scores are only computed after confirmation.
3. Transparent Deterministic Nutrition Scoring Engine
Backend Business Logic: Calculates a reproducible 0–100 score and Letter Grade (A, B, C, D) deterministically on server/ — the LLM never decides or modifies numeric scores.
Full Score Breakdown: Displays the base score (75), every positive contribution and negative adjustment (protein, dietary fiber, total sugar, saturated fat, trans fat, sodium), serving-size basis, and missing fields.
4. Ingredient & Allergen Intelligence
Personal Suitability vs. General Quality: Separates general nutritional quality from personal suitability for the current user's profile.
Allergen Alerts: Compares extracted ingredients and declared allergens against the user's declared allergies and surfaces prominent warnings on matches or missing ingredient lists (never claims a product is allergen-free).
Ingredient Explanations & Dietary Conflicts: Highlights ingredients requiring attention (such as palm oil, hydrogenated fats, maltodextrin, or artificial sweeteners) and flags conflicts with dietary preferences (e.g., vegan, vegetarian, gluten-free).
5. NutriLens TrustScore (Analysis Reliability)
Displays a dedicated reliability summary separate from the nutrition grade:
OCR extraction confidence (%)
Extracted fields count (e.g., 8/9)
Missing fields count
Uncertain fields count
User-corrected fields count
Verification status (User Verified vs. Unverified)
6. User Feedback & Correction System
Persistent MongoDB Schemas:
ScanFeedback: Report incorrect product name, nutrient values, ingredients, missing allergens, poor recognition, or serving size.
ExtractionCorrection: Automatically logs field-level diffs between original OCR output and user-confirmed values without mutating the original OCR record.
AIResponseFeedback: Rate chatbot replies (helpful / not_helpful) and flag inaccurate or unsupported claims.
RecommendationFeedback: Like or dislike food recommendations with structured reasons and comments.
7. Advanced Laboratory Report Analyzer
Multi-Format Extraction: Supports digital PDFs (PyMuPDF), scanned PDFs, and JPG/JPEG/PNG/WebP images (Tesseract OCR).
Editable Biomarker Table: Displays Parameter | Result | Unit | Reference Range | Status, highlights values outside the supplied reference range (Low / High), and lets users edit or add markers before confirming.
Multi-Report Comparison & Trends: Compare multiple reports side-by-side with interactive Recharts historical marker trend charts, a plain-language biomarker glossary, and downloadable text summaries.
Clinical Safety: Clearly distinguishes educational explanations from clinical diagnosis and notes that reference ranges vary by laboratory.
8. Personalized Food Recommendations & Indian Food Catalog
Hard Safety Exclusions: Strictly excludes foods containing any of the user's declared allergies before ranking — never overridden by the LLM.
Goal-Aware Ranking: Ranks suitable foods using BMI, activity level, health goals, and dietary preferences.
Indian & Whole-Food Catalog: Includes steamed idli with sambar, crispy ragi millet dosa, sprouted moong dal chilla, palak paneer with whole wheat chapati, yellow moong & masoor dal, foxtail millet khichdi, fresh curd (dahi) with pomegranate & seeds, stir-fried bhindi & chana, and seasonal fruit bowls.
9. Meal Planner & Grocery List
Daily Meal Slots: Plan Breakfast, Lunch, Dinner, and Snacks with calorie, protein, and fiber estimates.
Allergy-Safe Regeneration: Auto-plan a full day or swap individual meal slots while strictly preserving dietary restrictions and allergies.
Grocery List & History: Automatically generates a checkable grocery shopping list from planned meal ingredients and tracks past meal plans.
10. Context-Aware AI Nutrition Chatbot
Grounded Multi-Turn Conversations: Attach a verified product scan (scanId) and/or laboratory report (reportId) alongside your health profile (allergies, dietaryPreferences, healthGoals, BMI) and conversation history.
Trusted RAG Citations: Retrieves and cites guidance from WHO, FDA, USDA FoodData Central, and ICMR-NIN.
Strict Guardrails: Never invents lab or nutrition values, overrides deterministic scores, bypasses allergy exclusions, diagnoses diseases, or prescribes treatments.
11. Health Dashboard & Scan History Management
Health Dashboard (/dashboard): Displays BMI screening & weight overview, interactive Recharts BMI/weight trends, recent food scans and grades, latest lab insights, top allergy-safe food recommendations, and recent feedback activity.
Scan History & Report Management (/history): Searchable, filterable, paginated view to reopen past scans or lab reports, compare products, download report summaries, or delete owned records.
Technology Stack
Layer	Technologies
Frontend (client/)	React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React, @zxing/browser
Backend (server/)	Node.js, Express.js, TypeScript, MongoDB, Mongoose, JWT, bcrypt, Zod, Multer, Helmet, express-rate-limit
AI Service (ai-service/)	Python 3, FastAPI, Tesseract OCR (pytesseract), PyMuPDF (pymupdf), Pillow, OpenCV (opencv-python-headless), Pydantic, httpx
How to Run the Application
Prerequisites
Node.js 20+
Python 3.11+
MongoDB running locally (mongodb://127.0.0.1:27017/nutrilens_ai)
Tesseract OCR installed on your system (required for image OCR; on Windows default path is C:\Program Files\Tesseract-OCR\tesseract.exe)

Open three terminals and start each service in order:

1. Start the AI Microservice (ai-service/)
powershell
cd ai-service
python -m pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
Runs at http://127.0.0.1:8000 (health check: GET /health).
Optional .env keys: TESSERACT_CMD, LLM_API_KEY, LLM_BASE_URL, LLM_MODEL.
2. Start the Backend API (server/)
powershell
cd server
npm install
copy .env.example .env
npm run dev
Runs at http://localhost:5000 (health check: GET /api/health).
Required .env keys: MONGODB_URI, JWT_SECRET (32+ chars), AI_SERVICE_URL=http://127.0.0.1:8000, CORS_ORIGINS=http://localhost:5173.
Optional .env keys: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, USDA_API_KEY.
3. Start the Frontend (client/)
powershell
cd client
npm install
copy .env.example .env
npm run dev
Runs at http://localhost:5173.
.env keys: VITE_API_BASE_URL=/api (proxied to http://localhost:5000) and VITE_USE_MOCK_API=false.

Once all three services are running, open http://localhost:5173 in your browser.

Production Mode Commands
powershell
# Backend production build & start
cd server
npm run build
npm start
# Frontend production build & preview
cd client
npm run build
npm run preview
Testing & Verification

Run builds and test suites across all three services:

powershell
# Frontend build & unit tests
cd client
npm run build
npm test
# Backend TypeScript build & unit tests
cd ../server
npm run build
npm test
# AI service unit tests (OCR parsing, image quality, PDF extraction, RAG)
cd ../ai-service
pytest -v
Additional Documentation
System Architecture
API Contract
Database Design
Testing Plan
