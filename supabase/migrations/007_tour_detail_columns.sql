-- Migration 007: Tour detail page columns + interaction tracking
-- All new columns are nullable so existing tours continue to work.

-- ============================================
-- TOURS: new detail columns
-- ============================================

ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_label TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS tour_locations JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS tour_type TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS group_size TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS languages TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS overview TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS highlights JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS itinerary JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS inclusions JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS exclusions JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS google_rating DECIMAL(3, 2);
ALTER TABLE tours ADD COLUMN IF NOT EXISTS google_rating_count INT;

-- ============================================
-- TOUR INTERACTIONS (like / share tracking)
-- Schema is created now; write logic deferred.
-- ============================================

CREATE TABLE IF NOT EXISTS tour_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tour_id UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
    visitor_id UUID REFERENCES visitors(id),
    user_id UUID REFERENCES profiles(id),
    interaction_type TEXT NOT NULL CHECK (interaction_type IN ('like', 'share')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tour_interactions_tour_id ON tour_interactions(tour_id);
CREATE INDEX IF NOT EXISTS idx_tour_interactions_type ON tour_interactions(interaction_type);

-- Enable RLS
ALTER TABLE tour_interactions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'tour_interactions'
          AND policyname = 'Public read tour_interactions'
    ) THEN
        CREATE POLICY "Public read tour_interactions"
        ON tour_interactions FOR SELECT USING (true);
    END IF;
END$$;

-- ============================================
-- REVIEWS: add name/email for anonymous reviews
-- ============================================

ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reviewer_name TEXT;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reviewer_email TEXT;
