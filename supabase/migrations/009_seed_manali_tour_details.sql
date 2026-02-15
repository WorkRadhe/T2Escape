-- Migration 009: Seed the Shimla-Manali tour with full structured detail data
-- This serves as a reference example for all other tours.

UPDATE tours
SET
  location_label = 'Manali, Himachal Pradesh, India',
  tour_type = 'Daily Tour',
  group_size = 'Unlimited',
  languages = 'English, Hindi',
  overview = 'Manali is a township of Himachal with breathtaking scenic meadows. The 5Nights & 6Days Manali Volvo tour package offers spellbinding scenery, the aroma of pine trees, and freshness. You will pay visits to many sacred shrines, monasteries, Kullu, and the famous Rohtang Pass. The Manali Volvo pocket-friendly package has much more to offer with less to ask for.',
  highlights = '[
    "2 Volvo tickets (Delhi – Manali – Delhi)",
    "03 Nights & 04 Days Stay",
    "Welcome Drink (Non-Alcoholic)",
    "Morning Tea",
    "03 Breakfast and 03 Dinner",
    "One Full day sightseeing Rohtang Pass on a Private basis (Alto)",
    "One Half day local sightseeing of Manali on a Private basis (Alto)",
    "One Full Day Sightseeing of Kullu Naggar Castle on a Private basis (Alto)",
    "Pick up & Drop From Manali Volvo bus stand",
    "Driver Allowances, Toll/Parking, Fuel Charges, and Permit Charges",
    "All hotel taxes Included"
  ]'::jsonb,
  itinerary = '[
    {
      "day": 1,
      "title": "Delhi – Manali",
      "description": "Arrive at Volvo Boarding Point, our executive will greet you there and assist you to board A/C Volvo, Delhi. It is your overnight journey to Manali. Departure Time of Volvo Bus from Delhi: 05:30pm / 6 PM / 08:30 pm. Overnight Journey In Volvo Bus From Delhi To Manali (12–14 Hours). Reach In Manali Next Day Morning Around 07:30 Am."
    },
    {
      "day": 2,
      "title": "Manali Arrival (Local Sightseeing)",
      "description": "Arrive in the morning by 8:00–9:00 am. We will pick you from the Manali Volvo bus stand. Check in to the hotel & some rest, then go for Half Day sightseeing of Local Manali including Hadimba Temple, Vashist Temple, Club House, Monasteries, etc. Evening Free for leisure. Dinner & Overnight stay at hotel."
    },
    {
      "day": 3,
      "title": "Manali – Solang Valley",
      "description": "After breakfast, full day tour of Solang Valley. The majesty of the mountains can be seen at their best. Take a sledge ride down the slopes, try your luck climbing the little hills. The magnificent views and natural beauty are a never-ending source of delight. Return to the hotel for overnight stay at Manali."
    },
    {
      "day": 4,
      "title": "Manali – Kullu (45Kms) – Manikaran (80Kms)",
      "description": "Enjoy the morning breakfast at the hotel and later get ready for an excursion to visit Manikaran. Manikaran has the World''s hottest Sulphur Spring Waters, Parvati River, and is a holy place for Hindus & Sikhs alike. Return back to Kullu town enroute visiting the Kasol valley, Rafting in the Beas River, Angora Farm, Vaishno Devi Temple & famous Kullu Shawl Industry. Drive back to Manali. Overnight stay at the Hotel in Manali."
    },
    {
      "day": 5,
      "title": "Manali – Delhi Departure",
      "description": "Morning enjoy the breakfast and check out from the hotel at 12 noon. Luggage can be kept at reception or bell desk. Afternoon enjoy at leisure or can take a stroll down the mall in Manali and enjoy shopping antiques, shawls and handicrafts. Evening catch the Volvo from Manali at 4:00 PM to proceed to Delhi. Overnight Journey."
    }
  ]'::jsonb,
  inclusions = '[
    "2 tickets for Delhi – Manali – Delhi by Volvo",
    "03 Nights & 04 Days Stay In Respective Room",
    "Welcome Drink (Non-Alcoholic) On Arrival",
    "Morning Tea",
    "03 Breakfast and 03 Dinner",
    "Complimentary Use of Hotel Recreational Facility",
    "One Full day sightseeing of Rohtang Pass on a Private basis (Alto)",
    "One Half day local sightseeing of Manali on a Private basis (Alto)",
    "One Full Day Sightseeing of Kullu Naggar Castle on a Private basis (Alto)",
    "Pick up & Drop From Manali Volvo bus stand",
    "Driver Allowances, Toll/Parking, Fuel Charges, and Permit Charges",
    "All hotel taxes Included"
  ]'::jsonb,
  exclusions = '[
    "Any Gala Dinner on Xmas or New Year Eve – Pay Directly by the Guest",
    "Any Kind of Personal Expenses or Optional Tours / Extra Meals Ordered",
    "Lunch",
    "Manikaran taxi cost is not included. Rohtang pass is closed on Tuesday.",
    "Any adventure activity – Paragliding, Snow Skating, Horse Riding, River Crossing Rafting etc. & entrance fees for any monument",
    "Anything not specifically mentioned under Prices Included",
    "Room Heater Charges",
    "Any cost arising due to roadblocks, landslides, Snowfall, Political Closure, Strike, etc.",
    "Tips, Insurance, Laundry, Phone Calls",
    "In-Vehicle, A/C will not work on Hills",
    "Any Kind of Drinks (Alcoholic, Mineral, Aerated)"
  ]'::jsonb,
  tour_locations = '[
    {"day": 1, "label": "Delhi", "lat": 28.6139, "lng": 77.2090, "map_url": "https://maps.google.com/?q=Delhi,India"},
    {"day": 2, "label": "Manali", "lat": 32.2396, "lng": 77.1887, "map_url": "https://maps.google.com/?q=Manali,Himachal+Pradesh"},
    {"day": 3, "label": "Solang Valley", "lat": 32.3153, "lng": 77.1571, "map_url": "https://maps.google.com/?q=Solang+Valley,Manali"},
    {"day": 4, "label": "Kullu", "lat": 31.9579, "lng": 77.1095, "map_url": "https://maps.google.com/?q=Kullu,Himachal+Pradesh"},
    {"day": 4, "label": "Manikaran", "lat": 32.0452, "lng": 77.3461, "map_url": "https://maps.google.com/?q=Manikaran,Himachal+Pradesh"},
    {"day": 5, "label": "Delhi (Return)", "lat": 28.6139, "lng": 77.2090, "map_url": "https://maps.google.com/?q=Delhi,India"}
  ]'::jsonb,
  google_rating = 4.5,
  google_rating_count = 85
