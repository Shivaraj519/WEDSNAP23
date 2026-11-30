import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Calendar, MapPin, Camera, AlertCircle } from 'lucide-react'
import { useGallery } from '@/hooks/useGallery'
import { useRealtime } from '@/hooks/useRealtime'
import { PhotoGrid } from '@/components/gallery/PhotoGrid'
import { LightboxViewer } from '@/components/gallery/LightboxViewer'
import { EmptyGallery } from '@/components/gallery/EmptyGallery'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'

export function GalleryPage() {
  const { slug } = useParams<{ slug: string }>()
  const { galleryInfo, photos, isLoading, isLoadingMore, error, hasMore, loadMore } = useGallery(slug)
  const { isConnected } = useRealtime(galleryInfo?.wedding.id, slug)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  if (error) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="card max-w-md w-full p-8 text-center">
          <AlertCircle className="w-10 h-10 text-accent-primary mx-auto mb-4" />
          <h1 className="font-serif text-2xl text-text-primary mb-2">Gallery Unavailable</h1>
          <p className="text-sm text-text-secondary mb-6">{error}</p>
          <Link to="/" className="btn-primary inline-block">
            Back to WedSnap
          </Link>
        </div>
      </div>
    )
  }

  const wedding = galleryInfo?.wedding

  return (
    <div className="min-h-screen bg-cream text-text-primary">
      {/* Header */}
      <header className="relative bg-cream-dark border-b border-champagne/40">
        {wedding?.cover_image_url && (
          <div className="h-64 md:h-80 w-full overflow-hidden relative">
            <img
              src={wedding.cover_image_url}
              alt={wedding.couple_names}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-text-primary/70 via-text-primary/20 to-transparent" />
          </div>
        )}

        <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Link to="/" className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-accent-primary font-semibold">
                  <Camera className="w-3.5 h-3.5" />
                  WedSnap
                </Link>
                <Badge variant={isConnected ? 'success' : 'neutral'} pulse={isConnected}>
                  {isConnected ? 'Live Gallery' : 'Auto-Updating'}
                </Badge>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-text-primary">
                {wedding ? wedding.couple_names : 'Loading Gallery...'}
              </h1>

              {wedding?.description && (
                <p className="mt-3 text-sm md:text-base text-text-secondary max-w-2xl">
                  {wedding.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-5 text-xs md:text-sm text-text-secondary">
                {wedding?.wedding_date && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-accent-primary" />
                    {wedding.wedding_date}
                  </span>
                )}
                {wedding?.venue && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-accent-primary" />
                    {wedding.venue}
                  </span>
                )}
              </div>
            </div>

            {wedding && (
              <div className="text-left md:text-right">
                <p className="font-serif text-2xl text-text-primary">{galleryInfo?.photo_count ?? photos.length}</p>
                <p className="text-xs uppercase tracking-wider text-text-secondary">Photographs</p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Gallery Grid */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <Spinner size="lg" />
            <p className="text-sm text-text-secondary">Loading wedding memories...</p>
          </div>
        ) : photos.length === 0 ? (
          <EmptyGallery />
        ) : (
          <PhotoGrid
            photos={photos}
            slug={slug || ''}
            downloadEnabled={wedding?.download_enabled ?? true}
            onPhotoClick={(idx) => setLightboxIndex(idx)}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={loadMore}
          />
        )}
      </main>

      <LightboxViewer
        photos={photos}
        currentIndex={lightboxIndex}
        slug={slug || ''}
        downloadEnabled={wedding?.download_enabled ?? true}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => setLightboxIndex(idx)}
      />
    </div>
  )
}
