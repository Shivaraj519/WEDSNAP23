# WedSnap Deployment Guide

## 1. Supabase (Database & Private Storage)
1. Create a Supabase project.
2. Run `database/migrations/001_create_tables.sql`, `002_indexes.sql`, and `003_rls_policies.sql` in the SQL Editor.
3. Create a **private** Storage bucket named `wedding-photos`.
4. Enable Realtime replication for the `photos` table (**Database > Replication > Tables**).

## 2. Backend on Render
1. Push your repository to GitHub.
2. On [render.com](https://render.com), create a **New Web Service** connected to your repo.
3. Set **Root Directory** to `backend`.
4. **Build Command**: `pip install -r requirements.txt`
5. **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add all environment variables from `backend/.env.example`.
7. Note: Render's free tier spins down after 15 minutes of inactivity. For live wedding events, Render Starter (\$7/month) is recommended so uploads never wait for a cold start.

## 3. Frontend on Vercel
1. On [vercel.com](https://vercel.com), import the GitHub repo and set **Root Directory** to `frontend`.
2. Framework Preset: **Vite**.
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` (your Render backend URL)
4. Deploy.

## 4. Connect CORS
In Render, set `ALLOWED_ORIGINS` to your Vercel production URL (e.g. `https://wedsnap.vercel.app`) and redeploy.

## Production Security Checklist
- [ ] `.env` files are never committed to Git
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is only set in Render, never in Vercel
- [ ] `wedding-photos` bucket is set to **Private**
- [ ] `DEBUG=false` in production backend
- [ ] Strong `SECRET_KEY` (64+ random characters)
