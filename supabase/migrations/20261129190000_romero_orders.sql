create table public.romero_orders (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  customer_name text not null check (char_length(customer_name) between 2 and 70),
  phone text not null check (phone ~ '^3[0-9]{9}$'),
  quantity integer not null check (quantity between 1 and 20),
  amount_cop integer not null check (amount_cop > 0),
  created_at timestamptz not null default now()
);

alter table public.romero_orders enable row level security;
revoke all on table public.romero_orders from public, anon, authenticated;
grant select, insert on table public.romero_orders to service_role;

alter table public.romero_conversions
  add column seller_id uuid,
  add column order_id uuid references public.romero_orders (id);

create unique index romero_one_purchase_per_order
  on public.romero_conversions (order_id)
  where event_name = 'Purchase' and order_id is not null;

create table public.romero_rate_limits (
  scope text not null,
  subject text not null,
  expires_at timestamptz not null,
  attempts integer not null,
  primary key (scope, subject)
);

create index romero_rate_limit_expiry on public.romero_rate_limits (expires_at);
alter table public.romero_rate_limits enable row level security;
revoke all on table public.romero_rate_limits from public, anon, authenticated;

create function public.romero_allow_request(p_scope text, p_subject text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_attempts integer;
  period interval;
  count_attempts integer;
  current_timepoint timestamptz := clock_timestamp();
begin
  case p_scope
    when 'orders-ip' then max_attempts := 12; period := interval '10 minutes';
    when 'orders-phone' then max_attempts := 5; period := interval '10 minutes';
    when 'seller-ip' then max_attempts := 12; period := interval '15 minutes';
    when 'seller-email' then max_attempts := 8; period := interval '15 minutes';
    else return false;
  end case;

  if random() < 0.02 then
    delete from public.romero_rate_limits where expires_at < current_timepoint - interval '1 day';
  end if;

  insert into public.romero_rate_limits as counter (scope, subject, expires_at, attempts)
  values (p_scope, p_subject, current_timepoint + period, 1)
  on conflict (scope, subject) do update
    set attempts = case when counter.expires_at <= current_timepoint then 1 else least(counter.attempts + 1, max_attempts + 1) end,
        expires_at = case when counter.expires_at <= current_timepoint then excluded.expires_at else counter.expires_at end
  returning attempts into count_attempts;

  return count_attempts <= max_attempts;
end;
$$;

revoke all on function public.romero_allow_request(text, text) from public, anon, authenticated;
grant execute on function public.romero_allow_request(text, text) to service_role;
