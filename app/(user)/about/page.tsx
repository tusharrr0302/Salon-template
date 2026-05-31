import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle2, Heart, Star, Users, Sparkles, Award } from 'lucide-react'
import { SALON } from '@/config/salon'

export const metadata: Metadata = {
  title: `About Us — ${SALON.name}`,
  description: `Learn about ${SALON.name} — ${SALON.city}'s premium luxury beauty and wellness studio.`,
}

const VALUES = [
  { icon: Heart,        title: 'Passion for Beauty',  desc: 'Every service is delivered with care, creativity, and a genuine love for making people feel their best.' },
  { icon: Star,         title: 'Luxury Experience',   desc: 'From premium products to meticulous technique, we ensure every visit feels indulgent and special.' },
  { icon: Users,        title: 'Client First Always', desc: 'We listen, personalise, and go the extra mile to ensure total satisfaction — every single time.' },
  { icon: Award,        title: 'Certified Experts',   desc: 'Our team holds professional certifications and continually trains in the latest beauty techniques.' },
  { icon: Sparkles,     title: 'Premium Products',    desc: 'We use only top-tier, skin-safe products for lasting, beautiful results.' },
  { icon: CheckCircle2, title: 'Hygiene First',       desc: 'Strict sanitisation protocols and single-use tools ensure every treatment is safe and hygienic.' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A]">

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Animated glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#D4AF37]/8 rounded-full blur-[130px] animate-pulse" />
          <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-[#D4AF37]/4 rounded-full blur-[80px]" />
          <div className="absolute top-20 right-1/4 w-[300px] h-[300px] bg-amber-600/4 rounded-full blur-[80px]" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <p className="section-label mb-4">Our Story</p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Beauty with a <span className="text-gold-shimmer">Purpose</span>
          </h1>
          <p className="text-gray-400 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto">
            {SALON.name} was born from a simple belief — every person deserves to feel beautiful, confident, and cared for.
            We bring luxury salon services to your home or welcome you into our premium studio in {SALON.city}.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {SALON.aboutStats.map(({ num, label }) => (
            <div key={label} className="bg-[#111] border border-[#D4AF37]/10 rounded-2xl p-6 text-center hover:border-[#D4AF37]/25 hover:-translate-y-1 transition-all">
              <p className="text-3xl sm:text-4xl font-bold text-[#D4AF37] mb-1" style={{ fontFamily: 'var(--font-playfair)' }}>{num}</p>
              <p className="text-gray-400 text-xs sm:text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our story body */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="section-label mb-4">Who We Are</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
              {SALON.city}&apos;s Premium <span className="text-[#D4AF37]">Salon</span>
            </h2>
            <div className="space-y-4 text-gray-400 leading-relaxed">
              <p>
                Established in {SALON.established}, {SALON.name} has been delivering trusted, luxury beauty services
                directly to your doorstep — with no travel, no waiting, no compromise.
              </p>
              <p>
                Based in {SALON.city}, we serve clients across the area. Whether you prefer the comfort of your own home
                or a visit to our private studio, we deliver the same premium experience every time.
              </p>
              <p>
                From bridal makeovers and keratin treatments to relaxing massages and nail art, our certified professionals
                bring everything needed — premium products, sanitised tools, and a genuine passion for beauty.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/services"
                className="px-6 py-3 rounded-full bg-[#D4AF37] text-black font-semibold text-sm hover:bg-[#EBD175] transition-all shadow-gold">
                Explore Services
              </Link>
              <Link href="/contact"
                className="px-6 py-3 rounded-full border border-white/15 text-white font-medium text-sm hover:border-[#D4AF37]/40 hover:text-[#D4AF37] transition-all">
                Get in Touch
              </Link>
            </div>
          </div>

          {/* Decorative card */}
          <div className="relative h-80 lg:h-96 hidden sm:block">
            <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/8 to-transparent rounded-3xl border border-[#D4AF37]/15" />
            <div className="absolute inset-8 bg-gradient-to-br from-amber-950/30 to-[#111] rounded-2xl border border-white/5 flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-24 h-24 mx-auto relative mb-5">
                  <Image src="/logo.png" alt={SALON.name} fill className="object-contain drop-shadow-[0_0_24px_rgba(212,175,55,0.6)]" />
                </div>
                <p className="text-[#D4AF37] font-bold text-2xl" style={{ fontFamily: 'var(--font-playfair)' }}>{SALON.name}</p>
                <p className="text-gray-400 text-sm mt-1">{SALON.tagline}</p>
                <p className="text-gray-600 text-xs mt-3">Est. {SALON.established} · {SALON.city}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#080808] border-y border-[#D4AF37]/8 py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-[#D4AF37]/4 rounded-full blur-[80px]" />
        </div>
        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-14">
            <p className="section-label mb-3">What Drives Us</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Our Core <span className="text-[#D4AF37]">Values</span></h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[#0F0F0F] border border-white/5 rounded-2xl p-6 hover:border-[#D4AF37]/20 hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#D4AF37]/8 to-transparent border border-[#D4AF37]/15 rounded-3xl p-10 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Experience {SALON.name}?</h2>
          <p className="text-gray-400 mb-8">Book a service today and let us take care of you.</p>
          <Link href="/services"
            className="inline-block px-10 py-4 rounded-full bg-[#D4AF37] text-black font-bold text-sm hover:bg-[#EBD175] transition-all shadow-gold-lg">
            Book Now
          </Link>
        </div>
      </section>
    </div>
  )
}
