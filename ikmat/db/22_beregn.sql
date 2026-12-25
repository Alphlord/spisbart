-- Beregn (Auto·Mat) lagrer sine data per sted og avdeling. Nøkkel: «kjokken/automat-data», «felles/avdelinger» osv.
-- Første steg: samme JSON som nettleseren lagret fra før. Normaliserte tabeller (varer, oppskrifter) kommer i neste steg.
create table if not exists public.am_store (
  org_id uuid not null references public.organizations(id) on delete cascade,
  key text not null check (length(key) between 1 and 160),
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (org_id, key));
alter table public.am_store enable row level security;
create policy am_store_all on public.am_store for all to authenticated
  using (public.is_leder(org_id)) with check (public.is_leder(org_id));
grant select, insert, update, delete on public.am_store to authenticated;

-- Felles vareregister og leverandører: delt av alle avdelinger på stedet.
-- «data» holder hele objektet slik Beregn bruker det, så feltene kan utvides uten ny migrasjon.
create table if not exists public.am_leverandor (
  org_id uuid not null references public.organizations(id) on delete cascade,
  id text not null check (length(id) between 1 and 80),
  navn text not null default '' check (length(navn) <= 200),
  data jsonb not null default '{}'::jsonb,
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (org_id, id));
create table if not exists public.am_vare (
  org_id uuid not null references public.organizations(id) on delete cascade,
  id text not null check (length(id) between 1 and 80),
  navn text not null default '' check (length(navn) <= 200),
  leverandor_id text,
  avdelinger text[] not null default '{kjokken}',
  data jsonb not null default '{}'::jsonb,
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (org_id, id));
create index if not exists am_vare_navn on public.am_vare (org_id, navn);
alter table public.am_leverandor enable row level security;
alter table public.am_vare enable row level security;
create policy am_leverandor_all on public.am_leverandor for all to authenticated using (public.is_leder(org_id)) with check (public.is_leder(org_id));
create policy am_vare_all on public.am_vare for all to authenticated using (public.is_leder(org_id)) with check (public.is_leder(org_id));
grant select, insert, update, delete on public.am_leverandor, public.am_vare to authenticated;
