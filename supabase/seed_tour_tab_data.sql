-- Seed tour detail data for all tabs (overview, highlights, itinerary, inclusions, exclusions, tour_locations)
-- Run after seed_full_test_data.sql so tours exist. Uses slugs from that seed.

UPDATE tours SET
  tour_type = 'Package Tour',
  group_size = '2-12',
  languages = 'English, Hindi',
  overview = 'Explore Dal Lake, Gulmarg and Pahalgam in this 5-day Kashmir package. Experience houseboats, gardens and mountain vistas.',
  highlights = '["Dal Lake houseboat stay", "Gulmarg gondola", "Pahalgam valleys", "Mughal gardens", "Accommodation & meals as per plan"]'::jsonb,
  itinerary = '[{"day":1,"title":"Arrival Srinagar","description":"Transfer to houseboat. Rest. Optional shikara ride on Dal Lake."},{"day":2,"title":"Gulmarg","description":"Full day at Gulmarg. Gondola ride (phase 1). Return to Srinagar."},{"day":3,"title":"Pahalgam","description":"Day trip to Pahalgam. Betaab Valley, Aru. Overnight Srinagar."},{"day":4,"title":"Local Srinagar","description":"Mughal gardens, local markets. Overnight houseboat."},{"day":5,"title":"Departure","description":"Check out and transfer to airport."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast & dinner", "Transfers", "Sightseeing as per itinerary"]'::jsonb,
  exclusions = '["Lunch", "Personal expenses", "Gondola phase 2", "Travel insurance"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Srinagar","lat":34.0837,"lng":74.7973},{"day":2,"label":"Gulmarg","lat":34.0484,"lng":74.3805},{"day":3,"label":"Pahalgam","lat":34.0161,"lng":75.3150}]'::jsonb
WHERE slug = 'kashmir-paradise-5d';

UPDATE tours SET
  tour_type = 'Package Tour',
  group_size = '2-8',
  languages = 'English, Hindi',
  overview = 'Houseboat stay and tea gardens. Backwaters of Alleppey and hills of Munnar.',
  highlights = '["Houseboat stay", "Tea estate visit", "Backwater cruise", "Meals on houseboat"]'::jsonb,
  itinerary = '[{"day":1,"title":"Cochin – Munnar","description":"Drive to Munnar. Tea plantation visit. Overnight Munnar."},{"day":2,"title":"Munnar","description":"Eravikulam, Mattupetty. Overnight Munnar."},{"day":3,"title":"Munnar – Alleppey","description":"Drive to Alleppey. Board houseboat. Overnight on houseboat."},{"day":4,"title":"Alleppey – Cochin","description":"Disembark. Drive to Cochin. Tour ends."}]'::jsonb,
  inclusions = '["Accommodation", "All meals on houseboat", "Transfers", "Sightseeing"]'::jsonb,
  exclusions = '["Lunch on road days", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Munnar","lat":10.0889,"lng":77.0595},{"day":2,"label":"Munnar","lat":10.0889,"lng":77.0595},{"day":3,"label":"Alleppey","lat":9.4981,"lng":76.3388}]'::jsonb
WHERE slug = 'kerala-backwaters-4n';

UPDATE tours SET
  tour_type = 'Package Tour',
  group_size = '2-12',
  languages = 'English, Hindi',
  overview = 'Hill stations and snow. Shimla and Manali with Solang Valley and Rohtang.',
  highlights = '["Shimla & Manali", "Solang Valley", "Rohtang Pass (subject to permit)", "Hotels & meals"]'::jsonb,
  itinerary = '[{"day":1,"title":"Delhi – Shimla","description":"Drive to Shimla. Check in. Mall Road. Overnight Shimla."},{"day":2,"title":"Shimla – Kufri – Shimla","description":"Kufri, Himalayan Nature Park. Overnight Shimla."},{"day":3,"title":"Shimla – Manali","description":"Drive to Manali. Check in. Local market. Overnight Manali."},{"day":4,"title":"Manali – Solang Valley","description":"Full day Solang Valley. Overnight Manali."},{"day":5,"title":"Manali – Rohtang","description":"Rohtang Pass (subject to opening). Overnight Manali."},{"day":6,"title":"Manali – Delhi","description":"Drive back to Delhi."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast & dinner", "Transfers", "Sightseeing"]'::jsonb,
  exclusions = '["Lunch", "Rohtang permit", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Shimla","lat":31.1048,"lng":77.1734},{"day":3,"label":"Manali","lat":32.2396,"lng":77.1887},{"day":4,"label":"Solang Valley","lat":32.3153,"lng":77.1571}]'::jsonb
