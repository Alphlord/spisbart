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
