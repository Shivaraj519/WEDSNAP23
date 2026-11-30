import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/services/supabase'
import { galleryApi } from '@/services/api'
import { useGalleryStore } from '@/stores/galleryStore'
import type { Photo } from '@/types'

export function useRealtime(weddingId: string | undefined, slug: string | undefined) {
  const [isConnected, setIsConnected] = useState(false)
  const { prependPhoto } = useGalleryStore()
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null)
  const pollingRef = useRef<number | null>(null)
  const latestPhotoRef = useRef<string | null>(null)

  useEffect(() => {
    if (!weddingId || !slug) return

    // Track latest photo for polling comparison
    const { photos } = useGalleryStore.getState()
    if (photos.length > 0) {
      latestPhotoRef.current = photos[0].created_at
    }

    const handleNewPhoto = async (photo: Photo) => {
      prependPhoto(photo)
    }

    // --- Supabase Realtime ---
    if (supabase) {
      const channel = supabase
        .channel(`wedding-${weddingId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'photos',
            filter: `wedding_id=eq.${weddingId}`,
          },
          async (payload) => {
            const newPhoto = payload.new as any
            // Fetch the signed URL for this photo from gallery API
            try {
              const paginatedResult = await galleryApi.getPhotos(slug, 1, 1)
              if (paginatedResult.photos.length > 0) {
                const latestWithUrl = paginatedResult.photos[0]
                if (latestWithUrl.id === newPhoto.id) {
                  handleNewPhoto(latestWithUrl)
                }
              }
            } catch {
              // If we can't fetch with URL, add without it; gallery will refresh
            }
          }
        )
        .subscribe((status) => {
          setIsConnected(status === 'SUBSCRIBED')
        })

      channelRef.current = channel
    }

    // --- Polling fallback (every 15 seconds) ---
    const startPolling = () => {
      pollingRef.current = window.setInterval(async () => {
        try {
          const result = await galleryApi.getPhotos(slug, 1, 5)
          const currentPhotos = useGalleryStore.getState().photos
          const currentIds = new Set(currentPhotos.map((p) => p.id))

          for (const photo of result.photos.reverse()) {
            if (!currentIds.has(photo.id)) {
              prependPhoto(photo)
            }
          }
        } catch {
          // Ignore polling errors silently
        }
      }, 15000)
    }

    startPolling()

    return () => {
      if (channelRef.current && supabase) {
        supabase.removeChannel(channelRef.current)
      }
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
      }
      setIsConnected(false)
    }
  }, [weddingId, slug, prependPhoto])

  return { isConnected }
}
