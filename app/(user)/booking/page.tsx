'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Calendar, Clock,
  CheckCircle2, ArrowLeft, ArrowRight, Tag,
} from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '@/context/CartContext'
import { formatPrice, getTomorrowStr } from '@/lib/utils'

const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
  '05:00 PM', '06:00 PM', '07:00 PM',
]

const STEPS = ['Services', 'Date & Time', 'Details', 'Confirm']

type ServiceType = 'Salon Visit'

interface BookingForm {
  date: string; time: string; serviceType: ServiceType
  name: string; phone: string; email: string; notes: string
}

const FORM_KEY = 'grace_booking_form'
const STEP_KEY = 'grace_booking_step'

function loadPersisted<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback } catch { return fallback }
}

export default function BookingPage() {
  const { cart, subtotal, discount, total, dispatch, coupon } = useCart()
  const router = useRouter()

  const [mounted, setMounted]     = useState(false)
  const [step, setStep]           = useState(0)
  const [loading, setLoading]     = useState(false)
  const [bookingId, setBookingId] = useState('')
  const [booked, setBooked]       = useState(false)

  const DEFAULT_FORM: BookingForm = {
    date: getTomorrowStr(), time: '', serviceType: 'Salon Visit',
    name: '', phone: '', email: '', notes: '',
  }

  const [form, setForm] = useState<BookingForm>(DEFAULT_FORM)

  // Capture total before cart is cleared (so success screen shows correct amount)
  const [confirmedTotal,    setConfirmedTotal]    = useState(0)
  const [confirmedSubtotal, setConfirmedSubtotal] = useState(0)
  const [confirmedDiscount, setConfirmedDiscount] = useState(0)

  // Hydrate from localStorage after mount — always merge with defaults
  // so no field is ever `undefined` (prevents uncontrolled-input warning)
  useEffect(() => {
    setStep(loadPersisted(STEP_KEY, 0))
    const persisted = loadPersisted<Partial<BookingForm>>(FORM_KEY, {})
    setForm({
      ...DEFAULT_FORM,
      ...persisted,
      // always force current serviceType — old localStorage may have 'Home Service'
      serviceType: 'Salon Visit',
    })
    setMounted(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persist on change (only after mounted)
  useEffect(() => {
    if (!mounted) return
    localStorage.setItem(FORM_KEY, JSON.stringify(form))
    localStorage.setItem(STEP_KEY, JSON.stringify(step))
  }, [form, step, mounted])

  const set = (k: keyof BookingForm, v: string) => setForm(f => ({ ...f, [k]: v }))

  const canProceed = (): boolean => {
    if (step === 1) return Boolean(form.date && form.time)
    if (step === 2) {
      const emailTrimmed = form.email.trim()
      const emailValid = emailTrimmed === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)
      return Boolean(form.name.trim() && form.phone.trim() && emailValid)
    }
    return true
  }

  // \u2500\u2500 Save booking via server API (bypasses RLS) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const handleConfirm = async () => {
    setLoading(true)
    try {
      // Capture totals NOW before any async operations
      const capturedTotal    = total
      const capturedSubtotal = subtotal
      const capturedDiscount = discount

      // Call server-side API route (uses service role key — bypasses RLS)
      const res = await fetch('/api/create-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          date: form.date,
          time: form.time,
          serviceType: form.serviceType,
          notes: form.notes,
          total: capturedTotal,
          subtotal: capturedSubtotal,
          discount: capturedDiscount,
          cart: cart.map(i => ({
            id: i.id,
            title: i.title,
            price: i.price,
            qty: i.qty,
            category: i.category ?? 'General',
            duration: i.duration,
          })),
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Booking failed. Please try again.')
      }

      const bId: string = result.bookingId

      // Update state for success screen
      setConfirmedTotal(capturedTotal)
      setConfirmedSubtotal(capturedSubtotal)
      setConfirmedDiscount(capturedDiscount)
      setBookingId(bId)
      setBooked(true)
      dispatch({ type: 'CLEAR' })
      localStorage.removeItem(FORM_KEY)
      localStorage.removeItem(STEP_KEY)

      // ── Notify owner via email ───────────────────────────────────────────
      try {
        const emailRes = await fetch('/api/booking-notification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingId: bId,
            customerName: form.name,
            customerEmail: form.email.trim(),
            phone: form.phone,
            serviceType: form.serviceType,
            date: form.date,
            time: form.time,
            address: 'Salon Visit',
            notes: form.notes,
            subtotal: capturedSubtotal,
            discount: capturedDiscount,
            total: capturedTotal,
            services: cart.map(i => ({
              title: i.title,
              qty: i.qty,
              price: i.price,
              category: i.category,
              duration: i.duration,
            })),
          }),
        })
        const emailResult = await emailRes.json()
        if (!emailRes.ok) {
          console.error('[booking] Email notification failed:', emailResult)
        } else {
          console.log('[booking] Email notification sent:', emailResult)
        }
      } catch (emailErr) {
        console.error('[booking] Email notification error:', emailErr)
      }
    } catch (err) {
      console.error('[booking] Booking error:', err)
      toast.error(err instanceof Error ? err.message : 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Success screen ─────────────────────────────────────────────────────────
  if (booked) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="w-full max-w-lg bg-[#121212] rounded-[40px] border border-white/5 p-10 text-center animate-fade-up relative z-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
          <div className="w-20 h-20 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
            Booking Received!
          </h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Thank you! We&apos;ve received your booking and will contact you shortly to confirm your appointment.
          </p>
          <div className="bg-[#1A1A1A] rounded-2xl px-6 py-5 mb-8 border border-white/5 text-left">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold text-center mb-2">Booking Reference</p>
            <p className="text-[#D4AF37] font-bold text-lg tracking-widest text-center mb-5">{bookingId.slice(0, 8).toUpperCase()}</p>
            <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
              {[
                ['Date',  new Date(form.date).toDateString()],
                ['Time',  form.time],
                ['Type',  'Salon Visit'],
                ['Total', formatPrice(confirmedTotal)],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between text-sm">
                  <span className="text-gray-400">{l}</span>
                  <span className="font-medium text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => router.push('/services')} className="w-full py-4 rounded-full bg-[#D4AF37] text-black font-semibold hover:bg-[#EBD175] transition-colors shadow-gold">
            Book Another Service
          </button>
          <button onClick={() => router.push('/')} className="w-full mt-3 text-sm text-gray-500 hover:text-white transition-colors py-2">
            Return to Homepage
          </button>
        </div>
      </div>
    )
  }

  // ── Empty cart guard ──────────────────────────────────────────────────────
  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] pt-24 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-2xl text-gray-400 mb-6 font-semibold">Your cart is empty</p>
          <button onClick={() => router.push('/services')} className="px-8 py-3 rounded-full bg-[#D4AF37] text-black font-semibold hover:bg-[#EBD175] transition-colors">
            Browse Services
          </button>
        </div>
      </div>
    )
  }

  // ── Wizard ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0B0B0B] pt-28 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header + Stepper */}
        <div className="text-center mb-12">
          <p className="section-label mb-3">Reservation</p>
          <h1 className="text-5xl font-bold text-white mb-10" style={{ fontFamily: 'var(--font-playfair)' }}>
            Secure Your <span className="text-[#D4AF37]">Time</span>
          </h1>
          <div className="flex justify-between items-center relative max-w-md mx-auto">
            <div className="absolute top-4 left-0 right-0 h-px bg-[#2A2A2A] -z-10" />
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-col items-center gap-2 relative bg-[#0B0B0B] px-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  i < step ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                  : i === step ? 'bg-[#D4AF37] text-black scale-110 shadow-gold'
                  : 'bg-[#121212] border border-[#2A2A2A] text-gray-500'
                }`}>
                  {i < step ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-[9px] uppercase tracking-wider font-semibold absolute top-10 w-16 text-center -ml-8 left-1/2 transition-colors ${i <= step ? 'text-white' : 'text-gray-600'}`}>
                  {s}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card */}
        <div className="bg-[#121212] rounded-[36px] border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.7)] p-6 sm:p-10 min-h-[380px]">

          {/* Step 0 — Services Review */}
          {step === 0 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'var(--font-playfair)' }}>Review Services</h2>
              <div className="space-y-3 mb-8">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center py-4 px-5 bg-[#1A1A1A] rounded-2xl border border-white/5">
                    <div>
                      <p className="font-medium text-white">{item.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Qty: {item.qty}</p>
                    </div>
                    <span className="font-semibold text-[#D4AF37]">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-white/5">
                {discount > 0 && coupon && (
                  <div className="flex items-center gap-2 text-sm text-green-400 mb-3">
                    <Tag className="w-4 h-4" />
                    Coupon <strong>{coupon.code}</strong> applied —{' '}
                    {coupon.discount_type === 'percentage'
                      ? `${coupon.discount_value}% off`
                      : `₹${coupon.discount_value} off`}
                  </div>
                )}
                <div className="flex justify-between items-end">
                  <span className="text-sm text-gray-400">Total payable</span>
                  <span className="text-4xl font-bold text-[#D4AF37]" style={{ fontFamily: 'var(--font-playfair)' }}>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 1 — Date & Time */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>When would you like to visit?</h2>
              <div className="mb-8">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
                  <Calendar className="w-4 h-4" /> Select Date
                </label>
                <input type="date" value={form.date} min={getTomorrowStr()} onChange={e => set('date', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
                  <Clock className="w-4 h-4" /> Select Time Slot
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {TIME_SLOTS.map(slot => (
                    <button key={slot} onClick={() => set('time', slot)}
                      className={`py-3 px-2 rounded-xl text-sm font-medium transition-all border-2 ${
                        form.time === slot ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-gold'
                        : 'bg-[#1A1A1A] text-gray-300 border-[#2A2A2A] hover:border-[#D4AF37]/50 hover:text-white'
                      }`}
                    >{slot}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2 — Details */}
          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>Your Details</h2>
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Full Name</label>
                    <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your name" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Phone</label>
                    <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" type="tel" className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Email Address <span className="text-gray-600 normal-case tracking-normal font-normal">(optional — for booking confirmation)</span></label>
                  <input value={form.email} onChange={e => set('email', e.target.value.trim())} placeholder="you@example.com" type="email" inputMode="email" autoComplete="email" className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Special Notes</label>
                  <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any allergies, preferences or special requests…" rows={2} className="input-field resize-none" />
                </div>
              </div>
            </div>
          )}

          {/* Step 3 — Confirm */}
          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>Confirm Details</h2>
              <div className="bg-[#1A1A1A]/50 rounded-2xl p-6 border border-white/5">
                {(
                  [
                    { label: 'Services',    value: cart.map(i => `${i.title} ×${i.qty}`).join(', ') },
                    { label: 'Date & Time', value: `${new Date(form.date).toDateString()} at ${form.time}` },
                    { label: 'Visit Type',  value: 'Salon Visit' },
                    { label: 'Contact',     value: `${form.name} (${form.phone})` },
                    { label: 'Email',       value: form.email },
                    form.notes ? { label: 'Notes', value: form.notes } : null,
                    { label: 'Total', value: formatPrice(total) + (discount > 0 ? ` (saved ${formatPrice(discount)})` : ''), isTotal: true as const },
                  ] as Array<{ label: string; value: string; isTotal?: boolean } | null>
                ).filter((x): x is { label: string; value: string; isTotal?: boolean } => x !== null)
                  .map(({ label, value, isTotal }) => (
                    <div key={label} className={`flex flex-col sm:flex-row gap-2 sm:gap-6 py-4 ${isTotal ? 'border-t border-white/10 mt-2' : 'border-b border-white/5 last:border-0'}`}>
                      <span className="text-xs font-bold uppercase tracking-widest text-gray-500 sm:w-28 shrink-0">{label}</span>
                      <span className={`text-sm leading-relaxed ${isTotal ? 'font-bold text-xl text-[#D4AF37]' : 'text-white font-medium'}`}>{value}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 max-w-md mx-auto">
          <button
            onClick={() => step === 0 ? router.push('/cart') : setStep(s => s - 1)}
            className="flex items-center gap-2 px-6 py-3 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-all font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>

          {step < 3 ? (
            <button
              disabled={!canProceed()}
              onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#D4AF37] text-black font-semibold hover:bg-[#EBD175] transition-all shadow-gold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              disabled={loading}
              onClick={handleConfirm}
              className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#D4AF37] text-black font-bold hover:bg-[#EBD175] transition-all shadow-gold disabled:opacity-60"
            >
              {loading
                ? <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                : <CheckCircle2 className="w-4 h-4" />
              }
              Confirm Booking
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
