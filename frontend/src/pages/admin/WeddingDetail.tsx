import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, QrCode, ExternalLink, Plus, Copy, Check, Upload, RefreshCw } from 'lucide-react'
import { weddingsApi, galleryApi, photosApi } from '@/services/api'
import api from '@/services/api'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { Modal } from '@/components/ui/Modal'
import { WeddingForm } from '@/components/admin/WeddingForm'
import { QRCodeDisplay } from '@/components/admin/QRCodeDisplay'
import { PhotoGrid } from '@/components/gallery/PhotoGrid'
import { LightboxViewer } from '@/components/gallery/LightboxViewer'
import type { Wedding, WeddingCreate, Photo, Device, UploadJob } from '@/types'

export function WeddingDetail() {
  const { id } = useParams<{ id: string }>()
  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [uploads, setUploads] = useState<UploadJob[]>([])
  const [tab, setTab] = useState<'gallery' | 'devices' | 'uploads' | 'settings'>('gallery')
  const [isLoading, setIsLoading] = useState(true)
  const [isQROpen, setIsQROpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  // Device registration
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false)
  const [deviceName, setDeviceName] = useState('')
  const [deviceType, setDeviceType] = useState<'android' | 'dslr' | 'mirrorless'>('android')
  const [newToken, setNewToken] = useState<string | null>(null)
  const [copiedToken, setCopiedToken] = useState(false)

  const loadAll = async () => {
    if (!id) return
    setIsLoading(true)
    try {
      const { data: w } = await api.get<Wedding>(`/weddings/${id}`)
      setWedding(w)
      const [devs, jobs] = await Promise.all([
        weddingsApi.listDevices(id),
        weddingsApi.listUploads(id),
      ])
      setDevices(devs)
      setUploads(jobs)

      try {
        const photoRes = await galleryApi.getPhotos(w.slug, 1, 50)
        setPhotos(photoRes.photos)
      } catch {
        setPhotos([])
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [id])

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !deviceName.trim()) return
    const res = await weddingsApi.registerDevice(id, {
      device_name: deviceName.trim(),
      device_type: deviceType,
      wedding_id: id,
    })
    setNewToken(res.auth_token)
    setDeviceName('')
    const devs = await weddingsApi.listDevices(id)
    setDevices(devs)
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !id) return
    await weddingsApi.uploadCover(id, file)
    await loadAll()
  }

  const handleDeletePhoto = async (photoId: string) => {
    if (!window.confirm('Delete this photo from the gallery?')) return
    await photosApi.delete(photoId)
    setPhotos((prev) => prev.filter((p) => p.id !== photoId))
  }

  const handleUpdateWedding = async (data: WeddingCreate) => {
    if (!id) return
    const updated = await weddingsApi.update(id, data)
    setWedding(updated)
    setTab('gallery')
  }

  if (isLoading || !wedding) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Weddings
          </Link>

          <div className="flex items-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded border border-text-primary/20 bg-white text-xs font-medium hover:bg-cream-dark transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Upload Cover
              <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
            </label>
            <Button variant="secondary" size="sm" onClick={() => setIsQROpen(true)}>
              <QrCode className="w-4 h-4" />
              QR Code
            </Button>
            <Link
              to={`/wedding/${wedding.slug}`}
              target="_blank"
              className="btn-primary text-xs px-4 py-2 inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Guest View
            </Link>
          </div>
        </div>

        {/* Header Card */}
        <div className="card p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-text-primary">{wedding.couple_names}</h1>
            <p className="text-xs text-text-secondary mt-1">
              Slug: <span className="font-mono">/wedding/{wedding.slug}</span> &middot; Wedding ID:{' '}
              <span className="font-mono">{wedding.id}</span>
            </p>
          </div>
          <Badge variant={wedding.is_public ? 'success' : 'neutral'}>
            {wedding.is_public ? 'Public' : 'Private'}
          </Badge>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-cream-dark mb-6 overflow-x-auto">
          {(['gallery', 'devices', 'uploads', 'settings'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${
                tab === t
                  ? 'border-accent-primary text-accent-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === 'gallery' && (
          <div>
            {photos.length === 0 ? (
              <div className="card p-12 text-center text-sm text-text-secondary">
                No photos uploaded yet. Register a camera device in the Devices tab and start the Camera Bridge.
              </div>
            ) : (
              <PhotoGrid
                photos={photos}
                slug={wedding.slug}
                downloadEnabled={wedding.download_enabled}
                onPhotoClick={(idx) => setLightboxIndex(idx)}
                onDeletePhoto={handleDeletePhoto}
              />
            )}
          </div>
        )}

        {tab === 'devices' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-text-secondary">
                Register an Android or DSLR bridge to receive a device auth token.
              </p>
              <Button size="sm" onClick={() => { setNewToken(null); setIsDeviceModalOpen(true) }}>
                <Plus className="w-4 h-4" />
                Register Device
              </Button>
            </div>

            {devices.length === 0 ? (
              <div className="card p-10 text-center text-sm text-text-secondary">
                No camera devices registered for this wedding yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {devices.map((d) => (
                  <div key={d.id} className="card p-5 flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-text-primary">{d.device_name}</h4>
                      <p className="text-xs text-text-secondary capitalize">
                        {d.device_type} &middot; Last seen: {d.last_seen_at ? new Date(d.last_seen_at).toLocaleString() : 'Never'}
                      </p>
                    </div>
                    <Badge variant={d.is_active ? 'success' : 'neutral'}>
                      {d.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'uploads' && (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-cream-dark flex items-center justify-between">
              <h3 className="font-serif text-lg">Recent Upload Jobs</h3>
              <Button variant="ghost" size="sm" onClick={loadAll}>
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </Button>
            </div>
            {uploads.length === 0 ? (
              <div className="p-8 text-center text-sm text-text-secondary">No upload jobs recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-text-secondary">
                    <tr>
                      <th className="px-4 py-3">Filename</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Attempts</th>
                      <th className="px-4 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-dark">
                    {uploads.map((job) => (
                      <tr key={job.id}>
                        <td className="px-4 py-3 font-mono text-xs">{job.original_filename || '—'}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              job.status === 'completed'
                                ? 'success'
                                : job.status === 'failed'
                                ? 'error'
                                : 'warning'
                            }
                          >
                            {job.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs">{job.attempts}</td>
                        <td className="px-4 py-3 text-xs text-text-secondary">
                          {new Date(job.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="card p-6 max-w-2xl">
            <WeddingForm
              initialData={wedding}
              onSubmit={handleUpdateWedding}
              onCancel={() => setTab('gallery')}
            />
          </div>
        )}
      </div>

      {/* Register Device Modal */}
      <Modal
        isOpen={isDeviceModalOpen}
        onClose={() => setIsDeviceModalOpen(false)}
        title="Register Camera Device"
      >
        {newToken ? (
          <div className="space-y-4">
            <p className="text-sm text-text-primary">
              Device registered! Copy this token into your Windows Camera Bridge <code className="bg-cream-dark px-1.5 py-0.5 rounded">.env</code> file as <code className="bg-cream-dark px-1.5 py-0.5 rounded">DEVICE_AUTH_TOKEN</code>. It will not be shown again.
            </p>
            <div className="flex items-center gap-2 p-3 bg-cream rounded border border-champagne/40">
              <code className="text-xs break-all flex-1">{newToken}</code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(newToken)
                  setCopiedToken(true)
                }}
                className="p-1.5 text-accent-primary"
              >
                {copiedToken ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setIsDeviceModalOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegisterDevice} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Device Name</label>
              <input
                type="text"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="e.g. Main Photographer Laptop"
                className="w-full px-3.5 py-2 rounded border border-cream-dark text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Camera Type</label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value as any)}
                className="w-full px-3.5 py-2 rounded border border-cream-dark text-sm bg-white"
              >
                <option value="android">Android Smartphone (USB + ADB)</option>
                <option value="dslr">DSLR (USB Tethering Folder)</option>
                <option value="mirrorless">Mirrorless (USB Tethering Folder)</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setIsDeviceModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Generate Token</Button>
            </div>
          </form>
        )}
      </Modal>

      <QRCodeDisplay wedding={wedding} isOpen={isQROpen} onClose={() => setIsQROpen(false)} />

      <LightboxViewer
        photos={photos}
        currentIndex={lightboxIndex}
        slug={wedding.slug}
        downloadEnabled={wedding.download_enabled}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => setLightboxIndex(idx)}
      />
    </div>
  )
}
