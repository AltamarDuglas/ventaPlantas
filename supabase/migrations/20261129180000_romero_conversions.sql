create table public.romero_conversions (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in ('Lead', 'Purchase')),
  reference text not null,
  phone_hash text check (phone_hash ~ '^[a-f0-9]{64}$'),
  amount_cop integer,
  occurred_at timestamptz not null default now(),
  meta_sent_at timestamptz,
  meta_claim_until timestamptz,
  unique (event_name, reference),
  check (
    (event_name = 'Lead' and amount_cop is null and phone_hash is not null)
    or (event_name = 'Purchase' and amount_cop is not null and amount_cop > 0)
  )
);

alter table public.romero_conversions enable row level security;
revoke all on table public.romero_conversions from public, anon, authenticated;
grant select, insert, update on table public.romero_conversions to service_role;
