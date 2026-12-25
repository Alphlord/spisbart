-- Roller: eier, leder, skiftleder, ansatt.
-- is_leder() er sann for eier og leder, så alle eksisterende regler fortsetter å virke.
alter table public.members drop constraint if exists members_role_check;
alter table public.members add constraint members_role_check check (role in ('eier','leder','skiftleder','ansatt'));
alter table public.invites drop constraint if exists invites_role_check;
alter table public.invites add constraint invites_role_check check (role in ('leder','skiftleder','ansatt'));

create or replace function public.is_leder(o uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.members where org_id = o and user_id = auth.uid() and role in ('eier','leder'))
$$;
create or replace function public.is_eier(o uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.members where org_id = o and user_id = auth.uid() and role = 'eier')
$$;
create or replace function public.is_skift(o uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.members where org_id = o and user_id = auth.uid() and role = 'skiftleder')
$$;
revoke all on function public.is_eier(uuid), public.is_skift(uuid) from public, anon;
grant execute on function public.is_eier(uuid), public.is_skift(uuid) to authenticated;

-- Eksisterende steder: den første lederen blir eier.
update public.members m set role = 'eier'
from (select distinct on (org_id) org_id, user_id from public.members where role = 'leder' order by org_id, created_at) f
where m.org_id = f.org_id and m.user_id = f.user_id
  and not exists (select 1 from public.members x where x.org_id = m.org_id and x.role = 'eier');

-- Den som oppretter et sted blir eier.
do $$ declare d text; begin
  select pg_get_functiondef('public.create_organization(text,text,text,boolean,text[],text)'::regprocedure) into d;
  d := replace(d, $q$role = 'leder') >= 20$q$, $q$role in ('eier','leder')) >= 20$q$);
  d := replace(d, $q$auth.uid(), 'leder', left($q$, $q$auth.uid(), 'eier', left($q$);
  execute d;
  select pg_get_functiondef('public.create_invite(uuid,text)'::regprocedure) into d;
  d := replace(d, $q$('leder','ansatt')$q$, $q$('leder','skiftleder','ansatt')$q$);
  execute d;
end $$;

-- Hvem kan endre roller: eier alt (men ikke fjerne siste eier), leder bare skiftleder og ansatt.
create or replace function public.members_role_guard() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r text;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if tg_op = 'UPDATE' then
    if new.role is not distinct from old.role then return new; end if;
    select role into r from public.members where org_id = old.org_id and user_id = auth.uid();
    if r = 'eier' then
      if old.role = 'eier' and not exists (select 1 from public.members where org_id = old.org_id and role = 'eier' and user_id <> old.user_id) then
        raise exception 'Stedet må ha minst én eier';
      end if;
      return new;
    end if;
    if r = 'leder' and old.role in ('skiftleder','ansatt') and new.role in ('skiftleder','ansatt') then return new; end if;
    raise exception 'Du kan ikke endre denne rollen';
  else
    if not exists (select 1 from public.organizations where id = old.org_id) then return old; end if;
    select role into r from public.members where org_id = old.org_id and user_id = auth.uid();
    if old.user_id = auth.uid() and old.role <> 'eier' then return old; end if;
    if old.role = 'eier' then
      if r = 'eier' and old.user_id <> auth.uid() then return old; end if;
      raise exception 'Eieren kan ikke fjernes';
    end if;
    if old.role = 'leder' and r <> 'eier' then raise exception 'Bare eier kan fjerne en leder'; end if;
    return old;
  end if;
end $$;
drop trigger if exists members_role_guard on public.members;
create trigger members_role_guard before update or delete on public.members for each row execute function public.members_role_guard();

-- Bare eier endrer modulene.
create or replace function public.org_modules_guard() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is not null and new.modules is distinct from old.modules and not public.is_eier(old.id) then
    raise exception 'Bare eier kan endre moduler';
  end if;
  return new;
end $$;
drop trigger if exists org_modules_guard on public.organizations;
create trigger org_modules_guard before update of modules on public.organizations for each row execute function public.org_modules_guard();

-- Skiftleder: ser driftstall uten lønn, og kan godkjenne vaktbytter.
create or replace function public.drift_dag_uten_lonn(p_org uuid, p_from date)
returns table (date date, omsetning numeric, varekost numeric, svinn numeric, timer_planlagt numeric, timer_faktisk numeric, rutiner_planlagt integer, rutiner_utfort integer, avvik_apne integer, temp_utenfor integer)
language sql stable security definer set search_path to 'public' as $$
  select d.date, d.omsetning, d.varekost, d.svinn, d.timer_planlagt, d.timer_faktisk, d.rutiner_planlagt, d.rutiner_utfort, d.avvik_apne, d.temp_utenfor
  from public.drift_dag d where d.org_id = p_org and d.date >= p_from and (public.is_leder(p_org) or public.is_skift(p_org)) order by d.date
$$;
revoke all on function public.drift_dag_uten_lonn(uuid, date) from public, anon;
grant execute on function public.drift_dag_uten_lonn(uuid, date) to authenticated;

drop policy if exists vw_select on public.vakt_swaps;
create policy vw_select on public.vakt_swaps for select to authenticated using (public.is_leder(org_id) or public.is_skift(org_id) or user_id = (select auth.uid()));
-- Skiftleder godkjenner bytter gjennom denne funksjonen (kan ikke skrive vakter direkte).
create or replace function public.vakt_swap_resolve(p_swap uuid, p_ok boolean, p_to uuid default null) returns void
language plpgsql security definer set search_path to 'public' as $$
declare x public.vakt_swaps%rowtype; nu uuid;
begin
  select * into x from public.vakt_swaps where id = p_swap;
  if not found then raise exception 'Fant ikke forespørselen'; end if;
  if not (public.is_leder(x.org_id) or public.is_skift(x.org_id)) then raise exception 'Ikke tillatt'; end if;
  if p_ok then
    nu := case when x.kind = 'ta' then x.user_id else p_to end;
    if nu is not null and not exists (select 1 from public.members where org_id = x.org_id and user_id = nu) then raise exception 'Ugyldig person'; end if;
    update public.vakt_shifts set user_id = nu where id = x.shift_id and org_id = x.org_id;
  end if;
  update public.vakt_swaps set status = case when p_ok then 'godkjent' else 'avslatt' end, to_user = case when p_ok then nu else null end where id = p_swap;
end $$;
revoke all on function public.vakt_swap_resolve(uuid, boolean, uuid) from public, anon;
grant execute on function public.vakt_swap_resolve(uuid, boolean, uuid) to authenticated;
