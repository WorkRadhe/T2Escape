-- Add slider_images column for configurable carousel images in testimonials
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS slider_images JSONB DEFAULT '[]';

COMMENT ON COLUMN testimonials.slider_images IS 'Array of image URLs for auto-sliding carousel in customer feedback card, e.g. ["/images/tabs/tour.png", "/images/tabs/hotel.png"]';
