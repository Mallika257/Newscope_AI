# NewsScope AI

A news reading app that collects stories from multiple RSS feeds and uses AI to summarise and analyse any article on demand.

## Features

- Latest news from BBC, The Guardian, NPR, TechCrunch and Al Jazeera, newest first
- Search and filter by category
- AI analysis: summary, sentiment, topic, key points and an insight
- Bookmarks and reading history
- Preferred topics for the top stories on Home

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Database | SQLite |
| News | RSS feeds with `feedparser` |
| AI | Groq through its OpenAI-compatible API (`openai/gpt-oss-120b`) |

## How it works

1. FastAPI fetches the RSS feeds in parallel.
2. It cleans each summary, assigns a category using keywords, removes duplicate links and sorts by date.
3. React displays the stories and handles search and filtering.
4. **Analyze with AI** sends the title, source and excerpt to the AI model through the backend, so the API key stays off the frontend.
5. Bookmarks, history and preferences are saved in SQLite.

## Run locally (Windows PowerShell)

You need Python 3.12, Node.js (LTS) and a free [Groq API key](https://console.groq.com/keys).

```powershell
git clone https://github.com/Mallika257/Newscope_AI.git
cd Newscope_AI
```

**Backend**

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env    # add your API key, then save
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Frontend** (second terminal, from the project folder)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. API docs are at http://localhost:8000/docs.

## Project structure

```
backend/app/
  main.py       API routes
  news.py       RSS fetching and categories
  ai.py         AI analysis
  database.py   SQLite storage
frontend/src/
  App.jsx       Pages and components
  style.css     Styling
```

## Limitations

- AI analysis uses the feed excerpt, not the full article.
- Categories come from simple keyword matching.
- There is no login, so users of the same backend share data.
- It runs locally and is not deployed yet.

## Future improvements

- Train a topic classifier and report its accuracy
- Group the same story across different sources
- Cache news feeds and deploy the app