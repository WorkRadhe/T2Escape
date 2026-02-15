-- Lowest flights (for Ticket tab) and Car rentals (for Car tab hot deals)
-- lowest_flights: origin, destination, flight_date, price - no images
-- car_rentals: like tours with featured, image_url for hot deals

-- ============================================
-- 1. LOWEST FLIGHTS (Ticket tab - no images)
-- ============================================
CREATE TABLE IF NOT EXISTS lowest_flights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    origin TEXT NOT NULL,
    origin_code TEXT,
    destination TEXT NOT NULL,
    destination_code TEXT,
    flight_date DATE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    travel_type TEXT DEFAULT 'flight' CHECK (travel_type IN ('flight', 'train')),
    class TEXT,
    featured BOOLEAN DEFAULT false,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lowest_flights_active ON lowest_flights(is_active);
CREATE INDEX IF NOT EXISTS idx_lowest_flights_featured ON lowest_flights(featured);
CREATE INDEX IF NOT EXISTS idx_lowest_flights_date ON lowest_flights(flight_date);
CREATE INDEX IF NOT EXISTS idx_lowest_flights_sort ON lowest_flights(sort_order);

-- RLS
ALTER TABLE lowest_flights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read lowest_flights" ON lowest_flights FOR SELECT USING (true);
CREATE POLICY "Admin can manage lowest_flights" ON lowest_flights FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- ============================================
-- 2. CAR RENTALS (Car tab - hot deals like tours)
-- ============================================
CREATE TABLE IF NOT EXISTS car_rentals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    city TEXT,
    vehicle_type TEXT,
    description TEXT,
    short_description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    price_label TEXT DEFAULT 'per day',
    image_url TEXT,
    featured BOOLEAN DEFAULT false,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_car_rentals_featured ON car_rentals(featured);
CREATE INDEX IF NOT EXISTS idx_car_rentals_active ON car_rentals(is_active);
CREATE INDEX IF NOT EXISTS idx_car_rentals_sort ON car_rentals(sort_order);

-- RLS
ALTER TABLE car_rentals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read car_rentals" ON car_rentals FOR SELECT USING (true);
CREATE POLICY "Admin can manage car_rentals" ON car_rentals FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Seed sample lowest flights (idempotent)
INSERT INTO lowest_flights (origin, origin_code, destination, destination_code, flight_date, price, travel_type, class, sort_order, featured)
SELECT 'Delhi', 'DEL', 'Mumbai', 'BOM', CURRENT_DATE + INTERVAL '7 days', 3499, 'flight', 'Economy', 1, true
WHERE NOT EXISTS (SELECT 1 FROM lowest_flights LIMIT 1);

INSERT INTO lowest_flights (origin, origin_code, destination, destination_code, flight_date, price, travel_type, class, sort_order, featured)
SELECT 'Mumbai', 'BOM', 'Goa', 'GOI', CURRENT_DATE + INTERVAL '14 days', 2899, 'flight', 'Economy', 2, true
WHERE (SELECT COUNT(*) FROM lowest_flights) < 2;

INSERT INTO lowest_flights (origin, origin_code, destination, destination_code, flight_date, price, travel_type, class, sort_order, featured)
SELECT 'Bangalore', 'BLR', 'Kochi', 'COK', CURRENT_DATE + INTERVAL '10 days', 2599, 'flight', 'Economy', 3, true
WHERE (SELECT COUNT(*) FROM lowest_flights) < 3;

-- Seed sample car rentals (hot deals)
INSERT INTO car_rentals (name, slug, city, vehicle_type, price, price_label, image_url, featured, sort_order)
SELECT 'Sedan - Delhi NCR', 'sedan-delhi-ncr', 'Delhi', 'Sedan', 1499, 'per day', '/images/hotels/hotel1.svg', true, 1
WHERE NOT EXISTS (SELECT 1 FROM car_rentals LIMIT 1);

INSERT INTO car_rentals (name, slug, city, vehicle_type, price, price_label, image_url, featured, sort_order)
SELECT 'SUV - Manali', 'suv-manali', 'Manali', 'SUV', 2499, 'per day', '/images/hotels/hotel2.svg', true, 2
WHERE (SELECT COUNT(*) FROM car_rentals) < 2;

INSERT INTO car_rentals (name, slug, city, vehicle_type, price, price_label, image_url, featured, sort_order)
SELECT 'Tempo Traveller - Goa', 'tempo-goa', 'Goa', 'Tempo Traveller', 4999, 'per day', '/images/hotels/hotel3.svg', true, 3
WHERE (SELECT COUNT(*) FROM car_rentals) < 3;
