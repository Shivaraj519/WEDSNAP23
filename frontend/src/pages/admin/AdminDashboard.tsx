import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Camera, LogOut, Heart, Image as ImageIcon, Usb } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { weddingsApi } from '@/services/api'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { WeddingCard } from '@/components/admin/WeddingCard'
import { WeddingForm } from '@/components/admin/WeddingForm'
import { QRCodeDisplay } from '@/components/admin/QRCodeDisplay'
import type { Wedding, WeddingCreate } from '@/types'

export function AdminDashboard() {
  const { admin, logout } = useAuth()
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [qrWedding, setQrWedding] = useState<Wedding | null>(null)

  const loadWeddings = async () => {
    setIsLoading(true)
    try {
      const data = await weddingsApi.list()
      setWeddings(data)
      setError(null)
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to load weddings.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadWeddings()
  }, [])

  const handleCreateWedding = async (data: WeddingCreate) => {
    await weddingsApi.create(data)
    setIsCreateOpen(false)
    await loadWeddings()
  }

  const handleDeleteWedding = async (wedding: Wedding) => {
    if (!window.confirm(`Delete "${wedding.couple_names}" and all its photos? This cannot be undone.`)) {
      return
    }
    await weddingsApi.delete(wedding.id)
    await loadWeddings()
  }

  const totalPhotos = weddings.reduce((sum, w) => sum + (w.photo_count || 0), 0)

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-cream-dark border-b md:border-b-0 md:border-r border-champagne/30 p-6 flex flex-col justify-between">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <Camera className="w-5 h-5 text-accent-primary" />
            <span className="font-serif text-xl text-text-primary">WedSnap</span>
          </Link>

          <nav className="space-y-1.5 text-sm font-sans">
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded bg-white text-text-primary font-medium shadow-xs"
            >
              <Heart className="w-4 h-4 text-accent-primary" />
              Weddings
            </Link>
            <Link
              to="/admin/camera-bridge"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded text-text-secondary hover:bg-white/60 hover:text-text-primary transition-colors"
            >
              <Usb className="w-4 h-4 text-accent-primary" />
              Camera Bridge
            </Link>
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-champagne/30 flex items-center justify-between">
          <div className="truncate pr-2">
            <p className="text-xs font-medium text-text-primary truncate">{admin?.full_name || 'Admin'}</p>
            <p className="text-xs text-text-secondary truncate">{admin?.email}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded text-text-secondary hover:text-red-700 hover:bg-red-50 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl text-text-primary">Weddings</h1>
            <p className="text-sm text-text-secondary">
              Create wedding galleries, generate QR codes, and monitor live uploads.
            </p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Create Wedding
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-cream-dark flex items-center justify-center">
              <Heart className="w-5 h-5 text-accent-primary" />
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider">Total Weddings</p>
              <p className="font-serif text-2xl text-text-primary">{weddings.length}</p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-cream-dark flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-accent-primary" />
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider">Total Photos</p>
              <p className="font-serif text-2xl text-text-primary">{totalPhotos}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : weddings.length === 0 ? (
          <div className="card p-12 text-center">
            <Heart className="w-10 h-10 text-champagne mx-auto mb-4" />
            <h3 className="font-serif text-xl text-text-primary mb-2">No weddings yet</h3>
            <p className="text-sm text-text-secondary mb-6">
              Create your first wedding to get a shareable QR code and device upload token.
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="w-4 h-4" />
              Create First Wedding
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weddings.map((w) => (
              <WeddingCard
                key={w.id}
                wedding={w}
                onShowQR={(wedding) => setQrWedding(wedding)}
                onDelete={handleDeleteWedding}
              />
            ))}
          </div>
        )}
      </main>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Wedding">
        <WeddingForm onSubmit={handleCreateWedding} onCancel={() => setIsCreateOpen(false)} />
      </Modal>

      <QRCodeDisplay
        wedding={qrWedding}
        isOpen={Boolean(qrWedding)}
        onClose={() => setQrWedding(null)}
      />
    </div>
  )
}
