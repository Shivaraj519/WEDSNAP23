-- WedSnap Database Schema
-- Run in Supabase SQL Editor

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    full_name TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER update_admin_users_updated_at
    BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- weddings table
CREATE TABLE IF NOT EXISTS weddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    couple_names TEXT NOT NULL,
    bride_name TEXT,
    groom_name TEXT,
    wedding_date DATE,
    venue TEXT,
    cover_image_path TEXT,
    cover_image_url TEXT,
    description TEXT,
    is_public BOOLEAN DEFAULT true,
    gallery_enabled BOOLEAN DEFAULT true,
    download_enabled BOOLEAN DEFAULT true,
    face_search_enabled BOOLEAN DEFAULT false,
    created_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER update_weddings_updated_at
    BEFORE UPDATE ON weddings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- camera_devices table
CREATE TABLE IF NOT EXISTS camera_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    device_name TEXT NOT NULL,
    device_type TEXT NOT NULL CHECK (device_type IN ('android', 'dslr', 'mirrorless', 'other')),
    auth_token TEXT UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_seen_at TIMESTAMPTZ,
    registered_at TIMESTAMPTZ DEFAULT now()
);

-- photos table
CREATE TABLE IF NOT EXISTS photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL UNIQUE,
    storage_bucket TEXT NOT NULL DEFAULT 'wedding-photos',
    original_filename TEXT NOT NULL,
    file_hash TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    taken_at TIMESTAMPTZ,
    uploaded_by_device UUID REFERENCES camera_devices(id) ON DELETE SET NULL,
    upload_source TEXT CHECK (upload_source IN ('android', 'dslr', 'manual')),
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- upload_jobs table
CREATE TABLE IF NOT EXISTS upload_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    photo_id UUID REFERENCES photos(id) ON DELETE CASCADE,
    device_id UUID REFERENCES camera_devices(id) ON DELETE SET NULL,
    wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    local_file_path TEXT,
    original_filename TEXT,
    file_hash TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'uploading', 'completed', 'failed', 'duplicate')),
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 5,
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER update_upload_jobs_updated_at
    BEFORE UPDATE ON upload_jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- face_search_requests table
CREATE TABLE IF NOT EXISTS face_search_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    selfie_storage_path TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'expired')),
    matched_photo_ids UUID[] DEFAULT '{}',
    error_message TEXT,
    consent_given BOOLEAN DEFAULT false,
    ip_address TEXT,
    expires_at TIMESTAMPTZ DEFAULT (now() + interval '24 hours'),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    performed_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    ip_address TEXT,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);
