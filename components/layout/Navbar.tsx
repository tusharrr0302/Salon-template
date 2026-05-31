'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { ShoppingBag, Menu, X, User, LogOut } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { SALON } from '@/config/salon'

const NAV_LINKS = [
  { href: '/',        label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/about',   label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen]       = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [user, setUser]       = useState<SupabaseUser | null>(null)
  const { totalItems }        = useCart()
  const pathname              = usePathname()
  const router                = useRouter()

  if (pathname.startsWith('/admin')) return null

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => { setMounted(true) }, [])

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null)
    )
    return () => subscription.unsubscribe()
  }, [])

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => setOpen(false), [pathname])

  const handleSignOut = async () => {
    await (createClient() as any).auth.signOut() // eslint-disable-line @typescript-eslint/no-explicit-any
    router.push('/')
  }

  return (
    <>
      <header
        className="fixed top-0 inset-x-0 z-50 transition-all duration-500"
        style={scrolled ? {
          background: 'rgba(12,10,8,0.96)',
          backdropFilter: 'blur(24px) saturate(1.5)',
          WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
          borderBottom: '1px solid rgba(212,175,55,0.10)',
          boxShadow: '0 4px 40px rgba(0,0,0,0.80), 0 1px 0 rgba(212,175,55,0.08)',
        } : {
          background: 'linear-gradient(to bottom, rgba(8,6,4,0.75), transparent)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex items-center justify-between transition-all duration-500 ${scrolled ? 'h-16' : 'h-20'}`}>

            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0 group">
              <Image
                src="/logo.png"
                alt={SALON.name}
                width={160}
                height={54}
                style={{ height: 'auto' }}
                className="object-contain drop-shadow-[0_0_14px_rgba(212,175,55,0.45)] group-hover:drop-shadow-[0_0_28px_rgba(212,175,55,0.80)] transition-all duration-400"
              />
            </Link>

            {/* Desktop nav */}
            <div
              className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full"
              style={{
                background: 'rgba(28,22,14,0.70)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(212,175,55,0.10)',
              }}
            >
              {NAV_LINKS.map(({ href, label }) => {
                const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
                return (
                  <Link key={href} href={href}
                    className="px-5 py-2 rounded-full text-sm font-medium tracking-wide transition-all duration-300"
                    style={isActive ? {
                      background: 'linear-gradient(135deg, #D4AF37 0%, #EBD175 100%)',
                      color: '#000',
                      boxShadow: '0 2px 12px rgba(212,175,55,0.30)',
                    } : {
                      color: 'var(--text-secondary)',
                    }}
                  >{label}</Link>
                )
              })}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Cart */}
              <Link href="/cart"
                className="relative p-2.5 rounded-full transition-all duration-300"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={`Cart (${mounted ? totalItems : 0} items)`}
              >
                <ShoppingBag className="w-5 h-5" />
                {mounted && totalItems > 0 && (
                  <span
                    className="absolute top-1 right-1 w-4 h-4 text-black text-[9px] font-bold rounded-full flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, #D4AF37, #EBD175)',
                      border: '1.5px solid rgba(12,10,8,0.8)',
                    }}
                  >
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </Link>

              {/* Auth */}
              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <Link href="/admin"
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all"
                    style={{
                      color: '#D4AF37',
                      background: 'rgba(212,175,55,0.08)',
                      border: '1px solid rgba(212,175,55,0.18)',
                    }}
                  >
                    <User className="w-4 h-4" /> Admin
                  </Link>
                  <button onClick={handleSignOut}
                    className="p-2.5 rounded-full transition-all"
                    style={{ color: 'var(--text-muted)' }}
                    title="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link href="/admin/login"
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300"
                  style={{
                    color: 'var(--text-muted)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}
                >
                  <User className="w-3.5 h-3.5" /> Admin
                </Link>
              )}

              {/* Hamburger */}
              <button
                onClick={() => setOpen(v => !v)}
                className="md:hidden p-2.5 rounded-full transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Toggle menu"
              >
                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-40 md:hidden transition-all duration-400 ${open ? 'visible' : 'invisible pointer-events-none'}`}>
        <div
          className={`absolute inset-0 transition-opacity duration-400 ${open ? 'opacity-100' : 'opacity-0'}`}
          style={{ background: 'rgba(4,3,2,0.80)', backdropFilter: 'blur(6px)' }}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute top-0 right-0 h-full w-[80%] max-w-xs transition-transform duration-400 ${open ? 'translate-x-0' : 'translate-x-full'}`}
          style={{
            background: 'linear-gradient(160deg, #14110D 0%, #0E0C09 100%)',
            borderLeft: '1px solid rgba(212,175,55,0.10)',
            boxShadow: '-20px 0 60px rgba(0,0,0,0.80)',
          }}
        >
          <div className="flex flex-col h-full pt-24 pb-10 px-6">

            {/* Logo in drawer */}
            <div className="flex items-center gap-3 mb-8 pb-6" style={{ borderBottom: '1px solid rgba(212,175,55,0.08)' }}>
              <div className="relative w-10 h-10">
                <Image src="/logo.png" alt={SALON.name} fill className="object-contain" />
              </div>
              <div>
                <p className="font-bold" style={{ fontFamily: 'var(--font-playfair)', color: 'var(--text-primary)' }}>{SALON.name}</p>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(212,175,55,0.55)' }}>{SALON.tagline}</p>
              </div>
            </div>

            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map(({ href, label }) => {
                const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
                return (
                  <Link key={href} href={href}
                    className="px-5 py-4 rounded-2xl text-base font-medium transition-all"
                    style={isActive ? {
                      background: 'linear-gradient(135deg, #D4AF37 0%, #EBD175 100%)',
                      color: '#000',
                    } : {
                      color: 'var(--text-secondary)',
                    }}
                  >{label}</Link>
                )
              })}
            </nav>

            <div className="mt-6 pt-6 flex flex-col gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              {user ? (
                <>
                  <Link href="/admin" className="flex items-center gap-3 px-5 py-4 rounded-2xl font-medium transition-colors"
                    style={{ color: '#D4AF37' }}>
                    <User className="w-5 h-5" /> Admin Dashboard
                  </Link>
                  <button onClick={handleSignOut} className="flex items-center gap-3 px-5 py-4 rounded-2xl w-full text-left font-medium transition-colors"
                    style={{ color: '#f87171' }}>
                    <LogOut className="w-5 h-5" /> Sign Out
                  </button>
                </>
              ) : (
                <Link href="/admin/login" className="flex items-center gap-3 px-5 py-4 rounded-2xl font-medium transition-colors"
                  style={{
                    color: 'var(--text-secondary)',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}>
                  <User className="w-5 h-5" /> Admin Login
                </Link>
              )}
            </div>

            <div className="mt-auto text-center pt-8">
              <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>© {new Date().getFullYear()} {SALON.name}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
