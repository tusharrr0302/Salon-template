'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  LayoutDashboard, ShoppingBag, Plus, Pencil, Trash2, LogOut,
  Scissors, X, Check, AlertCircle, ChevronDown, ChevronUp,
  Users, TrendingUp, Clock, Upload, ImageIcon, Ticket, Menu,
} from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import type { Service, Booking, Coupon } from '@/types/database'
import { formatPrice } from '@/lib/utils'
import { SALON } from '@/config/salon'

const CATEGORIES = [
  'Facials & Clean Up', 'Waxing', 'Bleach', 'Body Care',
  'Hair', 'Nails', 'Massage', 'Makeup', 'Threading',
]
type Tab = 'dashboard' | 'services' | 'bookings' | 'coupons'
type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'
type Variant = { type: string; price: string }

interface CouponForm {
  code: string; discount_type: 'percentage' | 'flat'; discount_value: string; is_active: boolean
}

const BLANK_COUPON_FORM: CouponForm = {
  code: '', discount_type: 'percentage', discount_value: '', is_active: true
}

interface ServiceForm {
  title: string; category: string; categories: string[]; description: string
  price: string; duration: string; image_url: string
  is_daily_offer: boolean; offer_price: string
  variants: Variant[]
}

const BLANK_FORM: ServiceForm = {
  title: '', category: 'Facials & Clean Up', categories: ['Facials & Clean Up'], description: '',
  price: '', duration: '60', image_url: '',
  is_daily_offer: false, offer_price: '', variants: [],
}

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending:   'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  confirmed: 'bg-blue-500/10   text-blue-400   border-blue-500/20',
  completed: 'bg-green-500/10  text-green-400  border-green-500/20',
  cancelled: 'bg-red-500/10    text-red-400    border-red-500/20',
}

