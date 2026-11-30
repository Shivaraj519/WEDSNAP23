import React, { useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Copy, Check, Download } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { Wedding } from '@/types'

interface QRCodeDisplayProps {
  wedding: Wedding | null
  isOpen: boolean
  onClose: () => void
}

export function QRCodeDisplay({ wedding, isOpen, onClose }: QRCodeDisplayProps) {
  const [copied, setCopied] = useState(false)
  const qrRef = useRef<HTMLDivElement>(null)

  if (!wedding) return null

  const galleryUrl = `${window.location.origin}/wedding/${wedding.slug}`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(galleryUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadPNG = () => {
    const svg = qrRef.current?.querySelector('svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      canvas.width = 512
      canvas.height = 512
      if (ctx) {
        ctx.fillStyle = '#F8F4ED'
        ctx.fillRect(0, 0, 512, 512)
        ctx.drawImage(img, 32, 32, 448, 448)
      }
      const pngUrl = canvas.toDataURL('image/png')
      const a = document.createElement('a')
      a.href = pngUrl
      a.download = `${wedding.slug}-qr.png`
      a.click()
    }
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`QR Code — ${wedding.couple_names}`} maxWidth="sm">
      <div className="text-center space-y-5">
        <div
          ref={qrRef}
          className="inline-block p-6 bg-cream rounded-lg border border-champagne/40"
        >
          <QRCodeSVG
            value={galleryUrl}
            size={220}
            bgColor="#F8F4ED"
            fgColor="#292621"
            level="H"
          />
        </div>

        <p className="text-xs text-text-secondary">
          Print this QR code for table cards or welcome signs. Guests scan it to open the live gallery immediately without installing an app.
        </p>

        <div className="flex items-center gap-2 p-2.5 bg-cream rounded border border-cream-dark text-xs">
          <span className="truncate flex-1 text-left font-mono text-text-primary">{galleryUrl}</span>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded hover:bg-cream-dark text-accent-primary transition-colors"
            title="Copy URL"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex justify-center gap-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleDownloadPNG}>
            <Download className="w-4 h-4" />
            Download PNG
          </Button>
        </div>
      </div>
    </Modal>
  )
}
