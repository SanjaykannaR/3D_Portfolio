# R. Sanjay Kanna — Scroll-Driven 3D Character Portfolio

Cinematic scroll-scrubbed 3D character portfolio with a protected Admin CMS (`/admin`) built for Vercel (`site/` root directory).

## Stack
- **Frontend**: Vanilla HTML/CSS/JS (`site/index.html`, `site/style.css`, `site/app.js`, `site/config.js`) driving an all-keyframe (`-g 1`) 46.4s studio film via scroll position (`video.currentTime`).
- **Backend**: Node.js Vercel Functions (`site/api/`) on Fluid Compute.
- **Database**: Neon Postgres (`@neondatabase/serverless`) storing `portfolio_config` and `portfolio_revisions` (multi-version edit history & rollback).
- **Auth**: Clerk (`@clerk/backend` + Clerk Browser SDK) restricted to `ADMIN_EMAIL`.
- **Media Storage**: Vercel Blob (`@vercel/blob`) for uploading replacement résumé PDFs from `/admin`.

## Local Development
1. Copy `site/.env.example` to `site/.env.local` and fill in your `DATABASE_URL`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `ADMIN_EMAIL`, and `BLOB_READ_WRITE_TOKEN` (or run offline with local JSON fallback).
2. Install dependencies and start the local full-stack server:
   ```bash
   cd site && npm install
   cd .. && node --env-file=site/.env.local dev-server.mjs
   ```
3. Run tests:
   ```bash
   node --test tests/api.test.mjs
   ```
4. Re-encode video clips (`clips/clip1.mp4`–`clip6.mp4`) into `site/media/`:
   - Windows: `build_film.bat`
   - Linux/macOS: `./build_film.sh`
