You are taking over an existing, working project called HOVA. Do not
rebuild it.

Before changing any code:
1. Read README.md, AGENTS.md, PROMPT.MD (the original MVP spec) and
   HOVA_V2_PROMPT.md (the new work).
2. Explore the code, database schema, seed files and tests.
3. Run type-check, lint, tests and build to see the current state.
4. Reply with: what the app does now, what HOVA_V2_PROMPT.md asks for,
   anything already done or conflicting, your plan for Phase 1, and any
   questions. Then wait for my approval.

While working:
- HOVA_V2_PROMPT.md overrides the older documents. If the code and a
  document disagree, tell me instead of guessing.
- Commit the current working version first, then use a new branch.
- Do one phase at a time. Check it, commit, report and wait for me.
- Never print, commit or edit my secret keys in .env.local.
- Do not delete data or drop database tables. Show me any SQL migration
  before I run it.
- Never say something works unless you ran it. Show the real results.
- Update README.md after each phase.

# HOVA version 2: clean results, sales, engineers and a new UI

Act as a senior full-stack engineer and senior UI/UX designer. The rental MVP works. Commit it first, work on a new branch, and keep it working at every step. Keep the existing approval flow, server-only database access, price sorting and Somali support. Do the phases in order. After each one, run type-check, lint, tests and build, commit, and report briefly.

## Phase 1: Show only useful information

- Search results appear as cards rendered by code. The model must not repeat property fields in its text. It adds one or two short sentences: why this fits and any drawback.
- Never show IDs, database field names, raw status values or ISO dates.
- A card shows: photo, price (with "per month" for rent), title, neighbourhood, bedrooms, key facilities and a Verified badge only when verified. Available-from appears only if it is in the future.
- Full details go on the detail page.
- All labels come from the English/Somali dictionary. Fix the current mistranslation of "Verified" as "Vaccination"; in Somali use "La xaqiijiyay".

## Phase 2: Rent and buy; houses, apartments and offices

- Add `listing_type` (`rent` | `sale`) and `property_type` (`house` | `apartment` | `office`). Replace monthly rent with `price_usd`, interpreted by listing type.
- Write a migration that keeps the 25 existing rows. Do not drop tables.
- Add fictional demo listings: rental apartments and offices, and houses, apartments and offices for sale.
- Tools accept `listingType` and `propertyType`. Never mix rent and sale prices in one sort. Offices filter by size in square metres, not bedrooms.
- Buyers can request a viewing through the same confirmation flow. No payments.

## Phase 3: Engineers

- Tables `engineers` (name, photo, specialty, neighbourhood, years of experience, short bio, rating, review count, verified, is_demo) and `engineer_projects` (title, description, year, location, images). Enable row level security.
- Seed 10 fictional engineers with 2 to 3 projects each. Ratings are demo data and must be labelled as such.
- `/engineers`: a list ranked by stars, weighted by review count so one 5-star review does not outrank many strong ones. Show stars, review count, specialty and area. Filter by specialty.
- `/engineers/[id]`: short profile, rating and projects.
- Add tools `search_engineers` and `get_engineer_details`. The agent never invents ratings or projects.

## Phase 4: Guided agent and redesign

**Guidance.** The home screen offers three choices: **Rent a place**, **Buy a property**, **Find an engineer**, plus a free text box. After a choice, the agent asks one question at a time with tappable answers (type, area, budget) and allows "Skip". If the user already gave the details, search immediately.

**Design direction.** A calm, trustworthy property service rooted in Hargeisa, not a generic chat template.

- Colours: ink `#14202B`, gate blue `#1E4E8C` (actions), limewash `#F6F7F4` (background), white (surfaces), saffron `#E5A11A` (stars only), green `#1F7A55` (verified only). Provide accessible contrast.
- Type: Bricolage Grotesque for headings, Source Sans 3 for text.
- Signature element: a "Your search" bar that fills with removable chips (Rent, House, Jigjiga Yar, up to $600) as the agent understands the user. Removing a chip updates the results.
- Layout: phone first. On desktop, conversation on the left and results on the right. On phones, results appear inside the conversation.
- Navigation: Home, Rent, Buy, Engineers, and a language switch (Soomaali / English).
- Photos lead the cards. Price is the most prominent text. Use left alignment and generous spacing.
- Motion only in response to user actions; respect reduced motion.
- Design clear loading, empty and error states, visible keyboard focus and touch targets of at least 44px.
- Buttons say what happens: "Request viewing", "Confirm request", "View projects".

Before coding Phase 4, show me a short design plan and simple wireframes of home, results and engineer profile. After building, check screenshots at 390px and 1440px wide and fix what looks broken.

## Done means

- "Show me the cheapest office to rent" returns one office card.
- "I want to buy a house" shows only houses for sale.
- "Who is the best engineer?" returns the top-ranked engineer, and clicking opens their projects.
- The same flows work in Somali.
- No ID or raw field appears anywhere in the user interface.
- The original Germany rental scenario and viewing request still work.