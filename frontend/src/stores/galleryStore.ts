import { create } from 'zustand'
import type { Photo, GalleryInfo } from '@/types'

interface GalleryState {
  galleryInfo: GalleryInfo | null
  photos: Photo[]
  total: number
  page: number
  isLoading: boolean
  isLoadingMore: boolean
  error: string | null
  hasMore: boolean
}

interface GalleryActions {
  setGalleryInfo: (info: GalleryInfo) => void
  setPhotos: (photos: Photo[], total: number, hasMore: boolean) => void
  appendPhotos: (photos: Photo[], total: number) => void
  prependPhoto: (photo: Photo) => void
  setPage: (page: number) => void
  setLoading: (loading: boolean) => void
  setLoadingMore: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

export const useGalleryStore = create<GalleryState & GalleryActions>((set, get) => ({
  galleryInfo: null,
  photos: [],
  total: 0,
  page: 1,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  hasMore: false,

  setGalleryInfo: (info) => set({ galleryInfo: info }),

  setPhotos: (photos, total, hasMore) =>
    set({ photos, total, hasMore, page: 1 }),

  appendPhotos: (newPhotos, total) =>
    set((state) => ({
      photos: [...state.photos, ...newPhotos],
      total,
      hasMore: state.photos.length + newPhotos.length < total,
    })),

  prependPhoto: (photo) =>
    set((state) => {
      // Avoid duplicates
      if (state.photos.find((p) => p.id === photo.id)) return state
      return { photos: [photo, ...state.photos], total: state.total + 1 }
    }),

  setPage: (page) => set({ page }),
  setLoading: (isLoading) => set({ isLoading }),
  setLoadingMore: (isLoadingMore) => set({ isLoadingMore }),
  setError: (error) => set({ error }),
  reset: () =>
    set({ galleryInfo: null, photos: [], total: 0, page: 1, isLoading: false, error: null, hasMore: false }),
}))
