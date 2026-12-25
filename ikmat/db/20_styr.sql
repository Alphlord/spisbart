-- Styr (dashbord): daglige driftstall per virksomhet og notater knyttet til dato. Migrasjon styr_drift.
create table public.drift_dag (
  org_id uuid not null references public.organizations(id) on delete cascade,
  date date not null,
  omsetning numeric(12,2),
  varekost numeric(12,2),
  svinn numeric(12,2),
  lonn_planlagt numeric(12,2),
  lonn_faktisk numeric(12,2),
  timer_planlagt numeric(7,2),
  timer_faktisk numeric(7,2),
  rutiner_planlagt integer,
  rutiner_utfort integer,
  avvik_apne integer,
  temp_utenfor integer,
  updated_at timestamptz not null default now(),
  primary key (org_id, date)
);
create table public.drift_notat (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  date date not null,
  text text not null check (length(text) between 1 and 1000),
  author uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null default '' check (length(author_name) <= 80),
  created_at timestamptz not null default now()
);
create index on public.drift_notat (org_id, date);
create index on public.drift_notat (author);
alter table public.drift_dag enable row level security;
alter table public.drift_notat enable row level security;
-- Tallene (inkl. lønn) ser bare leder. Skriving skjer fra server eller leder.
create policy dd_select on public.drift_dag for select to authenticated using (public.is_leder(org_id));
create policy dd_write on public.drift_dag for all to authenticated using (public.is_leder(org_id)) with check (public.is_leder(org_id));
-- Notater: alle i virksomheten leser og skriver egne. Leder kan slette alle.
create policy dn_select on public.drift_notat for select to authenticated using (public.is_member(org_id));
create policy dn_insert on public.drift_notat for insert to authenticated with check (public.is_member(org_id) and author = (select auth.uid()));
create policy dn_delete on public.drift_notat for delete to authenticated using (public.is_leder(org_id) or author = (select auth.uid()));
create policy dn_update on public.drift_notat for update to authenticated using (public.is_leder(org_id) or author = (select auth.uid())) with check (public.is_member(org_id) and (public.is_leder(org_id) or author = (select auth.uid())));
alter table public.drift_notat add column if not exists task_id uuid references public.tasks(id) on delete set null;
