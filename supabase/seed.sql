

-- Phase 3: 30 fictional engineer profiles with two demo projects each.
insert into public.engineers (id, name, photo, specialty, neighbourhood, years_experience, short_bio, rating, review_count, verified, is_demo)
select
  'eng-' || lpad(n::text, 3, '0'),
  (array['Ayaan Maxamed','Cabdiraxmaan Cali','Hodan Yuusuf','Ibrahim Nuur','Nimco Xasan','Mahad Cabdi','Sahra Warsame','Yasir Ismaaciil','Fartuun Cabdi','Maxamed Barre','Abdiqani Xasan','Maryan Axmed','Khaalid Maxamed','Deeqa Nuur','Siciid Cabdi','Ruqiya Warsame','Yoonis Cali','Asha Ismaaciil','Najax Yuusuf','Mustafe Barre','Hibo Maxamed','Ismaaciil Cabdi','Samira Xasan','Cumar Nuur','Fadumo Cali','Aadan Warsame','Khadra Nuur','Bashiir Yuusuf','Leyla Cabdi','Hamza Maxamed'])[n],
  '/images/engineer-placeholder.svg',
  (array['structural','civil','architectural','electrical','water_plumbing'])[((n - 1) % 5) + 1],
  (array['Jigjiga Yar','Shacabka','26 June','Ahmed Dhagah','Ibrahim Koodbuur','New Hargeisa'])[((n - 1) % 6) + 1],
  5 + ((n * 7) % 16),
  'Fictional demo engineer profile for testing HOVA search, ranking, and project follow-ups.',
  (4.1 + ((n * 3) % 9) / 10)::numeric(2,1),
  8 + ((n * 13) % 46), n % 6 <> 0, true
from generate_series(1, 30) as series(n)
on conflict (id) do nothing;

insert into public.engineer_projects (id, engineer_id, title, type, description, year, location, images)
select
  'eng-' || lpad(n::text, 3, '0') || '-p' || project_no,
  'eng-' || lpad(n::text, 3, '0'),
  'Fictional demo project ' || lpad(n::text, 2, '0') || '-' || project_no,
  case when n % 5 = 0 then 'water_plumbing' when n % 2 = 0 then 'commercial' else 'residential' end,
  'Fictional demo engineering project for testing HOVA project galleries.',
  2022 + project_no,
  (array['Jigjiga Yar','Shacabka','26 June','Ahmed Dhagah','Ibrahim Koodbuur','New Hargeisa'])[((n - 1) % 6) + 1],
  array['/images/property-placeholder.svg']
from generate_series(1, 30) as engineers(n)
cross join generate_series(1, 2) as projects(project_no)
on conflict (id) do nothing;
