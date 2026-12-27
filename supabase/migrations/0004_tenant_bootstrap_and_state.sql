-- ============================================================================
-- Garment Planet OS — Tenant bootstrap, membership & state persistence
-- Fixes:
--   1. current_tenant_id() previously relied on a custom JWT `tenant_id` claim
--      that email/password signup never sets. It now resolves from tenant_members.
--   2. New auth users automatically get a tenant, membership and platform_config.
--   3. factory_state stores the per-tenant application snapshot (RLS isolated)
--      so dashboard data survives across devices when Supabase is configured.
-- ============================================================================

create table if not exists public.tenant_members (
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  role text not null default 'owner'
    check (role in ('owner', 'production_manager', 'floor_supervisor', 'accountant')),
  created_at timestamptz not null default now(),
  primary key (user_id, tenant_id)
);

create index if not exists tenant_members_tenant_idx on public.tenant_members (tenant_id);

alter table public.tenant_members enable row level security;

drop policy if exists tenant_members_self on public.tenant_members;
create policy tenant_members_self on public.tenant_members
  for select using (user_id = auth.uid());

-- SECURITY DEFINER avoids RLS recursion on tenant_members when policies call this function.
create or replace function public.current_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select tm.tenant_id
  from public.tenant_members tm
  where tm.user_id = auth.uid()
  order by tm.created_at
  limit 1;
$$;

create or replace function public.handle_new_user_tenant()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text;
  v_name text;
  v_role text;
  v_tenant_id uuid;
begin
  v_slug := coalesce(nullif(new.raw_user_meta_data ->> 'tenant_slug', ''), 'factory-' || substr(new.id::text, 1, 8));
  if exists (select 1 from public.tenants where slug = v_slug) then
    v_slug := v_slug || '-' || substr(new.id::text, 1, 8);
  end if;

  v_name := coalesce(nullif(new.raw_user_meta_data ->> 'factory_name', ''), 'Factory ' || v_slug);
  v_role := coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'owner');
  if v_role not in ('owner', 'production_manager', 'floor_supervisor', 'accountant') then
    v_role := 'owner';
  end if;

  insert into public.tenants (name, slug, default_locale)
  values (v_name, v_slug, 'ar')
  returning id into v_tenant_id;

  insert into public.tenant_members (user_id, tenant_id, role)
  values (new.id, v_tenant_id, v_role)
  on conflict do nothing;

  insert into public.platform_config (tenant_id)
  values (v_tenant_id)
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user_tenant();

-- Per-tenant application snapshot (rolls, bundles, cut plans, lines, orders...)
create table if not exists public.factory_state (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.factory_state enable row level security;

drop policy if exists tenant_isolation on public.factory_state;
create policy tenant_isolation on public.factory_state
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());
