# Deploy Ticket2Escape to https://ticket2escape.in (free services)

## Current stack

- **Frontend**: Next.js 14 (`frontend/`), needs `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_*`
- **Backend**: FastAPI + uvicorn (`backend/`), needs `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `FRONTEND_URL`
- **Database/Auth**: Supabase (already cloud; use same project or ensure production keys)
- **Domain**: ticket2escape.in registered at Hostinger (currently parked; you will only change DNS)

Target URLs:

- **Site**: https://ticket2escape.in (and https://www.ticket2escape.in)
- **API**: https://api.ticket2escape.in

---

## Architecture

```mermaid
flowchart LR
  subgraph hostinger [Hostinger DNS]
    A[ticket2escape.in]
    B[www]
    C[api]
  end
  subgraph vercel [Vercel - Free]
    Frontend[Next.js frontend]
  end
  subgraph render [Render - Free]
    Backend[FastAPI backend]
  end
  subgraph supabase [Supabase - Free]
    DB[(Database + Auth)]
  end
  A --> Frontend
  B --> Frontend
  C --> Backend
  Frontend -->|NEXT_PUBLIC_API_URL| Backend
  Backend --> DB
```

---

## Prerequisites

- GitHub (or GitLab) repo with this project (monorepo: `frontend/` and `backend/` at root).
- Supabase project created; production URL and keys available.
- Hostinger account with DNS access for ticket2escape.in.
- No code changes required for "free only"; optional: add a health/readiness endpoint on backend for Render.

---

## Step 1: Supabase (production config)

1. Log in to [Supabase](https://supabase.com) and open your project.
2. **Settings → API**: note **Project URL** and **anon (public) key**.
3. **Settings → API → Project API keys**: copy the **service_role** key (backend only; keep secret).
4. Ensure all migrations are applied (e.g. run `supabase/migrations/` in Supabase SQL Editor or via CLI).
5. **Authentication → URL Configuration**: set **Site URL** to `https://ticket2escape.in` and add `https://www.ticket2escape.in` and `https://api.ticket2escape.in` to **Redirect URLs** if you use Supabase auth redirects.

---

## Step 2: Deploy backend (FastAPI) on Render

