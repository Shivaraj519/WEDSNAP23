import React from 'react'
import Masonry from 'react-masonry-css'
import { PhotoCard } from './PhotoCard'
import { Button } from '@/components/ui/Button'
import { galleryApi } from '@/services/api'
import type { Photo } from '@/types'

interface PhotoGridProps {
  photos: Photo[]
  slug: string
  downloadEnabled?: boolean
  onPhotoClick: (index: number) => void
  hasMore?: boolean
  isLoadingMore?: boolean
  onLoadMore?: () => void
  onDeletePhoto?: (photoId: string) => void
}

const breakpointColumnsObj = {
  default: 3,
  1024: 2,
  640: 1,
}

export function PhotoGrid({
  photos,
  slug,
  downloadEnabled = true,
  onPhotoClick,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  onDeletePhoto,
}: PhotoGridProps) {
  return (
    <div>
      <Masonry
        breakpointCols={breakpointColumnsObj}
        className="masonry-grid"
        columnClassName="masonry-grid-column"
      >
        {photos.map((photo, index) => (
          <div key={photo.id}>
            <PhotoCard
              photo={photo}
              onClick={() => onPhotoClick(index)}
              downloadUrl={galleryApi.getDownloadUrl(slug, photo.id)}
              downloadEnabled={downloadEnabled}
              onDelete={onDeletePhoto}
            />
          </div>
        ))}
      </Masonry>

      {hasMore && onLoadMore && (
        <div className="mt-10 flex justify-center">
          <Button variant="secondary" onClick={onLoadMore} isLoading={isLoadingMore}>
            Load More Photos
          </Button>
        </div>
      )}
    </div>
  )
}
