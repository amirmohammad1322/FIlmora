# FILMORA v1 — real catalog search foundation

## Run locally
1. Install Node.js 20 LTS.
2. Copy `.env.example` to `.env.local`.
3. Add your TMDB API Read Access Token to `.env.local`.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open http://localhost:3000

## What works
- Responsive Persian/English homepage
- Server-side `/api/search` endpoint
- TMDB multi-search and genre-based discovery when configured
- Search result cards use real TMDB poster, title, year and rating data
- API token remains on the server

## Honest limitations
- Without a TMDB token, search returns a configuration message.
- This is not yet an AI semantic recommender. It currently recognizes a limited set of genre keywords and searches TMDB.
- TMDB does not provide a reliable structured field for "happy ending", "sad ending", or "unexpected ending"; those must not be presented as verified filters.
- Review TMDB's current API terms, attribution and commercial-use requirements before public launch.

## Next milestones
1. Add TMDB attribution and richer movie/TV detail pages.
2. Add verified trailer/provider links.
3. Add an AI intent parser that converts natural language into structured filters, with strict grounding in TMDB results.
4. Add PostgreSQL, authentication, user lists and admin dashboard.
5. Add automated tests, rate limiting, caching and deployment.
