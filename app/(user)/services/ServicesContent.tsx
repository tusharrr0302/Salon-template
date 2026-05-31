'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import ServiceCard from '@/components/ui/ServiceCard'
import type { Service } from '@/types/database'

const CATEGORIES = ['All', 'Facials & Clean Up', 'Waxing', 'Bleach', 'Body Care', 'Hair', 'Nails', 'Massage', 'Makeup', 'Threading']

// Derive categories dynamically from loaded services so filters never show empty
// The above list is the display ORDER — actual shown tabs are filtered to only those with services

// Curated Unsplash images — each matched to the exact service type
const DEMO_SERVICES = [
  // ── Facials & Clean Up ───────────────────────────────────────────────────
  { id: 'd1',  title: 'Brightening Facial',     category: 'Facials & Clean Up', price: 899,  duration: 60,  description: 'Deep cleanse & vitamin C glow treatment',  image_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd2',  title: 'Anti-Ageing Facial',     category: 'Facials & Clean Up', price: 1299, duration: 75,  description: 'Rejuvenating collagen boost',               image_url: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd15', title: 'Gold Facial',            category: 'Facials & Clean Up', price: 1599, duration: 90,  description: '24K gold leaf luxury facial',              image_url: 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Hair ─────────────────────────────────────────────────────────────────
  { id: 'd3',  title: 'Keratin Hair Treatment', category: 'Hair',               price: 2499, duration: 120, description: 'Frizz-free silky smooth hair',              image_url: '/images/keratin-treatment.webp',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd4',  title: 'Hair Cut & Style',       category: 'Hair',               price: 599,  duration: 45,  description: 'Precision cut with blow-dry',               image_url: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd16', title: 'Hair Colour',            category: 'Hair',               price: 1799, duration: 100, description: 'Global colour or highlights',               image_url: 'https://images.unsplash.com/photo-1605980625600-88d6716a538d?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Waxing ───────────────────────────────────────────────────────────────
  { id: 'd5',  title: 'Full Body Waxing',       category: 'Waxing',             price: 1199, duration: 90,  description: 'Rica wax for ultra-smooth skin',            image_url: '/images/body-waxing.jpg',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd6',  title: 'Underarm Waxing',        category: 'Waxing',             price: 199,  duration: 15,  description: 'Quick & painless',                          image_url: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Bleach ───────────────────────────────────────────────────────────────
  { id: 'd17', title: 'Full Face Bleach',       category: 'Bleach',             price: 349,  duration: 30,  description: 'Instant glow & skin lightening',            image_url: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd18', title: 'Arms Bleach',            category: 'Bleach',             price: 249,  duration: 20,  description: 'Brightens & evens skin tone',               image_url: 'https://images.unsplash.com/photo-1583241800698-e8ab01830a6a?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Body Care ────────────────────────────────────────────────────────────
  { id: 'd8',  title: 'Manicure & Pedicure',    category: 'Body Care',          price: 999,  duration: 90,  description: 'Luxury spa mani-pedi combo',                image_url: '/images/manicure.webp',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd19', title: 'Body Scrub',             category: 'Body Care',          price: 1299, duration: 60,  description: 'Exfoliation & deep moisturising',           image_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Nails ────────────────────────────────────────────────────────────────
  { id: 'd7',  title: 'Gel Nail Art',           category: 'Nails',              price: 699,  duration: 75,  description: 'Long-lasting gel with nail art',            image_url: 'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd20', title: 'Nail Extensions',        category: 'Nails',              price: 999,  duration: 90,  description: 'Acrylic / gel extensions with art',         image_url: '/images/pedicure.jpg',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Massage ──────────────────────────────────────────────────────────────
  { id: 'd9',  title: 'Swedish Massage',        category: 'Massage',            price: 1499, duration: 60,  description: 'Full-body relaxation massage',              image_url: '/images/body-massage.jpg',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd10', title: 'Deep Tissue Massage',    category: 'Massage',            price: 1799, duration: 75,  description: 'Targets deep muscle tension',               image_url: '/images/body-massage-2.jpg',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Makeup ───────────────────────────────────────────────────────────────
  { id: 'd11', title: 'Bridal Makeup',          category: 'Makeup',             price: 3999, duration: 150, description: 'Airbrush HD bridal look',                   image_url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800',  is_daily_offer: true,  offer_price: 3499, variants: null, created_at: '' },
  { id: 'd12', title: 'Party Makeup',           category: 'Makeup',             price: 1299, duration: 60,  description: 'Glam party look',                           image_url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd21', title: 'Eye Makeup',             category: 'Makeup',             price: 699,  duration: 40,  description: 'Smoky eye, cut crease & more',              image_url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  // ── Threading ────────────────────────────────────────────────────────────
  { id: 'd13', title: 'Eyebrow Threading',      category: 'Threading',          price: 99,   duration: 15,  description: 'Perfect arch shaping',                      image_url: 'https://images.unsplash.com/photo-1498887960847-2a5e46312788?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd14', title: 'Upper Lip Threading',    category: 'Threading',          price: 49,   duration: 10,  description: 'Quick & precise',                           image_url: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=800',  is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
] as unknown as Service[]

export default function ServicesContent() {
  const searchParams = useSearchParams()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') ?? 'All')

  const loadServices = useCallback(async () => {
    setLoading(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase = createClient() as any
      const { data } = await supabase.from('services').select('*').order('category')
      setServices(data && data.length > 0 ? data : DEMO_SERVICES)
    } catch {
      setServices(DEMO_SERVICES)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadServices() }, [loadServices])

  const filtered = services.filter((s) => {
    // Support categories[] array; fall back to single category for legacy rows
    const cats: string[] = (s.categories && s.categories.length > 0)
      ? s.categories
      : [s.category]
    const matchCat = activeCategory === 'All' || cats.includes(activeCategory)
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
      (s.description ?? '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  // Only show category tabs that have at least one service
  const visibleCategories = ['All', ...CATEGORIES.filter(cat =>
    cat !== 'All' && services.some(s => {
      const cats = (s.categories && s.categories.length > 0) ? s.categories : [s.category]
      return cats.includes(cat)
    })
  )]

  return (
    <div className="min-h-screen bg-[#0B0B0B]">
      {/* Header */}
      <div className="bg-[#121212] border-b border-white/5 pt-28 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label mb-3">What We Offer</p>
          <h1 className="text-5xl sm:text-6xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
            Our <span className="text-[#D4AF37]">Services</span>
          </h1>
          <p className="text-gray-400 mt-4 text-lg font-light max-w-xl">
            Premium Service, available at home or in-salon.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search + Filter bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services…"
              className="input-field pl-11 pr-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-gray-400 text-sm shrink-0 px-4 py-3 bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl">
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
            <span>Filter</span>
          </div>
        </div>

        {/* Category tabs — only shown categories with services */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-10">
          {visibleCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeCategory === cat
                  ? 'bg-[#D4AF37] text-black shadow-gold'
                  : 'bg-[#1A1A1A] text-gray-400 border border-[#2A2A2A] hover:border-[#D4AF37]/40 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-[340px]" />)}
          </div>
        ) : filtered.length > 0 ? (
          <>
            <p className="text-sm text-gray-500 mb-6">
              Showing <strong className="text-white">{filtered.length}</strong> service{filtered.length !== 1 ? 's' : ''}
              {activeCategory !== 'All' && <> in <strong className="text-[#D4AF37]">{activeCategory}</strong></>}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((s) => <ServiceCard key={s.id} service={s} />)}
            </div>
          </>
        ) : (
          <div className="text-center py-24">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-xl text-gray-400 font-semibold">No services found</p>
            <p className="text-gray-500 mt-2">Try a different search or category</p>
            <button
              onClick={() => { setSearch(''); setActiveCategory('All') }}
              className="mt-6 px-6 py-3 rounded-full bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
