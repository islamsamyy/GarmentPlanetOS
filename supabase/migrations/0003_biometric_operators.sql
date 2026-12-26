-- ============================================================================
-- StitchPlant OS — 80-Machine Floor Biometric Attendance & Operator Efficiency
-- Supports ZKTeco / Hikvision / ADMS push devices via idempotent webhook sync
-- ============================================================================

create table if not exists public.sewing_machines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sewing_line_id uuid references public.sewing_lines(id) on delete set null,
  machine_code text not null, -- e.g. M-01 .. M-80
  machine_type text not null check (machine_type in ('lockstitch', 'overlock', 'flatlock', 'buttonhole', 'bartack', 'chainstitch', 'other')),
  status text not null default 'active' check (status in ('active', 'maintenance', 'idle')),
  unique (tenant_id, machine_code)
);

create table if not exists public.operators (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  operator_code text not null, -- e.g. OPR-001 .. OPR-080
  full_name text not null,
  biometric_device_user_id text not null, -- Matches fingerprint terminal ID
  default_machine_id uuid references public.sewing_machines(id) on delete set null,
  skill_grade text not null default 'B' check (skill_grade in ('A', 'B', 'C', 'trainee')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, operator_code),
  unique (tenant_id, biometric_device_user_id)
);

create table if not exists public.biometric_attendance_punches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  device_serial text not null,
  biometric_device_user_id text not null,
  operator_id uuid references public.operators(id) on delete set null,
  punch_type text not null check (punch_type in ('check_in', 'check_out', 'break_start', 'break_end')),
  punched_at timestamptz not null,
  raw_payload jsonb,
  unique (tenant_id, device_serial, biometric_device_user_id, punched_at)
);

alter table public.sewing_machines enable row level security;
alter table public.operators enable row level security;
alter table public.biometric_attendance_punches enable row level security;

drop policy if exists tenant_isolation on public.sewing_machines;
create policy tenant_isolation on public.sewing_machines
  for all using (tenant_id = public.current_tenant_id()) with check (tenant_id = public.current_tenant_id());

drop policy if exists tenant_isolation on public.operators;
create policy tenant_isolation on public.operators
  for all using (tenant_id = public.current_tenant_id()) with check (tenant_id = public.current_tenant_id());

drop policy if exists tenant_isolation on public.biometric_attendance_punches;
create policy tenant_isolation on public.biometric_attendance_punches
  for all using (tenant_id = public.current_tenant_id()) with check (tenant_id = public.current_tenant_id());

-- Daily Individual Operator Efficiency & Attendance View (security_invoker)
create or replace view public.v_operator_daily_efficiency
with (security_invoker = true) as
with daily_attendance as (
  select
    tenant_id,
    biometric_device_user_id,
    (punched_at at time zone 'UTC')::date as work_date,
    min(case when punch_type = 'check_in' then punched_at end) as first_in,
    max(case when punch_type = 'check_out' then punched_at end) as last_out,
    greatest(
      extract(epoch from (
        coalesce(max(case when punch_type = 'check_out' then punched_at end), now())
        - min(case when punch_type = 'check_in' then punched_at end)
      )) / 60.0,
      0
    ) as attended_minutes
  from public.biometric_attendance_punches
  group by tenant_id, biometric_device_user_id, (punched_at at time zone 'UTC')::date
),
daily_production as (
  select
    sl.tenant_id,
    sl.operator_code,
    (sl.scanned_at at time zone 'UTC')::date as work_date,
    sum(sl.completed_qty) as total_pcs,
    sum(sl.completed_qty * op.sam_minutes) as earned_sam_minutes,
    sum(sl.completed_qty * op.piece_rate) as piece_rate_earnings
  from public.sewing_scan_logs sl
  join public.style_operations op on op.id = sl.operation_id
  group by sl.tenant_id, sl.operator_code, (sl.scanned_at at time zone 'UTC')::date
)
select
  op.tenant_id,
  op.id as operator_id,
  op.operator_code,
  op.full_name,
  op.skill_grade,
  op.biometric_device_user_id,
  coalesce(dp.work_date, da.work_date) as work_date,
  round(coalesce(da.attended_minutes, 0)::numeric, 1) as attended_minutes,
  coalesce(dp.total_pcs, 0) as total_pcs,
  round(coalesce(dp.earned_sam_minutes, 0)::numeric, 2) as earned_sam_minutes,
  round(
    case
      when coalesce(da.attended_minutes, 0) > 0 then
        (coalesce(dp.earned_sam_minutes, 0) / da.attended_minutes) * 100.0
      else 0
    end::numeric,
    1
  ) as operator_efficiency_pct,
  round(coalesce(dp.piece_rate_earnings, 0)::numeric, 2) as piece_rate_earnings
from public.operators op
left join daily_production dp on dp.tenant_id = op.tenant_id and dp.operator_code = op.operator_code
left join daily_attendance da on da.tenant_id = op.tenant_id
  and da.biometric_device_user_id = op.biometric_device_user_id
  and (dp.work_date is null or da.work_date = dp.work_date);
