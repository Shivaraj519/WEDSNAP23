import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Menu, X } from 'lucide-react'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-cream/95 backdrop-blur-sm border-b border-cream-dark shadow-xs' : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-accent-primary/10 border border-accent-primary/30 flex items-center justify-center group-hover:bg-accent-primary/20 transition-colors">
            <Camera className="w-4 h-4 text-accent-primary" />
          </div>
          <span className="font-serif text-2xl tracking-tight text-text-primary">WedSnap</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-sans text-text-secondary">
          <a href="#how-it-works" className="hover:text-text-primary transition-colors">
            How It Works
          </a>
          <a href="#compatibility" className="hover:text-text-primary transition-colors">
            Cameras
          </a>
          <a href="#experience" className="hover:text-text-primary transition-colors">
            Experience
          </a>
          <a href="#security" className="hover:text-text-primary transition-colors">
            Privacy
          </a>
          <Link
            to="/admin/login"
            className="px-5 py-2.5 rounded bg-accent-primary text-white font-medium hover:bg-accent-dark transition-colors"
          >
            Admin Login
          </Link>
        </nav>

        <button
          className="md:hidden p-2 text-text-primary"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-cream border-b border-cream-dark px-6 py-4 space-y-3 animate-slide-up">
          <a
            href="#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-text-secondary hover:text-text-primary"
          >
            How It Works
          </a>
          <a
            href="#compatibility"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-text-secondary hover:text-text-primary"
          >
            Cameras
          </a>
          <a
            href="#experience"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-text-secondary hover:text-text-primary"
          >
            Experience
          </a>
          <a
            href="#security"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-text-secondary hover:text-text-primary"
          >
            Privacy
          </a>
          <Link
            to="/admin/login"
            onClick={() => setMobileOpen(false)}
            className="block text-center py-2.5 rounded bg-accent-primary text-white text-sm font-medium"
          >
            Admin Login
          </Link>
        </div>
      )}
    </header>
  )
}
