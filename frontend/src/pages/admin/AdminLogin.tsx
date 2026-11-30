import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { authApi } from '@/services/api'
import { Button } from '@/components/ui/Button'

export function AdminLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [mode, setMode] = useState<'login' | 'setup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [setupPassword, setSetupPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      if (mode === 'login') {
        await login(email, password)
        navigate('/admin/dashboard')
      } else {
        const res = await authApi.setup(email, password, fullName, setupPassword)
        localStorage.setItem('wedsnap_token', res.access_token)
        localStorage.setItem('wedsnap_admin', JSON.stringify({ id: res.admin_id, email: res.email, full_name: res.full_name }))
        window.location.href = '/admin/dashboard'
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Authentication failed.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="card max-w-md w-full p-8 md:p-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-accent-primary/10 border border-accent-primary/30 flex items-center justify-center">
              <Camera className="w-5 h-5 text-accent-primary" />
            </div>
            <span className="font-serif text-2xl text-text-primary">WedSnap</span>
          </Link>
          <h1 className="font-serif text-2xl text-text-primary">
            {mode === 'login' ? 'Photographer Admin' : 'Initial Admin Setup'}
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {mode === 'login'
              ? 'Sign in to manage weddings, QR codes, and camera bridges.'
              : 'Create your first administrator account.'}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'setup' && (
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Studio Name or Your Name"
                className="w-full px-3.5 py-2.5 rounded border border-cream-dark bg-cream/30 text-sm focus:border-accent-primary focus:outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@wedsnap.com"
              className="w-full px-3.5 py-2.5 rounded border border-cream-dark bg-cream/30 text-sm focus:border-accent-primary focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded border border-cream-dark bg-cream/30 text-sm focus:border-accent-primary focus:outline-none"
              required
            />
          </div>

          {mode === 'setup' && (
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Setup Password <span className="text-xs text-text-secondary">(from FIRST_ADMIN_PASSWORD)</span>
              </label>
              <input
                type="password"
                value={setupPassword}
                onChange={(e) => setSetupPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded border border-cream-dark bg-cream/30 text-sm focus:border-accent-primary focus:outline-none"
                required
              />
            </div>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full">
            {mode === 'login' ? 'Sign In' : 'Create Admin Account'}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-cream-dark text-center">
          <button
            type="button"
            onClick={() => {
              setError(null)
              setMode(mode === 'login' ? 'setup' : 'login')
            }}
            className="text-xs text-accent-primary hover:underline"
          >
            {mode === 'login' ? 'First time? Set up initial admin account' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}
