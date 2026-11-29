create or replace function public.romero_allow_request(p_scope text, p_subject text)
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
    when 'orders-ip' then max_attempts := 5; period := interval '10 minutes';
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
