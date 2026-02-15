-- Configuration and Tracking Tables

-- ============================================
-- APP SETTINGS (Config table)
-- ============================================

CREATE TABLE app_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    category TEXT NOT NULL,
    is_secret BOOLEAN DEFAULT false,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings audit log
CREATE TABLE app_settings_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key TEXT NOT NULL,
    old_value JSONB,
    new_value JSONB,
    changed_by UUID REFERENCES profiles(id),
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CONFIG TABLES
-- ============================================

CREATE TABLE lead_scoring_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT UNIQUE NOT NULL,
    points INT NOT NULL DEFAULT 0,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE geo_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_name TEXT NOT NULL,
    tier INT DEFAULT 1,
    cities JSONB DEFAULT '[]',
    states JSONB DEFAULT '[]',
    priority INT DEFAULT 1,
    ad_bid_modifier DECIMAL(5, 2) DEFAULT 1.0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE integration_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    integration_name TEXT UNIQUE NOT NULL,
    config JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    last_synced_at TIMESTAMPTZ,
    sync_frequency_hours INT DEFAULT 24,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE segment_definitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    criteria JSONB NOT NULL DEFAULT '{}',
    auto_export BOOLEAN DEFAULT false,
    export_format TEXT DEFAULT 'csv',
    last_exported_at TIMESTAMPTZ,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notification_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_name TEXT NOT NULL,
    condition JSONB NOT NULL DEFAULT '{}',
    action TEXT NOT NULL,
    recipients JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TRACKING TABLES
-- ============================================

CREATE TABLE visitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_uuid TEXT UNIQUE NOT NULL,
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    country TEXT,
    region TEXT,
    city TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    user_id UUID REFERENCES profiles(id)
);

CREATE TABLE visitor_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id UUID NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    pages_viewed INT DEFAULT 0,
    searches_performed INT DEFAULT 0,
    tours_viewed JSONB DEFAULT '[]',
    destination_interests JSONB DEFAULT '[]',
    category_interests JSONB DEFAULT '[]',
    referrer TEXT,
    device_type TEXT
);

-- ============================================
-- QUERY FORMS (Leads)
-- ============================================

CREATE TABLE query_forms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id UUID REFERENCES visitors(id),
    user_id UUID REFERENCES profiles(id),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    desired_location TEXT,
    date_of_journey DATE,
    duration_nights INT,
    adults INT DEFAULT 1,
    children_above_12 INT DEFAULT 0,
    children_5_to_12 INT DEFAULT 0,
    hotel_category TEXT,
    meal_plan TEXT,
    services_required JSONB DEFAULT '[]',
    -- Lead enrichment
    lead_score INT DEFAULT 0,
    geo_country TEXT,
    geo_region TEXT,
    geo_city TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    lead_status TEXT DEFAULT 'new' CHECK (lead_status IN ('new', 'contacted', 'qualified', 'converted')),
    google_ads_exported_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_visitors_visitor_uuid ON visitors(visitor_uuid);
CREATE INDEX idx_visitors_user_id ON visitors(user_id);
CREATE INDEX idx_visitor_sessions_visitor_id ON visitor_sessions(visitor_id);
CREATE INDEX idx_query_forms_created_at ON query_forms(created_at);
CREATE INDEX idx_query_forms_lead_status ON query_forms(lead_status);
CREATE INDEX idx_app_settings_category ON app_settings(category);
