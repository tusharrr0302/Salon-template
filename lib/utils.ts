// lib/utils.ts
import { type ClassValue, clsx } from 'clsx'

// Simple classnames merge (no external dep needed beyond clsx)
export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(' ')
}

/** Format price in INR locale */
export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

/** Return tomorrow's date string YYYY-MM-DD */
export function getTomorrowStr(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

/** Compute cart totals */
export function computeCartTotals(cart: { price: number; qty: number }[]) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const discount = subtotal >= 1000 ? Math.round(subtotal * 0.1) : 0
  const total = subtotal - discount
  return { subtotal, discount, total }
}
