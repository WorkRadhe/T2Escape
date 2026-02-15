-- Add tab flags to testimonials: tour, hotel, ticket, car
-- Testimonials with a flag true are shown in that tab's "Customers Say" section

-- Ensure slider_images exists (from 017) in case migrations run out of order
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS slider_images JSONB DEFAULT '[]';

ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS tour BOOLEAN DEFAULT true;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS hotel BOOLEAN DEFAULT false;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS ticket BOOLEAN DEFAULT false;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS car BOOLEAN DEFAULT false;

-- Index for filtering
CREATE INDEX IF NOT EXISTS idx_testimonials_tour ON testimonials(tour) WHERE tour = true;
CREATE INDEX IF NOT EXISTS idx_testimonials_hotel ON testimonials(hotel) WHERE hotel = true;
CREATE INDEX IF NOT EXISTS idx_testimonials_ticket ON testimonials(ticket) WHERE ticket = true;
CREATE INDEX IF NOT EXISTS idx_testimonials_car ON testimonials(car) WHERE car = true;

-- Dummy data for testing: mix of testimonials across tabs
-- First ensure we have variety; clear old seed and insert with flags
DELETE FROM testimonials WHERE name IN ('Priya S.', 'Rahul M.', 'Anita K.', 'Vikram D.', 'Sneha R.');

INSERT INTO testimonials (name, text, rating, is_active, sort_order, tour, hotel, ticket, car, slider_images) VALUES
-- Tour testimonials
('Priya S.', 'Amazing experience! The Manali trip was well organized. Highly recommend Ticket2Escape for hassle-free travel.', 5, true, 1, true, false, false, false, '["/images/tabs/tour.png"]'),
('Rahul M.', 'Best travel package we have ever booked. Kerala backwaters were magical. Will definitely book again.', 5, true, 2, true, false, false, false, '["/images/tabs/tour.png"]'),
('Anita K.', 'Great service and value for money. The team was very helpful in customizing our Rajasthan tour.', 4, true, 3, true, true, false, false, '["/images/tabs/tour.png", "/images/tabs/hotel.png"]'),
-- Hotel testimonials
('Vikram D.', 'Smooth booking process and excellent support. Our hotel in Kashmir exceeded expectations. Five stars!', 5, true, 4, false, true, false, false, '["/images/tabs/hotel.png"]'),
('Sneha R.', 'Loved our Goa resort. Everything was as promised. Ticket2Escape made our stay memorable.', 4, true, 5, false, true, false, false, '["/images/tabs/hotel.png"]'),
('Meera P.', 'Best hotel deals! Got a great 4-star in Shimla at unbeatable price. Will book again.', 5, true, 6, false, true, false, false, '["/images/tabs/hotel.png"]'),
-- Ticket testimonials
('Arjun K.', 'Flight booking was seamless. Got the lowest fare from Delhi to Mumbai. Highly recommend!', 5, true, 7, false, false, true, false, '["/images/tabs/ticket.png"]'),
('Kavya N.', 'Train tickets booked in seconds. No hassle, best prices. Ticket2Escape is my go-to for travel.', 4, true, 8, false, false, true, false, '["/images/tabs/ticket.png"]'),
('Rohan S.', 'Amazing flight deals! Saved 30% on our family trip. Customer support was top notch.', 5, true, 9, true, false, true, false, '["/images/tabs/ticket.png", "/images/tabs/tour.png"]'),
-- Car testimonials
('Divya M.', 'Car rental was smooth. SUV for Manali trip was perfect. Clean vehicle, on-time delivery.', 5, true, 10, false, false, false, true, '["/images/tabs/car.png"]'),
('Aditya R.', 'Best tempo traveller deal for our group. Driver was professional. Will rent again for Goa!', 4, true, 11, false, false, false, true, '["/images/tabs/car.png"]'),
('Pooja T.', 'Sedan rental in Delhi was hassle-free. Great rates and prompt pickup. Five stars!', 5, true, 12, false, false, false, true, '["/images/tabs/car.png"]')
;
