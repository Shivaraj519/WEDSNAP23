import { useEffect, useCallback } from 'react'
import { galleryApi } from '@/services/api'
import { useGalleryStore } from '@/stores/galleryStore'

export function useGallery(slug: string | undefined) {
  const {
    galleryInfo, photos, isLoading, isLoadingMore, error, hasMore, page,
    setGalleryInfo, setPhotos, appendPhotos, setLoading, setLoadingMore, setError, setPage, reset
  } = useGalleryStore()

  useEffect(() => {
    if (!slug) return
    reset()
    fetchGalleryInfo()
    fetchPhotos(1)

    return () => { reset() }
  }, [slug])

  const fetchGalleryInfo = async () => {
    if (!slug) return
    try {
      const info = await galleryApi.getGallery(slug)
      setGalleryInfo(info)
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Wedding not found'
      setError(msg)
    }
  }

  const fetchPhotos = async (pageNum: number) => {
    if (!slug) return
    if (pageNum === 1) setLoading(true)
    else setLoadingMore(true)

    try {
      const result = await galleryApi.getPhotos(slug, pageNum, 24)
      if (pageNum === 1) {
        setPhotos(result.photos, result.total, result.has_more)
      } else {
        appendPhotos(result.photos, result.total)
      }
      setPage(pageNum)
    } catch (err: any) {
      setError('Failed to load photos. Please try again.')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore) return
    fetchPhotos(page + 1)
  }, [hasMore, isLoadingMore, page, slug])

  return { galleryInfo, photos, isLoading, isLoadingMore, error, hasMore, loadMore }
}
