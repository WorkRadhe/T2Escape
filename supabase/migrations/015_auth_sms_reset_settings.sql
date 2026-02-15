-- Auth: Reset by SMS placeholder – configurable via app_settings and Admin panel
INSERT INTO app_settings (key, value, category, is_secret, description) VALUES
('reset_by_sms_enabled', 'false', 'auth', false, 'Enable Reset by SMS (placeholder endpoint)'),
('reset_by_sms_webhook_url', '""', 'auth', false, 'Webhook or gateway URL for SMS reset (optional)')
ON CONFLICT (key) DO NOTHING;
