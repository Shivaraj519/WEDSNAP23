import React from 'react'
import { Link } from 'react-router-dom'
import { Camera } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-cream-dark border-t border-champagne/30 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <Camera className="w-5 h-5 text-accent-primary" />
              <span className="font-serif text-xl text-text-primary">WedSnap</span>
            </div>
            <p className="text-sm text-text-secondary max-w-sm">
              Real-time wedding photography sharing from USB-tethered cameras directly to guest phones.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-text-secondary">
            <a href="#how-it-works" className="hover:text-text-primary transition-colors">
              How It Works
            </a>
            <a href="#compatibility" className="hover:text-text-primary transition-colors">
              Camera Support
            </a>
            <a href="#security" className="hover:text-text-primary transition-colors">
              Privacy &amp; Security
            </a>
            <Link to="/admin/login" className="hover:text-text-primary transition-colors">
              Photographer Admin
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-champagne/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
          <p>&copy; {new Date().getFullYear()} WedSnap. Built for wedding photographers and their guests.</p>
          <p>Original quality preserved &middot; Private cloud storage</p>
        </div>
      </div>
    </footer>
  )
}