WHERE slug = 'shimla-manali-6d';

UPDATE tours SET
  tour_type = 'Package Tour',
  group_size = '2-10',
  languages = 'English, Hindi',
  overview = 'Jaipur, Udaipur, Jodhpur. Forts, palaces and desert culture.',
  highlights = '["Jaipur forts", "Udaipur lakes", "Jodhpur Mehrangarh", "Accommodation & meals"]'::jsonb,
  itinerary = '[{"day":1,"title":"Jaipur","description":"Arrival. City Palace, Hawa Mahal. Overnight Jaipur."},{"day":2,"title":"Jaipur – Jodhpur","description":"Amber Fort (optional). Drive to Jodhpur. Overnight Jodhpur."},{"day":3,"title":"Jodhpur","description":"Mehrangarh Fort, Jaswant Thada. Overnight Jodhpur."},{"day":4,"title":"Jodhpur – Udaipur","description":"Drive to Udaipur. Lake Palace view. Overnight Udaipur."},{"day":5,"title":"Udaipur","description":"City Palace, boat on Lake Pichola. Overnight Udaipur."},{"day":6,"title":"Udaipur – Departure","description":"Transfer to airport/station."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast & dinner", "Transfers", "Sightseeing"]'::jsonb,
  exclusions = '["Lunch", "Monument fees", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Jaipur","lat":26.9124,"lng":75.7873},{"day":2,"label":"Jodhpur","lat":26.2389,"lng":73.0243},{"day":4,"label":"Udaipur","lat":24.5854,"lng":73.7125}]'::jsonb
WHERE slug = 'rajasthan-heritage-7d';

UPDATE tours SET
  tour_type = 'Package Tour',
  group_size = '2-8',
  languages = 'English, Hindi',
  overview = 'Beaches and nightlife. North Goa or South Goa stays with sightseeing.',
  highlights = '["Beach stay", "Dudhsagar option", "Old Goa churches", "Breakfast included"]'::jsonb,
  itinerary = '[{"day":1,"title":"Arrival Goa","description":"Transfer to hotel. Beach time. Overnight Goa."},{"day":2,"title":"Goa sightseeing","description":"Old Goa, churches, spice farm optional. Overnight Goa."},{"day":3,"title":"Goa free day","description":"Beach or Dudhsagar trip. Overnight Goa."},{"day":4,"title":"Departure","description":"Check out and transfer."}]'::jsonb,
  inclusions = '["Accommodation", "Breakfast", "Transfers"]'::jsonb,
  exclusions = '["Lunch & dinner", "Water sports", "Personal expenses"]'::jsonb,
  tour_locations = '[{"day":1,"label":"Goa","lat":15.2993,"lng":74.1240}]'::jsonb
WHERE slug = 'goa-beach-3n';

-- Remaining tours: generic 2–3 day template so all have tab data
UPDATE tours SET
  tour_type = 'Package Tour',
  group_size = '2-8',
  languages = 'English, Hindi',
  overview = COALESCE(overview, description) || ' This package includes accommodation, key sightseeing and meals as per plan.',
  highlights = COALESCE(highlights, '["Accommodation", "Meals as per plan", "Transfers", "Sightseeing"]'::jsonb),
  itinerary = CASE WHEN itinerary IS NULL OR itinerary = '[]'::jsonb THEN
    '[{"day":1,"title":"Day 1","description":"Arrival and check-in. Orientation and rest."},{"day":2,"title":"Day 2","description":"Main sightseeing and activities."}]'::jsonb
  ELSE itinerary END,
  inclusions = COALESCE(inclusions, '["Accommodation", "Breakfast", "Transfers"]'::jsonb),
  exclusions = COALESCE(exclusions, '["Lunch & dinner unless specified", "Personal expenses"]'::jsonb),
  tour_locations = CASE WHEN tour_locations IS NULL OR tour_locations = '[]'::jsonb THEN '[{"day":1,"label":"Destination","lat":28.6139,"lng":77.2090}]'::jsonb ELSE tour_locations END
WHERE slug IN (
  'leh-ladakh-8d','manali-adventure-4d','rishikesh-yoga-3d','munnar-tea-trail-3n','jaipur-weekend-2n',
  'udaipur-romance-3n','andaman-islands-5n','ooty-coorg-4d','darjeeling-3n','pondicherry-2n',
  'maldives-honeymoon-5n','dubai-extravaganza-4n','bali-escape-6n','sikkim-5d','coorg-coffee-3n',
  'shimla-solo-2n','goa-party-2n','kashmir-honeymoon-6n','rajasthan-desert-4d','kerala-ayurveda-5n'
);
