-- Moduler og Frister. Alle felt er additive; eksisterende rader får standardverdier.
alter table public.organizations
  add column if not exists modules jsonb not null default '{}'::jsonb,
  add column if not exists municipality text,
  add column if not exists company_form text not null default 'as' check (company_form in ('as','enk'));
-- Status for hver frist. Fristene selv regnes ut i appen (frister.js); her lagres bare det leder har gjort. Bare leder har tilgang.
create table if not exists public.deadline_state (
  org_id uuid not null references public.organizations(id) on delete cascade,
  key text not null,
  steps jsonb not null default '[]'::jsonb,
  due_override date,
  done_at timestamptz,
  done_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  primary key (org_id, key));
alter table public.deadline_state enable row level security;
create policy deadline_state_all on public.deadline_state for all to authenticated
  using (public.is_leder(org_id)) with check (public.is_leder(org_id));
grant select, insert, update, delete on public.deadline_state to authenticated;
