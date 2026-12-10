import { NextRequest, NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

type TmdbItem = {
  id: number;
  media_type?: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
};

function inferFilters(prompt: string) {
  const p = prompt.toLowerCase();
  const genres = new Set<number>();

  if (/اکشن|action|مبارزه|جنگ|زد و خورد/.test(p)) genres.add(28);
  if (/جنایی|crime|مافیا|کارتل|مواد مخدر/.test(p)) genres.add(80);
  if (/هیجان|thriller|دلهره/.test(p)) genres.add(53);
  if (/ترسناک|وحشت|horror/.test(p)) genres.add(27);
  if (/عاشقانه|رمانتیک|romance/.test(p)) genres.add(10749);
  if (/کمدی|خنده|comedy/.test(p)) genres.add(35);
  if (/علمی.?تخیلی|science fiction|sci.?fi/.test(p)) genres.add(878);
  if (/ماجراجویی|adventure/.test(p)) genres.add(12);
  if (/درام|drama/.test(p)) genres.add(18);
  if (/فانتزی|fantasy/.test(p)) genres.add(14);

  const yearMatch = p.match(/\b(19\d{2}|20\d{2})\b/);
  const recent = /جدید|تازه|recent|new|not old|قدیمی نباش/.test(p);

  return {
    with_genres: [...genres].join(","),
    primary_release_date_gte: recent ? "2010-01-01" : undefined,
    primary_release_year: yearMatch?.[1],
  };
}

async function tmdbFetch(path: string, params: Record<string, string | undefined>) {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) throw new Error("TMDB_NOT_CONFIGURED");

  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) throw new Error(`TMDB_ERROR_${response.status}`);
  return response.json();
}

function normalize(item: TmdbItem) {
  const type = item.media_type === "tv" ? "tv" : "movie";
  return {
    id: item.id,
    type,
    title: item.title || item.name || "Untitled",
    originalTitle: item.original_title || item.original_name || "",
    overview: item.overview || "",
    year: (item.release_date || item.first_air_date || "").slice(0, 4),
    rating: typeof item.vote_average === "number" ? Number(item.vote_average.toFixed(1)) : null,
    poster: item.poster_path ? `${IMAGE_BASE}${item.poster_path}` : null,
    backdrop: item.backdrop_path ? `${IMAGE_BASE}${item.backdrop_path}` : null,
    genres: item.genre_ids || [],
  };
}

export async function GET(request: NextRequest) {
  const prompt = request.nextUrl.searchParams.get("q")?.trim();
  if (!prompt) {
    return NextResponse.json({ results: [], error: "لطفاً عبارت جست‌وجو را وارد کنید." }, { status: 400 });
  }

  try {
    const filters = inferFilters(prompt);
    const hasGenre = Boolean(filters.with_genres);

    // Search titles as well as discover by genre. A natural-language prompt is not itself a verified plot/ending filter.
    const [searchData, discoverData] = await Promise.all([
      tmdbFetch("/search/multi", { query: prompt, include_adult: "false", language: "fa-IR", page: "1" }),
      hasGenre
        ? tmdbFetch("/discover/movie", {
            include_adult: "false",
            language: "fa-IR",
            sort_by: "popularity.desc",
            with_genres: filters.with_genres,
            primary_release_date_gte: filters.primary_release_date_gte,
            primary_release_year: filters.primary_release_year,
            page: "1",
          })
        : Promise.resolve({ results: [] }),
    ]);

    const combined = [...(searchData.results || []), ...(discoverData.results || [])]
      .filter((item: TmdbItem) => item.media_type !== "person")
      .map(normalize);

    const unique = Array.from(new Map(combined.map((item) => [`${item.type}-${item.id}`, item])).values()).slice(0, 18);

    return NextResponse.json({
      results: unique,
      source: "TMDB",
      note: "ژانر و محبوبیت از داده‌های TMDB دریافت شده‌اند. ویژگی‌هایی مثل پایان خوش یا غیرمنتظره در TMDB فیلتر ساختاریافته و قابل‌تأیید ندارند.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    if (message === "TMDB_NOT_CONFIGURED") {
      return NextResponse.json({
        results: [],
        configured: false,
        error: "اتصال TMDB هنوز تنظیم نشده است. توکن API را در فایل .env.local قرار بده.",
      }, { status: 503 });
    }
    return NextResponse.json({
      results: [],
      error: "دریافت اطلاعات از TMDB با خطا روبه‌رو شد. تنظیمات API و اتصال اینترنت را بررسی کن.",
    }, { status: 502 });
  }
}
