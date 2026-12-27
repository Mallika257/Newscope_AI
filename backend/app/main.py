from contextlib import asynccontextmanager
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .database import init_db, save_article, list_articles, delete_bookmark, get_preferences, save_preferences
from .news import fetch_news
from .ai import analyze_news

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(title="NEWSCOPE AI API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

class Article(BaseModel):
    url: str
    title: str
    source: str = ""
    summary: str = ""
    category: str = "General"
    published: str = ""

class Preferences(BaseModel):
    topics: list[str] = ["Technology", "Business", "Science"]
    theme: str = "light"

@app.get("/api/health")
def health():
    return {"status":"ok", "service":"NEWSCOPE AI API"}

@app.get("/api/news")
def news(refresh: bool = False):
    try:
        return fetch_news()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"News feeds could not be fetched: {e}")

@app.post("/api/bookmarks")
def add_bookmark(article: Article):
    save_article("bookmarks", article.model_dump())
    return {"ok": True}

@app.get("/api/bookmarks")
def bookmarks():
    return list_articles("bookmarks")

@app.delete("/api/bookmarks")
def remove_bookmark(url: str):
    delete_bookmark(url)
    return {"ok": True}

@app.post("/api/history")
def add_history(article: Article):
    save_article("history", article.model_dump())
    return {"ok": True}

@app.get("/api/history")
def history():
    return list_articles("history")

@app.get("/api/preferences")
def preferences():
    stored = get_preferences()
    return {
        "topics": stored.get("topics", "Technology,Business,Science").split(","),
        "theme": stored.get("theme", "light")
    }

@app.put("/api/preferences")
def update_preferences(prefs: Preferences):
    save_preferences({"topics": ",".join(prefs.topics), "theme": prefs.theme})
    return {"ok": True}

@app.post("/api/ai/analyze")
def ai_analyze(article: Article):
    try:
        return {"analysis": analyze_news(article.model_dump())}
    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI request failed: {e}")
