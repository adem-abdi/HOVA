-- HOVA Phase 2 demo catalog expansion.
-- Adds 25 fictional sale properties and 25 fictional office listings.
-- Existing rows and tables are preserved. Re-running is safe because IDs are stable.

insert into public.properties (
  id, title, description, neighbourhood, address_note, latitude, longitude,
  price_usd, listing_type, bedrooms, bathrooms, size_sqm, furnished, parking,
  water_reliability, property_type, images, available_from, status,
  verification_status, is_demo, created_at
)
select
  'hova-sale-' || lpad(n::text, 3, '0'),
  case when n % 2 = 0 then 'Fictional apartment for sale ' || lpad(n::text, 2, '0') else 'Fictional house for sale ' || lpad(n::text, 2, '0') end,
  'Fictional demo sale listing for testing HOVA search and viewing requests.',
  (array['Jigjiga Yar','Shacabka','26 June','Ahmed Dhagah','Ibrahim Koodbuur','New Hargeisa'])[((n - 1) % 6) + 1],
  'Approximate area; exact directions shared by staff after contact.',
  9.610 + (n * 0.001), 44.110 + (n * 0.001),
  42000 + (n * 4500), 'sale',
  case when n % 2 = 0 then 2 else 3 end,
  case when n % 3 = 0 then 2 else 1 end,
  105 + (n * 6), n % 3 = 0, true, 'reliable',
  case when n % 2 = 0 then 'apartment' else 'house' end,
  array['/images/property-placeholder.svg'], '2027-01-01'::date, 'available',
  'verified', true, now()
from generate_series(1, 25) as series(n)
on conflict (id) do nothing;

insert into public.properties (
  id, title, description, neighbourhood, address_note, latitude, longitude,
  price_usd, listing_type, bedrooms, bathrooms, size_sqm, furnished, parking,
  water_reliability, property_type, images, available_from, status,
  verification_status, is_demo, created_at
)
select
  'hova-office-' || lpad(n::text, 3, '0'),
  'Fictional office workspace ' || lpad(n::text, 2, '0'),
  'Fictional demo office listing for testing square-metre search and viewing requests.',
  (array['Jigjiga Yar','Shacabka','26 June','Ahmed Dhagah','Ibrahim Koodbuur','New Hargeisa'])[((n - 1) % 6) + 1],
  'Approximate area; exact directions shared by staff after contact.',
  9.650 + (n * 0.001), 44.150 + (n * 0.001),
  450 + (n * 35), 'rent', 0, 1 + (n % 2),
  40 + (n * 8), false, n % 4 <> 0, case when n % 5 = 0 then 'intermittent' else 'reliable' end,
  'office', array['/images/property-placeholder.svg'], '2027-01-01'::date, 'available',
  case when n % 7 = 0 then 'unverified' else 'verified' end, true, now()
from generate_series(1, 25) as series(n)
on conflict (id) do nothing;
