-- Seed data for Ticket2Escape

-- ============================================
-- LEAD SCORING RULES
-- ============================================

INSERT INTO lead_scoring_rules (event_type, points, description, is_active) VALUES
('query_submitted', 30, 'User submitted a query form', true),
('tour_viewed', 5, 'User viewed a tour detail page', true),
('search_performed', 3, 'User performed a search', true),
('repeat_visit_same_week', 8, 'User visited again within same week', true),
('high_value_destination_viewed', 5, 'User viewed a high-value destination', true);

-- ============================================
-- GEO ZONES
-- ============================================

INSERT INTO geo_zones (zone_name, tier, cities, states, priority, ad_bid_modifier, is_active) VALUES
('Metro Tier 1', 1, '["Delhi", "Mumbai", "Bangalore", "Hyderabad"]'::jsonb, '["Delhi", "Maharashtra", "Karnataka", "Telangana"]'::jsonb, 1, 1.5, true),
('Urban Tier 2', 2, '["Pune", "Chennai", "Kolkata", "Ahmedabad"]'::jsonb, '["Maharashtra", "Tamil Nadu", "West Bengal", "Gujarat"]'::jsonb, 2, 1.2, true),
('Emerging Tier 3', 3, '["Jaipur", "Lucknow", "Indore", "Chandigarh"]'::jsonb, '["Rajasthan", "Uttar Pradesh", "Madhya Pradesh", "Punjab"]'::jsonb, 3, 1.0, true);

-- ============================================
-- APP SETTINGS (All configurable via admin)
-- ============================================

INSERT INTO app_settings (key, value, category, is_secret, description) VALUES
-- General
('site_name', '"Ticket2Escape"', 'general', false, 'Website name'),
('site_tagline', '"Your Travel Navigator"', 'general', false, 'Site tagline'),
('contact_email', '"ticket2escape@gmail.com"', 'general', false, 'Primary contact email'),
('contact_phone', '"+91 88866 91008"', 'general', false, 'Primary phone number'),
('whatsapp_number', '"+918886691008"', 'general', false, 'WhatsApp number for click-to-chat'),
('whatsapp_message', '"Hello, I need help with my travel plan."', 'general', false, 'Default WhatsApp message'),
('address', '""', 'general', false, 'Office address'),
('gst_number', '""', 'general', false, 'GST registration number'),
-- Social
('facebook_url', '"https://facebook.com/ticket2escape"', 'social', false, 'Facebook page URL'),
('instagram_url', '"https://instagram.com/ticket_2_escape"', 'social', false, 'Instagram profile URL'),
('linkedin_url', '"https://linkedin.com/in/ticket2escape"', 'social', false, 'LinkedIn profile URL'),
('twitter_url', '""', 'social', false, 'Twitter/X profile URL'),
('youtube_url', '""', 'social', false, 'YouTube channel URL'),
-- Auth (placeholders - admin fills in)
('google_client_id', '""', 'auth', true, 'Google OAuth Client ID'),
('google_client_secret', '""', 'auth', true, 'Google OAuth Client Secret'),
('facebook_app_id', '""', 'auth', true, 'Facebook App ID'),
('facebook_app_secret', '""', 'auth', true, 'Facebook App Secret'),
('twitter_api_key', '""', 'auth', true, 'Twitter/X API Key'),
('twitter_api_secret', '""', 'auth', true, 'Twitter/X API Secret'),
-- Email
('email_provider', '"resend"', 'email', false, 'Email provider: resend, smtp, sendgrid'),
('resend_api_key', '""', 'email', true, 'Resend API key'),
('smtp_host', '"smtp.gmail.com"', 'email', false, 'SMTP host'),
('smtp_port', '587', 'email', false, 'SMTP port'),
('smtp_username', '""', 'email', true, 'SMTP username'),
('smtp_password', '""', 'email', true, 'SMTP password'),
('smtp_from_email', '"noreply@ticket2escape.com"', 'email', false, 'From email address'),
('smtp_from_name', '"Ticket2Escape"', 'email', false, 'From name'),
-- APIs
('geolocation_provider', '"ip-api"', 'apis', false, 'Geolocation: ip-api or ipinfo'),
('ipinfo_token', '""', 'apis', true, 'ipinfo.io API token'),
-- Google Ads
('google_ads_customer_id', '""', 'integrations', true, 'Google Ads Customer ID'),
('google_ads_developer_token', '""', 'integrations', true, 'Developer Token'),
('google_ads_refresh_token', '""', 'integrations', true, 'OAuth Refresh Token'),
('google_ads_auto_sync', 'false', 'integrations', false, 'Enable auto sync'),
('google_ads_sync_frequency', '24', 'integrations', false, 'Sync frequency in hours'),
-- Tracking
('ga4_measurement_id', '""', 'tracking', false, 'Google Analytics 4 ID'),
('enable_visitor_tracking', 'true', 'tracking', false, 'Enable visitor tracking'),
('session_timeout_minutes', '30', 'tracking', false, 'Session timeout'),
-- Feature flags
('enable_social_login', 'true', 'features', false, 'Show social login'),
('enable_google_login', 'true', 'features', false, 'Enable Google login'),
('enable_facebook_login', 'false', 'features', false, 'Enable Facebook login'),
('enable_twitter_login', 'false', 'features', false, 'Enable Twitter login'),
('enable_partner_signup', 'true', 'features', false, 'Allow partner registration'),
('enable_reviews', 'true', 'features', false, 'Show reviews'),
('enable_blog', 'true', 'features', false, 'Show blog'),
('maintenance_mode', 'false', 'features', false, 'Maintenance mode');

-- ============================================
-- DESTINATIONS (Sample data)
-- ============================================

INSERT INTO destinations (name, slug, description, sort_order) VALUES
('India', 'india', 'Domestic destinations in India', 1),
('Andaman Nicobar', 'andaman-nicobar', 'Island paradise', 2),
('Goa', 'goa', 'Beaches and culture', 3),
('Himachal', 'himachal', 'Mountains and adventure', 4),
('Kashmir', 'kashmir', 'Paradise on earth', 5),
('Kerala', 'kerala', 'God''s own country', 6),
('Karnataka', 'karnataka', 'Heritage and nature', 7),
('Rajasthan', 'rajasthan', 'Desert and palaces', 8),
('Leh & Ladakh', 'leh-ladakh', 'High altitude adventure', 9),
('Maldives', 'maldives', 'International - Island resort', 10),
('UAE', 'uae', 'International - Dubai and Emirates', 11);

-- ============================================
-- TOUR CATEGORIES
-- ============================================

INSERT INTO tour_categories (name, slug, sort_order) VALUES
('Big Discount', 'big-discount', 1),
('Honeymoon', 'honeymoon', 2),
('Family', 'family', 3),
('Pocket Friendly', 'pocket-friendly', 4),
('Short Trips', 'short-trips', 5),
('Temple Tours', 'temple-tours', 6),
('Group Tour', 'group-tour', 7);
