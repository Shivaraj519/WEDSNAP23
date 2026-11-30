import React from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Image as ImageIcon, QrCode, ExternalLink, Trash2, Settings } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { Wedding } from '@/types'

interface WeddingCardProps {
  wedding: Wedding
  onShowQR: (wedding: Wedding) => void
  onDelete: (wedding: Wedding) => void
}

export function WeddingCard({ wedding, onShowQR, onDelete }: WeddingCardProps) {
  return (
    <div className="card overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <div className="h-44 bg-cream-dark relative overflow-hidden">
          {wedding.cover_image_url ? (
            <img
              src={wedding.cover_image_url}
              alt={wedding.couple_names}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cream-dark to-champagne/30">
              <ImageIcon className="w-10 h-10 text-champagne" />
            </div>
          )}
          <div className="absolute top-3 right-3">
            <Badge variant={wedding.is_public ? 'success' : 'neutral'}>
              {wedding.is_public ? 'Public' : 'Private'}
            </Badge>
          </div>
        </div>

        <div className="p-5">
          <h3 className="font-serif text-xl text-text-primary mb-1">{wedding.couple_names}</h3>
          <p className="text-xs text-text-secondary font-mono mb-3">/wedding/{wedding.slug}</p>

          <div className="space-y-1.5 text-xs text-text-secondary">
            {wedding.wedding_date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-accent-primary" />
                <span>{wedding.wedding_date}</span>
              </div>
            )}
            {wedding.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-accent-primary" />
                <span className="truncate">{wedding.venue}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-accent-primary" />
              <span>{wedding.photo_count} photos</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-3 bg-cream/60 border-t border-cream-dark flex items-center justify-between gap-2">
        <Link
          to={`/admin/weddings/${wedding.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-primary hover:text-accent-dark"
        >
          <Settings className="w-3.5 h-3.5" />
          Manage
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onShowQR(wedding)}
            className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-cream-dark transition-colors"
            title="Show QR Code"
          >
            <QrCode className="w-4 h-4" />
          </button>
          <Link
            to={`/wedding/${wedding.slug}`}
            target="_blank"
            className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-cream-dark transition-colors"
            title="Open Guest Gallery"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          <button
            onClick={() => onDelete(wedding)}
            className="p-1.5 rounded text-text-secondary hover:text-red-700 hover:bg-red-50 transition-colors"
            title="Delete Wedding"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
