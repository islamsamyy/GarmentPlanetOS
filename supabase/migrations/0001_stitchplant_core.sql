-- ============================================================================
-- StitchPlant OS — Core Multi-Tenant Garment Factory Schema (MES + ERP + OR)
-- Enforces tenant_id multi-tenancy and Row-Level Security (RLS) on every table
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper to extract tenant_id from JWT claims (or session setting)
create or replace function public.current_tenant_id()
returns uuid
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id', '')::uuid,
    nullif(current_setting('app.current_tenant_id', true), '')::uuid
  );
$$;

-- ============================================================================
-- 0. TENANTS & PLATFORM CONFIG (Configurable 6-Station Toggles)
-- ============================================================================
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  default_currency text not null default 'USD',
  default_locale text not null default 'en' check (default_locale in ('en', 'ar')),
  created_at timestamptz not null default now()
);

create table if not exists public.platform_config (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  enable_station_01_fabric_yard boolean not null default true,
  enable_station_02_cutting boolean not null default true,
  enable_station_03_sewing boolean not null default true,
  enable_station_04_subcontracting boolean not null default true,
  enable_station_05_quality boolean not null default true,
  enable_station_06_packing boolean not null default true,
  overhead_rate_per_sam numeric(12, 4) not null default 0.0450,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- SALES ORDERS & STYLES (FOB / CM Pricing)
-- ============================================================================
create table if not exists public.sales_orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  order_code text not null,
  buyer_name text not null,
  style_code text not null,
  style_name text not null,
  pricing_mode text not null check (pricing_mode in ('FOB', 'CM')),
  unit_price numeric(12, 4) not null check (unit_price >= 0),
  ordered_qty integer not null check (ordered_qty > 0),
  ship_date date not null,
  status text not null default 'in_production' check (status in ('draft', 'in_production', 'packed', 'shipped', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (tenant_id, order_code)
);

-- ============================================================================
-- STATION 01: FABRIC ROLL & TRIM YARD
-- ============================================================================
create table if not exists public.fabric_rolls (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  roll_code text not null,
  qr_code text not null,
  fabric_type text not null,
  color text not null,
  shade_lot text not null,
  gsm numeric(8, 2) not null check (gsm > 0),
  width_cm numeric(8, 2) not null check (width_cm > 0),
  length_m numeric(10, 2) not null check (length_m >= 0),
  remaining_m numeric(10, 2) not null check (remaining_m >= 0),
  landed_cost_per_m numeric(12, 4) not null check (landed_cost_per_m >= 0),
  supplier_name text,
  received_at timestamptz not null default now(),
  unique (tenant_id, roll_code)
);

create table if not exists public.trims_inventory (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  trim_code text not null,
  name text not null,
  category text not null check (category in ('zipper', 'button', 'label', 'thread', 'interlining', 'packaging', 'other')),
  unit text not null default 'pcs',
  stock_qty numeric(12, 3) not null default 0,
  unit_cost numeric(12, 4) not null check (unit_cost >= 0),
  updated_at timestamptz not null default now(),
  unique (tenant_id, trim_code)
);

create table if not exists public.style_bom_trims (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sales_order_id uuid not null references public.sales_orders(id) on delete cascade,
  trim_id uuid not null references public.trims_inventory(id) on delete restrict,
  qty_per_garment numeric(10, 4) not null check (qty_per_garment > 0),
  allowance_pct numeric(5, 2) not null default 3.00 check (allowance_pct >= 0)
);

-- ============================================================================
-- STATION 02: CUTTING ROOM & BUNDLE GENERATION
-- ============================================================================
create table if not exists public.cut_plans (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sales_order_id uuid not null references public.sales_orders(id) on delete cascade,
  cut_plan_code text not null,
  fabric_roll_id uuid not null references public.fabric_rolls(id) on delete restrict,
  shade_lot text not null,
  color text not null,
  size_ratio jsonb not null, -- e.g. {"S": 1, "M": 2, "L": 2, "XL": 1}
  plies integer not null check (plies > 0),
  marker_length_m numeric(10, 3) not null check (marker_length_m > 0),
  planned_marker_efficiency_pct numeric(5, 2) not null check (planned_marker_efficiency_pct > 0 and planned_marker_efficiency_pct <= 100),
  actual_marker_efficiency_pct numeric(5, 2) not null check (actual_marker_efficiency_pct > 0 and actual_marker_efficiency_pct <= 100),
  end_bit_waste_m numeric(10, 3) not null default 0 check (end_bit_waste_m >= 0),
  total_fabric_used_m numeric(10, 3) not null check (total_fabric_used_m > 0),
  created_at timestamptz not null default now(),
  unique (tenant_id, cut_plan_code)
);

create table if not exists public.production_bundles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sales_order_id uuid not null references public.sales_orders(id) on delete cascade,
  cut_plan_id uuid not null references public.cut_plans(id) on delete cascade,
  bundle_code text not null, -- e.g. BND-2026-0041
  qr_payload text not null,
  color text not null,
  size text not null,
  shade_lot text not null,
  cut_qty integer not null check (cut_qty > 0),
  current_station smallint not null default 2 check (current_station between 1 and 6),
  created_at timestamptz not null default now(),
  unique (tenant_id, bundle_code)
);

-- ============================================================================
-- STATION 03: SEWING LINES, SAM/SMV & OFFLINE FLOOR TERMINAL
-- ============================================================================
create table if not exists public.sewing_lines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  line_code text not null,
  name text not null,
  operators_count integer not null check (operators_count > 0),
  shift_minutes integer not null default 480 check (shift_minutes > 0),
  hourly_target_pcs integer not null check (hourly_target_pcs > 0),
  unique (tenant_id, line_code)
);

