-- Tabs, configurable fees, ticket/car search, tab-visit logging
-- Plan: fee_types, extend search_logs, ticket_searches, query_forms, app_settings

-- ============================================
-- 1. FEE TYPES (configurable GST, service fee, etc.)
-- ============================================
CREATE TABLE IF NOT EXISTS fee_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    fee_kind TEXT NOT NULL CHECK (fee_kind IN ('percent', 'fixed')),
    value DECIMAL(10,2) NOT NULL,
    applicable_to JSONB NOT NULL DEFAULT '["package","hotel","ticket","car"]',
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default fees (idempotent: only if empty)
INSERT INTO fee_types (name, description, fee_kind, value, applicable_to, sort_order, is_active)
SELECT 'GST', 'Goods and Services Tax', 'percent', 18, '["package","hotel","ticket","car"]'::jsonb, 1, true
WHERE NOT EXISTS (SELECT 1 FROM fee_types WHERE name = 'GST' LIMIT 1);
INSERT INTO fee_types (name, description, fee_kind, value, applicable_to, sort_order, is_active)
SELECT 'Service Fee', 'Booking service charge', 'percent', 2, '["package","hotel","ticket","car"]'::jsonb, 2, true
WHERE NOT EXISTS (SELECT 1 FROM fee_types WHERE name = 'Service Fee' LIMIT 1);

-- ============================================
-- 2. EXTEND SEARCH_LOGS (search_type, payload)
-- ============================================
ALTER TABLE search_logs ADD COLUMN IF NOT EXISTS search_type TEXT;
ALTER TABLE search_logs ADD COLUMN IF NOT EXISTS payload JSONB;
-- Allow: tour, hotel, ticket, car, tab_visit
UPDATE search_logs SET search_type = 'tour' WHERE search_type IS NULL AND search_query IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_search_logs_search_type ON search_logs(search_type);

-- ============================================
-- 3. TICKET SEARCHES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS ticket_searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id UUID REFERENCES visitors(id),
    user_id UUID REFERENCES profiles(id),
    lead_id UUID REFERENCES query_forms(id),
    travel_type TEXT NOT NULL CHECK (travel_type IN ('train', 'flight')),
    trip_type TEXT NOT NULL CHECK (trip_type IN ('one_way', 'round_trip')),
    origin TEXT,
    destination TEXT,
    departure_date DATE,
    return_date DATE,
    class TEXT,
    adults INT DEFAULT 1,
    children INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ticket_searches_created ON ticket_searches(created_at DESC);

-- ============================================
-- 4. QUERY_FORMS: extend source_type and add message
-- ============================================
-- Drop existing check so we can add extended values (tab_visit, ticket_search, car_search)
ALTER TABLE query_forms DROP CONSTRAINT IF EXISTS query_forms_source_type_check;
ALTER TABLE query_forms ADD CONSTRAINT query_forms_source_type_check
  CHECK (source_type IN ('enquiry', 'search', 'tour_enquiry', 'custom_trip', 'tab_visit', 'ticket_search', 'car_search'));

ALTER TABLE query_forms ADD COLUMN IF NOT EXISTS message TEXT;

-- ============================================
-- 5. APP_SETTINGS: tab icons and trending searches
-- ============================================
INSERT INTO app_settings (key, value, category, is_secret, description) VALUES
('tab_tour_icon', '"/images/tabs/tour.svg"', 'tabs', false, 'Tab icon path for Tour Packages'),
('tab_hotel_icon', '"/images/tabs/hotel.svg"', 'tabs', false, 'Tab icon path for Hotel'),
('tab_ticket_icon', '"/images/tabs/ticket.svg"', 'tabs', false, 'Tab icon path for Ticket'),
('tab_car_icon', '"/images/tabs/car.svg"', 'tabs', false, 'Tab icon path for Car Rental'),
('hotel_trending_searches', '["Manali", "Goa", "Shimla", "Rishikesh"]', 'tabs', false, 'Trending search pills for Hotel tab')
ON CONFLICT (key) DO NOTHING;

-- ============================================
-- 6. OPTIONAL: hotels fee_overrides (per-hotel override)
-- ============================================
ALTER TABLE hotels ADD COLUMN IF NOT EXISTS fee_overrides JSONB;

-- RLS for fee_types (read for all, write admin)
ALTER TABLE fee_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read fee_types" ON fee_types FOR SELECT USING (true);
CREATE POLICY "Admin can manage fee_types" ON fee_types FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- RLS for ticket_searches
ALTER TABLE ticket_searches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert ticket_searches" ON ticket_searches FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can read ticket_searches" ON ticket_searches FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
