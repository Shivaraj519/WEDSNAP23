import axios from 'axios'
import type { Wedding, WeddingCreate, Photo, PaginatedPhotos, GalleryInfo, QRData, Device, UploadJob } from '@/types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 60000,
})

// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wedsnap_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('wedsnap_token')
      localStorage.removeItem('wedsnap_admin')
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await api.post('/admin/login', { email, password })
    return data
  },
  setup: async (email: string, password: string, full_name: string, setup_password: string) => {
    const { data } = await api.post('/admin/setup', { email, password, full_name, setup_password })
    return data
  },
  me: async () => {
    const { data } = await api.get('/admin/me')
    return data
  },
  logout: async () => {
    await api.post('/admin/logout')
    localStorage.removeItem('wedsnap_token')
    localStorage.removeItem('wedsnap_admin')
  },
}

// Weddings API
export const weddingsApi = {
  list: async (): Promise<Wedding[]> => {
    const { data } = await api.get('/weddings')
    return data
  },
  create: async (wedding: WeddingCreate): Promise<Wedding> => {
    const { data } = await api.post('/weddings', wedding)
    return data
  },
  update: async (id: string, updates: Partial<WeddingCreate>): Promise<Wedding> => {
    const { data } = await api.patch(`/weddings/${id}`, updates)
    return data
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/weddings/${id}`)
  },
  uploadCover: async (id: string, file: File): Promise<{ cover_image_url: string }> => {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post(`/weddings/${id}/cover`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  getQR: async (id: string): Promise<QRData> => {
    const { data } = await api.get(`/weddings/${id}/qr`)
    return data
  },
  listDevices: async (id: string): Promise<Device[]> => {
    const { data } = await api.get(`/weddings/${id}/devices`)
    return data
  },
  registerDevice: async (id: string, device: { device_name: string; device_type: string; wedding_id: string }) => {
    const { data } = await api.post(`/weddings/${id}/devices`, device)
    return data
  },
  listUploads: async (id: string): Promise<UploadJob[]> => {
    const { data } = await api.get(`/weddings/${id}/uploads`)
    return data
  },
}

// Gallery API (public — no auth needed)
export const galleryApi = {
  getGallery: async (slug: string): Promise<GalleryInfo> => {
    const { data } = await axios.get(`${API_URL}/api/v1/gallery/${slug}`)
    return data
  },
  getPhotos: async (slug: string, page = 1, pageSize = 24): Promise<PaginatedPhotos> => {
    const { data } = await axios.get(`${API_URL}/api/v1/gallery/${slug}/photos`, {
      params: { page, page_size: pageSize },
    })
    return data
  },
  getDownloadUrl: (slug: string, photoId: string): string => {
    return `${API_URL}/api/v1/gallery/${slug}/photos/${photoId}/download`
  },
}

// Photos API (device auth)
export const photosApi = {
  upload: async (deviceToken: string, weddingId: string, file: File, source: string = 'manual') => {
    const form = new FormData()
    form.append('file', file)
    form.append('source', source)
    const { data } = await axios.post(`${API_URL}/api/v1/photos/upload`, form, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'X-Device-Token': deviceToken,
      },
    })
    return data
  },
  delete: async (photoId: string): Promise<void> => {
    await api.delete(`/photos/${photoId}`)
  },
}

export default api
