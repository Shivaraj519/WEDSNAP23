import React from 'react'
import { Camera } from 'lucide-react'

export function EmptyGallery() {
  return (
    <div className="py-24 px-6 text-center max-w-md mx-auto">
      <div className="w-16 h-16 rounded-full bg-cream-dark border border-champagne/40 flex items-center justify-center mx-auto mb-6">
        <Camera className="w-7 h-7 text-accent-primary" />
      </div>
      <h3 className="font-serif text-2xl text-text-primary mb-2">
        Photos will appear here as they&apos;re captured
      </h3>
      <p className="text-sm text-text-secondary leading-relaxed">
        The photographer&apos;s camera is connected. Keep this page open — new wedding moments will stream in automatically.
      </p>
    </div>
  )
}
