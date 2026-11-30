import React from 'react'
import { Link } from 'react-router-dom'
import {
  Camera,
  QrCode,
  Download,
  Smartphone,
  Aperture,
  Shield,
  Lock,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Zap,
} from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-cream text-text-primary flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-44 md:pb-32 px-6 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-60"
          style={{
            background:
              'radial-gradient(circle at 20% 25%, rgba(213, 181, 140, 0.28) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(200, 117, 61, 0.14) 0%, transparent 50%)',
          }}
        />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <p className="text-xs uppercase tracking-[0.25em] text-accent-primary font-sans font-semibold mb-5">
            Real-Time Wedding Photography Platform
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-text-primary leading-[1.12] tracking-tight text-balance mb-6">
            Every Moment, Shared Instantly
          </h1>
          <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed mb-10 font-sans">
            Connect your Android phone or DSLR camera over USB. Guests scan one QR code and watch original-quality wedding photographs appear live in their browser—no app required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#how-it-works"
              className="btn-primary inline-flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              See How It Works
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/admin/login"
              className="btn-secondary inline-flex items-center justify-center w-full sm:w-auto"
            >
              Photographer Admin Login
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 md:py-28 px-6 bg-cream-dark/50 border-y border-champagne/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-[0.2em] text-accent-primary font-semibold mb-3">
              Workflow
            </p>
            <h2 className="section-title mb-4">From Shutter to Guest Screen</h2>
            <p className="section-subtitle text-base">
              A reliable USB-to-cloud pipeline built for real wedding venues, even when Wi-Fi is unpredictable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card p-8">
              <div className="flex items-center justify-between mb-6">
                <span className="w-10 h-10 rounded-full bg-accent-primary text-white font-serif text-lg flex items-center justify-center">
                  1
                </span>
                <Camera className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="font-serif text-xl mb-3">Capture &amp; Transfer via USB</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Shoot on your Android phone or tethered DSLR. The Windows Camera Bridge detects new photographs, verifies file integrity, and queues them automatically.
              </p>
            </div>

            <div className="card p-8">
              <div className="flex items-center justify-between mb-6">
                <span className="w-10 h-10 rounded-full bg-accent-primary text-white font-serif text-lg flex items-center justify-center">
                  2
                </span>
                <QrCode className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="font-serif text-xl mb-3">Guests Scan the QR Code</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Place printed QR cards on reception tables. Guests open the wedding gallery directly in Safari or Chrome—zero downloads, zero sign-ups.
              </p>
            </div>

            <div className="card p-8">
              <div className="flex items-center justify-between mb-6">
                <span className="w-10 h-10 rounded-full bg-accent-primary text-white font-serif text-lg flex items-center justify-center">
                  3
                </span>
                <Download className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="font-serif text-xl mb-3">Live Feed &amp; Original Downloads</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                New photos stream into the masonry gallery in near real time. Guests can view full-screen and download full-resolution originals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Camera Compatibility */}
      <section id="compatibility" className="py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-[0.2em] text-accent-primary font-semibold mb-3">
              Hardware Support
            </p>
            <h2 className="section-title mb-4">One Pipeline for Every Camera</h2>
            <p className="section-subtitle text-base">
              Both Android smartphones and tethered DSLR/mirrorless cameras feed into the exact same deduplicated upload queue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card p-8 md:p-10">
              <div className="w-12 h-12 rounded-lg bg-cream-dark flex items-center justify-center mb-6">
                <Smartphone className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="font-serif text-2xl mb-3">Android Smartphones (USB + ADB)</h3>
              <p className="text-sm text-text-secondary leading-relaxed mb-6">
                Connect your Android phone to a Windows laptop via USB with USB Debugging enabled. WedSnap polls DCIM/Camera, waits for writes to complete, and pulls original bytes cleanly.
              </p>
              <ul className="space-y-2.5 text-sm text-text-primary">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>Automatic device authorization &amp; disconnect detection</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>SHA-256 hash deduplication prevents re-uploads</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>Reliable polling with documented 3-second detection cadence</span>
                </li>
              </ul>
            </div>

            <div className="card p-8 md:p-10">
              <div className="w-12 h-12 rounded-lg bg-cream-dark flex items-center justify-center mb-6">
                <Aperture className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="font-serif text-2xl mb-3">DSLR &amp; Mirrorless (USB Tethering)</h3>
              <p className="text-sm text-text-secondary leading-relaxed mb-6">
                Use your camera manufacturer&apos;s tethering software (Canon EOS Utility, Nikon Camera Control, Sony Imaging Edge, Capture One, or Lightroom) to save shots to a local folder.
              </p>
              <ul className="space-y-2.5 text-sm text-text-primary">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>Modular watched-folder adapter works with any brand</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>Waits for file size stabilization before queuing</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>Persistent SQLite queue survives laptop sleep or Wi-Fi drops</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Guest & Photographer Experience */}
      <section id="experience" className="py-20 md:py-28 px-6 bg-cream-dark/50 border-y border-champagne/30">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent-primary font-semibold mb-3">
              For Guests
            </p>
            <h2 className="section-title mb-6">Effortless on Every Phone</h2>
            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-white border border-champagne/40 flex items-center justify-center shrink-0">
                  <QrCode className="w-5 h-5 text-accent-primary" />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">No App to Download</h4>
                  <p className="text-sm text-text-secondary">
                    Works directly in any mobile or desktop browser with a single QR scan.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-white border border-champagne/40 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-accent-primary" />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">Live Updates Without Refreshing</h4>
                  <p className="text-sm text-text-secondary">
                    Real-time WebSocket and Supabase subscriptions with automatic polling fallback.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-white border border-champagne/40 flex items-center justify-center shrink-0">
                  <Download className="w-5 h-5 text-accent-primary" />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">Original Quality Downloads</h4>
                  <p className="text-sm text-text-secondary">
                    Zero social-media compression. Every downloaded photo preserves original resolution.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent-primary font-semibold mb-3">
              For Photographers
            </p>
            <h2 className="section-title mb-6">Built for Live Events</h2>
            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-white border border-champagne/40 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-5 h-5 text-accent-primary" />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">Persistent Queue &amp; Auto-Retry</h4>
                  <p className="text-sm text-text-secondary">
                    If venue Wi-Fi drops, photos stay safely queued on disk and retry automatically.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-white border border-champagne/40 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-accent-primary" />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">Live Bridge Monitoring</h4>
                  <p className="text-sm text-text-secondary">
                    Track connected devices, queue depth, and failed uploads from both desktop and web.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-white border border-champagne/40 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-accent-primary" />
                </div>
                <div>
                  <h4 className="font-serif text-lg mb-1">Full Admin Control</h4>
                  <p className="text-sm text-text-secondary">
                    Manage multiple weddings, toggle public visibility, or disable downloads anytime.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Security */}
      <section id="security" className="py-20 md:py-28 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-12 h-12 rounded-full bg-cream-dark border border-champagne/40 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-5 h-5 text-accent-primary" />
          </div>
          <h2 className="section-title mb-4">Privacy &amp; Security by Design</h2>
          <p className="section-subtitle text-base max-w-2xl mx-auto mb-10">
            Wedding photographs are stored in private cloud buckets—never exposed as public URLs. Access is mediated by time-limited signed URLs and scoped device tokens.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            <div className="card p-6">
              <h4 className="font-serif text-lg mb-2">Private Storage Buckets</h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                All files reside in private Supabase Storage. Direct bucket URLs cannot be guessed or scraped.
              </p>
            </div>
            <div className="card p-6">
              <h4 className="font-serif text-lg mb-2">Signed Download URLs</h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                Every gallery view and original download uses short-lived cryptographic signed URLs generated server-side.
              </p>
            </div>
            <div className="card p-6">
              <h4 className="font-serif text-lg mb-2">Device-Scoped Tokens</h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                Camera bridges authenticate with per-wedding device tokens that can be revoked in one click.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
