import sqlite3
from pathlib import Path
from datetime import datetime, timezone

DB_PATH = Path(__file__).resolve().parents[1] / "newscope.db"

def db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with db() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS bookmarks (
            url TEXT PRIMARY KEY, title TEXT, source TEXT, summary TEXT,
            category TEXT, published TEXT, saved_at TEXT
        );
        CREATE TABLE IF NOT EXISTS history (
            url TEXT PRIMARY KEY, title TEXT, source TEXT, summary TEXT,
            category TEXT, published TEXT, viewed_at TEXT
        );
        CREATE TABLE IF NOT EXISTS preferences (
            key TEXT PRIMARY KEY, value TEXT NOT NULL
        );
        """)

def save_article(table, item):
    if table not in {"bookmarks", "history"}:
        raise ValueError("Unsupported table")
    stamp = "saved_at" if table == "bookmarks" else "viewed_at"
    now = datetime.now(timezone.utc).isoformat(timespec="microseconds")
    with db() as con:
        con.execute(f"""
        INSERT INTO {table}(url,title,source,summary,category,published,{stamp})
        VALUES(?,?,?,?,?,?,?)
        ON CONFLICT(url) DO UPDATE SET
        title=excluded.title, source=excluded.source, summary=excluded.summary,
        category=excluded.category, published=excluded.published, {stamp}=excluded.{stamp}
        """, (item.get("url",""), item.get("title",""), item.get("source",""),
              item.get("summary",""), item.get("category","General"),
              item.get("published",""), now))

def list_articles(table):
    if table not in {"bookmarks", "history"}:
        raise ValueError("Unsupported table")
    order = "viewed_at" if table == "history" else "rowid"
    with db() as con:
        return [dict(x) for x in con.execute(f"SELECT * FROM {table} ORDER BY {order} DESC")]

def delete_bookmark(url):
    with db() as con:
        con.execute("DELETE FROM bookmarks WHERE url=?", (url,))

def get_preferences():
    with db() as con:
        return {r["key"]: r["value"] for r in con.execute("SELECT key,value FROM preferences")}

def save_preferences(values):
    with db() as con:
        for key, value in values.items():
            con.execute("""INSERT INTO preferences(key,value) VALUES(?,?)
            ON CONFLICT(key) DO UPDATE SET value=excluded.value""", (key, str(value)))
