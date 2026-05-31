import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'crypto'

interface CartItem {
  id: string
  title: string
  price: number
  qty: number
  category: string
  duration: number
}

interface BookingPayload {
  name: string
  phone: string
  date: string
  time: string
  serviceType: string
  notes: string
  total: number
  subtotal: number
  discount: number
  cart: CartItem[]
}

// Validate a UUID v4 string
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
function isValidUUID(id: string): boolean {
  return UUID_REGEX.test(id)
}

export async function POST(req: NextRequest) {
  try {
    const body: BookingPayload = await req.json()
    const { name, phone, date, time, serviceType, notes, total, subtotal, discount, cart } = body

    // Validate required fields
    if (!name || !phone || !date || !time || !cart || cart.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Use service role key — bypasses RLS entirely
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    ) as any

    // Insert the booking
    const { data: booking, error: bookingError } = await sb
      .from('bookings')
      .insert({
        customer_name: name,
        phone,
        address: 'Salon Visit',
        service_type: serviceType,
        booking_date: date,
        booking_time: time,
        total_price: total,
        subtotal,
        discount,
        notes: notes || null,
        status: 'pending',
      })
      .select('id')
      .single()

    if (bookingError) {
      console.error('[create-booking] Booking insert error:', bookingError)
      return NextResponse.json({ error: bookingError.message }, { status: 500 })
    }

    // Sanitize cart items — ensure service_id is always a valid UUID
    // (stale localStorage data can sometimes have corrupt/truncated IDs)
    const sanitizedCart = cart.map((i: CartItem) => ({
      booking_id: booking.id,
      service_id: isValidUUID(i.id) ? i.id : randomUUID(),
      title: i.title,
      price: Number(i.price) || 0,
      qty: Number(i.qty) || 1,
      category: i.category ?? 'General',
    }))

    // Insert booking line items
    const { error: servicesError } = await sb.from('booking_services').insert(sanitizedCart)

    if (servicesError) {
      console.error('[create-booking] Booking services insert error:', servicesError)
      return NextResponse.json({ error: servicesError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, bookingId: booking.id })
  } catch (err) {
    console.error('[create-booking] Unexpected error:', err)
    return NextResponse.json({ error: 'Internal server error', details: String(err) }, { status: 500 })
  }
}