WHERE slug = 'shimla-manali-tour-package';

-- Also seed Kashmir 4N5D with basic details
UPDATE tours
SET
  location_label = 'Srinagar, Jammu and Kashmir',
  tour_type = 'Daily Tour',
  group_size = 'Unlimited',
  languages = 'English, Hindi, Kashmiri',
  overview = 'Discover the beauty of Srinagar, Gulmarg and Pahalgam in this 5-day Kashmir package. Experience the paradise on earth with breathtaking views of Dal Lake, snow-capped mountains, and lush green valleys.',
  tour_locations = '[
    {"day": 1, "label": "Srinagar", "lat": 34.0837, "lng": 74.7973, "map_url": "https://maps.google.com/?q=Srinagar,Kashmir"},
    {"day": 2, "label": "Gulmarg", "lat": 34.0484, "lng": 74.3805, "map_url": "https://maps.google.com/?q=Gulmarg,Kashmir"},
    {"day": 3, "label": "Pahalgam", "lat": 34.0161, "lng": 75.3150, "map_url": "https://maps.google.com/?q=Pahalgam,Kashmir"},
    {"day": 4, "label": "Srinagar (Return)", "lat": 34.0837, "lng": 74.7973, "map_url": "https://maps.google.com/?q=Srinagar,Kashmir"}
  ]'::jsonb,
  google_rating = 4.7,
  google_rating_count = 120
WHERE slug = 'kashmir-tour-package-4nights-5days';

-- Kerala 4N5D
UPDATE tours
SET
  location_label = 'Kochi, Kerala, India',
  tour_type = 'Daily Tour',
  group_size = 'Unlimited',
  languages = 'English, Hindi, Malayalam',
  overview = 'Experience the backwaters, hills and beaches of Kerala. From the serene houseboats of Alleppey to the misty hills of Munnar, this package covers the best of God''s Own Country.',
  tour_locations = '[
    {"day": 1, "label": "Kochi", "lat": 9.9312, "lng": 76.2673, "map_url": "https://maps.google.com/?q=Kochi,Kerala"},
    {"day": 2, "label": "Munnar", "lat": 10.0889, "lng": 77.0595, "map_url": "https://maps.google.com/?q=Munnar,Kerala"},
    {"day": 3, "label": "Alleppey", "lat": 9.4981, "lng": 76.3388, "map_url": "https://maps.google.com/?q=Alleppey,Kerala"},
    {"day": 4, "label": "Kochi (Return)", "lat": 9.9312, "lng": 76.2673, "map_url": "https://maps.google.com/?q=Kochi,Kerala"}
  ]'::jsonb,
  google_rating = 4.6,
  google_rating_count = 95
WHERE slug = 'kerala-tour-package-4nights-5days';

-- Rajasthan 5N6D
UPDATE tours
SET
  location_label = 'Jaipur, Rajasthan, India',
  tour_type = 'Daily Tour',
  group_size = 'Unlimited',
  languages = 'English, Hindi',
  overview = 'Explore the royal palaces, desert forts and vibrant culture of Rajasthan. From the Pink City of Jaipur to the romantic lakes of Udaipur and the golden sands of the Thar Desert.',
  tour_locations = '[
    {"day": 1, "label": "Jaipur", "lat": 26.9124, "lng": 75.7873, "map_url": "https://maps.google.com/?q=Jaipur,Rajasthan"},
    {"day": 2, "label": "Jodhpur", "lat": 26.2389, "lng": 73.0243, "map_url": "https://maps.google.com/?q=Jodhpur,Rajasthan"},
    {"day": 3, "label": "Udaipur", "lat": 24.5854, "lng": 73.7125, "map_url": "https://maps.google.com/?q=Udaipur,Rajasthan"},
    {"day": 5, "label": "Jaipur (Return)", "lat": 26.9124, "lng": 75.7873, "map_url": "https://maps.google.com/?q=Jaipur,Rajasthan"}
  ]'::jsonb,
  google_rating = 4.4,
  google_rating_count = 70
WHERE slug = 'rajasthan-tour-package-5nights-6days';
