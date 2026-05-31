'use client'

import { useState } from 'react'
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { SALON } from '@/config/salon'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  // Build the contact cards dynamically from SALON config
  const CONTACT_INFO = [
    {
      icon: Phone,
      label: 'Call Us',
      value: SALON.phone,
      href: `tel:${SALON.phone.replace(/\s/g, '')}`,
    },
    ...(SALON.phone2
      ? [{
          icon: Phone,
          label: 'Landline',
          value: SALON.phone2,
          href: `tel:${SALON.phone2.replace(/\s/g, '')}`,
        }]
      : []),
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: 'Chat instantly on WhatsApp',
      href: SALON.whatsapp,
    },
    {
      icon: Mail,
      label: 'Email',
      value: SALON.email,
      href: `mailto:${SALON.email}`,
    },
    {
      icon: MapPin,
      label: 'Address',
      value: SALON.address,
      href: SALON.mapsLink,
    },
    {
      icon: Clock,
      label: 'Hours',
      value: SALON.hours,
      href: null as string | null,
    },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.message) {
      toast.error('Please fill in name, phone and message')
      return
    }
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setSent(true)
    setLoading(false)
    toast.success("Message sent! We'll get back to you soon.")
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A]">

      {/* Hero */}
      <section className="relative pt-32 pb-16 px-4 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#D4AF37]/6 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative">
          <p className="section-label mb-4">We&apos;d Love to Hear from You</p>
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-5">
            Get in <span className="text-[#D4AF37]">Touch</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed">
            Have a question, want to book a service, or just want to say hello? Reach out and we&apos;ll respond promptly.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Contact info cards */}
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-white mb-2">Contact Information</h2>
            {CONTACT_INFO.map(({ icon: Icon, label, value, href }) => {
              const inner = (
                <div className="flex items-start gap-4 p-5 rounded-2xl border border-[#D4AF37]/15 bg-[#D4AF37]/5 hover:bg-[#D4AF37]/10 hover:border-[#D4AF37]/30 transition-all">
                  <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest mb-1">{label}</p>
                    <p className="text-white text-sm font-medium break-words leading-relaxed">{value}</p>
                  </div>
                </div>
              )
              return href ? (
                <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{inner}</a>
              ) : (
                <div key={label}>{inner}</div>
              )
            })}
          </div>

          {/* Contact form */}
          <div className="bg-[#111] border border-white/5 rounded-3xl p-6 sm:p-8">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-8 h-8 text-[#D4AF37]" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Message Sent!</h3>
                <p className="text-gray-400 mb-8 text-sm">Thanks for reaching out. We&apos;ll get back to you within a few hours.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', phone: '', email: '', message: '' }) }}
                  className="px-6 py-3 rounded-full border border-[#D4AF37]/30 text-[#D4AF37] text-sm font-medium hover:bg-[#D4AF37]/10 transition-all">
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <h2 className="text-xl font-bold text-white mb-1">Send a Message</h2>
                <p className="text-gray-500 text-sm -mt-3">We&apos;ll reply within a few hours.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Name *</label>
                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="Your full name" className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Phone *</label>
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="Your phone number" type="tel" className="input-field" required />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Email</label>
                  <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="your@email.com" type="email" className="input-field" />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Message *</label>
                  <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    placeholder="How can we help you?" rows={4} className="input-field resize-none" required />
                </div>

                <button type="submit" disabled={loading}
                  className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#D4AF37] text-black font-bold text-sm hover:bg-[#EBD175] transition-all shadow-gold disabled:opacity-60">
                  {loading
                    ? <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    : <Send className="w-4 h-4" />
                  }
                  {loading ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Map embed */}
        <div className="mt-10 rounded-3xl overflow-hidden border border-[#D4AF37]/10 h-64 sm:h-80">
          <iframe
            title={`${SALON.name} Location`}
            src={SALON.mapsEmbed}
            width="100%"
            height="100%"
            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg)' }}
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
    </div>
  )
}
