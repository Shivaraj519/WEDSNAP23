import React from 'react'
import { Link } from 'react-router-dom'
import { Camera } from 'lucide-react'

export function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-14 h-14 rounded-full bg-cream-dark border border-champagne/40 flex items-center justify-center mx-auto mb-6">
          <Camera className="w-6 h-6 text-accent-primary" />
        </div>
        <h1 className="font-serif text-5xl text-text-primary mb-3">404</h1>
        <p className="text-text-secondary mb-8">
          We couldn&apos;t find the page or wedding gallery you&apos;re looking for.
        </p>
        <Link to="/" className="btn-primary inline-block">
          Return Home
        </Link>
      </div>
    </div>
  )
}
