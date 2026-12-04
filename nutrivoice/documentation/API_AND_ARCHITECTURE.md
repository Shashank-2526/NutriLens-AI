# NutriVoice Architecture, Schemas & API Documentation

## 1. AI Agent & RAG Workflow
1. **Input**: Voice (Web Speech API or `/api/voice/transcribe` via OpenAI Whisper / local Whisper) or Text.
2. **Language Detection**: Automatic detection for English (`en`), Hindi (`hi`), and Kannada (`kn`).
3. **Tool Calling**: The agent invokes validated backend tools (`getUserNutritionProfile`, `searchFoodDatabase`, `calculateFoodNutrition`, `addFoodLog`, `getDailyNutrition`, `getWeeklyNutritionSummary`, `analyzeFoodLabel`, `generateMealPlan`, `analyzeLabReport`, `getLabReferenceRange`, `retrieveNutritionKnowledge`, `getConversationMemory`).
4. **Deterministic Math**: All BMI, BMR/TDEE, nutrient scaling, and label scoring calculations run in Node.js services—never LLM-generated numbers.

## 2. MongoDB Schemas
- `User`, `NutritionProfile` (1:1 user targets, BMI, allergies, preferences)
- `FoodItem`, `FoodLog` (verified food composition + daily meal logs)
- `LabParameter`, `LabReport` (26 structured biomarkers + private report storage)
- `Conversation`, `UserMemory` (multilingual chat history + editable user memory)
- `MealPlan`, `ProductAnalysis`, `KnowledgeDocument` (1/7-day plans, OCR label scores, RAG chunks + embeddings)

## 3. REST API Endpoints (`/api/*`)
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/users/me`, `PUT /api/users/profile`, `GET/POST/DELETE /api/users/memory`
- `GET /api/foods/search`, `GET /api/foods/usda-search`, `POST /api/foods/calculate`
- `POST /api/food-logs`, `GET /api/food-logs/daily`, `GET /api/food-logs/weekly`, `DELETE /api/food-logs/:id`
- `POST /api/voice/transcribe`, `POST /api/voice/speak`
- `POST /api/agent/chat`, `POST /api/agent/confirm-action`
- `GET /api/rag/search`, `POST /api/rag/ingest`
- `GET /api/meal-plans`, `POST /api/meal-plans/generate`, `DELETE /api/meal-plans/:id`
- `GET /api/labels`, `POST /api/labels/analyze`, `PUT /api/labels/:id/correct`
- `GET /api/lab-reports`, `POST /api/lab-reports/upload`, `DELETE /api/lab-reports/:id`
- `GET /api/products/search`, `GET /api/products/barcode/:code`
- `GET /api/conversations`, `GET /api/conversations/:id`, `DELETE /api/conversations/:id`

## 4. Deployment Guide
- **Frontend**: Build static assets (`npm run build`) and deploy `frontend/dist` to Vercel, Netlify, or Cloudflare Pages.
- **Backend**: Deploy `backend/` to Render, Railway, or AWS ECS with `MONGODB_URI`, `JWT_SECRET`, and `OPENAI_API_KEY` configured.
- **Database**: Use MongoDB Atlas (enable Atlas Vector Search on `knowledgedocuments.embedding` for large-scale RAG).
