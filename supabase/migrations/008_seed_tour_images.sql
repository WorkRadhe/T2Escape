-- Migration 008: Seed tour_images for every image in the Images/tours/ folders
-- Each tour gets its hero image registered in tour_images as well,
-- so the gallery component can show all images from one table.
--
-- NOTE: Run this AFTER uploading the organised images to Supabase Storage
-- bucket "site-images" with the folder structure:
--   tours/<tour-folder>/hero.jpg
--
-- These INSERT statements use the tour slug to find the tour_id.

-- Kashmir 4N5D
INSERT INTO tour_images (tour_id, image_url, caption, sort_order)
SELECT t.id,
       'https://xkxtofkqxhvybwlcyggr.supabase.co/storage/v1/object/public/site-images/tours/kashmir-tour-package-4n5d/hero.jpg',
       'Kashmir - Dal Lake & Shikara',
       1
FROM tours t WHERE t.slug = 'kashmir-tour-package-4nights-5days'
ON CONFLICT DO NOTHING;

-- Kerala 4N5D
INSERT INTO tour_images (tour_id, image_url, caption, sort_order)
SELECT t.id,
       'https://xkxtofkqxhvybwlcyggr.supabase.co/storage/v1/object/public/site-images/tours/kerala-tour-package-4n5d/hero.jpg',
       'Kerala - Backwaters',
       1
FROM tours t WHERE t.slug = 'kerala-tour-package-4nights-5days'
ON CONFLICT DO NOTHING;

-- Shimla & Manali 5N6D
INSERT INTO tour_images (tour_id, image_url, caption, sort_order)
SELECT t.id,
       'https://xkxtofkqxhvybwlcyggr.supabase.co/storage/v1/object/public/site-images/tours/shimla-manali-tour-package-5n6d/hero.jpg',
       'Shimla - Mall Road & Mountains',
       1
FROM tours t WHERE t.slug = 'shimla-manali-tour-package'
ON CONFLICT DO NOTHING;

-- Rajasthan 5N6D
INSERT INTO tour_images (tour_id, image_url, caption, sort_order)
SELECT t.id,
       'https://xkxtofkqxhvybwlcyggr.supabase.co/storage/v1/object/public/site-images/tours/rajasthan-tour-package-5n6d/hero.png',
       'Rajasthan - Hawa Mahal',
       1
FROM tours t WHERE t.slug = 'rajasthan-tour-package-5nights-6days'
ON CONFLICT DO NOTHING;

-- Kullu-Manali Volvo tour (mapped to shimla-manali slug)
INSERT INTO tour_images (tour_id, image_url, caption, sort_order)
SELECT t.id,
       'https://xkxtofkqxhvybwlcyggr.supabase.co/storage/v1/object/public/site-images/tours/kullu-manali-volvo-tour-package/hero.jpg',
       'Manali - Solang Valley',
       2
FROM tours t WHERE t.slug = 'shimla-manali-tour-package'
ON CONFLICT DO NOTHING;
