# Japorms

Personal wardrobe management and shopping recommendation web application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Core Principle: Zero Sample Data

Every new Japorms workspace or account begins completely empty:
- Wardrobe: `0 items`
- Wishlist (`To Buy`): `0 items`
- Purchase history: `0 items`
- Wardrobe value: `₱0.00` (PHP default)

No sample garments, brands, or prices are ever inserted.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run typecheck` — Run strict TypeScript checking (`tsc --noEmit`)
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest unit tests

## Backend Setup (Supabase)

1. Create a new Supabase project.
2. Copy the Project URL and Anon Key into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor.
   This creates:
   - Tables: `profiles`, `wardrobe_items`, `wishlist_items`, `purchase_history`
   - Triggers for `updated_at` and automatic empty `profiles` creation on user registration
   - Row Level Security policies restricting every row to `auth.uid() = user_id`
   - Private storage buckets: `wardrobe-images` and `wishlist-images` scoped to `{auth.uid()}/...`
4. In Supabase Auth settings, add your app callback URL:
   - `http://localhost:3000/auth/callback` (development)
   - `https://<your-production-domain>/auth/callback` (production)

> When Supabase environment variables are not yet set, Japorms operates cleanly in local browser-storage mode. Once you connect Supabase and sign in, **Settings → Migrate Local Data** safely copies any user-entered local records without deleting your local copy until you explicitly confirm.

## Camera Capture Notes

Live camera preview uses the browser `MediaDevices.getUserMedia()` API. Modern browsers require a **secure context** (`https://` in production, or `http://localhost` during development). If camera permission is denied or unavailable, a manual image upload fallback is provided inside the capture modal.

## Deployment (Vercel)

1. Push the repository to GitHub/GitLab.
2. Import it into Vercel.
3. Add the environment variables from `.env.example` in Vercel Project Settings.
4. Deploy over HTTPS (required for mobile camera access).
