import calendar
import html
import logging
import re
import urllib.request
import feedparser
from concurrent.futures import ThreadPoolExecutor, as_completed

FEEDS = {
    "BBC News": "https://feeds.bbci.co.uk/news/world/rss.xml",
    "The Guardian": "https://www.theguardian.com/world/rss",
    "NPR": "https://feeds.npr.org/1001/rss.xml",
    "TechCrunch": "https://techcrunch.com/feed/",
    "Al Jazeera": "https://www.aljazeera.com/xml/rss/all.xml",
}
KEYWORDS = {
    "Technology": ["technology","artificial intelligence","software","cyber","startup","robotics"],
    "Business": ["business","market","economy","finance","company","companies","trade","bank"],
    "Politics": ["government","election","minister","president","parliament","policy"],
    "Health": ["health","medical","hospital","disease","doctor","vaccine"],
    "Sports": ["sports","football","cricket","tennis","olympic","match"],
    "Science": ["science","research","climate","space","environment","energy"],
}

def categorize(text):
    t = text.lower()
    for category, words in KEYWORDS.items():
        # match whole words only (plurals allowed), so "embankment" is not "bank"
        pattern = r"\b(?:" + "|".join(words) + r")(?:s|es)?\b"
        if re.search(pattern, t):
            return category
    return "General"

def clean_html(text):
    text = re.sub(r"<[^>]*>", " ", text)
    return " ".join(html.unescape(text).split())

def _fetch_one(source, url):
    # download with a timeout; feedparser's own URL fetching has none
    request = urllib.request.Request(url, headers={"User-Agent": "NewscopeAI/1.0", "Accept-Encoding": "identity"})
    with urllib.request.urlopen(request, timeout=10) as response:
        body = response.read()
        headers = {"content-type": response.headers.get("Content-Type", "")}
    parsed = feedparser.parse(body, response_headers=headers)
    if not parsed.entries:
        raise RuntimeError("no stories in feed response")
    result = []
    for entry in parsed.entries[:30]:
        link = entry.get("link", "")
        if not link:
            continue
        title = entry.get("title", "Untitled")
        summary = entry.get("summary", entry.get("description", ""))
        summary = clean_html(summary)
        date = entry.get("published_parsed") or entry.get("updated_parsed")
        result.append({
            "url": link, "title": title, "source": source,
            "summary": summary[:1000], "published": entry.get("published", ""),
            "category": categorize(title + " " + summary),
            "timestamp": calendar.timegm(date) if date else 0
        })
    return result

def fetch_news():
    articles = []
    with ThreadPoolExecutor(max_workers=5) as pool:
        jobs = {pool.submit(_fetch_one, s, u): s for s, u in FEEDS.items()}
        for job in as_completed(jobs):
            try:
                articles.extend(job.result())
            except Exception as e:
                logging.warning("Feed failed (%s): %s", jobs[job], e)
    if not articles:
        raise RuntimeError("no source returned any stories. Check your internet connection and try again.")
    unique = {}
    for article in articles:
        unique[article["url"]] = article
    return sorted(unique.values(), key=lambda a: a["timestamp"], reverse=True)
