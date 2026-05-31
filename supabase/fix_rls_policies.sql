-- ══════════════════════════════════════════════════════════════
-- COMPLETE FIX: Grants + RLS for bookings & booking_services
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ══════════════════════════════════════════════════════════════

-- ── Step 1: Drop ALL existing policies on both tables ────────

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE tablename IN ('bookings', 'booking_services')
    AND schemaname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',
      pol.policyname,
      (SELECT tablename FROM pg_policies
       WHERE policyname = pol.policyname
       AND schemaname = 'public' LIMIT 1)
    );
  END LOOP;
END $$;

-- Explicit drops as fallback
DROP POLICY IF EXISTS "Anyone can insert booking"            ON public.bookings;
DROP POLICY IF EXISTS "public_insert_bookings"              ON public.bookings;
DROP POLICY IF EXISTS "authenticated_select_bookings"       ON public.bookings;
DROP POLICY IF EXISTS "authenticated_update_bookings"       ON public.bookings;
DROP POLICY IF EXISTS "Authenticated can view bookings"     ON public.bookings;
DROP POLICY IF EXISTS "Authenticated can update bookings"   ON public.bookings;

DROP POLICY IF EXISTS "Anyone can insert booking_services"        ON public.booking_services;
DROP POLICY IF EXISTS "public_insert_booking_services"            ON public.booking_services;
DROP POLICY IF EXISTS "authenticated_select_booking_services"     ON public.booking_services;
DROP POLICY IF EXISTS "Authenticated can view booking_services"   ON public.booking_services;

-- ── Step 2: Ensure RLS is ON ─────────────────────────────────

ALTER TABLE public.bookings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_services ENABLE ROW LEVEL SECURITY;

-- ── Step 3: Grant table-level permissions to anon role ───────
-- This is required in addition to RLS policies

GRANT INSERT ON public.bookings         TO anon;
GRANT INSERT ON public.booking_services TO anon;
GRANT SELECT ON public.bookings         TO anon;

-- ── Step 4: Create fresh, clean policies ─────────────────────

-- Anyone can create a booking (required for checkout)
CREATE POLICY "anon_insert_bookings"
  ON public.bookings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Anyone can insert booking line items
CREATE POLICY "anon_insert_booking_services"
  ON public.booking_services
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only logged-in admin can read bookings
CREATE POLICY "auth_select_bookings"
  ON public.bookings
  FOR SELECT
  TO authenticated
  USING (true);

-- Only logged-in admin can update booking status
CREATE POLICY "auth_update_bookings"
  ON public.bookings
  FOR UPDATE
  TO authenticated
  USING (true);

-- Only logged-in admin can read booking line items
CREATE POLICY "auth_select_booking_services"
  ON public.booking_services
  FOR SELECT
  TO authenticated
  USING (true);

-- ── Done! Verify with: ───────────────────────────────────────
-- SELECT policyname, cmd, roles FROM pg_policies
-- WHERE tablename IN ('bookings', 'booking_services');
