# NEWSCOPE AI — React + FastAPI + AI

A fresh full-stack implementation. It does **not** use Streamlit.

## Stack
- Frontend: React + Vite
- Backend: Python + FastAPI
- Database: SQLite
- News collection: RSS feeds (`feedparser`)
- AI: OpenAI-compatible chat completions API (configurable model)

## 1. Add your API key
Open `backend/.env.example`, copy it as `backend/.env`, then replace the placeholder:
```env
OPENAI_API_KEY=your_real_api_key
OPENAI_MODEL=gpt-4o-mini
```
Keep `.env` private. Do not paste your API key into frontend files or commit it to Git.

## 2. Start backend (Windows PowerShell)
Open a terminal in the project folder:
```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env and paste your API key
uvicorn app.main:app --reload --port 8000
```
Backend docs: http://localhost:8000/docs

## 3. Start frontend
Open a **second** PowerShell terminal in the project folder:
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite, normally http://localhost:5173.

## AI functionality
Open a story and click **Analyze with AI**. The backend sends the story title, source and RSS excerpt to the configured model and asks for a short summary, sentiment, topic, key points and an insight. AI analysis needs a valid API key and internet access.

## Data storage
The backend creates `backend/newscope.db`. Bookmarks, reading history and preferences are stored persistently in SQLite. No login system is included, so anyone using the same backend/database shares the same data.

## Current scope / limitations
- RSS summaries are excerpts provided by publishers, not necessarily full article text.
- Topic assignment in the feed list uses simple keyword rules. AI analysis can provide an AI-generated topic when requested.
- Sentiment analysis is performed on demand through the AI endpoint, not precomputed for every feed item.
- News feed availability depends on the publishers' RSS endpoints.
- This is a new starter project, not a modification of the user's original project.
