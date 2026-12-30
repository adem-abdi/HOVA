# HOVA MVP

HOVA is a bilingual (English and Somali), mobile-first property and engineer discovery demo for Hargeisa, Somaliland. The redesigned experience uses supplied property, office, and engineer photography; visitors can browse rent and sale listings, apply real server-side filters, inspect property galleries, and discover engineers and their example projects. Ask HOVA preserves the existing search, deterministic ranking, comparison, review, and approval flows.

> **Demo data:** Listings, engineer profiles, project histories, review counts, ratings, and availability are fictional demo data. Neighbourhood-level coordinates are approximate; listings are not real offers of accommodation. Property plans are not used as listing hero photos, and profiles without a supplied portrait display initials rather than a broken image.

## Design and asset notes

The visual system uses deep green (`#173F32`), off-white (`#F4F8F4`), ink (`#111814`), saffron only for rating stars, Outfit, rounded cards, and pill-shaped actions. The landing page, listings, detail pages, engineer directory, and profiles are available in English and Somali. The layout is designed for narrow phone screens and desktop widths.

All property and engineer photos were supplied in the repository's source folders. The 22 office images in `public/images/office/` were supplied by the user and reused as-is after WebP optimization; no office images were generated. Image-source notes and Outfit attribution/license links are in [`public/fonts/ASSET-SOURCES.md`](public/fonts/ASSET-SOURCES.md). Outfit is served locally.

For a Supabase-backed catalog, review [`supabase/seed-images.sql`](supabase/seed-images.sql) and its complete [`supabase/seed-images-map.md`](supabase/seed-images-map.md) companion before applying any photo paths. That SQL contains only idempotent `UPDATE`s against existing property, engineer, and engineer-project rows. **It has not been executed.** It does not insert or delete records, and absent IDs are skipped. The application's in-memory demo photos work without running this SQL.

## Requirements

- Node.js 22.18 or newer (the AI SDK/OpenRouter dependencies may require recent Node 22 patches)
- npm 11+
- Optional: a Supabase project and AI provider API key

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Configure live AI chat in `.env.local` using the provider-neutral settings below. Without `AI_API_KEY`, manual filtering still works.
3. To use Supabase, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the project URL and a **server-side secret/service-role key** (never a publishable/anon key), then run `supabase/schema.sql` in a fresh project and load `supabase/seed.sql`. For an existing database, run the Phase 2 migrations followed by `supabase/migrations/20261229_phase3_engineers.sql`; these migrations preserve existing rows and add the engineer catalog without dropping tables. If either Supabase value is absent, the server uses seeded in-memory repositories.
4. Set a strong `ADMIN_PASSWORD` and a random `SESSION_SECRET` of at least 32 characters to enable staff sign-in at `/admin`.
5. Optionally set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` for the embedded map. The “Open in Google Maps” link works without this key.
6. Run `npm install`, `npm run dev`, then open `http://localhost:3000`.

Environment variables are parsed with Zod on the server. Do not commit `.env.local` or expose the Supabase service-role key.

### AI provider configuration

AI provider selection is server-only and is read exclusively from `.env.local`:

```dotenv
AI_PROVIDER=openrouter   # openrouter | openai | anthropic
AI_API_KEY=
AI_MODEL=
AI_FALLBACK_MODEL=       # optional, same provider
```

HOVA uses the matching official AI SDK provider package through one shared factory. If `AI_MODEL` is blank, the app uses a provider default: `nvidia/nemotron-3.5-super-vl:free` for OpenRouter, `gpt-4o-mini` for OpenAI, or `claude-3-5-haiku-latest` for Anthropic. `AI_FALLBACK_MODEL`, when set, is passed as a same-provider fallback configuration. Provider names are validated at startup, and provider keys never reach the browser.

## Demo scenario

### Germany-to-Hargeisa search

Use Ask HOVA with: “I'm currently living in Germany and arriving in Hargeisa on 15 January 2027. I need a furnished two-bedroom house near Jigjiga Yar, $400 to $600 per month, with parking and reliable water.” Review the ranked matches, compare at least two results, then open a property. The request should retain the original search intent and filters. You can also browse `/properties?type=rent` or `/properties?type=sale` and change the visible price, bedroom, location, property-type, area, or sort controls; these controls drive the server-side results rather than merely changing their labels.

### Viewing request and staff approval

On an available property, open **Request a viewing**, enter the customer details, and review the request. The request is sent only after **Confirm request**; simply opening the form or reviewing its summary does not create a record. A successful request starts as `pending`. With staff credentials configured, open `/admin` to review it and confirm or decline it. The existing viewing API still checks current availability and requires an idempotency key; the model never receives the customer's name or phone number.

### Engineer and Somali questions

Try “Tell me about engineer Abdi and their projects” or “Which engineer has water and plumbing experience?” on Ask HOVA, and open the engineer profile to see supplied project imagery or initials fallbacks. Switch to Somali or ask “Waa kuma injineerka ugu fiican?” / “Ii raadi guri laba qol ah oo Jigjiga Yar ku yaal” to exercise Somali responses and navigation.

Try an impossible budget to see alternatives clearly marked as not exact matches, or search for an unavailable listing to confirm it cannot be requested. Manual search uses the same deterministic ranking code as the agent.

## Mobile and chat UI follow-up

The `mobile-chat-navigation-fixes` branch moves Availability into the normal property-page flow on smaller screens, closes chat when a result is opened without clearing its history, presents phone chat as a keyboard-aware bottom sheet, trims and enlarges the logo, and removes Staff/Soomaali navigation controls. `/admin` remains reachable by address.

## Checks

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`

## Security and implementation notes

- All property/request database access is server-side; both Supabase tables have RLS enabled and no anon policies. The repository verifies that the configured server key is not a publishable key and logs row counts/query failures without logging credentials.
- Public chat/search and request routes are rate-limited and input-validated with Zod.
- Admin routes check a signed, HTTP-only, strict-SameSite cookie on each dashboard action.
- Viewing writes require a fresh availability check, a unique idempotency key, and explicit customer confirmation.
- The local in-memory store is intended for a single-process demo, not production persistence. Use Supabase when deploying.
- Search scoring and must-have relaxation are deterministic and unit-tested rather than delegated to the model.
- The Google Maps fallback embeds approximate coordinates without a key; use a Maps key only for the keyed embed option.

## Roadmap

Out of scope for this MVP: QR codes, payments, reservations, subscriptions, broker/owner portals, customer accounts, voice, multi-agent systems, and vector databases.

## HOVA V2 progress

Phase 1 is implemented on the `phase-1-clean-results` branch. Phase 2 adds rent/sale listings and viewing requests. Phase 3 adds `/engineers`, engineer profiles and project galleries, server-only Supabase/in-memory repositories, deterministic review-adjusted ranking, bilingual agent tools (`search_engineers`, `get_engineer_details`, `compare_engineers`), and 30 fictional demo engineers with projects. Try “Who is the best engineer in Hargeisa?”, “Find me an experienced electrical engineer”, “What projects has he done?”, “Compare the top two structural engineers”, or “Waa kuma injineerka ugu fiican?”.
