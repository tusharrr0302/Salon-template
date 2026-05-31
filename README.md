# Salon Template — Next.js + Supabase

A **production-ready luxury salon website template** built with Next.js (App Router), Tailwind CSS v4, and Supabase.  
Comes with a full booking flow, cart, admin dashboard, and a stunning black-and-gold design out of the box.

---

## ⚡ Quick Start

```bash
cd grace-salon-v2
npm install
cp .env.local.example .env.local   # fill in your Supabase credentials
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🎨 Customise Your Salon — One File

**All brand-specific content lives in one place:**

```
config/salon.ts
```

Open it and fill in your details:

| Field | What it controls |
|---|---|
| `name` | Salon name (navbar, footer, metadata, all pages) |
| `tagline` | Short tagline under the logo |
| `city` | City / area (hero badge, About page) |
| `established` | Year founded (About page) |
| `phone` / `phone2` | Phone numbers (footer, contact, CTA) — `phone2` hides if left blank |
| `email` | Contact email |
| `whatsapp` | WhatsApp chat URL |
| `address` | Physical address (footer & contact page) |
| `mapsEmbed` | Google Maps iframe `src` URL |
| `mapsLink` | Google Maps link for the address card |
| `instagram` / `facebook` | Social links in footer |
| `hours` | Business hours (contact page) |
| `accentColor` | Primary accent color (default: `#D4AF37` gold) |
| `stats` | Three hero trust stats |
| `aboutStats` | Four stats on the About page |
| `reviews` | Client review cards on the homepage |
| `seoTitle` / `seoDescription` / `seoKeywords` | SEO metadata |

### Swap the Logo

Replace `/public/logo.png` with your own logo file (PNG with transparency recommended).

### Change the Accent Colour

1. Update `accentColor` in `config/salon.ts` (used for inline styles)
2. Also update the `--color-gold` CSS variable in `app/globals.css`

---

## 🗄️ Supabase Setup

1. Go to [supabase.com](https://supabase.com) → New Project
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy your **Project URL** and **anon key** into `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_ADMIN_EMAIL=admin@yoursalon.com
```

4. In Supabase → Authentication → create a user with your admin email/password

> **Demo mode:** The site works fully without Supabase — it falls back to demo data automatically. Connect Supabase when you're ready to go live.

---

## 🚀 Deploy to Vercel

```bash
npx vercel --prod
```

Add all `.env.local` values as **Environment Variables** in the Vercel dashboard.

---

## 📁 Project Structure

```
grace-salon-v2/
├── config/
│   └── salon.ts          ← ✏️  Edit this first!
├── app/
│   ├── (user)/           # Public-facing pages (Navbar + Footer)
│   │   ├── page.tsx      # Home
│   │   ├── services/     # Services listing & filters
│   │   ├── cart/         # Cart
│   │   ├── booking/      # 4-step booking wizard
│   │   ├── about/        # About page
│   │   └── contact/      # Contact page + map
│   └── admin/            # Protected admin panel
│       ├── page.tsx      # Dashboard
│       └── login/        # Admin login
├── components/
│   ├── layout/           # Navbar, Footer
│   └── ui/               # ServiceCard, CartItem, ReviewCard, Button
├── context/
│   └── CartContext.tsx   # useReducer cart + localStorage
├── lib/
│   ├── supabase/         # client / server / middleware helpers
│   └── utils.ts          # formatPrice, computeCartTotals
├── types/
│   └── database.ts       # Supabase TypeScript types
└── supabase/
    └── schema.sql        # Run this in Supabase SQL editor
```

---

## ✅ Features

- ✅ Premium Black + Gold luxury theme
- ✅ Single-file brand configuration (`config/salon.ts`)
- ✅ 7 service categories with filtering & search
- ✅ Add to cart with quantity controls + 10% discount (above threshold)
- ✅ 4-step booking wizard (services → date/time → details → confirm)
- ✅ Home Service vs Salon Visit mode
- ✅ Admin dashboard: stats, service CRUD, booking management
- ✅ Supabase Auth protected admin routes
- ✅ localStorage cart persistence
- ✅ Demo mode fallback (works without Supabase configured)
- ✅ Responsive (mobile-first)
- ✅ SEO metadata on all pages
- ✅ Cinematic animations & micro-interactions
