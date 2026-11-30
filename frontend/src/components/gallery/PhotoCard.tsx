import React from 'react'
import { Download, Trash2 } from 'lucide-react'
import type { Photo } from '@/types'

interface PhotoCardProps {
  photo: Photo
  onClick: () => void
  downloadUrl?: string
  downloadEnabled?: boolean
  onDelete?: (photoId: string) => void
}

export function PhotoCard({
  photo,
  onClick,
  downloadUrl,
  downloadEnabled = true,
  onDelete,
}: PhotoCardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-lg bg-cream-dark border border-cream-dark/80 cursor-pointer animate-fade-in"
      onClick={onClick}
    >
      {photo.signed_url ? (
        <img
          src={photo.signed_url}
          alt={photo.original_filename}
          loading="lazy"
          className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="aspect-[4/3] w-full bg-cream-dark flex items-center justify-center text-text-secondary text-xs">
          Loading image...
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-text-primary/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-3">
        <span className="text-xs text-white/90 truncate max-w-[65%] font-sans">
          {photo.original_filename}
        </span>

        <div className="flex items-center gap-1.5">
          {downloadEnabled && downloadUrl && (
            <a
              href={downloadUrl}
              download={photo.original_filename}
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-full bg-white/90 text-text-primary hover:bg-white transition-colors"
              title="Download original quality"
              aria-label={`Download ${photo.original_filename}`}
            >
              <Download className="w-4 h-4" />
            </a>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(photo.id)
              }}
              className="p-2 rounded-full bg-red-600/90 text-white hover:bg-red-700 transition-colors"
              title="Delete photo"
              aria-label={`Delete ${photo.original_filename}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
