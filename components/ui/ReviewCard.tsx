'use client'

import { Star } from 'lucide-react'

interface ReviewCardProps {
  name: string
  review: string
  rating?: number
  ago?: string
}

export default function ReviewCard({ name, review, rating = 5, ago }: ReviewCardProps) {
  return (
    <article
      className="flex flex-col gap-4 rounded-3xl p-6 transition-all duration-350 group"
      style={{
        background: 'linear-gradient(145deg, #1E1B16 0%, #17140F 100%)',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.04)',
        transition: 'border-color 0.35s ease, box-shadow 0.35s ease, transform 0.35s cubic-bezier(0.22,1,0.36,1)',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'rgba(212,175,55,0.22)'
        el.style.boxShadow = '0 16px 48px rgba(0,0,0,0.65), 0 0 24px rgba(212,175,55,0.06), inset 0 1px 0 rgba(212,175,55,0.08)'
        el.style.transform = 'translateY(-4px)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'rgba(255,255,255,0.05)'
        el.style.boxShadow = '0 4px 24px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.04)'
        el.style.transform = 'translateY(0)'
      }}
    >
      {/* Stars + date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="w-4 h-4"
              style={{
                color: i < rating ? '#D4AF37' : 'rgba(107,95,82,0.4)',
                fill: i < rating ? '#D4AF37' : 'transparent',
              }}
            />
          ))}
        </div>
        {ago && (
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{ago}</span>
        )}
      </div>

      {/* Decorative top accent line */}
      <div
        className="h-px w-16 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
        style={{ background: 'linear-gradient(to right, rgba(212,175,55,0.50), transparent)' }}
      />

      {/* Review text */}
      <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--text-secondary)' }}>
        &ldquo;{review}&rdquo;
      </p>

      {/* Author */}
      <div
        className="flex items-center gap-3 pt-4"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        {/* Avatar */}
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
          style={{
            background: 'rgba(212,175,55,0.10)',
            border: '1px solid rgba(212,175,55,0.22)',
            color: '#D4AF37',
          }}
        >
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{name}</p>
          <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>Google Review · Verified</p>
        </div>
        {/* Google G badge */}
        <div className="ml-auto opacity-35 group-hover:opacity-60 transition-opacity duration-300">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" className="text-blue-400"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" className="text-green-400"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" className="text-yellow-400"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" className="text-red-400"/>
          </svg>
        </div>
      </div>
    </article>
  )
}
