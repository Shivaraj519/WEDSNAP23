# WedSnap — Real-Time Wedding Photography Sharing Platform

WedSnap lets wedding photographers connect an **Android phone** or **DSLR/mirrorless camera** via USB to a Windows laptop, automatically upload original-quality photos to private cloud storage, and stream them live to guests via a **QR code**.

## Project Structure

- `frontend/` — React + TypeScript + Vite + Tailwind CSS
- `backend/` — Python + FastAPI + Supabase client
- `camera-bridge/` — Windows Python USB bridge (ADB + Watchdog + SQLite queue)
- `database/` — Supabase PostgreSQL SQL migrations & RLS policies
- `docs/` — Deployment, camera setup, and security guides

## Quick Start (Local Development)

### 1. Supabase Setup
1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run in order:
   - `database/migrations/001_create_tables.sql`
   - `database/migrations/002_indexes.sql`
   - `database/migrations/003_rls_policies.sql`
3. In **Storage**, create a **private** bucket named `wedding-photos`.
4. In **Database > Replication**, enable Realtime on the `photos` table.

### 2. Backend (FastAPI)
```powershell
cd backend
copy .env.example .env
# Edit .env with your Supabase URL, keys, SECRET_KEY, and FIRST_ADMIN_PASSWORD
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Health check: `http://localhost:8000/health`

### 3. Frontend (React + Vite)
```powershell
cd frontend
copy .env.example .env
# Edit .env with VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_API_URL=http://localhost:8000
npm install
npm run dev
```
Open `http://localhost:5173`. Visit `/admin/login` and click **"First time? Set up initial admin account"**.

### 4. Windows Camera Bridge
```powershell
cd camera-bridge
copy .env.example .env
# Paste DEVICE_AUTH_TOKEN and WEDDING_ID from the Admin Dashboard
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

## Documentation
- [Deployment Guide (Vercel + Render + Supabase)](docs/DEPLOYMENT.md)
- [Camera Setup Guide (Android ADB & DSLR Tethering)](docs/CAMERA_SETUP.md)
- [Security Architecture](docs/SECURITY.md)
