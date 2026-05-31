'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShoppingBag, ArrowRight, Tag, Trash2, X, Ticket, Loader2 } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import CartItem from '@/components/ui/CartItem'
import { formatPrice } from '@/lib/utils'

export default function CartPage() {
  const {
    cart, dispatch, subtotal, discount, total,
    coupon, couponCode, setCouponCode, couponLoading, couponError,
    applyCoupon, removeCoupon,
  } = useCart()
  const router = useRouter()

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] pt-24 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-[#1A1A1A] rounded-full flex items-center justify-center mx-auto mb-8 border border-white/5">
            <ShoppingBag className="w-10 h-10 text-[#D4AF37]/40" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-playfair)' }}>
            Your cart is empty
          </h1>
          <p className="text-gray-400 mb-10 leading-relaxed">
            Looks like you haven&apos;t added any services yet. Browse our exclusive offerings!
          </p>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#D4AF37] text-black font-semibold hover:bg-[#EBD175] transition-colors shadow-gold"
          >
            Explore Services <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] pb-24">
      {/* Header */}
      <div className="bg-[#121212] border-b border-white/5 pt-28 pb-12 rounded-b-[48px]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label mb-3">Review your selection</p>
          <h1 className="text-5xl sm:text-6xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
            Your <span className="text-[#D4AF37]">Cart</span>
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-[3fr_2fr] gap-10 items-start">

          {/* ── Items ───────────────────────────────────────────────────── */}
          <div className="flex flex-col gap-6">
            <div className="bg-[#121212] rounded-3xl border border-white/5 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                  Services <span className="text-gray-500 font-normal text-xl">({cart.length})</span>
                </h2>
                <button
                  onClick={() => dispatch({ type: 'CLEAR' })}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 font-medium transition-colors px-3 py-1.5 rounded-full hover:bg-white/5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear all
                </button>
              </div>
              <div className="mt-4">
                {cart.map((item) => <CartItem key={item.id} item={item} />)}
              </div>
            </div>

            {/* ── Coupon Box ──────────────────────────────────────────────── */}
            <div className="bg-[#121212] rounded-3xl border border-white/5 p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-4">
                <Ticket className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-300">Have a Coupon?</h3>
              </div>

              {coupon ? (
                /* Applied coupon pill */
                <div className="flex items-center justify-between bg-green-500/10 border border-green-500/25 rounded-2xl px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-green-400 shrink-0" />
                    <div>
                      <p className="text-green-400 font-bold tracking-wider text-sm">{coupon.code}</p>
                      <p className="text-green-400/70 text-xs mt-0.5">
                        {coupon.discount_type === 'percentage'
                          ? `${coupon.discount_value}% off applied`
                          : `₹${coupon.discount_value} off applied`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="p-1.5 rounded-full text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    aria-label="Remove coupon"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                /* Coupon input */
                <div className="flex flex-col gap-3">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                      placeholder="Enter coupon code"
                      className="input-field flex-1 uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal"
                    />
                    <button
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                    >
                      {couponLoading
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : 'Apply'
                      }
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-red-400 text-xs flex items-center gap-1.5">
                      <X className="w-3 h-3 shrink-0" /> {couponError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Summary ──────────────────────────────────────────────────── */}
          <div className="lg:sticky lg:top-24">
            <div className="bg-[#121212] rounded-3xl border border-white/5 p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4AF37]/4 rounded-full blur-[60px] pointer-events-none" />

              <h2 className="text-2xl font-bold text-white mb-8 relative z-10" style={{ fontFamily: 'var(--font-playfair)' }}>
                Price Summary
              </h2>

              <div className="space-y-4 pb-6 border-b border-white/5 relative z-10">
                <div className="flex justify-between text-gray-400 text-sm">
                  <span>Subtotal ({cart.length} item{cart.length !== 1 ? 's' : ''})</span>
                  <span className="text-white font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Discount{coupon ? ` (${coupon.code})` : ''}
                  </span>
                  <span className={discount > 0 ? 'text-green-400 font-semibold' : 'text-gray-600'}>
                    {discount > 0 ? `−${formatPrice(discount)}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Taxes &amp; fees</span>
                  <span className="text-green-500 font-semibold text-xs tracking-widest">COMPLIMENTARY</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 mb-8 relative z-10">
                <span className="text-xl font-bold text-white">Total</span>
                <span className="text-3xl font-bold text-[#D4AF37]" style={{ fontFamily: 'var(--font-playfair)' }}>
                  {formatPrice(total)}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-2xl px-5 py-4 mb-6 relative z-10">
                  <Tag className="w-4 h-4 text-green-400 shrink-0" />
                  <span className="text-sm text-green-400 font-medium">
                    You&apos;re saving {formatPrice(discount)}!
                  </span>
                </div>
              )}

              <button
                onClick={() => router.push('/booking')}
                className="relative z-10 w-full flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#D4AF37] text-black font-semibold text-base hover:bg-[#EBD175] hover:shadow-[0_8px_32px_rgba(212,175,55,0.35)] hover:-translate-y-0.5 transition-all shadow-gold"
              >
                Proceed to Checkout <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => router.push('/services')}
                className="relative z-10 w-full mt-4 text-center text-sm text-gray-500 hover:text-[#D4AF37] transition-colors py-2"
              >
                Add more services
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
