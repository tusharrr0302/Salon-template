import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import Link from 'next/link'
import { ArrowRight, Sparkles, Star, Shield, Clock, Scissors, Leaf, Heart, Paintbrush, Wand2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ServiceCard from '@/components/ui/ServiceCard'
import ReviewCard from '@/components/ui/ReviewCard'
import type { Service } from '@/types/database'
import { SALON } from '@/config/salon'

export const metadata: Metadata = {
  title: SALON.seoTitle,
  description: SALON.seoDescription,
}

// ─── Static data ─────────────────────────────────────────────────────────
const CATEGORIES = [
  { name: 'Facial',    Icon: Sparkles,   desc: 'Glow & radiance' },
  { name: 'Hair',      Icon: Scissors,   desc: 'Cut, color, style' },
  { name: 'Waxing',    Icon: Leaf,       desc: 'Smooth skin care' },
  { name: 'Nails',     Icon: Star,       desc: 'Mani & pedi' },
  { name: 'Massage',   Icon: Heart,      desc: 'Relax & restore' },
  { name: 'Makeup',    Icon: Paintbrush, desc: 'Look your best' },
  { name: 'Threading', Icon: Wand2,      desc: 'Brow perfection' },
]

const FEATURES = [
  { Icon: Star,     title: 'Premium Quality',    desc: 'Certified professionals only' },
  { Icon: Shield,   title: '100% Safe',          desc: 'Hygienic, sanitised environments' },
  { Icon: Clock,    title: 'On-Time Service',    desc: 'We respect your schedule' },
  { Icon: Sparkles, title: 'Luxury Experience',  desc: 'From booking to aftercare' },
]

const DEMO_SERVICES = [
  { id: 'd1', title: 'Brightening Facial',    category: 'Facials & Clean Up', price: 899,  duration: 60,  description: 'Deep cleanse & vitamin C glow treatment', image_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800', is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd2', title: 'Keratin Hair Treatment', category: 'Hair',              price: 2499, duration: 120, description: 'Frizz-free silky smooth hair',             image_url: '/images/keratin-treatment.webp', is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd3', title: 'Full Body Waxing',       category: 'Waxing',            price: 1199, duration: 90,  description: 'Rica wax for ultra-smooth skin',           image_url: '/images/body-waxing.jpg', is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd4', title: 'Gel Nail Art',           category: 'Nails',             price: 699,  duration: 75,  description: 'Long-lasting gel with nail art',           image_url: '/images/services/Nail%20Art.avif', is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd5', title: 'Swedish Massage',        category: 'Massage',           price: 1499, duration: 60,  description: 'Full-body relaxation massage',             image_url: '/images/body-massage.jpg', is_daily_offer: false, offer_price: null, variants: null, created_at: '' },
  { id: 'd6', title: 'Bridal Makeup',          category: 'Makeup',            price: 3999, duration: 150, description: 'Airbrush HD bridal look',                  image_url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800', is_daily_offer: true, offer_price: 3499, variants: null, created_at: '' },
] as unknown as Service[]

const getFeaturedServices = unstable_cache(
  async (): Promise<Service[]> => {
    try {
      const supabase = await createClient()
      const { data } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6)
      if (data && data.length > 0) return data
    } catch {
      // fall through to demo data
    }
    return DEMO_SERVICES as unknown as Service[]
  },
  ['featured-services'],
  { revalidate: 300 }
)

export default async function HomePage() {
  const featured = await getFeaturedServices()

  return (
    <div className="overflow-x-hidden">

      {/* ══════════════════════════════════════════════════════════════════
          HERO — Cinematic luxury entrance
      ══════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[95vh] flex items-center pt-24 pb-16 overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #0E0C09 0%, #120F0B 40%, #0A0806 100%)' }}>

        {/* ── Ambient lighting layers ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Hero primary gold corona — top right */}
          <div
            className="absolute -top-32 -right-32 w-[900px] h-[900px] rounded-full animate-pulse-glow"
            style={{
              background: 'radial-gradient(circle, rgba(212,175,55,0.13) 0%, rgba(180,120,30,0.06) 40%, transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
          {/* Counter glow — bottom left */}
          <div
            className="absolute -bottom-40 -left-32 w-[700px] h-[700px] rounded-full animate-float"
            style={{
              background: 'radial-gradient(circle, rgba(160,100,20,0.10) 0%, transparent 65%)',
              filter: 'blur(80px)',
              animationDuration: '10s',
            }}
          />
          {/* Mid canvas warmth */}
          <div
            className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full animate-drift"
            style={{
              background: 'radial-gradient(circle, rgba(212,175,55,0.05) 0%, transparent 70%)',
              filter: 'blur(100px)',
            }}
          />
          {/* Vignette frame — darkens edges for cinematic look */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 85% 90% at 50% 50%, transparent 40%, rgba(6,4,2,0.65) 100%)',
            }}
          />
          {/* Subtle warm grain overlay */}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
              backgroundSize: '300px 300px',
            }}
          />
          {/* Fine dot grid */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{ backgroundImage: 'radial-gradient(circle, #D4AF37 1px, transparent 1px)', backgroundSize: '40px 40px' }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* ── Copy ── */}
            <div className="stagger">
              {/* Pill badge */}
              <div className="animate-fade-up opacity-0 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full mb-8"
                style={{
                  background: 'rgba(28,22,14,0.85)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(212,175,55,0.22)',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(212,175,55,0.08)',
                }}>
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-breathe" />
                <span className="section-label">{SALON.name} · {SALON.city}</span>
              </div>

              <h1
                className="animate-fade-up opacity-0 text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[1.06] tracking-tight mb-8"
                style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}
              >
                Where beauty finds its{' '}
                <em className="not-italic" style={{ color: '#D4AF37' }}>finest form</em>
              </h1>

              <p className="animate-fade-up opacity-0 text-lg leading-relaxed max-w-lg mb-10 font-light"
                style={{ color: 'var(--text-secondary)' }}>
                Step into a world of curated elegance. Our certified experts and premium products are dedicated to one thing — making you look and feel extraordinary.
              </p>

              <div className="animate-fade-up opacity-0 flex flex-wrap items-center gap-4">
                <Link
                  href="/services"
                  className="btn-gold-primary"
                >
                  Explore Services <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/services"
                  className="btn-outline-gold"
                >
                  View Services
                </Link>
              </div>

              {/* Trust signals */}
              <div className="animate-fade-up opacity-0 flex items-center gap-8 mt-12 pt-8"
                style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {SALON.stats.map(([num, label]) => (
                  <div key={label}>
                    <p className="text-2xl font-bold text-gold-gradient" style={{ fontFamily: 'var(--font-playfair)', background: 'linear-gradient(135deg, #C9A34E 0%, #EBD175 50%, #D4AF37 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{num}</p>
                    <p className="text-xs uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Visual card ── */}
            <div className="hidden lg:flex justify-center animate-fade-in opacity-0">
              <div className="relative w-[420px] h-[520px]">
                {/* Cinematic outer glow ring */}
                <div
                  className="absolute -inset-8 rounded-[52px] animate-pulse-glow"
                  style={{
                    background: 'radial-gradient(ellipse, rgba(212,175,55,0.12) 0%, transparent 70%)',
                    filter: 'blur(30px)',
                  }}
                />
                {/* Card surface */}
                <div
                  className="absolute inset-0 rounded-[40px]"
                  style={{
                    background: 'linear-gradient(145deg, #1C1916 0%, #141210 100%)',
                    border: '1px solid rgba(212,175,55,0.14)',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.80), 0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(212,175,55,0.10)',
                  }}
                />
                {/* Service image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800"
                  alt={`Luxury facial treatment at ${SALON.name}`}
                  className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] object-cover rounded-[34px]"
                  style={{ opacity: 0.85 }}
                />
                {/* Image bottom gradient fade */}
                <div
                  className="absolute inset-2 rounded-[34px]"
                  style={{ background: 'linear-gradient(to top, rgba(10,8,6,0.90) 0%, rgba(10,8,6,0.20) 45%, transparent 70%)' }}
                />
                {/* Bottom label card */}
                <div
                  className="absolute bottom-6 left-6 right-6 rounded-2xl p-4"
                  style={{
                    background: 'rgba(14,11,8,0.75)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(212,175,55,0.18)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
                  }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#D4AF37' }}>Most Popular</p>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Gold Brightening Facial</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>60 min · from ₹899</p>
                </div>
                {/* Luxury badge */}
                <div
                  className="absolute -top-4 -right-4 rounded-2xl px-4 py-2 text-black"
                  style={{
                    background: 'linear-gradient(135deg, #D4AF37 0%, #EBD175 50%, #C9A34E 100%)',
                    boxShadow: '0 8px 32px rgba(212,175,55,0.40)',
                  }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-widest">Luxury</p>
                  <p className="text-lg font-bold leading-none" style={{ fontFamily: 'var(--font-playfair)' }}>Grade</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom section fade-into-next */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #100E0B)' }}
        />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          CATEGORIES — Warm dark, gold-accented pill grid
      ══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #100E0B 0%, #13110E 100%)' }}>
        {/* Subtle ambient glow centre */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, rgba(212,175,55,0.05) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <p className="section-label mb-3">What We Offer</p>
            <h2 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}>
              Our <span style={{ color: '#D4AF37' }}>Services</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {CATEGORIES.map(({ name, Icon, desc }) => (
              <Link
                key={name}
                href={`/services?category=${name}`}
                className="category-card"
              >
                <div className="category-icon">
                  <Icon className="w-5 h-5" style={{ color: '#D4AF37' }} />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{name}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Section-to-section gradient transition */}
        <div
          className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #0F0D0A)' }}
        />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          FEATURED SERVICES — Darker espresso, card grid
      ══════════════════════════════════════════════════════════════════ */}
      <section className="py-24 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #0F0D0A 0%, #0C0A08 100%)' }}>
        {/* Left glow */}
        <div
          className="absolute top-1/2 -left-32 w-[400px] h-[600px] -translate-y-1/2 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, rgba(212,175,55,0.06) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="section-label mb-3">Hand-picked</p>
              <h2 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}>
                Featured <span style={{ color: '#D4AF37' }}>Services</span>
              </h2>
            </div>
            <Link
              href="/services"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-medium transition-colors"
              style={{ color: '#D4AF37' }}
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>

          <div className="text-center mt-10 sm:hidden">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all"
              style={{
                border: '1px solid rgba(212,175,55,0.25)',
                color: 'var(--text-primary)',
              }}
            >
              View all services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div
          className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #131108)' }}
        />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          WHY US — Feature cards with glow hover
      ══════════════════════════════════════════════════════════════════ */}
      <section className="py-24 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #131108 0%, #161310 100%)' }}>
        {/* Right glow accent */}
        <div
          className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 100% 0%, rgba(212,175,55,0.07) 0%, transparent 65%)',
            filter: 'blur(60px)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <p className="section-label mb-3">Why Choose Us</p>
            <h2 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}>
              The <span style={{ color: '#D4AF37' }}>Difference</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon">
                  <Icon className="w-5 h-5" style={{ color: '#D4AF37' }} />
                </div>
                <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #0E0C09)' }}
        />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          REVIEWS — Elevated review cards
      ══════════════════════════════════════════════════════════════════ */}
      <section className="py-24 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #0E0C09 0%, #120F0C 100%)' }}>
        {/* Centre warm glow behind reviews */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, rgba(212,175,55,0.06) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <p className="section-label mb-3">Client Love</p>
            <h2 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}>
              What They&apos;re <span style={{ color: '#D4AF37' }}>Saying</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SALON.reviews.map((r) => (
              <ReviewCard key={r.id} name={r.name} review={r.review} rating={r.rating} ago={(r as any).ago} />
            ))}
          </div>
        </div>

        <div
          className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #15120E)' }}
        />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          CTA — Immersive, rich gold atmosphere
      ══════════════════════════════════════════════════════════════════ */}
      <section className="py-28 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #15120E 0%, #1A1510 50%, #15120E 100%)' }}>
        {/* Large radial gold corona */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] pointer-events-none animate-pulse-glow"
          style={{
            background: 'radial-gradient(ellipse, rgba(212,175,55,0.14) 0%, rgba(180,120,30,0.06) 45%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
        {/* Warm grain overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
            backgroundSize: '200px 200px',
          }}
        />
        {/* Top border shimmer */}
        <div
          className="absolute inset-x-0 top-0 h-px"
          style={{ background: 'linear-gradient(to right, transparent, rgba(212,175,55,0.30), transparent)' }}
        />
        {/* Bottom border shimmer */}
        <div
          className="absolute inset-x-0 bottom-0 h-px"
          style={{ background: 'linear-gradient(to right, transparent, rgba(212,175,55,0.20), transparent)' }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <p className="section-label mb-4">Ready?</p>
          <h2
            className="text-5xl font-bold mb-6 leading-tight"
            style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}
          >
            Book your luxury <span style={{ color: '#D4AF37' }}>experience</span> today
          </h2>
          <p className="text-lg mb-10 font-light leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Step into {SALON.name} and let our certified professionals craft an experience that is entirely, beautifully yours.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/services" className="btn-cta-primary">
              Browse Services <ArrowRight className="w-5 h-5" />
            </Link>
            <a href={`tel:${SALON.phone.replace(/\s/g, '')}`} className="btn-cta-outline">
              Call Us
            </a>
          </div>
        </div>
      </section>

    </div>
  )
}
