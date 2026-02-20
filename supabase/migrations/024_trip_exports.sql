-- Create trip_exports table for tracking user exports and shares
CREATE TABLE IF NOT EXISTS trip_exports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    export_type TEXT NOT NULL CHECK (export_type IN ('pdf', 'email', 'whatsapp', 'telegram', 'link')),
    tour_id UUID REFERENCES tours(id),
    destination_id UUID REFERENCES destinations(id),
    trip_config JSONB NOT NULL,
    shared_token VARCHAR(32) UNIQUE,
    export_data BYTEA,
    shared_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_trip_exports_user_id ON trip_exports(user_id);
CREATE INDEX IF NOT EXISTS idx_trip_exports_shared_token ON trip_exports(shared_token);
CREATE INDEX IF NOT EXISTS idx_trip_exports_tour_id ON trip_exports(tour_id);
CREATE INDEX IF NOT EXISTS idx_trip_exports_created_at ON trip_exports(created_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE trip_exports ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only view their own exports
CREATE POLICY trip_exports_user_read
    ON trip_exports
    FOR SELECT
    USING (auth.uid() = user_id);

-- RLS Policy: Users can only insert their own exports
CREATE POLICY trip_exports_user_create
    ON trip_exports
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only update their own exports
CREATE POLICY trip_exports_user_update
    ON trip_exports
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only delete their own exports
CREATE POLICY trip_exports_user_delete
    ON trip_exports
    FOR DELETE
    USING (auth.uid() = user_id);

-- Disable RLS for public shared trips access via shared_token (will be handled by a public function)
CREATE OR REPLACE FUNCTION get_shared_trip_public(token VARCHAR)
RETURNS SETOF trip_exports AS $$
    SELECT * FROM trip_exports
    WHERE shared_token = token
    AND (expires_at IS NULL OR expires_at > NOW())
    LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Grant execute permission to anon role for public access
GRANT EXECUTE ON FUNCTION get_shared_trip_public(VARCHAR) TO anon;
