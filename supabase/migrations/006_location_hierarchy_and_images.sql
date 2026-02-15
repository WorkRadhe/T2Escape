-- Location hierarchy and destination images for Ticket2Escape
-- Run this after the initial schema and seed data migrations.

-- ============================================
-- DESTINATIONS: LOCATION TYPE & CODE
-- ============================================

-- Add a location_type to classify rows as country / state / city / region
ALTER TABLE destinations
ADD COLUMN IF NOT EXISTS location_type TEXT
    DEFAULT 'region'
    CHECK (location_type IN ('country', 'state', 'city', 'region'));

-- Add a short, canonical code for each destination (for consistent linking)
ALTER TABLE destinations
ADD COLUMN IF NOT EXISTS code TEXT;

-- Make code unique when present
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'destinations_code_key'
    ) THEN
        ALTER TABLE destinations
        ADD CONSTRAINT destinations_code_key UNIQUE (code);
    END IF;
END$$;

-- Seed / normalize codes and location types for existing sample destinations
-- Countries
UPDATE destinations
SET location_type = 'country',
    code = 'IN'
WHERE slug = 'india';

UPDATE destinations
SET location_type = 'country',
    code = 'MV'
WHERE slug = 'maldives';

UPDATE destinations
SET location_type = 'country',
    code = 'AE'
WHERE slug = 'uae';

-- States / regions within India
UPDATE destinations
SET location_type = 'state',
    code = 'IN-AN'
WHERE slug = 'andaman-nicobar';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-GA'
WHERE slug = 'goa';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-HP'
WHERE slug = 'himachal';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-JK'
WHERE slug = 'kashmir';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-KL'
WHERE slug = 'kerala';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-KA'
WHERE slug = 'karnataka';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-RJ'
WHERE slug = 'rajasthan';

UPDATE destinations
SET location_type = 'state',
    code = 'IN-LA'
WHERE slug = 'leh-ladakh';

-- Set parent_id for Indian states to point to India, if India exists
DO $$
DECLARE
    v_india_id UUID;
BEGIN
    SELECT id INTO v_india_id
    FROM destinations
    WHERE slug = 'india'
    LIMIT 1;

    IF v_india_id IS NOT NULL THEN
        UPDATE destinations
        SET parent_id = v_india_id
        WHERE slug IN (
            'andaman-nicobar',
            'goa',
            'himachal',
            'kashmir',
            'kerala',
            'karnataka',
            'rajasthan',
            'leh-ladakh'
        )
        AND parent_id IS NULL;
    END IF;
END$$;

-- ============================================
-- DESTINATION IMAGES (GALLERY)
-- ============================================

CREATE TABLE IF NOT EXISTS destination_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    image_path TEXT NOT NULL, -- e.g. in/rj/jaipur/hero.jpg in Supabase Storage
    caption TEXT,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and allow public read for destination_images (similar to tour_images)
ALTER TABLE destination_images ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_policies
        WHERE tablename = 'destination_images'
          AND policyname = 'Public read destination_images'
    ) THEN
        CREATE POLICY "Public read destination_images"
        ON destination_images
        FOR SELECT
        USING (true);
    END IF;
END$$;