export default function AdminDashboard() {
  const router = useRouter()

  const [tab, setTab]             = useState<Tab>('dashboard')
  const [services, setServices]   = useState<Service[]>([])
  const [bookings, setBookings]   = useState<Booking[]>([])
  const [coupons, setCoupons]     = useState<Coupon[]>([])
  const [loading, setLoading]     = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  // Service Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId]       = useState<string | null>(null)
  const [form, setForm]           = useState<ServiceForm>(BLANK_FORM)
  
  // Coupon Modal State
  const [couponModalOpen, setCouponModalOpen] = useState(false)
  const [editCouponId, setEditCouponId]       = useState<string | null>(null)
  const [couponForm, setCouponForm]           = useState<CouponForm>(BLANK_COUPON_FORM)

  const [expandedBooking, setExpandedBooking] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ── Auth guard ────────────────────────────────────────────────────
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(createClient() as any).auth.getUser().then(({ data }: { data: { user: unknown } }) => {
      if (!data.user) router.push('/admin/login')
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Data fetching (supabase created inside to avoid infinite re-render) ──
  const fetchServices = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient() as any
    const { data, error } = await sb.from('services').select('*').order('created_at', { ascending: false })
    if (error) toast.error('Failed to load services: ' + error.message)
    if (data) setServices(data)
  }, [])

  const fetchBookings = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient() as any
    const { data, error } = await sb.from('bookings').select('*').order('created_at', { ascending: false })
    if (error) toast.error('Failed to load bookings: ' + error.message)
    if (data) setBookings(data)
  }, [])

  const fetchCoupons = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient() as any
    const { data, error } = await sb.from('coupons').select('*').order('created_at', { ascending: false })
    if (error) toast.error('Failed to load coupons: ' + error.message)
    if (data) setCoupons(data)
  }, [])

  useEffect(() => { fetchServices(); fetchBookings(); fetchCoupons() }, [fetchServices, fetchBookings, fetchCoupons])

  // ── Auth ──────────────────────────────────────────────────────────
  const handleSignOut = async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (createClient() as any).auth.signOut()
    router.push('/admin/login')
  }

  // ── Service CRUD ──────────────────────────────────────────────────
  const openCreate = () => { setForm(BLANK_FORM); setEditId(null); setImageFile(null); setImagePreview(''); setModalOpen(true) }
  const openEdit   = (s: Service) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sv = s as any
    const cats: string[] = (sv.categories && sv.categories.length > 0) ? sv.categories : [s.category]
    setForm({
      title: s.title, category: cats[0], categories: cats, description: s.description ?? '',
      price: String(s.price), duration: String(s.duration), image_url: s.image_url ?? '',
      is_daily_offer: s.is_daily_offer, offer_price: s.offer_price ? String(s.offer_price) : '',
      variants: sv.variants ? sv.variants.map((v: {type:string;price:number}) => ({ type: v.type, price: String(v.price) })) : [],
    })
    setImageFile(null)
    setImagePreview(s.image_url ?? '')
    setEditId(s.id)
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.title) { toast.error('Service name is required'); return }
    const hasVariants = form.variants.length > 0
    if (!hasVariants && !form.price) { toast.error('Price is required when no variants are set'); return }
    setLoading(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = createClient() as any
      let finalImageUrl = form.image_url.trim() || null

      // Upload image if file selected
      if (imageFile) {
        const ext = imageFile.name.split('.').pop()
        const path = `services/${Date.now()}.${ext}`
        const { error: upErr } = await sb.storage.from('service-images').upload(path, imageFile, { upsert: true })
        if (upErr) { toast.error('Image upload failed: ' + upErr.message); setLoading(false); return }
        const { data: urlData } = sb.storage.from('service-images').getPublicUrl(path)
        finalImageUrl = urlData.publicUrl
      }

      const basePrice = hasVariants
        ? Math.min(...form.variants.map(v => Number(v.price) || 0))
        : Number(form.price)

      const payload = {
        title: form.title.trim(),
        category: form.categories[0] ?? form.category, // primary = first selected
        categories: form.categories,
        description: form.description.trim() || null,
        price: basePrice,
        duration: Number(form.duration) || 60,
        image_url: finalImageUrl,
        is_daily_offer: form.is_daily_offer,
        offer_price: form.is_daily_offer && form.offer_price ? Number(form.offer_price) : null,
        variants: hasVariants
          ? form.variants.map(v => ({ type: v.type.trim(), price: Number(v.price) }))
          : null,
      }

      if (editId) {
        const { error } = await sb.from('services').update(payload).eq('id', editId)
        if (error) throw error
        toast.success('Service updated!')
      } else {
        const { error } = await sb.from('services').insert(payload)
        if (error) throw error
        toast.success('Service created!')
      }
      setModalOpen(false)
      setImageFile(null)
      fetchServices()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save service')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service permanently?')) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient() as any
    const { error } = await sb.from('services').delete().eq('id', id)
    if (error) toast.error('Failed to delete'); else { toast.success('Deleted'); fetchServices() }
  }

  // ── Coupon CRUD ───────────────────────────────────────────────────
  const openCouponCreate = () => { setCouponForm(BLANK_COUPON_FORM); setEditCouponId(null); setCouponModalOpen(true) }
  const openCouponEdit   = (c: Coupon) => {
    setCouponForm({
      code: c.code, discount_type: c.discount_type, discount_value: String(c.discount_value), is_active: c.is_active
    })
    setEditCouponId(c.id)
    setCouponModalOpen(true)
  }

  const handleCouponSave = async () => {
    if (!couponForm.code) { toast.error('Coupon code is required'); return }
    if (!couponForm.discount_value) { toast.error('Discount value is required'); return }
    setLoading(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = createClient() as any
      const payload = {
        code: couponForm.code.toUpperCase().trim(),
        discount_type: couponForm.discount_type,
        discount_value: Number(couponForm.discount_value),
        is_active: couponForm.is_active,
      }

      if (editCouponId) {
        const { error } = await sb.from('coupons').update(payload).eq('id', editCouponId)
        if (error) throw error
        toast.success('Coupon updated!')
      } else {
        const { error } = await sb.from('coupons').insert(payload)
        if (error) throw error
        toast.success('Coupon created!')
      }
      setCouponModalOpen(false)
      fetchCoupons()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save coupon')
    } finally {
      setLoading(false)
    }
  }

  const handleCouponDelete = async (id: string) => {
    if (!confirm('Delete this coupon permanently?')) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient() as any
    const { error } = await sb.from('coupons').delete().eq('id', id)
    if (error) toast.error('Failed to delete'); else { toast.success('Deleted'); fetchCoupons() }
  }

  // ── Booking status ────────────────────────────────────────────────
  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient() as any
    const { error } = await sb.from('bookings').update({ status }).eq('id', id)
    if (error) toast.error('Failed to update status: ' + error.message)
    else { toast.success(`Booking marked as ${status}`); fetchBookings() }
  }

  // ─── Stats ───────────────────────────────────────────────────────
  const totalRevenue = bookings.filter(b => b.status === 'completed').reduce((s, b) => s + b.total_price, 0)
  const pendingCount = bookings.filter(b => b.status === 'pending').length

  // ─── RENDER ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0B0B0B] flex flex-col md:flex-row relative">
      {/* ── Mobile Header ───────────────────────────────────────── */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0D0D0D] border-b border-white/5 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt={`${SALON.name} Logo`} width={100} height={30} style={{ height: 'auto' }} className="object-contain" />
          <p className="text-gray-400 text-[10px] uppercase tracking-widest font-semibold mt-1">Admin</p>
        </div>
        <button onClick={() => setSidebarOpen(true)} className="p-2 text-white bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* ── Sidebar Overlay ─────────────────────────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ──────────────────────────────────────────────── */}
      <aside className={`w-64 bg-[#0D0D0D] border-r border-white/5 flex flex-col fixed top-0 left-0 h-full z-50 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
          <Link href="/" className="flex items-center gap-3 group shrink-0" title="Go to main website">
            <Image
              src="/logo.png"
              alt={`${SALON.name} Logo`}
              width={120}
              height={40}
              style={{ height: 'auto' }}
              className="object-contain group-hover:opacity-75 transition-opacity"
            />
            <p className="text-gray-400 text-[10px] uppercase tracking-widest font-semibold mt-1 hidden md:block">Admin</p>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {([
            { id: 'dashboard', Icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'services',  Icon: Scissors,         label: 'Services'  },
            { id: 'bookings',  Icon: ShoppingBag,      label: 'Bookings'  },
            { id: 'coupons',   Icon: Ticket,           label: 'Coupons'   },
          ] as const).map(({ id, Icon, label }) => (
            <button
              key={id}
              onClick={() => { setTab(id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                tab === id
                  ? 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-white/5">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────── */}
      <div className="md:ml-64 flex-1 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10">

          {/* ── DASHBOARD TAB ──────────────────────────────────────── */}
          {tab === 'dashboard' && (
            <div>
              <h1 className="text-3xl font-bold text-white mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>
                Dashboard
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                {[
                  { Icon: Scissors,   label: 'Total Services', value: String(services.length),             color: 'text-[#D4AF37]' },
                  { Icon: ShoppingBag,label: 'Total Bookings', value: String(bookings.length),             color: 'text-blue-400'  },
                  { Icon: Clock,      label: 'Pending',        value: String(pendingCount),                color: 'text-yellow-400'},
                  { Icon: TrendingUp, label: 'Revenue',        value: formatPrice(totalRevenue),           color: 'text-green-400' },
                ].map(({ Icon, label, value, color }) => (
                  <div key={label} className="bg-[#121212] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-colors">
                    <div className={`w-10 h-10 rounded-xl bg-[#1A1A1A] flex items-center justify-center mb-4 ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className={`text-2xl font-bold ${color}`} style={{ fontFamily: 'var(--font-playfair)' }}>{value}</p>
                    <p className="text-gray-500 text-xs uppercase tracking-widest mt-1">{label}</p>
                  </div>
                ))}
              </div>

              {/* Recent bookings preview */}
              <div className="bg-[#121212] rounded-2xl border border-white/5 p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-white">Recent Bookings</h2>
                  <button onClick={() => setTab('bookings')} className="text-xs text-[#D4AF37] hover:underline">View all →</button>
                </div>
                {bookings.slice(0, 5).map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                    <div>
                      <p className="text-white text-sm font-medium">{b.customer_name}</p>
                      <p className="text-gray-500 text-xs">{b.booking_date} · {b.booking_time}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#D4AF37] text-sm font-semibold">{formatPrice(b.total_price)}</span>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${STATUS_COLORS[b.status]}`}>
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && <p className="text-gray-500 text-sm">No bookings yet.</p>}
              </div>
            </div>
          )}

          {/* ── SERVICES TAB ────────────────────────────────────────── */}
          {tab === 'services' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Services</h1>
                  <p className="text-gray-500 text-sm mt-1">{services.length} services listed</p>
                </div>
                <button
                  onClick={openCreate}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-colors shadow-gold"
                >
                  <Plus className="w-4 h-4" /> Add Service
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {services.map((s) => (
                  <div key={s.id} className="bg-[#121212] rounded-2xl border border-white/5 p-5 flex gap-4 hover:border-white/10 transition-colors">
                    {/* Thumbnail */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#1A1A1A] shrink-0 relative">
                      {s.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.image_url} alt={s.title} className="w-full h-full object-cover opacity-80" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <Scissors className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-[#D4AF37] font-bold uppercase tracking-widest">
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {((s as any).categories && (s as any).categories.length > 0 ? (s as any).categories : [s.category]).join(' · ')}
                        </p>
                          <h3 className="text-white font-semibold text-sm mt-0.5">{s.title}</h3>
                          <p className="text-gray-400 text-xs mt-0.5 line-clamp-1">{s.description}</p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <button onClick={() => openEdit(s)} className="p-2 rounded-lg text-gray-400 hover:text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {(s as any).variants && (s as any).variants.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {(s as any).variants.map((v: {type:string;price:number}) => (
                              <span key={v.type} className="text-[10px] bg-[#1A1A1A] border border-white/10 text-gray-300 px-2 py-0.5 rounded-full">
                                {v.type} · {formatPrice(v.price)}
                              </span>
                            ))}
                            {s.is_daily_offer && <span className="text-[10px] bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-0.5 rounded-full font-bold border border-[#D4AF37]/20">Daily Offer</span>}
                          </div>
                        ) : (
                          <div className="flex items-center gap-4">
                            <span className="text-[#D4AF37] font-bold text-sm">{formatPrice(s.price)}</span>
                            <span className="text-gray-500 text-xs">{s.duration} min</span>
                            {s.is_daily_offer && <span className="text-[10px] bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-0.5 rounded-full font-bold border border-[#D4AF37]/20">Daily Offer</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {services.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                  <Scissors className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No services yet — add your first one!</p>
                </div>
              )}
            </div>
          )}

          {/* ── BOOKINGS TAB ────────────────────────────────────────── */}
          {tab === 'bookings' && (
            <div>
              <h1 className="text-3xl font-bold text-white mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>
                Bookings <span className="text-gray-500 font-normal text-xl">({bookings.length})</span>
              </h1>

              <div className="space-y-4">
                {bookings.map((b) => (
                  <div key={b.id} className="bg-[#121212] rounded-2xl border border-white/5 overflow-hidden hover:border-white/10 transition-colors">
                    {/* Header row */}
                    <div
                      className="flex items-center justify-between p-5 cursor-pointer"
                      onClick={() => setExpandedBooking(expandedBooking === b.id ? null : b.id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37] font-bold text-sm shrink-0">
                          {b.customer_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{b.customer_name}</p>
                          <p className="text-gray-500 text-xs">{b.booking_date} · {b.booking_time} · {b.service_type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[#D4AF37] font-bold text-sm hidden sm:block">{formatPrice(b.total_price)}</span>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${STATUS_COLORS[b.status]}`}>
                          {b.status}
                        </span>
                        {expandedBooking === b.id ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                      </div>
                    </div>

                    {/* Expanded details */}
                    {expandedBooking === b.id && (
                      <div className="px-5 pb-5 border-t border-white/5 pt-4 animate-fade-in">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
                          {[
                            ['Phone', b.phone],
                            ['Address', b.address],
                            ['Total', formatPrice(b.total_price)],
                            ['Booked On', new Date(b.created_at).toLocaleDateString('en-IN')],
                            ...(b.notes ? [['Notes', b.notes]] : []),
                          ].map(([l, v]) => (
                            <div key={l}>
                              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">{l}</p>
                              <p className="text-white text-sm">{v}</p>
                            </div>
                          ))}
                        </div>

                        {/* Status actions */}
                        <div className="flex flex-wrap gap-2">
                          {(['pending', 'confirmed', 'completed', 'cancelled'] as BookingStatus[]).map((s) => (
                            <button
                              key={s}
                              onClick={() => updateBookingStatus(b.id, s)}
                              disabled={b.status === s}
                              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all disabled:opacity-40 ${
                                b.status === s
                                  ? STATUS_COLORS[s]
                                  : 'border-[#2A2A2A] text-gray-400 hover:border-white/20 hover:text-white'
                              }`}
                            >
                              {b.status === s && <Check className="w-3 h-3" />}
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {bookings.length === 0 && (
                  <div className="text-center py-20 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p>No bookings yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── COUPONS TAB ────────────────────────────────────────── */}
          {tab === 'coupons' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Coupons</h1>
                  <p className="text-gray-500 text-sm mt-1">{coupons.length} coupons available</p>
                </div>
                <button
                  onClick={openCouponCreate}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-colors shadow-gold"
                >
                  <Plus className="w-4 h-4" /> Add Coupon
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {coupons.map((c) => (
                  <div key={c.id} className={`bg-[#121212] rounded-2xl border ${c.is_active ? 'border-[#D4AF37]/20' : 'border-white/5 opacity-60'} p-5 hover:border-white/10 transition-colors`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Ticket className={`w-4 h-4 ${c.is_active ? 'text-[#D4AF37]' : 'text-gray-500'}`} />
                        <h3 className="text-white font-bold tracking-wider">{c.code}</h3>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => openCouponEdit(c)} className="p-2 rounded-lg text-gray-400 hover:text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleCouponDelete(c.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#D4AF37] font-bold text-xl">
                        {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`}
                      </span>
                      {!c.is_active && <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-500/10 text-red-400 font-bold border border-red-500/20 uppercase">Inactive</span>}
                    </div>
                  </div>
                ))}
              </div>
              {coupons.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                  <Ticket className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No coupons yet — add your first one!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Service Modal ─────────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#121212] rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-y-auto max-h-[90vh] animate-fade-up">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                {editId ? 'Edit Service' : 'Add New Service'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Service Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Service Name *</label>
                <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Full Arms With Underarms" className="input-field" />
              </div>

              {/* Categories — multi-select checkboxes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Categories * <span className="text-gray-600 normal-case tracking-normal font-normal">(select all that apply)</span></label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const checked = form.categories.includes(cat)
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setForm(f => ({
                            ...f,
                            categories: checked
                              ? f.categories.filter(c => c !== cat)
                              : [...f.categories, cat],
                          }))
                        }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all text-left ${
                          checked
                            ? 'bg-[#D4AF37]/10 border-[#D4AF37]/50 text-[#D4AF37]'
                            : 'bg-[#1A1A1A] border-[#2A2A2A] text-gray-400 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          checked ? 'bg-[#D4AF37] border-[#D4AF37]' : 'border-[#3A3A3A]'
                        }`}>
                          {checked && <Check className="w-3 h-3 text-black" />}
                        </span>
                        {cat}
                      </button>
                    )
                  })}
                </div>
                {form.categories.length === 0 && (
                  <p className="text-red-400 text-xs mt-2">Please select at least one category</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Description</label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} placeholder="Brief description" className="input-field resize-none" />
              </div>

              {/* Variants */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Variants (type + price)</label>
                  <button type="button" onClick={() => setForm(f => ({ ...f, variants: [...f.variants, { type: '', price: '' }] }))}
                    className="flex items-center gap-1 text-xs text-[#D4AF37] hover:text-[#EBD175] font-semibold">
                    <Plus className="w-3 h-3" /> Add Variant
                  </button>
                </div>
                {form.variants.length === 0 ? (
                  <p className="text-xs text-gray-600 italic">No variants — use single price below</p>
                ) : (
                  <div className="space-y-2">
                    {form.variants.map((v, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <input value={v.type} onChange={e => setForm(f => { const vs = [...f.variants]; vs[i] = { ...vs[i], type: e.target.value }; return { ...f, variants: vs } })}
                          placeholder="Type (e.g. Normal Wax)" className="input-field flex-1 text-sm py-2" />
                        <input type="number" value={v.price} onChange={e => setForm(f => { const vs = [...f.variants]; vs[i] = { ...vs[i], price: e.target.value }; return { ...f, variants: vs } })}
                          placeholder="₹" className="input-field w-24 text-sm py-2" />
                        <button type="button" onClick={() => setForm(f => ({ ...f, variants: f.variants.filter((_, j) => j !== i) }))}
                          className="p-2 text-gray-500 hover:text-red-400 transition-colors"><X className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Single price (shown only when no variants) */}
              {form.variants.length === 0 && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Price (₹) *</label>
                    <input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="999" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Duration (min)</label>
                    <input type="number" value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} placeholder="60" className="input-field" />
                  </div>
                </div>
              )}

              {/* Image */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Image</label>
                <div className="flex gap-3 items-start">
                  {(imagePreview || form.image_url) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imagePreview || form.image_url} alt="preview" className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/10" />
                  )}
                  {!(imagePreview || form.image_url) && (
                    <div className="w-16 h-16 rounded-xl bg-[#1A1A1A] border border-white/10 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-6 h-6 text-gray-600" />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <input value={form.image_url} onChange={(e) => { setForm((f) => ({ ...f, image_url: e.target.value })); setImagePreview(e.target.value); setImageFile(null) }} placeholder="Paste image URL…" className="input-field text-sm" />
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition-colors w-full justify-center">
                      <Upload className="w-3.5 h-3.5" /> {imageFile ? imageFile.name : 'Upload from device'}
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) { setImageFile(f); setImagePreview(URL.createObjectURL(f)); setForm(fm => ({ ...fm, image_url: '' })) } }} />
                  </div>
                </div>
              </div>

              {/* Daily offer toggle */}
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setForm((f) => ({ ...f, is_daily_offer: !f.is_daily_offer }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${form.is_daily_offer ? 'bg-[#D4AF37]' : 'bg-[#2A2A2A]'}`}>
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.is_daily_offer ? 'translate-x-5' : ''}`} />
                </button>
                <label className="text-sm text-gray-300 font-medium cursor-pointer" onClick={() => setForm((f) => ({ ...f, is_daily_offer: !f.is_daily_offer }))}>
                  Mark as Daily Offer
                </label>
              </div>
              {form.is_daily_offer && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Offer Price (₹)</label>
                  <input type="number" value={form.offer_price} onChange={(e) => setForm((f) => ({ ...f, offer_price: e.target.value }))} placeholder="699" className="input-field" />
                </div>
              )}

              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" /> Service name and price (or variants) are required
              </p>
            </div>

            <div className="flex gap-3 p-6 border-t border-white/5">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#2A2A2A] text-gray-400 hover:text-white hover:border-white/20 font-medium text-sm transition-all">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-all disabled:opacity-60"
              >
                {loading ? <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                {editId ? 'Save Changes' : 'Create Service'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Coupon Modal ──────────────────────────────────────────── */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#121212] rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-y-auto max-h-[90vh] animate-fade-up">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                {editCouponId ? 'Edit Coupon' : 'Add New Coupon'}
              </h2>
              <button onClick={() => setCouponModalOpen(false)} className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Code */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Coupon Code *</label>
                <input value={couponForm.code} onChange={(e) => setCouponForm((f) => ({ ...f, code: e.target.value }))} placeholder="e.g. DIWALI20" className="input-field uppercase" />
              </div>

              {/* Type & Value */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Type</label>
                  <select value={couponForm.discount_type} onChange={(e) => setCouponForm(f => ({ ...f, discount_type: e.target.value as 'percentage'|'flat' }))} className="input-field bg-[#1A1A1A] text-sm py-3 px-4 border border-white/10 rounded-xl focus:border-[#D4AF37] focus:outline-none w-full appearance-none">
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Discount Value *</label>
                  <input type="number" value={couponForm.discount_value} onChange={(e) => setCouponForm((f) => ({ ...f, discount_value: e.target.value }))} placeholder={couponForm.discount_type === 'percentage' ? "20" : "500"} className="input-field" />
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => setCouponForm((f) => ({ ...f, is_active: !f.is_active }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${couponForm.is_active ? 'bg-[#D4AF37]' : 'bg-[#2A2A2A]'}`}>
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${couponForm.is_active ? 'translate-x-5' : ''}`} />
                </button>
                <label className="text-sm text-gray-300 font-medium cursor-pointer" onClick={() => setCouponForm((f) => ({ ...f, is_active: !f.is_active }))}>
                  {couponForm.is_active ? 'Active' : 'Inactive'}
                </label>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-white/5">
              <button onClick={() => setCouponModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#2A2A2A] text-gray-400 hover:text-white hover:border-white/20 font-medium text-sm transition-all">
                Cancel
              </button>
              <button
                onClick={handleCouponSave}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-all disabled:opacity-60"
              >
                {loading ? <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                {editCouponId ? 'Save Changes' : 'Create Coupon'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