create table if not exists public.style_operations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sales_order_id uuid not null references public.sales_orders(id) on delete cascade,
  op_code text not null,
  op_name text not null,
  sam_minutes numeric(8, 4) not null check (sam_minutes > 0),
  piece_rate numeric(10, 4) not null check (piece_rate >= 0),
  sequence_no integer not null default 1,
  unique (tenant_id, sales_order_id, op_code)
);

create table if not exists public.sewing_scan_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  client_mutation_id uuid not null, -- Offline PWA idempotency key
  bundle_id uuid not null references public.production_bundles(id) on delete cascade,
  sewing_line_id uuid not null references public.sewing_lines(id) on delete restrict,
  operation_id uuid not null references public.style_operations(id) on delete restrict,
  operator_code text not null,
  operator_name text not null,
  completed_qty integer not null check (completed_qty > 0),
  actual_minutes_spent numeric(10, 2) not null check (actual_minutes_spent > 0),
  scanned_at timestamptz not null default now(),
  synced_at timestamptz not null default now(),
  unique (tenant_id, client_mutation_id)
);

-- ============================================================================
-- STATION 04: SUBCONTRACTING, WASHING & FINISHING
-- ============================================================================
create table if not exists public.subcontract_orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  bundle_id uuid not null references public.production_bundles(id) on delete cascade,
  vendor_name text not null,
  process_type text not null check (process_type in ('washing', 'dyeing', 'printing', 'embroidery', 'pressing')),
  sent_qty integer not null check (sent_qty > 0),
  returned_good_qty integer not null default 0 check (returned_good_qty >= 0),
  damaged_qty integer not null default 0 check (damaged_qty >= 0),
  unit_cost numeric(12, 4) not null check (unit_cost >= 0),
  issued_at timestamptz not null default now(),
  returned_at timestamptz
);

-- ============================================================================
-- STATION 05: QC & AQL INSPECTION
-- ============================================================================
create table if not exists public.qc_inspections (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  bundle_id uuid not null references public.production_bundles(id) on delete cascade,
  inspector_name text not null,
  inspection_type text not null default 'end_line' check (inspection_type in ('inline', 'end_line', 'aql_final')),
  pass_qty integer not null default 0 check (pass_qty >= 0),
  rework_qty integer not null default 0 check (rework_qty >= 0),
  grade_b_qty integer not null default 0 check (grade_b_qty >= 0),
  reject_qty integer not null default 0 check (reject_qty >= 0),
  defect_code text,
  inspected_at timestamptz not null default now()
);

-- ============================================================================
-- STATION 06: PACKING LIST, CARTONS & EXPORT MARGIN
-- ============================================================================
create table if not exists public.packing_cartons (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sales_order_id uuid not null references public.sales_orders(id) on delete cascade,
  carton_code text not null,
  qr_payload text not null,
  pack_type text not null check (pack_type in ('ratio_pack', 'solid_size', 'assorted')),
  size_breakdown jsonb not null, -- e.g. {"S": 4, "M": 8, "L": 8, "XL": 4}
  total_pcs integer not null check (total_pcs > 0),
  gross_weight_kg numeric(8, 2) not null check (gross_weight_kg > 0),
  net_weight_kg numeric(8, 2) not null check (net_weight_kg > 0),
  packed_at timestamptz not null default now(),
  unique (tenant_id, carton_code)
);

-- ============================================================================
-- INDEXES FOR TENANT ISOLATION & HOT QUERIES
-- ============================================================================
create index if not exists idx_sales_orders_tenant on public.sales_orders(tenant_id);
create index if not exists idx_fabric_rolls_tenant_shade on public.fabric_rolls(tenant_id, shade_lot);
create index if not exists idx_cut_plans_tenant_order on public.cut_plans(tenant_id, sales_order_id);
create index if not exists idx_bundles_tenant_order on public.production_bundles(tenant_id, sales_order_id);
create index if not exists idx_sewing_logs_tenant_bundle on public.sewing_scan_logs(tenant_id, bundle_id);
create index if not exists idx_subcontract_tenant_bundle on public.subcontract_orders(tenant_id, bundle_id);
create index if not exists idx_qc_tenant_bundle on public.qc_inspections(tenant_id, bundle_id);
create index if not exists idx_cartons_tenant_order on public.packing_cartons(tenant_id, sales_order_id);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'platform_config',
    'sales_orders',
    'fabric_rolls',
    'trims_inventory',
    'style_bom_trims',
    'cut_plans',
    'production_bundles',
    'sewing_lines',
    'style_operations',
    'sewing_scan_logs',
    'subcontract_orders',
    'qc_inspections',
    'packing_cartons'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format('drop policy if exists tenant_isolation on public.%I;', tbl);
    execute format(
      'create policy tenant_isolation on public.%I for all using (tenant_id = public.current_tenant_id()) with check (tenant_id = public.current_tenant_id());',
      tbl
    );
  end loop;
end $$;

alter table public.tenants enable row level security;
drop policy if exists tenant_self_access on public.tenants;
create policy tenant_self_access on public.tenants
  for select using (id = public.current_tenant_id());
