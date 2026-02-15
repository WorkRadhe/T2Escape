-- Fix "Database error querying schema" when logging in
-- Run this in Supabase SQL Editor if login fails for seeded users
-- Supabase GoTrue expects token columns as empty string, not NULL

UPDATE auth.users SET confirmation_token = '' WHERE confirmation_token IS NULL;
UPDATE auth.users SET email_change = '' WHERE email_change IS NULL;
UPDATE auth.users SET email_change_token_new = '' WHERE email_change_token_new IS NULL;
UPDATE auth.users SET recovery_token = '' WHERE recovery_token IS NULL;
