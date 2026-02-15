-- Search logs table for tracking searches (leads/ads analysis)
CREATE TABLE IF NOT EXISTS search_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_uuid TEXT,
    user_id UUID REFERENCES profiles(id),
    search_query TEXT,
    destination TEXT,
    travel_date DATE,
    guests INT,
    min_price DECIMAL(10,2),
    max_price DECIMAL(10,2),
    results_count INT DEFAULT 0,
    source TEXT DEFAULT 'homepage', -- homepage, search_page, etc.
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for analytics queries
CREATE INDEX idx_search_logs_created ON search_logs(created_at DESC);
CREATE INDEX idx_search_logs_destination ON search_logs(destination);
CREATE INDEX idx_search_logs_query ON search_logs(search_query);

-- RLS
ALTER TABLE search_logs ENABLE ROW LEVEL SECURITY;

-- Admin full access
CREATE POLICY "Admin full access on search_logs"
ON search_logs FOR ALL
USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- Anyone can insert (public search tracking)
CREATE POLICY "Anyone can insert search_logs"
ON search_logs FOR INSERT
WITH CHECK (true);
