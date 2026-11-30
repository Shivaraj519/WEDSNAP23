// WedSnap — Shared TypeScript Types

export interface AdminUser {
  id: string
  email: string
  full_name?: string
  is_active: boolean
  created_at: string
}

export interface Wedding {
  id: string
  slug: string
  couple_names: string
  bride_name?: string
  groom_name?: string
  wedding_date?: string
  venue?: string
  cover_image_url?: string
  description?: string
  is_public: boolean
  gallery_enabled: boolean
  download_enabled: boolean
  face_search_enabled: boolean
  photo_count: number
  created_at: string
}

export interface WeddingCreate {
  slug: string
  couple_names: string
  bride_name?: string
  groom_name?: string
  wedding_date?: string
  venue?: string
  description?: string
  is_public: boolean
  gallery_enabled: boolean
  download_enabled: boolean
  face_search_enabled: boolean
}

export interface WeddingPublic {
  id: string
  slug: string
  couple_names: string
  bride_name?: string
  groom_name?: string
  wedding_date?: string
  venue?: string
  cover_image_url?: string
  description?: string
  gallery_enabled: boolean
  download_enabled: boolean
  face_search_enabled: boolean
  photo_count: number
}

export interface GalleryInfo {
  wedding: WeddingPublic
  gallery_url: string
  qr_code_data: string
  photo_count: number
}

export interface Photo {
  id: string
  wedding_id: string
  original_filename: string
  file_size: number
  width?: number
  height?: number
  signed_url?: string
  created_at: string
}

export interface PaginatedPhotos {
  photos: Photo[]
  total: number
  page: number
  page_size: number
  has_more: boolean
}

export interface Device {
  id: string
  wedding_id: string
  device_name: string
  device_type: 'android' | 'dslr' | 'mirrorless' | 'other'
  is_active: boolean
  last_seen_at?: string
  registered_at?: string
}

export interface UploadJob {
  id: string
  photo_id?: string
  device_id?: string
  wedding_id: string
  original_filename?: string
  file_hash?: string
  status: 'pending' | 'uploading' | 'completed' | 'failed' | 'duplicate'
  attempts: number
  error_message?: string
  created_at: string
  updated_at: string
}

export interface ApiError {
  message: string
  status_code: number
}

export interface QRData {
  gallery_url: string
  qr_code_data_url: string
  slug: string
}
