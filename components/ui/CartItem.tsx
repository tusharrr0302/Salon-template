'use client'

import { Minus, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { useCart, type CartItem as CartItemType } from '@/context/CartContext'
import { formatPrice } from '@/lib/utils'

export default function CartItem({ item }: { item: CartItemType }) {
  const { dispatch } = useCart()

  return (
    <div className="flex items-start gap-4 py-5 border-b border-white/5 last:border-0 group hover:bg-[#1A1A1A]/50 transition-colors duration-300 px-4 -mx-4 rounded-2xl">
      {/* Thumbnail */}
      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#121212] shrink-0 border border-white/5 relative">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            className="object-cover mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-500 group-hover:scale-110"
            sizes="80px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl opacity-40 text-[#D4AF37]">
            💆
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-[#D4AF37] font-bold uppercase tracking-widest mb-0.5">
          {item.category}
        </p>
        <h4 className="font-semibold text-white leading-snug truncate group-hover:text-[#D4AF37] transition-colors" style={{ fontFamily: 'var(--font-playfair)' }}>
          {item.title}
        </h4>
        <p className="text-xs text-gray-400 mt-1">{formatPrice(item.price)}</p>

        {/* Qty controls */}
        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-2 bg-[#121212] border border-[#2A2A2A] rounded-full px-2 py-1">
            <button
              onClick={() => dispatch({ type: 'DECREMENT', payload: item.id })}
              className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A2A2A] transition-colors active:scale-90"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-5 text-center text-sm font-semibold text-white">{item.qty}</span>
            <button
              onClick={() => dispatch({ type: 'INCREMENT', payload: item.id })}
              className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A2A2A] transition-colors active:scale-90"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: total + delete */}
      <div className="flex flex-col items-end gap-2 shrink-0 py-1">
        <span className="font-bold text-[#D4AF37] text-lg">
          {formatPrice(item.price * item.qty)}
        </span>
        <button
          onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item.id })}
          className="p-1.5 rounded-full text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors mt-auto"
          aria-label={`Remove ${item.title}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