1. Go to [Render](https://render.com) and sign up (GitHub login is fine).
2. **Dashboard → New → Web Service**.
3. Connect your GitHub account and select the repo that contains this project.
4. Configure:
   - **Name**: e.g. `ticket2escape-api`
   - **Region**: choose closest to your users (e.g. Singapore/Frankfurt).
   - **Root Directory**: `backend`
   - **Runtime**: **Python 3**
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type**: **Free**
5. **Environment** (Environment Variables):
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_SERVICE_KEY` = your Supabase service_role key
   - `FRONTEND_URL` = `https://ticket2escape.in`
   - `ENVIRONMENT` = `production`
   - `DATABASE_URL` = (optional; only if backend uses direct Postgres; Supabase REST is enough for current code)
6. Create the Web Service. Wait for first deploy. Note the default URL (e.g. `https://ticket2escape-api.onrender.com`).
7. **Settings → Custom Domain**: add `api.ticket2escape.in`. Render will show a CNAME target (e.g. `...onrender.com`). You will use this in Step 4.

---

## Step 3: Deploy frontend (Next.js) on Vercel

1. Go to [Vercel](https://vercel.com) and sign up (GitHub login).
2. **Add New → Project**; import the same GitHub repo.
3. Configure:
   - **Root Directory**: set to `frontend` (not repo root).
   - **Framework Preset**: Next.js (auto-detected).
   - **Build Command**: `npm run build` (default).
   - **Output Directory**: (leave default)
4. **Environment Variables** (add for Production, and optionally Preview):
   - `NEXT_PUBLIC_API_URL` = `https://api.ticket2escape.in`
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` = (optional; if you use maps)
5. **Static assets**: Copy `docs/TermsPolicy.pdf` to `frontend/public/TermsPolicy.pdf` so the Sign Up page Terms and Privacy link serves the PDF (no hardcoded policy text).
6. Deploy. Note the default Vercel URL (e.g. `your-project.vercel.app`).
7. **Settings → Domains**: add `ticket2escape.in` and `www.ticket2escape.in`. Vercel will show the DNS records you need (A and/or CNAME). You will set these in Step 4.

---

## Step 4: Point Hostinger DNS to Vercel and Render

1. Log in to [Hostinger](https://www.hostinger.com) → **Domains** → select **ticket2escape.in** → **DNS / Name Servers** (or **Manage DNS**).
2. Remove or avoid conflicting A/CNAME records for the root and `www` that point to "parked" or Hostinger parking.
3. Add/update records as given by Vercel and Render:
   **For Vercel (frontend):**
   - Vercel usually asks for:
     - **A** record for `@` (root) → Vercel's IP (e.g. `76.76.21.21`), or
     - **CNAME** for `www` → `cname.vercel-dns.com`
   - Follow the exact values shown in Vercel **Domains** for `ticket2escape.in` and `www.ticket2escape.in`.
   **For Render (API):**
   - **CNAME** record for `api` → target shown by Render (e.g. `ticket2escape-api.onrender.com`).
4. Save DNS. Propagation can take from a few minutes up to 24–48 hours. Use Vercel DNS check and Render's domain status until both show "verified" or "active".

---

## Step 5: Backend CORS and SSL

1. In `backend/app/main.py`, CORS already uses `settings.frontend_url`. With `FRONTEND_URL=https://ticket2escape.in` on Render, CORS will allow the production frontend.
2. Optionally add `https://www.ticket2escape.in` to `allow_origins` in the same file so both root and www are allowed.
3. Render (and Vercel) provide HTTPS automatically; no extra SSL steps on your side once DNS is correct.

---

## Step 6: Post-deploy checks

1. **API**: Open `https://api.ticket2escape.in/health` (or `/`) and confirm a 200 response.
2. **Site**: Open `https://ticket2escape.in` and `https://www.ticket2escape.in`; confirm the app loads and that requests go to `api.ticket2escape.in` (browser Network tab).
3. **Auth**: If you use Supabase login, test sign-in/sign-up and redirects.
4. **Admin**: Test `/admin` (and login) to ensure API and Supabase are working.

---

## Free-tier limits (summary)

| Service       | Limit / behavior                                                                         |
| ------------- | ---------------------------------------------------------------------------------------- |
| **Vercel**    | Hobby: 100 GB bandwidth, unlimited personal projects; custom domain free.                |
| **Render**    | Free Web Service: spins down after ~15 min inactivity; cold start ~30–50 s; 750 h/month. |
| **Supabase**  | Free tier: 500 MB DB, 2 GB file storage, 50,000 monthly active users.                   |
| **Hostinger** | You only use DNS; domain registration cost is unchanged.                                 |

If the backend sleeps, the first request after idle may be slow; subsequent requests are fast until the next spin-down.

---

## Optional improvements (later)

- Add a **health endpoint** (e.g. `/health`) that returns 200 so Render (or a monitor) can ping it.
- **Cron or external ping** to hit the backend every ~10 minutes to reduce cold starts (use a free cron service; respect Render's ToS).
- **Staging**: Use Vercel Preview deployments and a separate Render branch/preview for testing before production.

---

## Checklist

- [ ] Supabase: Site URL and redirect URLs set; migrations applied.
- [ ] Render: Web Service created; root `backend`; env vars set; custom domain `api.ticket2escape.in` added.
- [ ] Vercel: Project from repo, root `frontend`; env vars set; domains `ticket2escape.in` and `www.ticket2escape.in` added.
- [ ] Hostinger: DNS A/CNAME for root and www → Vercel; CNAME `api` → Render.
- [ ] Wait for DNS; then test site, API, and auth.
