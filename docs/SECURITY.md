# WedSnap Security Architecture

- **Private Storage:** All wedding photos are stored in a private Supabase Storage bucket (`wedding-photos`). Public bucket access is disabled.
- **Signed URLs:** The backend generates short-lived cryptographic signed URLs (`SIGNED_URL_EXPIRY_SECONDS`, default 3600s) using the `SUPABASE_SERVICE_ROLE_KEY`.
- **Key Separation:** `SUPABASE_SERVICE_ROLE_KEY` is strictly confined to the FastAPI backend. The React frontend only uses `SUPABASE_ANON_KEY` for Realtime subscriptions.
- **Device Tokens:** Each camera bridge authenticates via a per-wedding `X-Device-Token` header (`camera_devices.auth_token`), which can be deactivated at any time.
- **Admin Auth:** Admin endpoints require a signed HS256 JWT (`Authorization: Bearer <token>`), with passwords hashed using bcrypt.
- **File Validation:** Uploads are verified by file size, allowed extension, and Pillow image decoding (`Image.verify()`), and deduplicated by SHA-256 hash.
- **Face Search:** Currently disabled (`503 Service Unavailable`) until explicit consent, retention, and biometric inference dependencies are configured and tested.
