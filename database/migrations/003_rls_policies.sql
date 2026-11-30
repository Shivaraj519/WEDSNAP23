-- WedSnap Row Level Security Policies
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE camera_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE upload_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE face_search_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- admin_users: service role only
CREATE POLICY "admin_users_service_role_only" ON admin_users
    USING (auth.role() = 'service_role');

-- weddings: public read for public weddings, service role full access
CREATE POLICY "weddings_public_read" ON weddings
    FOR SELECT USING (is_public = true);

CREATE POLICY "weddings_service_role_all" ON weddings
    USING (auth.role() = 'service_role');

-- camera_devices: service role only
CREATE POLICY "camera_devices_service_role_only" ON camera_devices
    USING (auth.role() = 'service_role');

-- photos: public read for visible photos in public weddings, service role full access
CREATE POLICY "photos_public_read" ON photos
    FOR SELECT USING (
        is_visible = true AND
        EXISTS (SELECT 1 FROM weddings w WHERE w.id = photos.wedding_id AND w.is_public = true)
    );

CREATE POLICY "photos_service_role_all" ON photos
    USING (auth.role() = 'service_role');

-- upload_jobs: service role only
CREATE POLICY "upload_jobs_service_role_only" ON upload_jobs
    USING (auth.role() = 'service_role');

-- face_search_requests: service role only
CREATE POLICY "face_search_service_role_only" ON face_search_requests
    USING (auth.role() = 'service_role');

-- audit_logs: service role only
CREATE POLICY "audit_logs_service_role_only" ON audit_logs
    USING (auth.role() = 'service_role');
