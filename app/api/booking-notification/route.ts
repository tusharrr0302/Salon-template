import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { SALON } from '@/config/salon'

interface CartItem {
  title: string
  qty: number
  price: number
  category: string
  duration: number
}

interface BookingPayload {
  bookingId: string
  customerName: string
  customerEmail: string
  phone: string
  serviceType: string
  date: string
  time: string
  address: string
  notes: string
  subtotal: number
  discount: number
  total: number
  services: CartItem[]
}

export async function POST(req: NextRequest) {
  try {
    // ── Validate env vars first ────────────────────────────────────────────
    const apiKey = process.env.RESEND_API_KEY
    const ownerEmail = process.env.OWNER_EMAIL

    console.log('[booking-notification] RESEND_API_KEY present:', !!apiKey)
    console.log('[booking-notification] OWNER_EMAIL:', ownerEmail)

    if (!apiKey) {
      console.error('[booking-notification] RESEND_API_KEY is not set on this environment')
      return NextResponse.json({ error: 'RESEND_API_KEY not configured' }, { status: 500 })
    }
    if (!ownerEmail) {
      console.error('[booking-notification] OWNER_EMAIL is not set on this environment')
      return NextResponse.json({ error: 'OWNER_EMAIL not configured' }, { status: 500 })
    }

    // ── Init Resend inside handler so env vars are guaranteed loaded ────────
    const resend = new Resend(apiKey)

    const body: BookingPayload = await req.json()

    const {
      bookingId, customerName, customerEmail, phone, serviceType,
      date, time, address, notes, subtotal, discount, total, services,
    } = body

    // ── Format the date nicely ─────────────────────────────────────────────
    const formattedDate = new Date(date).toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    })

    // ── Services rows for the table ────────────────────────────────────────
    const serviceRows = services
      .map(
        (s) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #2a2a2a;color:#e5e5e5;">${s.title}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #2a2a2a;color:#aaa;text-align:center;">${s.qty}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #2a2a2a;color:#D4AF37;text-align:right;">₹${(s.price * s.qty).toLocaleString('en-IN')}</td>
        </tr>`,
      )
      .join('')

    const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New Booking – ${SALON.name}</title></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Inter',Arial,sans-serif;color:#e5e5e5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:32px auto;background:#111;border-radius:20px;overflow:hidden;border:1px solid #1e1e1e;">

    <!-- Header -->
    <tr>
      <td style="background:linear-gradient(135deg,#1a1200 0%,#2a1f00 50%,#1a1200 100%);padding:36px 40px;text-align:center;border-bottom:1px solid #D4AF37/30;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#D4AF37;font-weight:700;">${SALON.name}</p>
        <h1 style="margin:0;font-size:26px;font-weight:700;color:#fff;line-height:1.2;">New Booking Received! 🎉</h1>
        <p style="margin:10px 0 0;font-size:13px;color:#a0892a;">Booking ref: <strong style="color:#D4AF37;">${bookingId.slice(0, 8).toUpperCase()}</strong></p>
      </td>
    </tr>

    <!-- Alert strip -->
    <tr>
      <td style="background:#D4AF37;padding:12px 40px;text-align:center;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#000;">
          ⏰ &nbsp;${formattedDate} &nbsp;·&nbsp; ${time} &nbsp;·&nbsp; ${serviceType}
        </p>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding:32px 40px;">

        <!-- Customer info -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;border-radius:14px;overflow:hidden;margin-bottom:24px;border:1px solid #2a2a2a;">
          <tr>
            <td style="padding:14px 20px;background:#161616;border-bottom:1px solid #2a2a2a;">
              <p style="margin:0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#D4AF37;font-weight:700;">Customer Details</p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:5px 0;color:#888;font-size:12px;width:100px;">Name</td>
                  <td style="padding:5px 0;color:#fff;font-size:13px;font-weight:600;">${customerName}</td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#888;font-size:12px;">Phone</td>
                  <td style="padding:5px 0;color:#fff;font-size:13px;font-weight:600;">${phone}</td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#888;font-size:12px;">Type</td>
                  <td style="padding:5px 0;color:#D4AF37;font-size:13px;font-weight:600;">${serviceType}</td>
                </tr>
                ${serviceType === 'Home Service' ? `
                <tr>
                  <td style="padding:5px 0;color:#888;font-size:12px;vertical-align:top;">Address</td>
                  <td style="padding:5px 0;color:#fff;font-size:13px;">${address}</td>
                </tr>` : ''}
                ${notes ? `
                <tr>
                  <td style="padding:5px 0;color:#888;font-size:12px;vertical-align:top;">Notes</td>
                  <td style="padding:5px 0;color:#ccc;font-size:13px;font-style:italic;">"${notes}"</td>
                </tr>` : ''}
              </table>
            </td>
          </tr>
        </table>

        <!-- Services table -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;border-radius:14px;overflow:hidden;margin-bottom:24px;border:1px solid #2a2a2a;">
          <tr>
            <td style="padding:14px 20px;background:#161616;border-bottom:1px solid #2a2a2a;">
              <p style="margin:0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#D4AF37;font-weight:700;">Services Booked</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 6px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <thead>
                  <tr>
                    <th style="padding:10px 14px;font-size:11px;color:#666;text-align:left;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;">Service</th>
                    <th style="padding:10px 14px;font-size:11px;color:#666;text-align:center;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;">Qty</th>
                    <th style="padding:10px 14px;font-size:11px;color:#666;text-align:right;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;">Price</th>
                  </tr>
                </thead>
                <tbody>${serviceRows}</tbody>
              </table>
            </td>
          </tr>
        </table>

        <!-- Total box -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#1a1200,#2a1f00);border-radius:14px;overflow:hidden;border:1px solid #D4AF37/20;">
          <tr>
            <td style="padding:20px 24px;">
              ${discount > 0 ? `
              <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                <span style="color:#888;font-size:13px;">Subtotal</span>
                <span style="color:#ccc;font-size:13px;">₹${subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
                <span style="color:#888;font-size:13px;">Discount</span>
                <span style="color:#4ade80;font-size:13px;">– ₹${discount.toLocaleString('en-IN')}</span>
              </div>` : ''}
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:${discount > 0 ? '12px;border-top:1px solid #2a2a2a' : '0'};">
                <span style="color:#D4AF37;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">Total Payable</span>
                <span style="color:#D4AF37;font-size:28px;font-weight:800;">₹${total.toLocaleString('en-IN')}</span>
              </div>
            </td>
          </tr>
        </table>

        <!-- Action prompt -->
        <p style="margin:24px 0 0;font-size:13px;color:#666;text-align:center;line-height:1.6;">
          Please call <strong style="color:#D4AF37;">${phone}</strong> to confirm the appointment.<br>
          View full booking details in your <a href="https://grace-salon.vercel.app/admin" style="color:#D4AF37;text-decoration:none;">Admin Dashboard →</a>
        </p>

      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:20px 40px;border-top:1px solid #1e1e1e;text-align:center;">
        <p style="margin:0;font-size:11px;color:#444;">${SALON.name} · ${SALON.tagline}</p>
      </td>
    </tr>

  </table>
</body>
</html>`

    console.log('[booking-notification] Sending owner email to:', ownerEmail)
    console.log('[booking-notification] Sending customer email to:', customerEmail)
    console.log('[booking-notification] Booking:', bookingId, customerName, formattedDate, time)

    // ── 1. Owner notification email ────────────────────────────────────────
    const { data: emailData, error: sendError } = await resend.emails.send({
      from: `${SALON.name} <${process.env.BOOKING_FROM_EMAIL ?? 'bookings@yoursalon.com'}>`,
      to: ownerEmail,
      subject: `🎉 New Booking: ${customerName} — ${formattedDate} at ${time}`,
      html,
    })

    if (sendError) {
      console.error('[booking-notification] Owner email error:', JSON.stringify(sendError))
      return NextResponse.json({ error: sendError.message, details: sendError }, { status: 500 })
    }
    console.log('[booking-notification] Owner email sent. ID:', emailData?.id)

    // ── 2. Customer confirmation email ─────────────────────────────────────
    if (customerEmail) {
      const customerHtml = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Booking Confirmed – ${SALON.name}</title></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Inter',Arial,sans-serif;color:#e5e5e5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:32px auto;background:#111;border-radius:20px;overflow:hidden;border:1px solid #1e1e1e;">

    <!-- Header -->
    <tr>
      <td style="background:linear-gradient(135deg,#1a1200 0%,#2a1f00 50%,#1a1200 100%);padding:40px;text-align:center;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:#D4AF37;font-weight:700;">${SALON.name}</p>
        <h1 style="margin:0 0 8px;font-size:28px;font-weight:700;color:#fff;">Booking Confirmed! ✨</h1>
        <p style="margin:0;font-size:14px;color:#a0892a;">Thank you, <strong style="color:#D4AF37;">${customerName}</strong>!</p>
      </td>
    </tr>

    <!-- Gold bar -->
    <tr>
      <td style="background:#D4AF37;padding:12px 40px;text-align:center;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#000;">
          📅 &nbsp;${formattedDate} &nbsp;·&nbsp; ${time} &nbsp;·&nbsp; ${serviceType}
        </p>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding:32px 40px;">

        <p style="margin:0 0 24px;font-size:14px;color:#888;line-height:1.7;">
          We've received your booking and will reach out to <strong style="color:#fff;">${phone}</strong> shortly to confirm your appointment.
        </p>

        <!-- Booking ref -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;border-radius:14px;margin-bottom:24px;border:1px solid #2a2a2a;">
          <tr>
            <td style="padding:20px 24px;text-align:center;">
              <p style="margin:0 0 6px;font-size:10px;letter-spacing:0.25em;text-transform:uppercase;color:#666;font-weight:700;">Your Booking Reference</p>
              <p style="margin:0;font-size:28px;font-weight:800;color:#D4AF37;letter-spacing:0.15em;">${bookingId.slice(0, 8).toUpperCase()}</p>
            </td>
          </tr>
        </table>

        <!-- Services booked -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;border-radius:14px;overflow:hidden;margin-bottom:24px;border:1px solid #2a2a2a;">
          <tr><td style="padding:14px 20px;background:#161616;border-bottom:1px solid #2a2a2a;">
            <p style="margin:0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#D4AF37;font-weight:700;">Services Booked</p>
          </td></tr>
          <tr><td style="padding:16px 20px;">
            ${services.map(s => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #222;">
              <span style="color:#e5e5e5;font-size:13px;">${s.title} <span style="color:#666;">×${s.qty}</span></span>
              <span style="color:#D4AF37;font-size:13px;font-weight:600;">₹${(s.price * s.qty).toLocaleString('en-IN')}</span>
            </div>`).join('')}
            <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0 0;">
              <span style="color:#D4AF37;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">Total Payable</span>
              <span style="color:#D4AF37;font-size:22px;font-weight:800;">₹${total.toLocaleString('en-IN')}</span>
            </div>
          </td></tr>
        </table>

        <!-- What's next -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#1a1200,#2a1f00);border-radius:14px;margin-bottom:24px;border:1px solid #3a2f00;">
          <tr><td style="padding:20px 24px;">
            <p style="margin:0 0 12px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#D4AF37;font-weight:700;">What happens next?</p>
            <p style="margin:4px 0;font-size:13px;color:#ccc;">📞 &nbsp;We'll call you to confirm the appointment time.</p>
            <p style="margin:4px 0;font-size:13px;color:#ccc;">💆 &nbsp;Sit back and get ready to be pampered!</p>
            <p style="margin:4px 0;font-size:13px;color:#ccc;">❓ &nbsp;Questions? Call us or reply to this email.</p>
          </td></tr>
        </table>

        <p style="margin:0;font-size:12px;color:#555;text-align:center;line-height:1.6;">
          ${SALON.name} · ${SALON.tagline}<br>
          <a href="https://yoursalon.com" style="color:#D4AF37;text-decoration:none;">yoursalon.com</a>
        </p>

      </td>
    </tr>
  </table>
</body>
</html>`

      const { error: custError } = await resend.emails.send({
        from: `${SALON.name} <${process.env.BOOKING_FROM_EMAIL ?? 'bookings@yoursalon.com'}>`,
        to: customerEmail,
        subject: `✨ Booking Confirmed – ${formattedDate} at ${time} | ${SALON.name}`,
        html: customerHtml,
      })

      if (custError) {
        console.error('[booking-notification] Customer email error:', JSON.stringify(custError))
        // Don't fail the whole request — owner email already sent
      } else {
        console.log('[booking-notification] Customer confirmation email sent to:', customerEmail)
      }
    }

    return NextResponse.json({ success: true, emailId: emailData?.id })
  } catch (err) {
    console.error('[booking-notification] Unexpected error:', err)
    return NextResponse.json({ error: 'Internal server error', details: String(err) }, { status: 500 })
  }
}
