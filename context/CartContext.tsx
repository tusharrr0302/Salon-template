'use client'

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { Service } from '@/types/database'

// ─── Types ────────────────────────────────────────────────────────────────
export interface CartItem extends Pick<Service, 'id' | 'title' | 'category' | 'duration'> {
  price: number
  qty: number
  image_url: string | null
}

type Action =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'INCREMENT'; payload: string }
  | { type: 'DECREMENT'; payload: string }
  | { type: 'CLEAR' }

interface AppliedCoupon {
  code: string
  discount_type: 'percentage' | 'flat'
  discount_value: number
}

interface CartContextType {
  cart: CartItem[]
  dispatch: React.Dispatch<Action>
  totalItems: number
  subtotal: number
  discount: number
  total: number
  isInCart: (id: string) => boolean
  getQty: (id: string) => number
  // Coupon
  coupon: AppliedCoupon | null
  couponCode: string
  setCouponCode: (code: string) => void
  couponLoading: boolean
  couponError: string
  applyCoupon: () => Promise<void>
  removeCoupon: () => void
}

// ─── Reducer ─────────────────────────────────────────────────────────────
function cartReducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.find((i) => i.id === action.payload.id)
      if (existing) {
        return state.map((i) =>
          i.id === action.payload.id ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [...state, { ...action.payload, qty: 1 }]
    }
    case 'REMOVE_ITEM':
      return state.filter((i) => i.id !== action.payload)
    case 'INCREMENT':
      return state.map((i) =>
        i.id === action.payload ? { ...i, qty: i.qty + 1 } : i
      )
    case 'DECREMENT':
      return state
        .map((i) =>
          i.id === action.payload ? { ...i, qty: Math.max(0, i.qty - 1) } : i
        )
        .filter((i) => i.qty > 0)
    case 'CLEAR':
      return []
    default:
      return state
  }
}

const STORAGE_KEY = 'grace_salon_cart'
const COUPON_KEY  = 'grace_salon_coupon'

// ─── Context ─────────────────────────────────────────────────────────────
const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  // Always start with [] for SSR; hydrate from localStorage after mount
  const [cart, dispatch] = useReducer(cartReducer, [])

  // Coupon state
  const [coupon, setCoupon]           = useState<AppliedCoupon | null>(null)
  const [couponCode, setCouponCode]   = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState('')

  // Hydrate from localStorage once on mount — filter out items with invalid/corrupt IDs
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const stored: CartItem[] = JSON.parse(raw)
        const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        const validItems = stored.filter(item => UUID_REGEX.test(item.id))
        // If some items were invalid, clear and rewrite localStorage with only valid items
        if (validItems.length !== stored.length) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(validItems))
        }
        validItems.forEach(item => dispatch({ type: 'ADD_ITEM', payload: item }))
      }
    } catch { /* ignore */ }

    // Hydrate saved coupon
    try {
      const savedCoupon = localStorage.getItem(COUPON_KEY)
      if (savedCoupon) {
        const parsed: AppliedCoupon = JSON.parse(savedCoupon)
        setCoupon(parsed)
        setCouponCode(parsed.code)
      }
    } catch { /* ignore */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persist cart to localStorage on every cart change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  // Persist coupon to localStorage
  useEffect(() => {
    if (coupon) {
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon))
    } else {
      localStorage.removeItem(COUPON_KEY)
    }
  }, [coupon])

  const totalItems = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal   = cart.reduce((s, i) => s + i.price * i.qty, 0)

  // Compute discount from applied coupon only
  const discount = (() => {
    if (!coupon) return 0
    if (coupon.discount_type === 'percentage') {
      return Math.round(subtotal * (coupon.discount_value / 100))
    }
    return Math.min(coupon.discount_value, subtotal)
  })()

  const total = Math.max(0, subtotal - discount)

  const isInCart = (id: string) => cart.some((i) => i.id === id)
  const getQty   = (id: string) => cart.find((i) => i.id === id)?.qty ?? 0

  // ── Apply coupon ───────────────────────────────────────────────────────
  const applyCoupon = useCallback(async () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) {
      setCouponError('Please enter a coupon code')
      return
    }
    setCouponLoading(true)
    setCouponError('')

    try {
      const { createClient } = await import('@/lib/supabase/client')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = createClient() as any
      const { data, error } = await sb
        .from('coupons')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .single()

      if (error || !data) {
        setCouponError('Invalid or expired coupon code')
        return
      }

      setCoupon({
        code: data.code,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
      })
      setCouponError('')
    } catch {
      setCouponError('Failed to validate coupon. Please try again.')
    } finally {
      setCouponLoading(false)
    }
  }, [couponCode])

  // ── Remove coupon ──────────────────────────────────────────────────────
  const removeCoupon = useCallback(() => {
    setCoupon(null)
    setCouponCode('')
    setCouponError('')
  }, [])

  return (
    <CartContext.Provider
      value={{
        cart, dispatch, totalItems, subtotal, discount, total,
        isInCart, getQty,
        coupon, couponCode, setCouponCode, couponLoading, couponError,
        applyCoupon, removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within <CartProvider>')
  return ctx
}
