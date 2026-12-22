-- ============================================================================
-- JAPORMS — INITIAL DATABASE SCHEMA, ROW LEVEL SECURITY & STORAGE POLICIES
-- Run this migration in your Supabase SQL Editor or via Supabase CLI.
-- Zero sample data is inserted by design.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Utility trigger to keep updated_at accurate
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  currency text not null default 'PHP' check (currency in ('PHP', 'USD', 'EUR', 'GBP', 'JPY', 'SGD')),
  monthly_budget numeric(12, 2) not null default 0 check (monthly_budget >= 0),
  style_preferences text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Automatically provision an empty profile row when a new user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. WARDROBE ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  category text not null check (category in ('shoes', 'tops', 'bottoms', 'outerwear', 'accessories')),
  subcategory text not null check (char_length(trim(subcategory)) between 1 and 60),
  brand text check (brand is null or char_length(brand) <= 80),
  primary_color text not null check (char_length(trim(primary_color)) between 1 and 40),
  secondary_color text check (secondary_color is null or char_length(secondary_color) <= 40),
  size text check (size is null or char_length(size) <= 30),
  purchase_price numeric(12, 2) check (purchase_price is null or purchase_price >= 0),
  purchase_date date,
  condition text not null default 'good' check (condition in ('new', 'like_new', 'good', 'fair', 'worn')),
  image_url text,
  image_path text,
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wardrobe_items_user_id on public.wardrobe_items (user_id);
create index if not exists idx_wardrobe_items_category on public.wardrobe_items (user_id, category);
create index if not exists idx_wardrobe_items_created_at on public.wardrobe_items (user_id, created_at desc);

drop trigger if exists set_wardrobe_items_updated_at on public.wardrobe_items;
create trigger set_wardrobe_items_updated_at
  before update on public.wardrobe_items
  for each row execute function public.handle_updated_at();

alter table public.wardrobe_items enable row level security;

drop policy if exists "Users can view own wardrobe items" on public.wardrobe_items;
create policy "Users can view own wardrobe items"
  on public.wardrobe_items for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own wardrobe items" on public.wardrobe_items;
create policy "Users can insert own wardrobe items"
  on public.wardrobe_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own wardrobe items" on public.wardrobe_items;
create policy "Users can update own wardrobe items"
  on public.wardrobe_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own wardrobe items" on public.wardrobe_items;
create policy "Users can delete own wardrobe items"
  on public.wardrobe_items for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. WISHLIST ITEMS ("TO BUY")
-- ----------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  category text not null check (category in ('shoes', 'tops', 'bottoms', 'outerwear', 'accessories')),
  subcategory text check (subcategory is null or char_length(subcategory) <= 60),
  brand text check (brand is null or char_length(brand) <= 80),
  color text not null check (char_length(trim(color)) between 1 and 40),
  secondary_color text check (secondary_color is null or char_length(secondary_color) <= 40),
  estimated_price numeric(12, 2) check (estimated_price is null or estimated_price >= 0),
  store_name text check (store_name is null or char_length(store_name) <= 100),
  product_url text check (product_url is null or product_url ~* '^https?://'),
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'considering' check (status in ('considering', 'planned', 'purchased', 'archived')),
  image_url text,
  image_path text,
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wishlist_items_user_id on public.wishlist_items (user_id);
create index if not exists idx_wishlist_items_status on public.wishlist_items (user_id, status);
create index if not exists idx_wishlist_items_created_at on public.wishlist_items (user_id, created_at desc);

drop trigger if exists set_wishlist_items_updated_at on public.wishlist_items;
create trigger set_wishlist_items_updated_at
  before update on public.wishlist_items
  for each row execute function public.handle_updated_at();

alter table public.wishlist_items enable row level security;

drop policy if exists "Users can view own wishlist items" on public.wishlist_items;
create policy "Users can view own wishlist items"
  on public.wishlist_items for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own wishlist items" on public.wishlist_items;
create policy "Users can insert own wishlist items"
  on public.wishlist_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own wishlist items" on public.wishlist_items;
create policy "Users can update own wishlist items"
  on public.wishlist_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own wishlist items" on public.wishlist_items;
create policy "Users can delete own wishlist items"
  on public.wishlist_items for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. PURCHASE HISTORY
-- ----------------------------------------------------------------------------
create table if not exists public.purchase_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  wishlist_item_id uuid references public.wishlist_items (id) on delete set null,
  wardrobe_item_id uuid references public.wardrobe_items (id) on delete set null,
  item_name text not null check (char_length(trim(item_name)) between 1 and 120),
  category text not null check (category in ('shoes', 'tops', 'bottoms', 'outerwear', 'accessories')),
  brand text check (brand is null or char_length(brand) <= 80),
  estimated_price numeric(12, 2) check (estimated_price is null or estimated_price >= 0),
  actual_price numeric(12, 2) not null check (actual_price >= 0),
  currency text not null default 'PHP' check (currency in ('PHP', 'USD', 'EUR', 'GBP', 'JPY', 'SGD')),
  store_name text check (store_name is null or char_length(store_name) <= 100),
  purchased_at date not null default current_date,
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_purchase_history_user_id on public.purchase_history (user_id);
create index if not exists idx_purchase_history_purchased_at on public.purchase_history (user_id, purchased_at desc);

alter table public.purchase_history enable row level security;

drop policy if exists "Users can view own purchase history" on public.purchase_history;
create policy "Users can view own purchase history"
  on public.purchase_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own purchase history" on public.purchase_history;
create policy "Users can insert own purchase history"
  on public.purchase_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own purchase history" on public.purchase_history;
create policy "Users can update own purchase history"
  on public.purchase_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own purchase history" on public.purchase_history;
create policy "Users can delete own purchase history"
  on public.purchase_history for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. STORAGE BUCKETS (wardrobe-images, wishlist-images)
-- Private buckets with signed-URL access scoped to {auth.uid()}/...
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('wardrobe-images', 'wardrobe-images', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  ('wishlist-images', 'wishlist-images', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do nothing;

drop policy if exists "Users can read own wardrobe images" on storage.objects;
create policy "Users can read own wardrobe images"
  on storage.objects for select
  using (
    bucket_id in ('wardrobe-images', 'wishlist-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can upload own wardrobe images" on storage.objects;
create policy "Users can upload own wardrobe images"
  on storage.objects for insert
  with check (
    bucket_id in ('wardrobe-images', 'wishlist-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own wardrobe images" on storage.objects;
create policy "Users can update own wardrobe images"
  on storage.objects for update
  using (
    bucket_id in ('wardrobe-images', 'wishlist-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('wardrobe-images', 'wishlist-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own wardrobe images" on storage.objects;
create policy "Users can delete own wardrobe images"
  on storage.objects for delete
  using (
    bucket_id in ('wardrobe-images', 'wishlist-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
