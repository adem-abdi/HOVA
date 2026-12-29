# HOVA: real images and final UI redesign

You are a senior product designer and full-stack engineer taking over a working hackathon project. Do not rebuild it.

## Step 0: Understand first
Read README.md, AGENTS.md, all prompt files, the code, database schema, seeds and tests. Look at `design-reference.png` and the two image folders. Run type-check, lint, tests and build. Then report what exists, what is broken, your plan and your questions. **Wait for my approval.** Commit the current version and work on a new branch.

## Step 1: Images and seed
I added two folders: property images and engineer images. Find their actual names.
- Copy them to `properties img` and `engineers img` with URL-safe names, resized (max 1600px and 600px) and compressed.
- Find the real table and column names for properties and engineers. Do not guess.
- Write `supabase/seed-images.sql` (also update the in-memory seed) that **updates the image fields of existing rows**. No deleting, no duplicate rows, safe to run twice.
- Open each image and match it to the listing type (office photos for offices, apartments for apartments). If photos repeat, never place the same one side by side.
- One photo per engineer, no sharing. Without a photo, show initials. Engineers stay labelled as demo profiles.
- Show me the SQL and the image-to-row list before I run it.

## Step 2: Design system
Use `design-reference.png` for style and layout ideas: large photography, calm space, pill navigation, a search card overlapping the hero, image-led grids. Use HOVA's logo, content and colours. Do not copy its name, text, images or testimonials.
- Deep green `#173F32`, off-white `#F4F8F4`, ink `#111814`, saffron only for stars.
- One modern sans (Outfit) for headings and text. Cards radius 16px, pill buttons.
- One shared header, footer, property card and engineer card on every page.

## Step 3: Landing page
1. **Hero:** a full-width property photo with a dark gradient, logo and pill nav on top. Headline: "Find your place in Hargeisa. Just ask." One line of text and the Ask HOVA input.
2. **Search card** overlapping the hero: Rent/Buy, type, location, price, bedrooms, "Search". It must really filter.
3. **Three paths:** Rent, Buy, Find an engineer, each with a photo.
4. **Recommended for you:** 6 real listings in a 3-column grid.
5. **How HOVA helps:** Describe, Compare, Confirm, using the real Germany scenario as the example.
6. **Top engineers:** 3 real cards from the database.
7. Closing "Ask HOVA" band and footer.

No invented testimonials, statistics or partner logos.

## Step 4: Other pages
- **Rent and Buy:** slim filter bar, sort, 3-column grid, "Show more".
- **Property:** large gallery, price and facts, map link, sticky "Request viewing".
- **Engineers:** photo-led grid; profile with header, rating and project gallery.
- **Staff, loading, empty, error, not-found:** same design system.
- **Ask HOVA:** a large button with the logo on every page, opening a side panel (full screen on phones) with compact result cards and kept history.

## Rules
- Do not change search, ranking, approval or database behaviour. Keep English and Somali working.
- Never edit or print secrets. Never drop tables.
- Build one page at a time, starting with the landing page. Show screenshots at 390px and 1440px and wait for my approval. If you cannot take screenshots, say so.
- No broken images, horizontal scrolling, raw IDs or ISO dates.
- Finish with: the Germany scenario, a viewing request, an engineer question and a Somali question, all shown working.