alter table public.romero_orders
  add column terms_version text,
  add column privacy_version text,
  add column accepted_at timestamptz;

create table public.romero_support (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  category text not null check (category in ('pedido', 'garantia', 'datos', 'otra')),
  customer_name text not null check (char_length(customer_name) between 2 and 70),
  contact text not null check (char_length(contact) between 6 and 254),
  order_code uuid,
  description text not null check (char_length(description) between 10 and 1500),
  privacy_version text not null,
  status text not null default 'Recibida' check (status in ('Recibida', U&'En revisi\00F3n', 'Atendida')),
  created_at timestamptz not null default now()
);

create index romero_support_status_date on public.romero_support (status, created_at desc);
alter table public.romero_support enable row level security;
revoke all on table public.romero_support from public, anon, authenticated;
grant select, insert, update on table public.romero_support to service_role;
