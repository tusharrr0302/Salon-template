// types/database.ts
// Auto-generated Supabase TypeScript types — keep in sync with schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      services: {
        Row: {
          id: string
          title: string
          category: string          // primary (legacy) — still used as fallback
          categories: string[] | null  // multi-category support
          description: string | null
          price: number
          duration: number
          image_url: string | null
          is_daily_offer: boolean
          offer_price: number | null
          variants?: { type: string; price: number }[] | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          category: string
          categories?: string[] | null
          description?: string | null
          price: number
          duration: number
          image_url?: string | null
          is_daily_offer?: boolean
          offer_price?: number | null
          variants?: { type: string; price: number }[] | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          category?: string
          categories?: string[] | null
          description?: string | null
          price?: number
          duration?: number
          image_url?: string | null
          is_daily_offer?: boolean
          offer_price?: number | null
          variants?: { type: string; price: number }[] | null
          created_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          customer_name: string
          phone: string
          address: string
          service_type: 'Home Service' | 'Salon Visit'
          booking_date: string
          booking_time: string
          total_price: number
          subtotal: number
          discount: number
          notes: string | null
          status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          created_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          phone: string
          address: string
          service_type: 'Home Service' | 'Salon Visit'
          booking_date: string
          booking_time: string
          total_price: number
          subtotal: number
          discount: number
          notes?: string | null
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          created_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          phone?: string
          address?: string
          service_type?: 'Home Service' | 'Salon Visit'
          booking_date?: string
          booking_time?: string
          total_price?: number
          subtotal?: number
          discount?: number
          notes?: string | null
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          created_at?: string
        }
      }
      booking_services: {
        Row: {
          id: string
          booking_id: string
          service_id: string
          title: string
          price: number
          qty: number
          category: string
        }
        Insert: {
          id?: string
          booking_id: string
          service_id: string
          title: string
          price: number
          qty: number
          category: string
        }
        Update: {
          id?: string
          booking_id?: string
          service_id?: string
          title?: string
          price?: number
          qty?: number
          category?: string
        }
      }
      coupons: {
        Row: {
          id: string
          code: string
          discount_type: 'percentage' | 'flat'
          discount_value: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          discount_type: 'percentage' | 'flat'
          discount_value: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          discount_type?: 'percentage' | 'flat'
          discount_value?: number
          is_active?: boolean
          created_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

// ─── Convenience aliases ───────────────────────────────────────────────────
export type Service = Database['public']['Tables']['services']['Row']
export type ServiceInsert = Database['public']['Tables']['services']['Insert']
export type Booking = Database['public']['Tables']['bookings']['Row']
export type BookingInsert = Database['public']['Tables']['bookings']['Insert']
export type BookingService = Database['public']['Tables']['booking_services']['Row']
export type Coupon = Database['public']['Tables']['coupons']['Row']
export type CouponInsert = Database['public']['Tables']['coupons']['Insert']
