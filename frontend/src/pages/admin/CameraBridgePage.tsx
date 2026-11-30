import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Heart, Usb, LogOut, Smartphone, Aperture, RefreshCw } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { weddingsApi } from '@/services/api'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import type { Wedding, Device, UploadJob } from '@/types'

export function CameraBridgePage() {
  const { admin, logout } = useAuth()
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [selectedWeddingId, setSelectedWeddingId] = useState<string>('')
  const [devices, setDevices] = useState<Device[]>([])
  const [uploads, setUploads] = useState<UploadJob[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async (weddingId?: string) => {
    setIsLoading(true)
    try {
      const list = await weddingsApi.list()
      setWeddings(list)
      const targetId = weddingId || selectedWeddingId || list[0]?.id
      if (targetId) {
        setSelectedWeddingId(targetId)
        const [devs, jobs] = await Promise.all([
          weddingsApi.listDevices(targetId),
          weddingsApi.listUploads(targetId),
        ])
        setDevices(devs)
        setUploads(jobs)
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const androidDevices = devices.filter((d) => d.device_type === 'android')
  const dslrDevices = devices.filter((d) => d.device_type === 'dslr' || d.device_type === 'mirrorless')
  const completedCount = uploads.filter((u) => u.status === 'completed').length
  const failedCount = uploads.filter((u) => u.status === 'failed').length

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-cream-dark border-b md:border-b-0 md:border-r border-champagne/30 p-6 flex flex-col justify-between">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <Camera className="w-5 h-5 text-accent-primary" />
            <span className="font-serif text-xl text-text-primary">WedSnap</span>
          </Link>

          <nav className="space-y-1.5 text-sm font-sans">
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded text-text-secondary hover:bg-white/60 hover:text-text-primary transition-colors"
            >
              <Heart className="w-4 h-4 text-accent-primary" />
              Weddings
            </Link>
            <Link
              to="/admin/camera-bridge"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded bg-white text-text-primary font-medium shadow-xs"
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

      <main className="flex-1 p-6 md:p-10 max-w-6xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-text-primary">Camera Bridge Status</h1>
            <p className="text-sm text-text-secondary">
              Shows device activity and upload queue reported by the Windows Camera Bridge.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {weddings.length > 0 && (
              <select
                value={selectedWeddingId}
                onChange={(e) => {
                  setSelectedWeddingId(e.target.value)
                  loadData(e.target.value)
                }}
                className="px-3.5 py-2 rounded border border-cream-dark bg-white text-sm"
              >
                {weddings.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.couple_names}
                  </option>
                ))}
              </select>
            )}
            <Button variant="secondary" size="sm" onClick={() => loadData()}>
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="w-5 h-5 text-accent-primary" />
                    <h3 className="font-serif text-xl">Android USB (ADB)</h3>
                  </div>
                  <Badge variant={androidDevices.some((d) => d.is_active) ? 'success' : 'neutral'}>
                    {androidDevices.length > 0 ? `${androidDevices.length} Registered` : 'None'}
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary">
                  Polls <code className="bg-cream-dark px-1 rounded">/sdcard/DCIM/Camera</code> over USB via ADB.
                </p>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <Aperture className="w-5 h-5 text-accent-primary" />
                    <h3 className="font-serif text-xl">DSLR Tethering Folder</h3>
                  </div>
                  <Badge variant={dslrDevices.some((d) => d.is_active) ? 'success' : 'neutral'}>
                    {dslrDevices.length > 0 ? `${dslrDevices.length} Registered` : 'None'}
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary">
                  Monitors your configured local tethering folder using Watchdog.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="card p-5">
                <p className="text-xs text-text-secondary uppercase">Completed</p>
                <p className="font-serif text-2xl text-text-primary">{completedCount}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-text-secondary uppercase">Failed</p>
                <p className="font-serif text-2xl text-red-700">{failedCount}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-text-secondary uppercase">Total Jobs</p>
                <p className="font-serif text-2xl text-text-primary">{uploads.length}</p>
              </div>
            </div>

            <div className="card p-6 bg-cream-dark/40">
              <h4 className="font-serif text-lg mb-2">Running the Windows Bridge</h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                1. Register a device in the Wedding Detail page to get a <code className="bg-white px-1 rounded">DEVICE_AUTH_TOKEN</code>.
                <br />
                2. Copy <code className="bg-white px-1 rounded">camera-bridge/.env.example</code> to <code className="bg-white px-1 rounded">camera-bridge/.env</code> and paste your token and Wedding ID.
                <br />
                3. Run <code className="bg-white px-1 rounded">python main.py</code> inside <code className="bg-white px-1 rounded">camera-bridge/</code>.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
