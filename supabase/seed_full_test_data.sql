-- ============================================
-- Ticket2Escape Full Test Data Seed
-- Run this in Supabase SQL Editor to populate all tables with 20+ dummy records
-- for complete flow testing. Uses Unsplash images and varied names.
--
-- Prerequisites: Run migrations 001-020 first (or ensure all tables exist).
-- Images: Uses images.unsplash.com - add to next.config.js images.domains if needed.
--
-- Test logins (password for all: pass123#):
--   admin@ticket2escape.com  - Admin
--   user@ticket2escape.com   - Regular user
--   partner@ticket2escape.com - Partner
-- ============================================

-- Ensure extensions and columns exist
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Ensure lowest_flights and car_rentals exist (from migration 018)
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

DO $$ BEGIN
  ALTER TABLE lowest_flights ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;
DROP POLICY IF EXISTS "Anyone can read lowest_flights" ON lowest_flights;
CREATE POLICY "Anyone can read lowest_flights" ON lowest_flights FOR SELECT USING (true);

DO $$ BEGIN
  ALTER TABLE car_rentals ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;
DROP POLICY IF EXISTS "Anyone can read car_rentals" ON car_rentals;
CREATE POLICY "Anyone can read car_rentals" ON car_rentals FOR SELECT USING (true);

-- Add columns if missing (from later migrations)
ALTER TABLE hotels ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS slider_images JSONB DEFAULT '[]';
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS tour BOOLEAN DEFAULT true;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS hotel BOOLEAN DEFAULT false;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS ticket BOOLEAN DEFAULT false;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS car BOOLEAN DEFAULT false;

ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_label TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS tour_locations JSONB DEFAULT '[]';

ALTER TABLE destinations ADD COLUMN IF NOT EXISTS location_type TEXT DEFAULT 'region';
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS code TEXT;

-- ============================================
-- CLEAR EXISTING DATA (run migrations first)
-- Delete in order: child tables before parent (FK constraints)
-- ============================================

-- Remove test auth users (clear FKs first, then identities, then users; profiles cascade)
DELETE FROM query_forms WHERE user_id IN (SELECT id FROM auth.users WHERE email IN ('admin@ticket2escape.com', 'user@ticket2escape.com', 'partner@ticket2escape.com'));
DELETE FROM bookings WHERE user_id IN (SELECT id FROM auth.users WHERE email IN ('admin@ticket2escape.com', 'user@ticket2escape.com', 'partner@ticket2escape.com'));
DELETE FROM search_logs WHERE user_id IN (SELECT id FROM auth.users WHERE email IN ('admin@ticket2escape.com', 'user@ticket2escape.com', 'partner@ticket2escape.com'));
DELETE FROM auth.identities WHERE user_id IN (SELECT id FROM auth.users WHERE email IN ('admin@ticket2escape.com', 'user@ticket2escape.com', 'partner@ticket2escape.com'));
DELETE FROM auth.users WHERE email IN ('admin@ticket2escape.com', 'user@ticket2escape.com', 'partner@ticket2escape.com');

DELETE FROM tour_images;
DELETE FROM tour_hotels;
DELETE FROM tour_travel_partners;
DELETE FROM bookings;
DELETE FROM reviews;
DELETE FROM tour_interactions;
DELETE FROM tours;
DELETE FROM hotels;
DELETE FROM travel_partners;
DELETE FROM destination_images;
DELETE FROM destinations;
DELETE FROM tour_categories;
DELETE FROM testimonials;
DELETE FROM lowest_flights;
DELETE FROM car_rentals;

-- ============================================
-- DESTINATIONS (25)
-- ============================================
INSERT INTO destinations (name, slug, description, location_type, code, sort_order, image_url) VALUES
('India', 'india', 'Incredible India - diverse landscapes and culture', 'country', 'IN', 1, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Kashmir', 'kashmir', 'Paradise on earth - valleys and lakes', 'state', 'IN-JK', 2, 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800'),
('Himachal Pradesh', 'himachal', 'Snow-capped mountains and hill stations', 'state', 'IN-HP', 3, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Goa', 'goa', 'Beaches, nightlife and Portuguese heritage', 'state', 'IN-GA', 4, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800'),
('Kerala', 'kerala', 'Backwaters, tea gardens and Ayurveda', 'state', 'IN-KL', 5, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('Rajasthan', 'rajasthan', 'Desert, forts and royal heritage', 'state', 'IN-RJ', 6, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800'),
('Uttarakhand', 'uttarakhand', 'Pilgrimage and adventure', 'state', 'IN-UT', 7, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800'),
('Sikkim', 'sikkim', 'Himalayan beauty and monasteries', 'state', 'IN-SK', 8, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800'),
('Karnataka', 'karnataka', 'Heritage sites and tech hubs', 'state', 'IN-KA', 9, 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800'),
('Tamil Nadu', 'tamil-nadu', 'Temples, beaches and hill stations', 'state', 'IN-TN', 10, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('Manali', 'manali', 'Adventure hub in the Himalayas', 'city', 'MAN', 11, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Shimla', 'shimla', 'Queen of hill stations', 'city', 'SHM', 12, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Rishikesh', 'rishikesh', 'Yoga capital of the world', 'city', 'RSK', 13, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800'),
('Munnar', 'munnar', 'Tea plantations and misty hills', 'city', 'MUN', 14, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Jaipur', 'jaipur', 'Pink city - palaces and bazaars', 'city', 'JAI', 15, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800'),
('Udaipur', 'udaipur', 'City of lakes', 'city', 'UDR', 16, 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800'),
('Leh Ladakh', 'leh-ladakh', 'High altitude adventure', 'region', 'LEH', 17, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800'),
('Andaman', 'andaman', 'Island paradise', 'region', 'AN', 18, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800'),
('Maldives', 'maldives', 'International - Island resort', 'country', 'MV', 19, 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=800'),
('Dubai', 'dubai', 'International - Modern luxury', 'city', 'DXB', 20, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800'),
('Bali', 'bali', 'International - Island paradise', 'region', 'DPS', 21, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800'),
('Ooty', 'ooty', 'Queen of Nilgiris', 'city', 'OOT', 22, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Coorg', 'coorg', 'Scotland of India', 'city', 'COO', 23, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
('Darjeeling', 'darjeeling', 'Tea and toy train', 'city', 'DAR', 24, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800'),
('Pondicherry', 'pondicherry', 'French heritage by the sea', 'city', 'PON', 25, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800');

-- ============================================
-- TOUR CATEGORIES (10)
-- ============================================
INSERT INTO tour_categories (name, slug, description, sort_order) VALUES
('Hot Deals', 'hot-deals', 'Limited time offers', 1),
('Honeymoon', 'honeymoon', 'Romantic getaways', 2),
('Family', 'family', 'Family friendly tours', 3),
('Adventure', 'adventure', 'Thrilling experiences', 4),
('Pocket Friendly', 'pocket-friendly', 'Budget tours', 5),
('Short Trips', 'short-trips', 'Weekend getaways', 6),
('Heritage', 'heritage', 'Cultural tours', 7),
('Wellness', 'wellness', 'Yoga and retreats', 8),
('Group Tour', 'group-tour', 'Group packages', 9),
('Custom', 'custom', 'Tailored itineraries', 10);

-- ============================================
-- TOURS (25) - need destination_id
-- ============================================
INSERT INTO tours (name, slug, description, short_description, price, nights, days, destination_id, featured, image_url, location_label, sort_order)
SELECT t.name, t.slug, t.descr, t.short_desc, t.price, t.nights, t.days, d.id, t.featured, t.img, t.loc, t.ord
FROM (VALUES
  ('Kashmir Paradise 5D', 'kashmir-paradise-5d', 'Explore Dal Lake, Gulmarg and Pahalgam', '5 days in Kashmir', 14800, 4, 5, 'kashmir', true, 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800', 'Kashmir', 1),
  ('Kerala Backwaters 4N', 'kerala-backwaters-4n', 'Houseboat stay and tea gardens', '4 nights Kerala', 12500, 4, 5, 'kerala', true, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Kerala', 2),
  ('Shimla Manali 6D', 'shimla-manali-6d', 'Hill stations and snow', '6 days Himachal', 18900, 5, 6, 'himachal', true, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Himachal', 3),
  ('Rajasthan Heritage 7D', 'rajasthan-heritage-7d', 'Jaipur, Udaipur, Jodhpur', '7 days Rajasthan', 22500, 6, 7, 'rajasthan', true, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800', 'Rajasthan', 4),
  ('Goa Beach 3N', 'goa-beach-3n', 'Beaches and nightlife', '3 nights Goa', 8999, 3, 4, 'goa', true, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800', 'Goa', 5),
  ('Leh Ladakh 8D', 'leh-ladakh-8d', 'High altitude adventure', '8 days Ladakh', 35900, 7, 8, 'leh-ladakh', false, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800', 'Ladakh', 6),
  ('Manali Adventure 4D', 'manali-adventure-4d', 'Solang Valley and Rohtang', '4 days Manali', 12900, 3, 4, 'manali', false, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Manali', 7),
  ('Rishikesh Yoga 3D', 'rishikesh-yoga-3d', 'Yoga retreat by Ganges', '3 days Rishikesh', 6999, 2, 3, 'rishikesh', false, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', 'Rishikesh', 8),
  ('Munnar Tea Trail 3N', 'munnar-tea-trail-3n', 'Tea estates and wildlife', '3 nights Munnar', 9999, 3, 4, 'munnar', false, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Munnar', 9),
  ('Jaipur Weekend 2N', 'jaipur-weekend-2n', 'Pink city highlights', '2 nights Jaipur', 5999, 2, 3, 'jaipur', false, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800', 'Jaipur', 10),
  ('Udaipur Romance 3N', 'udaipur-romance-3n', 'Lakes and palaces', '3 nights Udaipur', 14900, 3, 4, 'udaipur', false, 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800', 'Udaipur', 11),
  ('Andaman Islands 5N', 'andaman-islands-5n', 'Coral reefs and beaches', '5 nights Andaman', 28900, 5, 6, 'andaman', false, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800', 'Andaman', 12),
  ('Ooty Coorg 4D', 'ooty-coorg-4d', 'Hill stations of South', '4 days Ooty Coorg', 11500, 3, 4, 'ooty', false, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Ooty', 13),
  ('Darjeeling 3N', 'darjeeling-3n', 'Tea and toy train', '3 nights Darjeeling', 8999, 3, 4, 'darjeeling', false, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800', 'Darjeeling', 14),
  ('Pondicherry 2N', 'pondicherry-2n', 'French quarter and beaches', '2 nights Pondicherry', 5499, 2, 3, 'pondicherry', false, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800', 'Pondicherry', 15),
  ('Maldives Honeymoon 5N', 'maldives-honeymoon-5n', 'Overwater villa stay', '5 nights Maldives', 89900, 5, 6, 'maldives', false, 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=800', 'Maldives', 16),
  ('Dubai Extravaganza 4N', 'dubai-extravaganza-4n', 'Burj Khalifa and desert safari', '4 nights Dubai', 45900, 4, 5, 'dubai', false, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800', 'Dubai', 17),
  ('Bali Escape 6N', 'bali-escape-6n', 'Temples and beaches', '6 nights Bali', 38900, 6, 7, 'bali', false, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'Bali', 18),
  ('Sikkim 5D', 'sikkim-5d', 'Gangtok and Tsomgo Lake', '5 days Sikkim', 16900, 4, 5, 'sikkim', false, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800', 'Sikkim', 19),
  ('Coorg Coffee 3N', 'coorg-coffee-3n', 'Coffee plantations', '3 nights Coorg', 7999, 3, 4, 'coorg', false, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Coorg', 20),
  ('Shimla Solo 2N', 'shimla-solo-2n', 'Quick hill getaway', '2 nights Shimla', 4999, 2, 3, 'shimla', false, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Shimla', 21),
  ('Goa Party 2N', 'goa-party-2n', 'Beach clubs and nightlife', '2 nights Goa', 6499, 2, 3, 'goa', false, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800', 'Goa', 22),
  ('Kashmir Honeymoon 6N', 'kashmir-honeymoon-6n', 'Romantic houseboat stay', '6 nights Kashmir', 24900, 6, 7, 'kashmir', false, 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800', 'Kashmir', 23),
  ('Rajasthan Desert 4D', 'rajasthan-desert-4d', 'Jaisalmer desert camp', '4 days Rajasthan', 15900, 3, 4, 'rajasthan', false, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800', 'Rajasthan', 24),
  ('Kerala Ayurveda 5N', 'kerala-ayurveda-5n', 'Wellness retreat', '5 nights Kerala', 18900, 5, 6, 'kerala', false, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Kerala', 25)
) AS t(name, slug, descr, short_desc, price, nights, days, dest_slug, featured, img, loc, ord)
JOIN destinations d ON d.slug = t.dest_slug;

-- ============================================
-- TOUR IMAGES (3 per tour, sample 10 tours)
-- ============================================
INSERT INTO tour_images (tour_id, image_url, caption, sort_order)
SELECT t.id, img, cap, ord
FROM tours t
CROSS JOIN LATERAL (VALUES
  ('https://images.unsplash.com/photo-1548013146-72479768bada?w=800', 'Scenic view', 1),
  ('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Landscape', 2),
  ('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'Experience', 3)
) AS v(img, cap, ord)
WHERE t.slug IN ('kashmir-paradise-5d', 'kerala-backwaters-4n', 'shimla-manali-6d', 'rajasthan-heritage-7d', 'goa-beach-3n', 'leh-ladakh-8d', 'manali-adventure-4d', 'rishikesh-yoga-3d', 'munnar-tea-trail-3n', 'jaipur-weekend-2n')
LIMIT 30;

-- ============================================
-- HOTELS (25) - Unsplash dummy images
-- ============================================
INSERT INTO hotels (name, slug, category, destination_id, city, price_range_min, price_range_max, is_preferred, rating, image_url)
SELECT h.name, h.slug, h.cat, d.id, h.city, h.minp, h.maxp, h.pref, h.rat, h.img
FROM (VALUES
  ('Lake View Resort Kashmir', 'lake-view-kashmir', '4-star', 'kashmir', 'Srinagar', 4500, 8500, true, 4.5, 'https://images.unsplash.com/photo-1542314831-068cd1dbfe0f?w=800'),
  ('Houseboat Paradise', 'houseboat-paradise', '5-star', 'kashmir', 'Srinagar', 12000, 25000, true, 4.8, 'https://images.unsplash.com/photo-1578683010236-ed716f484a44?w=800'),
  ('Mountain Retreat Manali', 'mountain-retreat-manali', '4-star', 'manali', 'Manali', 3500, 7500, true, 4.4, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
  ('Goa Beach Resort', 'goa-beach-resort', '5-star', 'goa', 'Goa', 8000, 18000, true, 4.6, 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800'),
  ('Kerala Backwater Stay', 'kerala-backwater-stay', '4-star', 'kerala', 'Alleppey', 5500, 12000, true, 4.7, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
  ('Rajasthan Palace Hotel', 'rajasthan-palace', '5-star', 'jaipur', 'Jaipur', 10000, 25000, true, 4.9, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
  ('Shimla Heritage Inn', 'shimla-heritage-inn', '3-star', 'shimla', 'Shimla', 2500, 5500, false, 4.2, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'),
  ('Rishikesh Yoga Retreat', 'rishikesh-yoga-retreat', '3-star', 'rishikesh', 'Rishikesh', 2000, 4500, false, 4.3, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800'),
  ('Munnar Tea Estate', 'munnar-tea-estate', '4-star', 'munnar', 'Munnar', 4000, 9000, false, 4.5, 'https://images.unsplash.com/photo-1520277739336-7bf67edfa768?w=800'),
  ('Udaipur Lake Palace', 'udaipur-lake-palace', '5-star', 'udaipur', 'Udaipur', 15000, 35000, true, 4.9, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
  ('Leh Mountain Lodge', 'leh-mountain-lodge', '3-star', 'leh-ladakh', 'Leh', 3000, 6500, false, 4.1, 'https://images.unsplash.com/photo-1445019980597-93fa8dc34f4e?w=800'),
  ('Andaman Beach Resort', 'andaman-beach-resort', '4-star', 'andaman', 'Havelock', 6000, 14000, false, 4.4, 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800'),
  ('Ooty Hill View', 'ooty-hill-view', '3-star', 'ooty', 'Ooty', 2200, 5000, false, 4.0, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
  ('Darjeeling Tea Resort', 'darjeeling-tea-resort', '4-star', 'darjeeling', 'Darjeeling', 4500, 9500, false, 4.3, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
  ('Pondicherry French Quarter', 'pondicherry-french', '4-star', 'pondicherry', 'Pondicherry', 3500, 8000, false, 4.2, 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800'),
  ('Maldives Overwater Villa', 'maldives-overwater', '5-star', 'maldives', 'Maldives', 25000, 60000, true, 4.9, 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=800'),
  ('Dubai Marina Hotel', 'dubai-marina-hotel', '5-star', 'dubai', 'Dubai', 12000, 30000, true, 4.7, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800'),
  ('Bali Rice Terrace Villa', 'bali-rice-villa', '4-star', 'bali', 'Ubud', 5000, 12000, false, 4.5, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800'),
  ('Sikkim Mountain View', 'sikkim-mountain-view', '3-star', 'sikkim', 'Gangtok', 2800, 6000, false, 4.2, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800'),
  ('Coorg Coffee Estate', 'coorg-coffee-estate', '4-star', 'coorg', 'Coorg', 4000, 8500, false, 4.4, 'https://images.unsplash.com/photo-1520277739336-7bf67edfa768?w=800'),
  ('Manali Snow Valley', 'manali-snow-valley', '3-star', 'manali', 'Manali', 2200, 5000, false, 4.1, 'https://images.unsplash.com/photo-1445019980597-93fa8dc34f4e?w=800'),
  ('Goa Budget Stay', 'goa-budget-stay', '2-star', 'goa', 'Goa', 1200, 2800, false, 3.8, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800'),
  ('Kashmir Budget Inn', 'kashmir-budget-inn', '2-star', 'kashmir', 'Srinagar', 1500, 3500, false, 3.9, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'),
  ('Rajasthan Desert Camp', 'rajasthan-desert-camp', '4-star', 'rajasthan', 'Jaisalmer', 5500, 11000, false, 4.5, 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800'),
  ('Kerala Ayurveda Resort', 'kerala-ayurveda-resort', '5-star', 'kerala', 'Kovalam', 12000, 28000, true, 4.8, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800')
) AS h(name, slug, cat, dest_slug, city, minp, maxp, pref, rat, img)
JOIN destinations d ON d.slug = h.dest_slug;

-- ============================================
-- TESTIMONIALS (25) - tour, hotel, ticket, car flags
-- ============================================
INSERT INTO testimonials (name, text, rating, is_active, sort_order, tour, hotel, ticket, car, slider_images) VALUES
('Priya Sharma', 'Amazing Kashmir tour! Dal Lake houseboat was magical. Highly recommend Ticket2Escape.', 5, true, 1, true, false, false, false, '["/images/tabs/tour.png"]'),
('Rahul Mehta', 'Best Kerala backwaters experience. Houseboat stay was unforgettable.', 5, true, 2, true, false, false, false, '["/images/tabs/tour.png"]'),
('Anita Krishnan', 'Rajasthan heritage tour exceeded expectations. Palaces and desert camp were stunning.', 4, true, 3, true, true, false, false, '["/images/tabs/tour.png","/images/tabs/hotel.png"]'),
('Vikram Desai', 'Smooth hotel booking in Kashmir. Lake View Resort was perfect.', 5, true, 4, false, true, false, false, '["/images/tabs/hotel.png"]'),
('Sneha Reddy', 'Goa Beach Resort was fantastic. Great service and location.', 4, true, 5, false, true, false, false, '["/images/tabs/hotel.png"]'),
('Arjun Kapoor', 'Flight booking was seamless. Got best fares Delhi to Mumbai.', 5, true, 6, false, false, true, false, '["/images/tabs/ticket.png"]'),
('Kavya Nair', 'Train tickets in seconds. No hassle, best prices.', 4, true, 7, false, false, true, false, '["/images/tabs/ticket.png"]'),
('Rohan Singh', 'Amazing flight deals! Saved 30% on family trip. Top notch support.', 5, true, 8, true, false, true, false, '["/images/tabs/ticket.png","/images/tabs/tour.png"]'),
('Divya Menon', 'Car rental was smooth. SUV for Manali trip was perfect.', 5, true, 9, false, false, false, true, '["/images/tabs/car.png"]'),
('Aditya Rao', 'Best tempo traveller for our group. Professional driver. Goa trip was great!', 4, true, 10, false, false, false, true, '["/images/tabs/car.png"]'),
('Pooja Tiwari', 'Sedan rental in Delhi was hassle-free. Great rates.', 5, true, 11, false, false, false, true, '["/images/tabs/car.png"]'),
('Meera Patel', 'Shimla Manali tour was well organized. Hotels were excellent.', 5, true, 12, true, true, false, false, '["/images/tabs/tour.png","/images/tabs/hotel.png"]'),
('Karan Malhotra', 'Leh Ladakh adventure of a lifetime. Everything was perfect.', 5, true, 13, true, false, false, false, '["/images/tabs/tour.png"]'),
('Neha Gupta', 'Rishikesh yoga retreat was rejuvenating. Will come again.', 4, true, 14, true, false, false, false, '["/images/tabs/tour.png"]'),
('Sanjay Verma', 'Maldives honeymoon package was dreamy. Overwater villa was stunning.', 5, true, 15, true, true, false, false, '["/images/tabs/hotel.png"]'),
('Aarti Joshi', 'Dubai trip was fabulous. Hotel and flights both great deals.', 5, true, 16, false, true, true, false, '["/images/tabs/hotel.png","/images/tabs/ticket.png"]'),
('Ravi Kumar', 'Economy flight to Goa was cheapest I found. Booked in 2 mins.', 4, true, 17, false, false, true, false, '["/images/tabs/ticket.png"]'),
('Shreya Iyer', 'Tempo for family wedding trip. Clean and on time.', 5, true, 18, false, false, false, true, '["/images/tabs/car.png"]'),
('Vivek Nambiar', 'Andaman package was incredible. Hotels and activities top class.', 5, true, 19, true, true, false, false, '["/images/tabs/tour.png"]'),
('Lakshmi Venkat', 'Ooty Coorg tour - tea and coffee estates. Beautiful.', 4, true, 20, true, false, false, false, '["/images/tabs/tour.png"]'),
('Manoj Pillai', 'Business class flight deal was unbeatable. Thanks Ticket2Escape!', 5, true, 21, false, false, true, false, '["/images/tabs/ticket.png"]'),
('Deepa Nair', 'Car for Rajasthan road trip. Comfortable and reliable.', 4, true, 22, false, false, false, true, '["/images/tabs/car.png"]'),
('Suresh Reddy', 'Kerala Ayurveda resort was healing. Hotel staff very caring.', 5, true, 23, false, true, false, false, '["/images/tabs/hotel.png"]'),
('Anjali Deshmukh', 'Bali package - flights and hotel combo saved us a lot.', 5, true, 24, true, true, true, false, '["/images/tabs/tour.png","/images/tabs/ticket.png"]'),
('Rajesh Pillai', 'Darjeeling toy train and tea estate stay. Magical experience.', 4, true, 25, true, true, false, false, '["/images/tabs/tour.png","/images/tabs/hotel.png"]');

-- ============================================
-- LOWEST FLIGHTS (25) - featured
-- ============================================
INSERT INTO lowest_flights (origin, origin_code, destination, destination_code, flight_date, price, travel_type, class, sort_order, featured) VALUES
('Delhi', 'DEL', 'Mumbai', 'BOM', CURRENT_DATE + 7, 3499, 'flight', 'Economy', 1, true),
('Mumbai', 'BOM', 'Goa', 'GOI', CURRENT_DATE + 14, 2899, 'flight', 'Economy', 2, true),
('Bangalore', 'BLR', 'Kochi', 'COK', CURRENT_DATE + 10, 2599, 'flight', 'Economy', 3, true),
('Delhi', 'DEL', 'Bangalore', 'BLR', CURRENT_DATE + 5, 4299, 'flight', 'Economy', 4, true),
('Chennai', 'MAA', 'Delhi', 'DEL', CURRENT_DATE + 12, 4599, 'flight', 'Economy', 5, true),
('Mumbai', 'BOM', 'Delhi', 'DEL', CURRENT_DATE + 3, 3199, 'flight', 'Economy', 6, true),
('Kolkata', 'CCU', 'Mumbai', 'BOM', CURRENT_DATE + 8, 3899, 'flight', 'Economy', 7, true),
('Hyderabad', 'HYD', 'Goa', 'GOI', CURRENT_DATE + 15, 2999, 'flight', 'Economy', 8, true),
('Delhi', 'DEL', 'Srinagar', 'SXR', CURRENT_DATE + 20, 4999, 'flight', 'Economy', 9, true),
('Mumbai', 'BOM', 'Kochi', 'COK', CURRENT_DATE + 6, 3299, 'flight', 'Economy', 10, true),
('Bangalore', 'BLR', 'Delhi', 'DEL', CURRENT_DATE + 9, 4199, 'flight', 'Economy', 11, true),
('Delhi', 'DEL', 'Dubai', 'DXB', CURRENT_DATE + 30, 18999, 'flight', 'Economy', 12, true),
('Mumbai', 'BOM', 'Singapore', 'SIN', CURRENT_DATE + 25, 24999, 'flight', 'Economy', 13, true),
('Chennai', 'MAA', 'Dubai', 'DXB', CURRENT_DATE + 18, 16999, 'flight', 'Economy', 14, true),
('Delhi', 'DEL', 'Leh', 'IXL', CURRENT_DATE + 22, 6999, 'flight', 'Economy', 15, true),
('Mumbai', 'BOM', 'Bangalore', 'BLR', CURRENT_DATE + 4, 2799, 'flight', 'Economy', 16, true),
('Kolkata', 'CCU', 'Goa', 'GOI', CURRENT_DATE + 11, 4599, 'flight', 'Economy', 17, true),
('Delhi', 'DEL', 'Kolkata', 'CCU', CURRENT_DATE + 16, 3499, 'flight', 'Economy', 18, true),
('Bangalore', 'BLR', 'Hyderabad', 'HYD', CURRENT_DATE + 2, 2299, 'flight', 'Economy', 19, true),
('Mumbai', 'BOM', 'Jaipur', 'JAI', CURRENT_DATE + 13, 3599, 'flight', 'Economy', 20, true),
('Delhi', 'DEL', 'Chennai', 'MAA', CURRENT_DATE + 7, 4499, 'flight', 'Economy', 21, true),
('Mumbai', 'BOM', 'Maldives', 'MLE', CURRENT_DATE + 45, 29999, 'flight', 'Economy', 22, true),
('Bangalore', 'BLR', 'Goa', 'GOI', CURRENT_DATE + 5, 2699, 'flight', 'Economy', 23, true),
('Delhi', 'DEL', 'Guwahati', 'GAU', CURRENT_DATE + 19, 5299, 'flight', 'Economy', 24, true),
('Chennai', 'MAA', 'Kochi', 'COK', CURRENT_DATE + 3, 1999, 'flight', 'Economy', 25, true);

-- ============================================
-- CAR RENTALS (25) - featured
-- ============================================
INSERT INTO car_rentals (name, slug, city, vehicle_type, price, price_label, image_url, featured, sort_order) VALUES
('Sedan Delhi NCR', 'sedan-delhi-ncr', 'Delhi', 'Sedan', 1499, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', true, 1),
('SUV Manali', 'suv-manali', 'Manali', 'SUV', 2499, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', true, 2),
('Tempo Traveller Goa', 'tempo-goa', 'Goa', 'Tempo Traveller', 4999, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', true, 3),
('Hatchback Bangalore', 'hatchback-bangalore', 'Bangalore', 'Hatchback', 999, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', true, 4),
('SUV Leh Ladakh', 'suv-leh-ladakh', 'Leh', 'SUV', 3499, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', true, 5),
('Sedan Mumbai', 'sedan-mumbai', 'Mumbai', 'Sedan', 1299, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 6),
('SUV Shimla', 'suv-shimla', 'Shimla', 'SUV', 2299, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', false, 7),
('Tempo Rishikesh', 'tempo-rishikesh', 'Rishikesh', 'Tempo Traveller', 4499, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 8),
('Sedan Jaipur', 'sedan-jaipur', 'Jaipur', 'Sedan', 1199, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 9),
('SUV Rajasthan', 'suv-rajasthan', 'Udaipur', 'SUV', 2799, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', false, 10),
('Bus Group Tour', 'bus-group-tour', 'Delhi', 'Bus', 8999, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 11),
('Sedan Kerala', 'sedan-kerala', 'Kochi', 'Sedan', 1099, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 12),
('SUV Ooty', 'suv-ooty', 'Ooty', 'SUV', 1999, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', false, 13),
('Tempo Darjeeling', 'tempo-darjeeling', 'Darjeeling', 'Tempo Traveller', 5299, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 14),
('Hatchback Pune', 'hatchback-pune', 'Pune', 'Hatchback', 899, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 15),
('Sedan Hyderabad', 'sedan-hyderabad', 'Hyderabad', 'Sedan', 999, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 16),
('SUV Coorg', 'suv-coorg', 'Coorg', 'SUV', 2199, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', false, 17),
('Sedan Chennai', 'sedan-chennai', 'Chennai', 'Sedan', 949, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 18),
('Tempo Andaman', 'tempo-andaman', 'Port Blair', 'Tempo Traveller', 5999, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 19),
('SUV Sikkim', 'suv-sikkim', 'Gangtok', 'SUV', 2599, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', false, 20),
('Sedan Kolkata', 'sedan-kolkata', 'Kolkata', 'Sedan', 1049, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 21),
('Hatchback Chandigarh', 'hatchback-chandigarh', 'Chandigarh', 'Hatchback', 849, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 22),
('SUV Pondicherry', 'suv-pondicherry', 'Pondicherry', 'SUV', 1799, 'per day', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400', false, 23),
('Sedan Ahmedabad', 'sedan-ahmedabad', 'Ahmedabad', 'Sedan', 949, 'per day', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', false, 24),
('Tempo Munnar', 'tempo-munnar', 'Munnar', 'Tempo Traveller', 4799, 'per day', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', false, 25);

-- ============================================
-- AUTH USERS & PROFILES (password: pass123#)
-- Admin, User, Partner - all use pass123#
-- ============================================
DO $$
DECLARE
  v_admin_id UUID := gen_random_uuid();
  v_user_id UUID := gen_random_uuid();
  v_partner_id UUID := gen_random_uuid();
  v_pw TEXT := crypt('pass123#', gen_salt('bf'));
BEGIN
  -- 1. Admin user
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES (v_admin_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@ticket2escape.com', v_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Admin User"}', NOW(), NOW());
  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
  VALUES (v_admin_id, v_admin_id, format('{"sub":"%s","email":"admin@ticket2escape.com"}', v_admin_id)::jsonb, 'email', v_admin_id::text, NOW(), NOW());

  -- 2. Regular user
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES (v_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'user@ticket2escape.com', v_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Test User"}', NOW(), NOW());
  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
  VALUES (v_user_id, v_user_id, format('{"sub":"%s","email":"user@ticket2escape.com"}', v_user_id)::jsonb, 'email', v_user_id::text, NOW(), NOW());

  -- 3. Partner user
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES (v_partner_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'partner@ticket2escape.com', v_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Partner User"}', NOW(), NOW());
  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
  VALUES (v_partner_id, v_partner_id, format('{"sub":"%s","email":"partner@ticket2escape.com"}', v_partner_id)::jsonb, 'email', v_partner_id::text, NOW(), NOW());
END $$;

-- Fix: Supabase GoTrue expects token columns as empty string, not NULL (causes "Database error querying schema" on login)
UPDATE auth.users SET confirmation_token = '' WHERE confirmation_token IS NULL;
UPDATE auth.users SET email_change = '' WHERE email_change IS NULL;
UPDATE auth.users SET email_change_token_new = '' WHERE email_change_token_new IS NULL;
UPDATE auth.users SET recovery_token = '' WHERE recovery_token IS NULL;

-- Profiles are auto-created by trigger; update roles and add phone
UPDATE public.profiles SET role = 'admin', full_name = 'Admin User', phone = '+919876543210' WHERE email = 'admin@ticket2escape.com';
UPDATE public.profiles SET role = 'user', full_name = 'Test User', phone = '+919876543211' WHERE email = 'user@ticket2escape.com';
UPDATE public.profiles SET role = 'partner', full_name = 'Partner User', user_type = 'partner', phone = '+919876543212' WHERE email = 'partner@ticket2escape.com';

-- ============================================
-- BOOKINGS (sample - user's bookings)
-- ============================================
INSERT INTO bookings (user_id, tour_id, status, start_date, end_date, adults, children)
SELECT p.id, t.id, 'confirmed', CURRENT_DATE + 14, CURRENT_DATE + 18, 2, 1
FROM profiles p
CROSS JOIN (SELECT id FROM tours WHERE slug = 'kashmir-paradise-5d' LIMIT 1) t
WHERE p.email = 'user@ticket2escape.com';

INSERT INTO bookings (user_id, tour_id, status, start_date, end_date, adults)
SELECT p.id, t.id, 'pending', CURRENT_DATE + 30, CURRENT_DATE + 33, 1
FROM profiles p
CROSS JOIN (SELECT id FROM tours WHERE slug = 'goa-beach-3n' LIMIT 1) t
WHERE p.email = 'user@ticket2escape.com';

-- ============================================
-- QUERY FORMS (sample leads)
-- ============================================
INSERT INTO query_forms (user_id, full_name, phone, email, desired_location, date_of_journey, duration_nights, adults, lead_status, source_type)
SELECT id, full_name, phone, email, 'Kashmir', CURRENT_DATE + 21, 5, 2, 'new', 'enquiry'
FROM profiles WHERE email = 'user@ticket2escape.com';

INSERT INTO query_forms (full_name, phone, email, desired_location, date_of_journey, adults, lead_status, source_type)
VALUES ('Guest Enquiry', '+919999999999', 'guest@example.com', 'Goa', CURRENT_DATE + 45, 4, 'new', 'enquiry');

-- ============================================
-- TOUR TAB DATA (overview, highlights, itinerary, inclusions, exclusions, map)
-- ============================================
UPDATE tours SET tour_type = 'Package Tour', group_size = '2-12', languages = 'English, Hindi',
  overview = 'Explore Dal Lake, Gulmarg and Pahalgam in this 5-day Kashmir package. Experience houseboats, gardens and mountain vistas.',
  highlights = '["Dal Lake houseboat stay", "Gulmarg gondola", "Pahalgam valleys", "Mughal gardens", "Accommodation & meals as per plan"]'::jsonb,
  itinerary = '[{"day":1,"title":"Arrival Srinagar","description":"Transfer to houseboat. Rest. Optional shikara ride on Dal Lake."},{"day":2,"title":"Gulmarg","description":"Full day at Gulmarg. Gondola ride (phase 1). Return to Srinagar."},{"day":3,"title":"Pahalgam","description":"Day trip to Pahalgam. Betaab Valley, Aru. Overnight Srinagar."},{"day":4,"title":"Local Srinagar","description":"Mughal gardens, local markets. Overnight houseboat."},{"day":5,"title":"Departure","description":"Check out and transfer to airport."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast & dinner", "Transfers", "Sightseeing as per itinerary"]'::jsonb,
  exclusions = '["Lunch", "Personal expenses", "Gondola phase 2", "Travel insurance"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Srinagar","lat":34.0837,"lng":74.7973},{"day":2,"label":"Gulmarg","lat":34.0484,"lng":74.3805},{"day":3,"label":"Pahalgam","lat":34.0161,"lng":75.3150}]'::jsonb
WHERE slug = 'kashmir-paradise-5d';

UPDATE tours SET tour_type = 'Package Tour', group_size = '2-8', languages = 'English, Hindi',
  overview = 'Houseboat stay and tea gardens. Backwaters of Alleppey and hills of Munnar.',
  highlights = '["Houseboat stay", "Tea estate visit", "Backwater cruise", "Meals on houseboat"]'::jsonb,
  itinerary = '[{"day":1,"title":"Cochin – Munnar","description":"Drive to Munnar. Tea plantation visit. Overnight Munnar."},{"day":2,"title":"Munnar","description":"Eravikulam, Mattupetty. Overnight Munnar."},{"day":3,"title":"Munnar – Alleppey","description":"Drive to Alleppey. Board houseboat. Overnight on houseboat."},{"day":4,"title":"Alleppey – Cochin","description":"Disembark. Drive to Cochin. Tour ends."}]'::jsonb,
  inclusions = '["Accommodation", "All meals on houseboat", "Transfers", "Sightseeing"]'::jsonb,
  exclusions = '["Lunch on road days", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Munnar","lat":10.0889,"lng":77.0595},{"day":2,"label":"Munnar","lat":10.0889,"lng":77.0595},{"day":3,"label":"Alleppey","lat":9.4981,"lng":76.3388}]'::jsonb
WHERE slug = 'kerala-backwaters-4n';

UPDATE tours SET tour_type = 'Package Tour', group_size = '2-12', languages = 'English, Hindi',
  overview = 'Hill stations and snow. Shimla and Manali with Solang Valley and Rohtang.',
  highlights = '["Shimla & Manali", "Solang Valley", "Rohtang Pass (subject to permit)", "Hotels & meals"]'::jsonb,
  itinerary = '[{"day":1,"title":"Delhi – Shimla","description":"Drive to Shimla. Check in. Mall Road. Overnight Shimla."},{"day":2,"title":"Shimla – Kufri – Shimla","description":"Kufri, Himalayan Nature Park. Overnight Shimla."},{"day":3,"title":"Shimla – Manali","description":"Drive to Manali. Check in. Local market. Overnight Manali."},{"day":4,"title":"Manali – Solang Valley","description":"Full day Solang Valley. Overnight Manali."},{"day":5,"title":"Manali – Rohtang","description":"Rohtang Pass (subject to opening). Overnight Manali."},{"day":6,"title":"Manali – Delhi","description":"Drive back to Delhi."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast & dinner", "Transfers", "Sightseeing"]'::jsonb,
  exclusions = '["Lunch", "Rohtang permit", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Shimla","lat":31.1048,"lng":77.1734},{"day":3,"label":"Manali","lat":32.2396,"lng":77.1887},{"day":4,"label":"Solang Valley","lat":32.3153,"lng":77.1571}]'::jsonb
WHERE slug = 'shimla-manali-6d';

UPDATE tours SET tour_type = 'Package Tour', group_size = '2-10', languages = 'English, Hindi',
  overview = 'Jaipur, Udaipur, Jodhpur. Forts, palaces and desert culture.',
  highlights = '["Jaipur forts", "Udaipur lakes", "Jodhpur Mehrangarh", "Accommodation & meals"]'::jsonb,
  itinerary = '[{"day":1,"title":"Jaipur","description":"Arrival. City Palace, Hawa Mahal. Overnight Jaipur."},{"day":2,"title":"Jaipur – Jodhpur","description":"Amber Fort (optional). Drive to Jodhpur. Overnight Jodhpur."},{"day":3,"title":"Jodhpur","description":"Mehrangarh Fort, Jaswant Thada. Overnight Jodhpur."},{"day":4,"title":"Jodhpur – Udaipur","description":"Drive to Udaipur. Lake Palace view. Overnight Udaipur."},{"day":5,"title":"Udaipur","description":"City Palace, boat on Lake Pichola. Overnight Udaipur."},{"day":6,"title":"Udaipur – Departure","description":"Transfer to airport/station."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast & dinner", "Transfers", "Sightseeing"]'::jsonb,
  exclusions = '["Lunch", "Monument fees", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Jaipur","lat":26.9124,"lng":75.7873},{"day":2,"label":"Jodhpur","lat":26.2389,"lng":73.0243},{"day":4,"label":"Udaipur","lat":24.5854,"lng":73.7125}]'::jsonb
WHERE slug = 'rajasthan-heritage-7d';

UPDATE tours SET tour_type = 'Package Tour', group_size = '2-8', languages = 'English, Hindi',
  overview = 'Beaches and nightlife. North Goa or South Goa stays with sightseeing.',
  highlights = '["Beach stay", "Dudhsagar option", "Old Goa churches", "Breakfast included"]'::jsonb,
  itinerary = '[{"day":1,"title":"Arrival Goa","description":"Transfer to hotel. Beach time. Overnight Goa."},{"day":2,"title":"Goa sightseeing","description":"Old Goa, churches, spice farm optional. Overnight Goa."},{"day":3,"title":"Goa free day","description":"Beach or Dudhsagar trip. Overnight Goa."},{"day":4,"title":"Departure","description":"Check out and transfer."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast", "Transfers"]'::jsonb,
  exclusions = '["Lunch & dinner", "Water sports", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Goa","lat":15.2993,"lng":74.1240}]'::jsonb
WHERE slug = 'goa-beach-3n';

UPDATE tours SET tour_type = 'Package Tour', group_size = '2-8', languages = 'English, Hindi',
  overview = COALESCE(overview, description) || ' This package includes accommodation, key sightseeing and meals as per plan.',
  highlights = COALESCE(highlights, '["Accommodation", "Meals as per plan", "Transfers", "Sightseeing"]'::jsonb),
  itinerary = CASE WHEN itinerary IS NULL OR itinerary = '[]'::jsonb THEN '[{"day":1,"title":"Day 1","description":"Arrival and check-in. Orientation and rest."},{"day":2,"title":"Day 2","description":"Main sightseeing and activities."}]'::jsonb ELSE itinerary END,
  inclusions = COALESCE(inclusions, '["Accommodation", "Breakfast", "Transfers"]'::jsonb),
  exclusions = COALESCE(exclusions, '["Lunch & dinner unless specified", "Personal expenses"]'::jsonb),
  tour_locations = CASE WHEN tour_locations IS NULL OR tour_locations = '[]'::jsonb THEN '[{"day":1,"label":"Destination","lat":28.6139,"lng":77.2090}]'::jsonb ELSE tour_locations END
WHERE slug IN ('leh-ladakh-8d','manali-adventure-4d','rishikesh-yoga-3d','munnar-tea-trail-3n','jaipur-weekend-2n','udaipur-romance-3n','andaman-islands-5n','ooty-coorg-4d','darjeeling-3n','pondicherry-2n','maldives-honeymoon-5n','dubai-extravaganza-4n','bali-escape-6n','sikkim-5d','coorg-coffee-3n','shimla-solo-2n','goa-party-2n','kashmir-honeymoon-6n','rajasthan-desert-4d','kerala-ayurveda-5n');

-- ============================================
-- DONE
-- ============================================
SELECT 'Seed complete. Login: admin@ticket2escape.com / user@ticket2escape.com / partner@ticket2escape.com | Password: pass123#' AS status;
