// ============================================================
//  SALON TEMPLATE — CENTRAL CONFIGURATION
//  Edit this file to customise the template for your salon.
//  Every piece of brand-specific text, contact info, and color
//  in the app is pulled from here.
// ============================================================

export const SALON = {
  // ── Identity ──────────────────────────────────────────────
  /** Your salon's display name, shown in the navbar, footer, and metadata. */
  name: 'Your Salon Name',

  /** A short tagline shown below the logo in the mobile drawer. */
  tagline: 'Premium Beauty & Wellness',

  /** The city / area you operate in (shown in the hero badge & about page). */
  city: 'Your City',

  /** Year the salon was established — shown on the About page. */
  established: '2020',

  // ── Contact ───────────────────────────────────────────────
  /** Primary phone number (shown in footer, contact page, and CTA). */
  phone: '+1 (000) 000-0000',

  /** Optional second phone / landline. Leave blank ('') to hide. */
  phone2: '',

  /** Business email address. */
  email: 'hello@yoursalon.com',

  /** Full WhatsApp chat URL — e.g. https://wa.me/10000000000 */
  whatsapp: 'https://wa.me/10000000000',

  /** Physical address displayed in footer and contact page. */
  address: '123 Beauty Lane, Your City — 000000',

  /** Google Maps embed URL for the contact page map. */
  mapsEmbed: 'https://maps.google.com/maps?q=Your+City&output=embed',

  /** Google Maps link for the address card. */
  mapsLink: 'https://maps.google.com/?q=Your+City',

  // ── Social ────────────────────────────────────────────────
  instagram: 'https://instagram.com/yoursalon',
  facebook: 'https://facebook.com/yoursalon',

  // ── Business hours ────────────────────────────────────────
  hours: 'Mon–Sat: 9 AM – 8 PM  |  Sun: 10 AM – 6 PM',

  // ── Branding ──────────────────────────────────────────────
  /**
   * Primary accent color (gold by default).
   * NOTE: This value is used for inline styles. To change the
   * global CSS variable as well, also update --color-gold in
   * app/globals.css.
   */
  accentColor: '#D4AF37',

  // ── Hero stats (Home page) ────────────────────────────────
  /** Three trust stats shown in the hero section. */
  stats: [
    ['500+', 'Happy Clients'],
    ['50+', 'Services'],
    ['4.9★', 'Rating'],
  ] as [string, string][],

  // ── About page stats ─────────────────────────────────────
  aboutStats: [
    { num: '10+',   label: 'Years of Excellence' },
    { num: '500+',  label: 'Happy Clients' },
    { num: '20+',   label: 'Expert Services' },
    { num: '4.9★',  label: 'Google Rating' },
  ],

  // ── Reviews (Home page) ───────────────────────────────────
  /**
   * Replace these with real reviews from your clients.
   * Each review needs: id, name, rating (1–5), ago, review.
   */
  reviews: [
    {
      id: 1,
      name: 'Client Name',
      rating: 5,
      ago: '1 month ago',
      review:
        'Amazing experience! The team was professional, warm, and talented. I left feeling completely refreshed. Highly recommend!',
    },
    {
      id: 2,
      name: 'Client Name',
      rating: 5,
      ago: '2 months ago',
      review:
        'Best salon I have visited in the city. Incredible attention to detail and top-quality products. Will definitely be back.',
    },
    {
      id: 3,
      name: 'Client Name',
      rating: 5,
      ago: '3 months ago',
      review:
        'The makeup artist is absolutely brilliant! Did an amazing job for my event. Beautiful results that lasted all day.',
    },
  ],

  // ── SEO ──────────────────────────────────────────────────
  seoTitle: 'Your Salon Name — Premium Beauty & Wellness',
  seoTitleTemplate: '%s | Your Salon Name',
  seoDescription:
    'Luxury salon services at your doorstep. Certified professionals, premium products, unforgettable results. Book your appointment today.',
  seoKeywords: ['luxury salon', 'beauty salon', 'spa', 'home salon service'],
} as const
