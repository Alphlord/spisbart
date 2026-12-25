-- VAKTPLAN: vaktlister, turnus, timeliste. Bygger på FORTGJORT sine virksomheter (organizations) og medlemmer (members).
-- Alle tabeller er knyttet til en virksomhet. Leder styrer planen. Ansatte ser publiserte vakter, og kan melde tilgjengelighet, be om bytte og stemple.
-- Migrasjon vaktplan.

create table public.vakt_members (
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  hourly_rate numeric(8,2) not null default 0 check (hourly_rate >= 0),
  weekly_hours numeric(5,2) not null default 0 check (weekly_hours between 0 and 80),
  roles text[] not null default '{}',
  primary key (org_id, user_id)
);

create table public.vakt_codes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  start_time time not null,
  end_time time not null,
  break_min integer not null default 0 check (break_min between 0 and 240),
  role text not null check (length(role) between 1 and 40)
);
create index on public.vakt_codes (org_id);

create table public.vakt_shifts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  date date not null,
  user_id uuid references auth.users(id) on delete set null,
  start_time time not null,
  end_time time not null,
  break_min integer not null default 0 check (break_min between 0 and 240),
  role text not null check (length(role) between 1 and 40),
  note text not null default '' check (length(note) <= 200),
  status text not null default 'utkast' check (status in ('utkast','publisert')),
  created_at timestamptz not null default now()
);
create index on public.vakt_shifts (org_id, date);
create index on public.vakt_shifts (user_id);

create table public.vakt_availability (
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  dow smallint not null check (dow between 1 and 7),
  kind text not null check (kind in ('helst_ikke','kan_ikke')),
  primary key (org_id, user_id, dow)
);

create table public.vakt_swaps (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  shift_id uuid not null references public.vakt_shifts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('bytte','ta')),
  note text not null default '' check (length(note) <= 200),
  status text not null default 'forespurt' check (status in ('forespurt','godkjent','avslatt')),
  to_user uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.vakt_swaps (org_id, status);

create table public.vakt_time (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  shift_id uuid references public.vakt_shifts(id) on delete set null,
  date date not null,
  clock_in timestamptz not null,
  clock_out timestamptz,
  approved boolean not null default false,
  check (clock_out is null or clock_out > clock_in)
);
create index on public.vakt_time (org_id, date);
create index on public.vakt_time (user_id);

create table public.vakt_settings (
  org_id uuid primary key references public.organizations(id) on delete cascade,
  target_pct numeric(5,2) not null default 30 check (target_pct between 1 and 100),
  markup_pct numeric(5,2) not null default 25 check (markup_pct between 0 and 100),
  week_revenue numeric(12,2) check (week_revenue is null or week_revenue >= 0),
  turnus jsonb not null default '[]'::jsonb
);

alter table public.vakt_members enable row level security;
alter table public.vakt_codes enable row level security;
alter table public.vakt_shifts enable row level security;
alter table public.vakt_availability enable row level security;
alter table public.vakt_swaps enable row level security;
alter table public.vakt_time enable row level security;
alter table public.vakt_settings enable row level security;

-- Timelønn og innstillinger ser bare leder (og den ansatte sin egen rad i vakt_members).
create policy vm_select on public.vakt_members for select to authenticated using (public.is_leder(org_id) or user_id = auth.uid());
create policy vm_write on public.vakt_members for all to authenticated
  using (public.is_leder(org_id))
  with check (public.is_leder(org_id) and exists (select 1 from public.members m where m.org_id = vakt_members.org_id and m.user_id = vakt_members.user_id));

create policy vc_select on public.vakt_codes for select to authenticated using (public.is_member(org_id));
create policy vc_write on public.vakt_codes for all to authenticated using (public.is_leder(org_id)) with check (public.is_leder(org_id));

-- Ansatte ser bare publiserte vakter. Utkast ser bare leder.
create policy vs_select on public.vakt_shifts for select to authenticated
  using (public.is_leder(org_id) or (public.is_member(org_id) and status = 'publisert'));
create policy vs_write on public.vakt_shifts for all to authenticated
  using (public.is_leder(org_id))
  with check (public.is_leder(org_id) and (user_id is null or exists (select 1 from public.members m where m.org_id = vakt_shifts.org_id and m.user_id = vakt_shifts.user_id)));

create policy va_select on public.vakt_availability for select to authenticated using (public.is_leder(org_id) or user_id = auth.uid());
create policy va_write on public.vakt_availability for all to authenticated
  using (public.is_leder(org_id) or (user_id = auth.uid() and public.is_member(org_id)))
  with check (public.is_leder(org_id) or (user_id = auth.uid() and public.is_member(org_id)));

create policy vw_select on public.vakt_swaps for select to authenticated using (public.is_leder(org_id) or user_id = auth.uid());
create policy vw_insert on public.vakt_swaps for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(org_id) and status = 'forespurt'
    and exists (select 1 from public.vakt_shifts s where s.id = shift_id and s.org_id = vakt_swaps.org_id));
create policy vw_update on public.vakt_swaps for update to authenticated using (public.is_leder(org_id)) with check (public.is_leder(org_id));
create policy vw_delete on public.vakt_swaps for delete to authenticated using (public.is_leder(org_id) or (user_id = auth.uid() and status = 'forespurt'));

create policy vt_select on public.vakt_time for select to authenticated using (public.is_leder(org_id) or user_id = auth.uid());
create policy vt_insert on public.vakt_time for insert to authenticated
  with check (public.is_leder(org_id) or (user_id = auth.uid() and public.is_member(org_id) and approved = false));
create policy vt_update on public.vakt_time for update to authenticated
  using (public.is_leder(org_id) or (user_id = auth.uid() and approved = false))
  with check (public.is_leder(org_id) or (user_id = auth.uid() and approved = false));
create policy vt_delete on public.vakt_time for delete to authenticated using (public.is_leder(org_id));

create policy vset_select on public.vakt_settings for select to authenticated using (public.is_leder(org_id));
create policy vset_write on public.vakt_settings for all to authenticated using (public.is_leder(org_id)) with check (public.is_leder(org_id));
