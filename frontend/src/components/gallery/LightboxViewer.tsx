import React, { useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { galleryApi } from '@/services/api'
import type { Photo } from '@/types'

interface LightboxViewerProps {
  photos: Photo[]
  currentIndex: number | null
  slug: string
  downloadEnabled?: boolean
  onClose: () => void
  onChangeIndex: (index: number) => void
}

export function LightboxViewer({
  photos,
  currentIndex,
  slug,
  downloadEnabled = true,
  onClose,
  onChangeIndex,
}: LightboxViewerProps) {
  useEffect(() => {
    if (currentIndex === null) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && currentIndex > 0) onChangeIndex(currentIndex - 1)
      if (e.key === 'ArrowRight' && currentIndex < photos.length - 1) onChangeIndex(currentIndex + 1)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [currentIndex, photos.length, onClose, onChangeIndex])

  if (currentIndex === null || !photos[currentIndex]) return null

  const photo = photos[currentIndex]
  const downloadUrl = galleryApi.getDownloadUrl(slug, photo.id)

  const formatBytes = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-text-primary/95 flex flex-col justify-between p-4 md:p-6 animate-fade-in"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
        <div className="text-sm font-sans">
          <p className="font-medium">{photo.original_filename}</p>
          <p className="text-xs text-white/60">
            {currentIndex + 1} of {photos.length}
            {photo.width && photo.height ? ` · ${photo.width}×${photo.height}` : ''}
            {` · ${formatBytes(photo.file_size)}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {downloadEnabled && (
            <a
              href={downloadUrl}
              download={photo.original_filename}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-accent-primary hover:bg-accent-dark text-white text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Download Original</span>
            </a>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main image */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {currentIndex > 0 && (
          <button
            onClick={() => onChangeIndex(currentIndex - 1)}
            className="absolute left-2 md:left-4 p-3 rounded-full bg-text-primary/60 hover:bg-text-primary text-white transition-colors z-10"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {photo.signed_url && (
          <img
            src={photo.signed_url}
            alt={photo.original_filename}
            className="max-h-[80vh] max-w-full object-contain rounded shadow-2xl"
          />
        )}

        {currentIndex < photos.length - 1 && (
          <button
            onClick={() => onChangeIndex(currentIndex + 1)}
            className="absolute right-2 md:right-4 p-3 rounded-full bg-text-primary/60 hover:bg-text-primary text-white transition-colors z-10"
            aria-label="Next photo"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  )
}
