-- Link search_logs to auto-generated leads
-- When a logged-in user with contact info searches, a lead is auto-created

-- Add lead_id reference to search_logs for traceability
ALTER TABLE search_logs ADD COLUMN IF NOT EXISTS lead_id UUID REFERENCES query_forms(id);

-- Add source_type to query_forms to distinguish auto-generated leads from manual enquiries
ALTER TABLE query_forms ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'enquiry'
  CHECK (source_type IN ('enquiry', 'search', 'tour_enquiry', 'custom_trip'));

-- Index for source_type filtering
CREATE INDEX IF NOT EXISTS idx_query_forms_source_type ON query_forms(source_type);
CREATE INDEX IF NOT EXISTS idx_search_logs_lead_id ON search_logs(lead_id);
CREATE INDEX IF NOT EXISTS idx_search_logs_user_id ON search_logs(user_id);
