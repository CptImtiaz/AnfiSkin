-- AnfiSkin orders table. Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
create table if not exists public.orders (
  id          text primary key,
  user_id     uuid references auth.users (id) on delete set null,
  email       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  status      text not null default 'pending'
              check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  payment     text not null default 'cod',
  zone        text not null check (zone in ('inside', 'outside')),
  customer    jsonb not null,
  items       jsonb not null,
  subtotal    integer not null,
  delivery    integer not null,
  total       integer not null,
  note        text
);

create index if not exists orders_user_id_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

-- Row Level Security on, with no policies: the browser can never read or write
-- orders directly. Only the site's server functions (secret / service-role key) can.
alter table public.orders enable row level security;

-- Newer Supabase projects don't grant table access by default; give it to the server role only.
revoke all on public.orders from anon, authenticated;
grant select, insert, update on public.orders to service_role;
