-- WedSnap Database Indexes
CREATE INDEX IF NOT EXISTS idx_weddings_slug ON weddings(slug);
CREATE INDEX IF NOT EXISTS idx_weddings_created_by ON weddings(created_by);
CREATE INDEX IF NOT EXISTS idx_weddings_is_public ON weddings(is_public);
CREATE INDEX IF NOT EXISTS idx_photos_wedding_id ON photos(wedding_id);
CREATE INDEX IF NOT EXISTS idx_photos_file_hash ON photos(file_hash);
CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_wedding_visible ON photos(wedding_id, is_visible, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_wedding_hash ON photos(wedding_id, file_hash);
CREATE INDEX IF NOT EXISTS idx_upload_jobs_status ON upload_jobs(status);
CREATE INDEX IF NOT EXISTS idx_upload_jobs_wedding ON upload_jobs(wedding_id);
CREATE INDEX IF NOT EXISTS idx_upload_jobs_device ON upload_jobs(device_id);
CREATE INDEX IF NOT EXISTS idx_upload_jobs_created ON upload_jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_camera_devices_wedding ON camera_devices(wedding_id);
CREATE INDEX IF NOT EXISTS idx_camera_devices_token ON camera_devices(auth_token);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_face_search_wedding ON face_search_requests(wedding_id);
CREATE INDEX IF NOT EXISTS idx_face_search_expires ON face_search_requests(expires_at);
