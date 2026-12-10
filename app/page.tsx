 "use client";

import { FormEvent, useState } from "react";

type Film = {
  id: number;
  type: "movie" | "tv";
  title: string;
  originalTitle: string;
  overview: string;
  year: string;
  rating: number | null;
  poster: string | null;
};

export default function Home() {
  const [language, setLanguage] = useState<"fa" | "en">("fa");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Film[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const isFa = language === "fa";

  async function search(event?: FormEvent) {
    event?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setNote("");
    setResults([]);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Search failed");
      setResults(data.results || []);
      setNote(data.note || "");
      if (!data.results?.length) setError(isFa ? "نتیجه‌ای پیدا نشد. عبارت دیگری امتحان کن." : "No results found. Try another prompt.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  const prompts = isFa
    ? ["اکشن جنایی با فضای مواد مخدر", "فیلم علمی‌تخیلی پرهیجان", "یک فیلم ترسناک دلهره‌آور"]
    : ["Crime action with cartel atmosphere", "A thrilling sci-fi movie", "A genuinely scary horror movie"];

  return (
    <main className="site-shell" dir={isFa ? "rtl" : "ltr"}>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">F</span><span>FILMORA</span></a>
        <nav className="nav-links">
          <a href="#discover">{isFa ? "کشف فیلم" : "Discover"}</a>
          <a href="#results">{isFa ? "نتایج" : "Results"}</a>
          <a href="#about">{isFa ? "درباره ما" : "About"}</a>
        </nav>
        <button className="language" onClick={() => setLanguage(isFa ? "en" : "fa")}>{isFa ? "EN" : "فا"}</button>
      </header>

      <section className="hero" id="discover">
        <div className="hero-content">
          <div className="eyebrow"><span /> {isFa ? "دستیار هوشمند سینمای تو" : "YOUR PERSONAL CINEMA GUIDE"}</div>
          <h1>{isFa ? <>فیلم بعدی‌ات را<br/><em>هوشمندانه</em> پیدا کن.</> : <>Find your next<br/><em>favorite</em> story.</>}</h1>
          <p>{isFa ? "با زبان خودت بگو چه چیزی دوست داری؛ FILMORA جست‌وجو را از اطلاعات واقعی فیلم و سریال آغاز می‌کند." : "Describe what you want to watch. FILMORA searches a real movie and TV catalog."}</p>
          <form className="search-box" onSubmit={search}>
            <span className="search-icon">⌕</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={isFa ? "مثلاً اکشن جنایی با پایان غیرمنتظره..." : "e.g. Crime action with an unexpected ending..."} />
            <button type="submit" disabled={loading}>{loading ? (isFa ? "در حال جست‌وجو..." : "Searching...") : (isFa ? "پیدا کن" : "Discover")}</button>
          </form>
          <div className="quick-prompts">
            <span>{isFa ? "امتحان کن:" : "Try:"}</span>
            {prompts.map((item) => <button key={item} type="button" onClick={() => setQuery(item)}>{item}</button>)}
          </div>
          <div className="trust-line"><span className="trust-dot"/> {isFa ? "نتایج کاتالوگ واقعی · بدون ساختن عنوان یا امتیاز" : "Real catalog results · no invented titles or ratings"}</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="poster poster-back"><div className="poster-label">A STORY<br/>BEYOND TIME</div></div>
          <div className="poster poster-front"><div className="poster-sun"/><div className="poster-title">THE<br/>UNKNOWN</div><div className="poster-small">EVERY CHOICE HAS A STORY</div></div>
          <div className="floating-note"><span>✦</span> {isFa ? "کشفی فراتر از سلیقه" : "Beyond the obvious"}</div>
        </div>
      </section>

      <section className="content-section" id="results">
        <div className="section-heading">
          <div><div className="eyebrow muted">{isFa ? "جست‌وجوی کاتالوگ" : "CATALOG SEARCH"}</div><h2>{isFa ? "نتایج جست‌وجو" : "Search results"}</h2></div>
          <span className="source-label">TMDB {isFa ? "در صورت تنظیم API" : "when API is configured"}</span>
        </div>
        {error && <div className="notice">{error}</div>}
        {note && <div className="notice subtle">{note}</div>}
        {!results.length && !error && <div className="empty-state"><span>✦</span><p>{isFa ? "درخواستت را در کادر بالا بنویس تا فیلم‌ها و سریال‌های مرتبط را پیدا کنیم." : "Describe what you want above to search relevant movies and series."}</p></div>}
        <div className="movie-grid">
          {results.map((film) => (
            <article className="movie-card" key={`${film.type}-${film.id}`}>
              <div className="movie-art">
                {film.poster ? <img src={film.poster} alt={`${film.title} poster`} /> : <div className="no-poster">FILMORA</div>}
                {film.rating !== null && <span className="rating">★ {film.rating.toFixed(1)}</span>}
              </div>
              <div className="movie-info">
                <div className="movie-meta">{film.year || "—"} <span>•</span> {film.type === "tv" ? (isFa ? "سریال" : "TV") : (isFa ? "فیلم" : "Movie")}</div>
                <h3>{film.title}</h3>
                <div className="original-title">{film.originalTitle}</div>
                <p>{film.overview || (isFa ? "خلاصه داستان در منبع موجود نیست." : "No synopsis available from the source.")}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer id="about">
        <div className="brand"><span className="brand-mark">F</span><span>FILMORA</span></div>
        <p>Find Your Next Favorite.</p><span className="copyright">© 2026 FILMORA</span>
      </footer>
    </main>
  );
}
