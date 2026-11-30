import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import type { Wedding, WeddingCreate } from '@/types'

interface WeddingFormProps {
  initialData?: Wedding | null
  onSubmit: (data: WeddingCreate) => Promise<void>
  onCancel: () => void
}

export function WeddingForm({ initialData, onSubmit, onCancel }: WeddingFormProps) {
  const [coupleNames, setCoupleNames] = useState(initialData?.couple_names || '')
  const [brideName, setBrideName] = useState(initialData?.bride_name || '')
  const [groomName, setGroomName] = useState(initialData?.groom_name || '')
  const [slug, setSlug] = useState(initialData?.slug || '')
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData))
  const [weddingDate, setWeddingDate] = useState(initialData?.wedding_date || '')
  const [venue, setVenue] = useState(initialData?.venue || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [isPublic, setIsPublic] = useState(initialData?.is_public ?? true)
  const [galleryEnabled, setGalleryEnabled] = useState(initialData?.gallery_enabled ?? true)
  const [downloadEnabled, setDownloadEnabled] = useState(initialData?.download_enabled ?? true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slugEdited && coupleNames) {
      const generated = coupleNames
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
      setSlug(generated)
    }
  }, [coupleNames, slugEdited])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!coupleNames.trim()) {
      setError('Couple names are required.')
      return
    }
    if (!/^[a-z0-9][a-z0-9-]{1,}[a-z0-9]$/.test(slug)) {
      setError('Slug must be at least 3 characters using lowercase letters, numbers, and hyphens.')
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        slug: slug.trim(),
        couple_names: coupleNames.trim(),
        bride_name: brideName.trim() || undefined,
        groom_name: groomName.trim() || undefined,
        wedding_date: weddingDate || undefined,
        venue: venue.trim() || undefined,
        description: description.trim() || undefined,
        is_public: isPublic,
        gallery_enabled: galleryEnabled,
        download_enabled: downloadEnabled,
        face_search_enabled: false,
      })
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Failed to save wedding.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 font-sans">
      {error && (
        <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">
          Couple Names <span className="text-accent-primary">*</span>
        </label>
        <input
          type="text"
          value={coupleNames}
          onChange={(e) => setCoupleNames(e.target.value)}
          placeholder="e.g. Priya & Arjun"
          className="w-full px-3.5 py-2 rounded border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">
          Gallery URL Slug <span className="text-accent-primary">*</span>
        </label>
        <div className="flex items-center">
          <span className="px-3 py-2 bg-cream-dark text-text-secondary text-xs rounded-l border border-r-0 border-cream-dark">
            /wedding/
          </span>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true)
              setSlug(e.target.value.toLowerCase())
            }}
            disabled={Boolean(initialData)}
            placeholder="priya-and-arjun-2026"
            className="flex-1 px-3.5 py-2 rounded-r border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none disabled:opacity-60"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Bride Name</label>
          <input
            type="text"
            value={brideName}
            onChange={(e) => setBrideName(e.target.value)}
            className="w-full px-3.5 py-2 rounded border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Groom Name</label>
          <input
            type="text"
            value={groomName}
            onChange={(e) => setGroomName(e.target.value)}
            className="w-full px-3.5 py-2 rounded border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Wedding Date</label>
          <input
            type="date"
            value={weddingDate}
            onChange={(e) => setWeddingDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Venue</label>
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="e.g. The Leela Palace"
            className="w-full px-3.5 py-2 rounded border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Welcome note for wedding guests..."
          className="w-full px-3.5 py-2 rounded border border-cream-dark bg-cream/30 text-text-primary text-sm focus:border-accent-primary focus:outline-none"
        />
      </div>

      <div className="pt-2 space-y-2.5 border-t border-cream-dark">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="rounded accent-accent-primary w-4 h-4"
          />
          <span className="text-sm text-text-primary">Publicly accessible via QR code</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={galleryEnabled}
            onChange={(e) => setGalleryEnabled(e.target.checked)}
            className="rounded accent-accent-primary w-4 h-4"
          />
          <span className="text-sm text-text-primary">Enable live gallery</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={downloadEnabled}
            onChange={(e) => setDownloadEnabled(e.target.checked)}
            className="rounded accent-accent-primary w-4 h-4"
          />
          <span className="text-sm text-text-primary">Allow guests to download original-quality photos</span>
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-cream-dark">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? 'Save Changes' : 'Create Wedding'}
        </Button>
      </div>
    </form>
  )
}
