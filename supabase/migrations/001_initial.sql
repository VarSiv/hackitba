-- Stores: one per Tiendanube store, linked to a Supabase auth user
create table if not exists stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  tiendanube_store_id text not null unique,
  name text not null,
  url text,
  access_token text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger stores_updated_at
  before update on stores
  for each row execute function update_updated_at();

-- AI generation history
create table if not exists ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  type text not null check (type in ('description', 'social', 'email', 'ad')),
  product_name text not null,
  generated_text text not null,
  tokens_used integer,
  created_at timestamptz not null default now()
);

-- RLS
alter table stores enable row level security;
alter table ai_generations enable row level security;

create policy "users can manage own store" on stores
  for all using (auth.uid() = user_id);

create policy "users can manage own generations" on ai_generations
  for all using (auth.uid() = user_id);

-- Indexes
create index on stores (user_id);
create index on ai_generations (user_id, created_at desc);
