-- HOVA Phase 2: preserve existing properties while introducing rent/sale listings.
-- Run this migration once against the existing MVP database. It does not drop tables or rows.

alter table public.properties add column if not exists listing_type text;
alter table public.properties add column if not exists price_usd numeric(12,2);
alter table public.properties add column if not exists size_sqm numeric(10,2);

update public.properties
set listing_type = coalesce(listing_type, 'rent'),
    price_usd = coalesce(price_usd, monthly_rent_usd),
    property_type = case
      when lower(property_type) in ('apartment', 'flat') then 'apartment'
      when lower(property_type) = 'office' then 'office'
      else 'house'
    end,
    size_sqm = coalesce(size_sqm, case when lower(property_type) = 'office' then 80 else 150 end)
where listing_type is null or price_usd is null or size_sqm is null or property_type not in ('house', 'apartment', 'office');

alter table public.properties alter column listing_type set default 'rent';
alter table public.properties alter column listing_type set not null;
alter table public.properties alter column price_usd set not null;
alter table public.properties add constraint properties_listing_type_check check (listing_type in ('rent','sale'));
alter table public.properties add constraint properties_price_usd_check check (price_usd > 0);
alter table public.properties add constraint properties_property_type_check check (property_type in ('house','apartment','office'));
alter table public.properties add constraint properties_size_sqm_check check (size_sqm is null or size_sqm > 0);

alter table public.properties drop column if exists monthly_rent_usd;
create index if not exists properties_search_idx on public.properties (listing_type, property_type, status, neighbourhood, price_usd);
create index if not exists properties_office_size_idx on public.properties (property_type, size_sqm);
