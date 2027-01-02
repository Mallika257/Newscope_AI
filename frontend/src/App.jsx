import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Newspaper, Compass, Sparkles, Bookmark, History, Settings, Search, RefreshCw, ExternalLink, BrainCircuit, Menu, X, Trash2, SlidersHorizontal } from 'lucide-react';

const API = 'http://localhost:8000/api';
const nav = [
  ['Home', Newspaper], ['Discover', Compass], ['AI Insights', Sparkles],
  ['Bookmarks', Bookmark], ['Reading History', History], ['Settings', Settings]
];
const topics = ['Technology','Business','Politics','Health','Sports','Science','General'];

async function request(path, options={}) {
  const res = await fetch(`${API}${path}`, {headers:{'Content-Type':'application/json'}, ...options});
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.detail || `Request failed (${res.status})`);
  return data;
}

export default function App() {
  const [page,setPage] = useState('Home');
  const [articles,setArticles] = useState([]);
  const [bookmarks,setBookmarks] = useState([]);
  const [history,setHistory] = useState([]);
  const [prefs,setPrefs] = useState({topics:['Technology','Business','Science'],theme:'light'});
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All');
  const [selected,setSelected] = useState(null);
  const [analysis,setAnalysis] = useState('');
  const [loading,setLoading] = useState(false);
  const [aiLoading,setAiLoading] = useState(false);
  const [error,setError] = useState('');
  const [mobileOpen,setMobileOpen] = useState(false);

  const aiRequest = useRef(0);
  function resetAI() { aiRequest.current += 1; setAnalysis(''); setAiLoading(false); }

  async function loadAll() {
    setLoading(true); setError('');
    const load = (path, set) => request(path).then(set);
    const results = await Promise.allSettled([load('/news',setArticles),load('/bookmarks',setBookmarks),load('/history',setHistory),load('/preferences',setPrefs)]);
    const failed = results.find(r=>r.status==='rejected');
    if (failed) setError(failed.reason.message);
    setLoading(false);
  }
  useEffect(()=>{loadAll();},[]);
  const visible = useMemo(()=>articles.filter(a=>
    (category==='All'||a.category===category) &&
    `${a.title} ${a.summary} ${a.source}`.toLowerCase().includes(query.toLowerCase())
  ),[articles,category,query]);

  const preferred = articles.filter(a=>prefs.topics.includes(a.category));
  const topStories = (preferred.length ? preferred : articles).slice(0,6);

  async function saveBookmark(a) {
    try { await request('/bookmarks',{method:'POST',body:JSON.stringify(a)}); setBookmarks(await request('/bookmarks')); }
    catch(e){setError(e.message);}
  }
  async function markRead(a) {
    try { await request('/history',{method:'POST',body:JSON.stringify(a)}); setHistory(await request('/history')); }
    catch(e){setError(e.message);}
  }
  async function openArticle(a) { setSelected(a); resetAI(); await markRead(a); }
  async function analyze(a) {
    resetAI(); const id = aiRequest.current;
    setSelected(a); setAiLoading(true); setError('');
    try { const out=await request('/ai/analyze',{method:'POST',body:JSON.stringify(a)}); if(id===aiRequest.current) setAnalysis(out.analysis); }
    catch(e){if(id===aiRequest.current) setError(e.message);}
    finally{if(id===aiRequest.current) setAiLoading(false);}
  }
  async function refresh() {
    setLoading(true); setError('');
    try { setArticles(await request('/news?refresh=true')); }
    catch(e){setError(e.message);}
    finally{setLoading(false);}
  }
  async function removeBookmark(url) {
    try { await request(`/bookmarks?url=${encodeURIComponent(url)}`,{method:'DELETE'}); setBookmarks(await request('/bookmarks')); }
    catch(e){setError(e.message);}
  }
  async function savePrefs() {
    try { await request('/preferences',{method:'PUT',body:JSON.stringify(prefs)}); setError(''); alert('Preferences saved locally.'); }
    catch(e){setError(e.message);}
  }
  const stats = [{label:'Articles collected',value:articles.length},{label:'Saved bookmarks',value:bookmarks.length},{label:'Reading history',value:history.length}];

  return <div className="shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-icon"><Newspaper size={21}/></div><div><b>NEWSCOPE</b><span>AI NEWS INTELLIGENCE</span></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(([name,Icon])=><button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>{setPage(name);setMobileOpen(false);setSelected(null);resetAI();}}><Icon size={18}/>{name}</button>)}
      <div className="sidebar-bottom"><div className="status-dot"/> API workspace <span>LOCAL</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> {page}</div><div className="top-right"><span className="live"><i/> LIVE FEED</span><button className="icon-btn" onClick={refresh} title="Refresh news"><RefreshCw size={17}/></button></div></header>
      <div className="content">
        {error && <div className="error">{error}<button onClick={()=>setError('')}>Dismiss</button></div>}
        {selected ? <section className="detail">
          <button className="back" onClick={()=>{setSelected(null);resetAI();}}>← Back to {page}</button>
          <div className="eyebrow">{selected.source} · {selected.category}</div><h1>{selected.title}</h1><p className="muted">{selected.published}</p>
          <p className="article-summary">{selected.summary || 'No article excerpt is available from this feed.'}</p>
          <div className="actions"><button className="primary" onClick={()=>analyze(selected)}><Sparkles size={16}/> Analyze with AI</button><button className="secondary" onClick={()=>saveBookmark(selected)}><Bookmark size={16}/> Save bookmark</button>{selected.url&&<a className="secondary link-btn" href={selected.url} target="_blank" rel="noreferrer">Read original <ExternalLink size={15}/></a>}</div>
          {aiLoading&&<div className="analysis"><div className="loader"/> AI is analyzing this article…</div>}
          {analysis&&<div className="analysis"><div className="eyebrow"><BrainCircuit size={15}/> AI ANALYSIS</div><pre>{analysis}</pre></div>}
        </section> : <>
          {page==='Home'&&<><div className="hero"><div className="eyebrow">YOUR NEWS. WITH MORE CONTEXT.</div><h1>See beyond the<br/><em>headlines.</em></h1><p>Discover what matters with AI-powered news analysis, topic intelligence and a reading space that remembers what you care about.</p><button className="hero-btn" onClick={()=>setPage('Discover')}>Explore the news <span>→</span></button><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/></div>
            <div className="stats">{stats.map(s=><div className="stat" key={s.label}><span>{s.label}</span><b>{s.value}</b></div>)}</div>
            <div className="section-head"><div><div className="eyebrow">THE LATEST</div><h2>Top stories</h2></div><button className="text-btn" onClick={()=>setPage('Discover')}>View all →</button></div>
            <div className="article-grid">{topStories.map(a=><ArticleCard key={a.url} a={a} onOpen={openArticle} onBookmark={saveBookmark} onAI={analyze}/>)}</div>
          </>}
          {page==='Discover'&&<><PageTitle eyebrow="EXPLORE THE NEWS LANDSCAPE" title="Discover stories." desc="Search across sources and explore coverage by topic."/><div className="filters"><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search headlines, sources, keywords…"/></div><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{topics.map(t=><option key={t}>{t}</option>)}</select><button className="secondary" onClick={refresh}><RefreshCw size={15}/> Refresh</button></div><p className="muted">{visible.length} stories found</p><div className="article-grid">{visible.map(a=><ArticleCard key={a.url} a={a} onOpen={openArticle} onBookmark={saveBookmark} onAI={analyze}/>)}</div>{!visible.length&&!loading&&<Empty title="No stories found" text="Try another keyword or refresh the news feed."/>}</>}
          {page==='AI Insights'&&<><PageTitle eyebrow="INTELLIGENCE BRIEFING" title="AI news insights." desc="Open any story and choose Analyze with AI for a summary, sentiment, key points and contextual insight."/><div className="callout"><Sparkles/><div><b>AI analysis on demand</b><p>Add your API key in backend/.env. AI analysis is generated only when you request it.</p></div></div><div className="article-grid">{articles.slice(0,12).map(a=><ArticleCard key={a.url} a={a} onOpen={openArticle} onBookmark={saveBookmark} onAI={analyze}/>)}</div></>}
          {page==='Bookmarks'&&<><PageTitle eyebrow="YOUR READING LIST" title="Saved for later." desc="Stories you bookmarked are stored in your local database."/><div className="article-grid">{bookmarks.map(a=><ArticleCard key={a.url} a={a} onOpen={openArticle} onBookmark={saveBookmark} onAI={analyze} remove={()=>removeBookmark(a.url)}/>)}</div>{!bookmarks.length&&<Empty title="Nothing saved yet" text="Bookmark a story to keep it close."/ >}</>}
          {page==='Reading History'&&<><PageTitle eyebrow="YOUR READING TRAIL" title="Recently explored." desc="Articles you opened are recorded automatically."/><div className="article-grid">{history.map(a=><ArticleCard key={a.url} a={a} onOpen={openArticle} onBookmark={saveBookmark} onAI={analyze}/>)}</div>{!history.length&&<Empty title="Your history is empty" text="Open a story to see it here."/ >}</>}
          {page==='Settings'&&<><PageTitle eyebrow="MAKE IT YOURS" title="Reading preferences." desc="Choose the topics you want to see in your news experience."/><div className="settings-card"><h3><SlidersHorizontal size={18}/> Preferred topics</h3><div className="topic-picks">{topics.filter(t=>t!=='General').map(t=><label key={t} className={prefs.topics.includes(t)?'picked':''}><input type="checkbox" checked={prefs.topics.includes(t)} onChange={e=>setPrefs(p=>({...p,topics:e.target.checked?[...p.topics,t]:p.topics.filter(x=>x!==t)}))}/>{t}</label>)}</div><button className="primary" onClick={savePrefs}>Save preferences</button><div className="privacy-note">No account required. Bookmarks, history and preferences are stored in a local SQLite database on this computer. Users sharing this same database share the data.</div></div></>}
        </>}
        {loading&&<div className="loading"><div className="loader"/> Fetching news feeds…</div>}
        <footer>NEWSCOPE AI <span>Independent news reading, powered by context.</span></footer>
      </div>
    </main>
  </div>;
}

function PageTitle({eyebrow,title,desc}) {return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>}
function ArticleCard({a,onOpen,onBookmark,onAI,remove}) {return <article className="story"><div className="story-meta"><span>{a.category}</span><span>{a.source}</span></div><h3 onClick={()=>onOpen(a)}>{a.title}</h3><p>{(a.summary||'').replace(/<[^>]*>/g,' ').slice(0,190)}{(a.summary||'').length>190?'…':''}</p><div className="story-foot"><button onClick={()=>onOpen(a)}>Read story →</button><div><button title="AI analysis" onClick={()=>onAI(a)}><Sparkles size={16}/></button><button title="Bookmark" onClick={()=>onBookmark(a)}><Bookmark size={16}/></button>{remove&&<button title="Remove bookmark" onClick={remove}><Trash2 size={16}/></button>}</div></div></article>}
function Empty({title,text}) {return <div className="empty"><Bookmark size={24}/><b>{title}</b><span>{text}</span></div>}
