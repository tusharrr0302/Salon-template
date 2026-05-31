import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import { Toaster } from 'sonner'
import { SALON } from '@/config/salon'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: SALON.seoTitle,
    template: SALON.seoTitleTemplate,
  },
  description: SALON.seoDescription,
  keywords: [...SALON.seoKeywords],
  openGraph: {
    title: SALON.seoTitle,
    description: SALON.seoDescription,
    type: 'website',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <CartProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1A1A1A',
                border: '1px solid #2A2A2A',
                color: '#fff',
                fontFamily: 'var(--font-inter)',
                borderRadius: '12px',
              },
            }}
          />
        </CartProvider>
      </body>
    </html>
  )
}
