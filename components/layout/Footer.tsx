'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'
import { SALON } from '@/config/salon'

const LINKS = {
  Services: [
    { label: 'Facial & Skin',    href: '/services?category=Facial' },
    { label: 'Hair Treatments',  href: '/services?category=Hair' },
    { label: 'Waxing',           href: '/services?category=Waxing' },
    { label: 'Nail Art',         href: '/services?category=Nails' },
    { label: 'Massage',          href: '/services?category=Massage' },
    { label: 'Makeup',           href: '/services?category=Makeup' },
  ],
  Quick: [
    { label: 'Home',      href: '/' },
    { label: 'Services',  href: '/services' },
    { label: 'About Us',  href: '/about' },
    { label: 'Contact',   href: '/contact' },
    { label: 'Book Now',  href: '/cart' },
    { label: 'Admin',     href: '/admin/login' },
  ],
}

export default function Footer() {
  return (
    <footer
      style={{
        background: 'linear-gradient(180deg, #0C0A08 0%, #090705 100%)',
        borderTop: '1px solid rgba(212,175,55,0.10)',
      }}
    >
      {/* Subtle top glow */}
      <div
        className="relative overflow-hidden"
        style={{
          background: 'linear-gradient(to bottom, rgba(212,175,55,0.04) 0%, transparent 100%)',
          height: '1px',
          marginBottom: '-1px',
        }}
      />

      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand */}
        <div className="lg:col-span-1">
          <Link href="/" className="flex items-center gap-3 mb-5 group">
            <div className="relative w-14 h-14 shrink-0">
              <Image
                src="/logo.png"
                alt={SALON.name}
                fill
                className="object-contain drop-shadow-[0_0_10px_rgba(212,175,55,0.35)] group-hover:drop-shadow-[0_0_20px_rgba(212,175,55,0.60)] transition-all duration-300"
              />
            </div>
          </Link>
          <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text-muted)' }}>
            Luxury salon services at your doorstep or in our premium studio. Experience beauty, redefined.
          </p>
          {/* Social icons */}
          <div className="flex gap-3">
            <a href={SALON.instagram} target="_blank" rel="noreferrer"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: 'var(--text-muted)',
              }}
            >
              {/* Instagram SVG */}
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <a href={SALON.whatsapp} target="_blank" rel="noreferrer"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: 'var(--text-muted)',
              }}
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Services links */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color: '#D4AF37' }}>Services</h3>
          <ul className="space-y-3">
            {LINKS.Services.map(l => (
              <li key={l.label}>
                <Link href={l.href}
                  className="text-sm transition-all duration-200 hover:translate-x-1 inline-block"
                  style={{ color: 'var(--text-muted)' }}
                >{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color: '#D4AF37' }}>Quick Links</h3>
          <ul className="space-y-3">
            {LINKS.Quick.map(l => (
              <li key={l.label}>
                <Link href={l.href}
                  className="text-sm transition-all duration-200 hover:translate-x-1 inline-block"
                  style={{ color: 'var(--text-muted)' }}
                >{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color: '#D4AF37' }}>Contact Us</h3>
          <ul className="space-y-4">
            <li>
              <a href={`tel:${SALON.phone.replace(/\s/g, '')}`}
                className="flex items-start gap-3 text-sm transition-colors"
                style={{ color: 'var(--text-muted)' }}>
                <Phone className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#D4AF37' }} />
                <span>{SALON.phone}</span>
              </a>
            </li>
            {SALON.phone2 && (
              <li>
                <a href={`tel:${SALON.phone2.replace(/\s/g, '')}`}
                  className="flex items-start gap-3 text-sm transition-colors"
                  style={{ color: 'var(--text-muted)' }}>
                  <Phone className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#D4AF37' }} />
                  <span>{SALON.phone2}</span>
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${SALON.email}`}
                className="flex items-start gap-3 text-sm transition-colors"
                style={{ color: 'var(--text-muted)' }}>
                <Mail className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#D4AF37' }} />
                <span className="break-all">{SALON.email}</span>
              </a>
            </li>
            <li>
              <a href={SALON.whatsapp} target="_blank" rel="noreferrer"
                className="flex items-start gap-3 text-sm transition-colors"
                style={{ color: 'var(--text-muted)' }}>
                <MessageCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#4ade80' }} />
                <span>Chat on WhatsApp</span>
              </a>
            </li>
            <li className="flex items-start gap-3 text-sm" style={{ color: 'var(--text-muted)' }}>
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#D4AF37' }} />
              <span>{SALON.address}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* WhatsApp CTA bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(34,197,94,0.04)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Have questions? We reply instantly on WhatsApp.</p>
          <a href={SALON.whatsapp} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold shrink-0 transition-all duration-300"
            style={{
              background: 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.18)',
              color: '#4ade80',
            }}
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Us
          </a>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>© {new Date().getFullYear()} {SALON.name}. All rights reserved.</p>
          <p className="text-xs" style={{ color: 'rgba(107,95,82,0.55)' }}>Powered By [Your Brand]</p>
        </div>
      </div>
    </footer>
  )
}
