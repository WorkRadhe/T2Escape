-- Add image_url to hotels for dummy/hero images (Unsplash)
ALTER TABLE hotels ADD COLUMN IF NOT EXISTS image_url TEXT;
