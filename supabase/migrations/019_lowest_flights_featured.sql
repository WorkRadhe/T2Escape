-- Add featured flag to lowest_flights; only featured items are displayed
ALTER TABLE lowest_flights ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_lowest_flights_featured ON lowest_flights(featured);

-- Mark existing seed rows as featured so they display
UPDATE lowest_flights SET featured = true WHERE featured IS NULL OR featured = false;
