-- Migration 011: Booking partners & payment tracking
-- Reuses existing dormant tables: hotels, travel_partners, tour_hotels, tour_travel_partners
-- Alters: bookings (add financial columns)
-- Creates: booking_hotels, booking_transport, booking_payments

-- ============================================================
-- 1. ALTER bookings - add financial & tracking columns
-- ============================================================
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS customer_total DECIMAL(10,2);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cost_total DECIMAL(10,2);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS profit DECIMAL(10,2);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'unpaid'
  CHECK (payment_status IN ('unpaid', 'partial', 'paid', 'refunded'));
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS source_lead_id UUID REFERENCES query_forms(id);

-- ============================================================
-- 2. CREATE booking_hotels (per-segment hotel assignments)
-- ============================================================
CREATE TABLE IF NOT EXISTS booking_hotels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    hotel_id UUID NOT NULL REFERENCES hotels(id),
    day_from INT,
    day_to INT,
    check_in DATE,
    check_out DATE,
    nights INT DEFAULT 1,
    room_type TEXT,
    cost_price DECIMAL(10,2) DEFAULT 0,
    sell_price DECIMAL(10,2) DEFAULT 0,
    payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. CREATE booking_transport (per-day transport assignments)
-- ============================================================
CREATE TABLE IF NOT EXISTS booking_transport (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    travel_partner_id UUID NOT NULL REFERENCES travel_partners(id),
    day_number INT,
    service_date DATE,
    service_type TEXT CHECK (service_type IN ('pickup', 'drop', 'sightseeing', 'full_tour', 'transfer')),
    vehicle_type TEXT,
    cost_price DECIMAL(10,2) DEFAULT 0,
    sell_price DECIMAL(10,2) DEFAULT 0,
    payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. CREATE booking_payments (individual payment transactions)
-- ============================================================
CREATE TABLE IF NOT EXISTS booking_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    booking_hotel_id UUID REFERENCES booking_hotels(id) ON DELETE SET NULL,
    booking_transport_id UUID REFERENCES booking_transport(id) ON DELETE SET NULL,
    payment_type TEXT NOT NULL CHECK (payment_type IN ('customer_received', 'hotel_paid', 'partner_paid')),
    amount DECIMAL(10,2) NOT NULL,
    payment_method TEXT CHECK (payment_method IN ('cash', 'bank_transfer', 'upi', 'card', 'other')),
    reference_number TEXT,
    payment_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_tour_id ON bookings(tour_id);
CREATE INDEX IF NOT EXISTS idx_booking_hotels_booking_id ON booking_hotels(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_transport_booking_id ON booking_transport(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_payments_booking_id ON booking_payments(booking_id);

-- ============================================================
-- 6. ENABLE RLS on dormant + new tables
-- ============================================================
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_travel_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_transport ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_payments ENABLE ROW LEVEL SECURITY;

-- Public read for hotels and travel_partners (for future public pages)
CREATE POLICY "public_read_hotels" ON hotels FOR SELECT USING (is_active = true);
CREATE POLICY "public_read_travel_partners" ON travel_partners FOR SELECT USING (is_active = true);

-- Admin policies for all 8 tables
CREATE POLICY "admins_manage_hotels" ON hotels FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_travel_partners" ON travel_partners FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_tour_hotels" ON tour_hotels FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_tour_travel_partners" ON tour_travel_partners FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_bookings" ON bookings FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_booking_hotels" ON booking_hotels FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_booking_transport" ON booking_transport FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "admins_manage_booking_payments" ON booking_payments FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
