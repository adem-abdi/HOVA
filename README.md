# HOVA MVP

HOVA is a mobile-first real estate search demo for Hargeisa, Somaliland. It helps renters and buyers describe what they need, searches and ranks houses, apartments, and offices, compares results, checks current availability, and prepares a viewing request that is created only after the customer confirms in the form.

> **Demo data:** The seeded catalog contains fictional rental homes, 25 sale properties, and 25 office listings. Neighbourhood-level coordinates are approximate, and the included illustration is a local placeholder. The listings are not real offers of accommodation.

## Requirements

- Node.js 22.18 or newer (the AI SDK/OpenRouter dependencies may require recent Node 22 patches)
- npm 11+
- Optional: a Supabase project and AI provider API key

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Configure live AI chat in `.env.local` using the provider-neutral settings below. Without `AI_API_KEY`, manual filtering still works.
3. To use Supabase, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the project URL and a **server-side secret/service-role key** (never a publishable/anon key), then run `supabase/schema.sql` in a fresh project and load `supabase/seed.sql`. For an existing Phase 1 database, run `supabase/migrations/20261228_phase2_listings.sql` followed by `supabase/migrations/20261228_phase2_demo_catalog.sql`; the migrations preserve existing rows and add the expanded fictional catalog without dropping the table. If either Supabase value is absent, the server uses a seeded in-memory repository.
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

Enter: “I'm currently living in Germany and arriving in Hargeisa on 15 January 2027. I need a furnished two-bedroom house near Jigjiga Yar, $400 to $600 per month, with parking and reliable water.” Compare two or more results. You can also ask for apartments or offices, search by sale price, or filter offices by square metres. Then ask to request a viewing; the same confirmation flow supports renters and buyers. No request is saved until the customer supplies their name/phone and presses **Confirm request**. The form sends contact details only to `/api/viewing-requests`; the model never receives them. The request remains `pending` until staff changes it in `/admin`.

Try an impossible budget to see alternatives clearly marked as not exact matches, or search for an unavailable listing to confirm it cannot be requested. Manual search uses the same deterministic ranking code as the agent.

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

Out of scope for this MVP: engineers/construction professional profiles, QR codes, payments, reservations, subscriptions, broker/owner portals, customer accounts, voice, multi-agent systems, and vector databases.

## HOVA V2 progress

Phase 1 is implemented on the `phase-1-clean-results` branch. Phase 2 adds `listing_type` (`rent`/`sale`), `property_type` (`house`/`apartment`/`office`), `price_usd`, office `size_sqm`, deterministic rent/sale-separated ranking, sale-price search, and buyer viewing requests. The non-destructive migration preserves existing rows, while fresh setup uses the final schema and expanded fictional seed. Search results still use structured cards, raw IDs and database fields are not presented to users, and the Somali Verified label remains `La xaqiijiyay`.
