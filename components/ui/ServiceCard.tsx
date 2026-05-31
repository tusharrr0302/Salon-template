'use client'

import Image from 'next/image'
import { Tag, Plus, Check } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/utils'
import type { Service } from '@/types/database'

// Fallback gradient per category when no image is available
const CATEGORY_FALLBACK: Record<string, string> = {
  Facial:    'from-rose-950 to-pink-950',
  Hair:      'from-amber-950 to-yellow-950',
  Waxing:    'from-violet-950 to-purple-950',
  Nails:     'from-red-950 to-rose-950',
  Massage:   'from-teal-950 to-cyan-950',
  Makeup:    'from-fuchsia-950 to-pink-950',
  Threading: 'from-orange-950 to-amber-950',
}

interface Props { service: Service }

export default function ServiceCard({ service }: Props) {
  const { dispatch, isInCart, getQty } = useCart()
  const inCart = isInCart(service.id)
  const qty = getQty(service.id)
  const cats: string[] = service.categories && service.categories.length > 0
    ? service.categories
    : [service.category]
  const fallback = CATEGORY_FALLBACK[cats[0]] ?? 'from-stone-950 to-neutral-950'

  const addToCart = () => {
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        id: service.id,
        title: service.title,
        category: service.category,
        duration: service.duration,
        price: service.offer_price ?? service.price,
        qty: 1,
        image_url: service.image_url,
      },
    })
  }

  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-3xl group"
      style={{
        background: 'linear-gradient(145deg, #1C1916 0%, #141210 100%)',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.04)',
        transition: 'border-color 0.35s ease, box-shadow 0.35s ease, transform 0.35s cubic-bezier(0.22,1,0.36,1)',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'rgba(212,175,55,0.20)'
        el.style.boxShadow = '0 20px 56px rgba(0,0,0,0.70), 0 0 30px rgba(212,175,55,0.07), inset 0 1px 0 rgba(212,175,55,0.08)'
        el.style.transform = 'translateY(-5px)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'rgba(255,255,255,0.05)'
        el.style.boxShadow = '0 4px 24px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.04)'
        el.style.transform = 'translateY(0)'
      }}
    >
      {/* Offer badge */}
      {service.is_daily_offer && (
        <div className="absolute top-3 left-3 z-10">
          <span
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-black text-[10px] font-black uppercase tracking-wider"
            style={{
              background: 'linear-gradient(135deg, #D4AF37 0%, #EBD175 100%)',
              boxShadow: '0 4px 16px rgba(212,175,55,0.35)',
            }}
          >
            <Tag className="w-2.5 h-2.5" /> Offer
          </span>
        </div>
      )}

      {/* Cart qty badge */}
      {inCart && (
        <div className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center"
          style={{ boxShadow: '0 2px 8px rgba(34,197,94,0.4)' }}>
          <span className="text-white text-[10px] font-bold">{qty}</span>
        </div>
      )}

      {/* Image area */}
      <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${fallback}`}>
        {service.image_url ? (
          <Image
            src={service.image_url}
            alt={service.title}
            fill
            className="object-cover transition-transform duration-600 group-hover:scale-108"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            style={{ transition: 'transform 0.6s cubic-bezier(0.22,1,0.36,1)' }}
          />
        ) : null}
        {/* Layered gradient: bottom fade into card surface */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to top, rgba(20,18,16,0.95) 0%, rgba(20,18,16,0.30) 35%, transparent 65%)',
          }}
        />
        {/* Subtle top vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.20) 0%, transparent 40%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 pt-4">
        {/* Category badges */}
        <div className="flex flex-wrap gap-1 mb-3">
          {cats.map((cat) => (
            <span
              key={cat}
              className="text-[9px] font-bold uppercase tracking-[0.15em] px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(212,175,55,0.07)',
                border: '1px solid rgba(212,175,55,0.14)',
                color: 'var(--text-muted)',
              }}
            >
              {cat}
            </span>
          ))}
        </div>

        <h3 className="font-semibold text-base leading-snug mb-1.5 line-clamp-2" style={{ color: 'var(--text-primary)' }}>
          {service.title}
        </h3>

        {service.description && (
          <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
            {service.description}
          </p>
        )}

        <div className="flex items-end justify-between gap-3 mt-auto">
          <div>
            {service.is_daily_offer && service.offer_price ? (
              <>
                <p className="text-xs line-through" style={{ color: 'var(--text-muted)' }}>{formatPrice(service.price)}</p>
                <p
                  className="font-bold text-xl"
                  style={{
                    fontFamily: 'var(--font-playfair)',
                    background: 'linear-gradient(135deg, #C9A34E 0%, #EBD175 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {formatPrice(service.offer_price)}
                </p>
              </>
            ) : (
              <p className="font-bold text-xl" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}>
                {formatPrice(service.price)}
              </p>
            )}
          </div>

          <button
            onClick={addToCart}
            className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
              inCart ? '' : ''
            }`}
            style={inCart ? {
              background: 'rgba(34,197,94,0.12)',
              color: '#22c55e',
              border: '1px solid rgba(34,197,94,0.25)',
            } : {
              background: 'linear-gradient(135deg, #D4AF37 0%, #EBD175 100%)',
              color: '#000',
              boxShadow: '0 4px 16px rgba(212,175,55,0.30)',
            }}
          >
            {inCart ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
