-- Sample tour packages for testing

INSERT INTO tours (name, slug, short_description, description, price, nights, days, destination_id, featured, sort_order)
SELECT
  'Kashmir Tour Package – 4Nights 5Days',
  'kashmir-tour-package-4nights-5days',
  'Explore the paradise on earth',
  'Discover the beauty of Srinagar, Gulmarg and Pahalgam in this 5-day Kashmir package.',
  14800,
  4,
  5,
  d.id,
  true,
  1
FROM destinations d WHERE d.slug = 'kashmir' LIMIT 1;

INSERT INTO tours (name, slug, short_description, description, price, nights, days, destination_id, featured, sort_order)
SELECT
  'Kerala Tour Package – 4Nights 5Days',
  'kerala-tour-package-4nights-5days',
  'God''s own country awaits',
  'Experience backwaters, hills and beaches of Kerala.',
  12500,
  4,
  5,
  d.id,
  true,
  2
FROM destinations d WHERE d.slug = 'kerala' LIMIT 1;

INSERT INTO tours (name, slug, short_description, description, price, nights, days, destination_id, featured, sort_order)
SELECT
  'Shimla & Manali Tour Package – 5Nights 6Days',
  'shimla-manali-tour-package',
  'Mountains and valleys',
  'Explore the hill stations of Himachal Pradesh.',
  11000,
  5,
  6,
  d.id,
  true,
  3
FROM destinations d WHERE d.slug = 'himachal' LIMIT 1;

INSERT INTO tours (name, slug, short_description, description, price, nights, days, destination_id, featured, sort_order)
SELECT
  'Rajasthan Tour Package – 5Nights 6Days',
  'rajasthan-tour-package-5nights-6days',
  'Palaces and desert',
  'Jaipur, Udaipur and the Thar desert.',
  16100,
  5,
  6,
  d.id,
  false,
  4
FROM destinations d WHERE d.slug = 'rajasthan' LIMIT 1;
