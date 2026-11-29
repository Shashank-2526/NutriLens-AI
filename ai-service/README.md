# NutriLens AI — AI & Document Processing Service (`ai-service/`)

Python + FastAPI microservice for food-label OCR, PDF/image lab report extraction, RAG retrieval, and grounded LLM explanations.

## Setup

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

## Endpoints

- `GET /health` — Service health, Tesseract availability, LLM config status
- `POST /extract/food-label` — Food-label OCR returning `null` for missing numeric fields
- `POST /extract/lab-report` — PyMuPDF extraction for text PDFs and Tesseract fallback for scanned PDFs/images
- `POST /explain/nutrition` — Structured nutrition explanations
- `POST /chat` — RAG-grounded nutrition Q&A (WHO, FDA, USDA FoodData Central sources). External LLM processing is disabled unless the request explicitly sets `allowExternalProcessing: true`; when enabled and `LLM_API_KEY` is configured, chat messages/history and dietary context are sent to the configured provider (OpenAI by default) under that provider's data terms.

## Tests

```bash
pytest
```
