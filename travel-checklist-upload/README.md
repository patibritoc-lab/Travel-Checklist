# travel-checklist-app

Mobile-first travel preparation app built with Next.js.

## Features

- Trip templates (beach, snow, camping, city, business, and more)
- Checklist filters, due dates, and reminder prompts
- Visa guidance based on nationality and destination (RapidAPI-supported)
- Share links with viewer/editor permissions (Supabase-backed in production)
- PWA setup for install and offline-friendly usage

## Local run

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (or the port shown in terminal).

## Supabase setup (production-ready data)

1. Create a Supabase project.
2. In Supabase SQL editor, run `supabase/schema.sql`.
3. Copy env values from Supabase project settings into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only)
4. Optional: set `RAPIDAPI_KEY` for live visa status classification.

With those env vars set, email magic-link auth + cloud trip sync are enabled.
