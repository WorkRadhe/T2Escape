-- Fix 404 Unsplash image URLs (replaced with working alternatives)
-- Run this if you already have data with the old URLs.

-- Broken: photo-1580619305218 (Kerala) -> working: photo-1582719478250 (Kerala backwater)
UPDATE destinations SET image_url = 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
WHERE image_url = 'https://images.unsplash.com/photo-1580619305218-8423a7ef79b3?w=800';

UPDATE tours SET image_url = 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
WHERE image_url = 'https://images.unsplash.com/photo-1580619305218-8423a7ef79b3?w=800';

UPDATE hotels SET image_url = 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
WHERE image_url = 'https://images.unsplash.com/photo-1580619305218-8423a7ef79b3?w=800';

-- Broken: photo-1524498250073 (India/hills) -> working: photo-1506905925346 (mountains)
UPDATE destinations SET image_url = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
WHERE image_url = 'https://images.unsplash.com/photo-1524498250073-39f4c30362d7?w=800';

UPDATE tours SET image_url = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
WHERE image_url = 'https://images.unsplash.com/photo-1524498250073-39f4c30362d7?w=800';

UPDATE tour_images SET image_url = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
WHERE image_url = 'https://images.unsplash.com/photo-1524498250073-39f4c30362d7?w=800';
