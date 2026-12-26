-- ============================================================================
-- StitchPlant OS — SQL-First Zero-Drift Costing & Analytics Views
-- All views use security_invoker = true so caller RLS policies always apply.
-- ============================================================================

-- 1. Bundle Cumulative Cost & Automatic Reject Cost Redistribution View
create or replace view public.v_bundle_unit_economics
with (security_invoker = true) as
with cut_bundle_totals as (
  select
    cp.id as cut_plan_id,
    cp.tenant_id,
    cp.total_fabric_used_m * fr.landed_cost_per_m as total_cut_fabric_cost,
    sum(pb.cut_qty) as total_cut_pcs
  from public.cut_plans cp
  join public.fabric_rolls fr on fr.id = cp.fabric_roll_id
  join public.production_bundles pb on pb.cut_plan_id = cp.id
  group by cp.id, cp.tenant_id, cp.total_fabric_used_m, fr.landed_cost_per_m
),
trim_cost_per_garment as (
  select
    sbt.sales_order_id,
    sum(sbt.qty_per_garment * (1 + sbt.allowance_pct / 100.0) * ti.unit_cost) as trim_unit_cost
  from public.style_bom_trims sbt
  join public.trims_inventory ti on ti.id = sbt.trim_id
  group by sbt.sales_order_id
),
sewing_costs as (
  select
    sl.bundle_id,
    sum(sl.completed_qty * so.piece_rate) as piece_rate_labor_cost,
    sum(sl.completed_qty * so.sam_minutes) as earned_sam_minutes,
    sum(sl.actual_minutes_spent) as actual_minutes_spent
  from public.sewing_scan_logs sl
  join public.style_operations so on so.id = sl.operation_id
  group by sl.bundle_id
),
subcontract_costs as (
  select
    sc.bundle_id,
    sum(sc.sent_qty * sc.unit_cost) as subcontract_total_cost,
    sum(sc.damaged_qty) as subcontract_damaged_qty
  from public.subcontract_orders sc
  group by sc.bundle_id
),
qc_summary as (
  select
    qi.bundle_id,
    sum(qi.pass_qty) as grade_a_pass_qty,
    sum(qi.rework_qty) as rework_qty,
    sum(qi.grade_b_qty) as grade_b_qty,
    sum(qi.reject_qty) as reject_qty
  from public.qc_inspections qi
  group by qi.bundle_id
)
select
  pb.id as bundle_id,
  pb.tenant_id,
  pb.sales_order_id,
  pb.bundle_code,
  pb.color,
  pb.size,
  pb.shade_lot,
  pb.cut_qty,
  -- Allocated fabric cost (including marker & end-bit waste)
  round((cbt.total_cut_fabric_cost / nullif(cbt.total_cut_pcs, 0)) * pb.cut_qty, 4) as fabric_cost,
  -- Trims BOM cost
  round(coalesce(tcg.trim_unit_cost, 0) * pb.cut_qty, 4) as trim_cost,
  -- Piece-rate sewing labor + factory overhead per earned SAM
  round(coalesce(scw.piece_rate_labor_cost, 0), 4) as labor_cost,
  round(coalesce(scw.earned_sam_minutes, 0) * coalesce(pc.overhead_rate_per_sam, 0.045), 4) as overhead_cost,
  -- Subcontracting / Washing / Finishing cost
  round(coalesce(sub.subcontract_total_cost, 0), 4) as subcontract_cost,
  -- Total accumulated bundle cost before redistribution
  round(
    (cbt.total_cut_fabric_cost / nullif(cbt.total_cut_pcs, 0)) * pb.cut_qty
    + coalesce(tcg.trim_unit_cost, 0) * pb.cut_qty
    + coalesce(scw.piece_rate_labor_cost, 0)
    + coalesce(scw.earned_sam_minutes, 0) * coalesce(pc.overhead_rate_per_sam, 0.045)
    + coalesce(sub.subcontract_total_cost, 0),
    4
  ) as total_accumulated_cost,
  -- Surviving Grade-A quantity
  coalesce(qc.grade_a_pass_qty, greatest(pb.cut_qty - coalesce(sub.subcontract_damaged_qty, 0), 0)) as surviving_grade_a_qty,
  coalesce(qc.reject_qty, 0) + coalesce(qc.grade_b_qty, 0) + coalesce(sub.subcontract_damaged_qty, 0) as total_loss_qty,
  -- Nominal cost per cut garment vs. True Redistributed Cost per Grade-A garment
  round(
    (
      (cbt.total_cut_fabric_cost / nullif(cbt.total_cut_pcs, 0)) * pb.cut_qty
      + coalesce(tcg.trim_unit_cost, 0) * pb.cut_qty
      + coalesce(scw.piece_rate_labor_cost, 0)
      + coalesce(scw.earned_sam_minutes, 0) * coalesce(pc.overhead_rate_per_sam, 0.045)
      + coalesce(sub.subcontract_total_cost, 0)
    ) / nullif(pb.cut_qty, 0),
    4
  ) as nominal_unit_cost,
  round(
    (
      (cbt.total_cut_fabric_cost / nullif(cbt.total_cut_pcs, 0)) * pb.cut_qty
      + coalesce(tcg.trim_unit_cost, 0) * pb.cut_qty
      + coalesce(scw.piece_rate_labor_cost, 0)
      + coalesce(scw.earned_sam_minutes, 0) * coalesce(pc.overhead_rate_per_sam, 0.045)
      + coalesce(sub.subcontract_total_cost, 0)
    ) / nullif(coalesce(qc.grade_a_pass_qty, greatest(pb.cut_qty - coalesce(sub.subcontract_damaged_qty, 0), 0)), 0),
    4
  ) as redistributed_grade_a_unit_cost
from public.production_bundles pb
join cut_bundle_totals cbt on cbt.cut_plan_id = pb.cut_plan_id
left join trim_cost_per_garment tcg on tcg.sales_order_id = pb.sales_order_id
left join sewing_costs scw on scw.bundle_id = pb.id
left join subcontract_costs sub on sub.bundle_id = pb.id
left join qc_summary qc on qc.bundle_id = pb.id
left join public.platform_config pc on pc.tenant_id = pb.tenant_id;

-- 2. Sales Order Export Margin View (FOB / CM True Gross Margin %)
create or replace view public.v_sales_order_margin
with (security_invoker = true) as
select
  so.id as sales_order_id,
  so.tenant_id,
  so.order_code,
  so.buyer_name,
  so.style_code,
  so.style_name,
  so.pricing_mode,
  so.unit_price,
  so.ordered_qty,
  coalesce(sum(bue.cut_qty), 0) as total_cut_qty,
  coalesce(sum(bue.surviving_grade_a_qty), 0) as total_grade_a_qty,
  coalesce(sum(bue.total_loss_qty), 0) as total_loss_qty,
  round(coalesce(sum(bue.total_accumulated_cost), 0), 2) as total_cost,
  round(coalesce(sum(bue.surviving_grade_a_qty), 0) * so.unit_price, 2) as projected_revenue,
  round(
    (coalesce(sum(bue.surviving_grade_a_qty), 0) * so.unit_price) - coalesce(sum(bue.total_accumulated_cost), 0),
    2
  ) as gross_profit,
  round(
    case
      when coalesce(sum(bue.surviving_grade_a_qty), 0) * so.unit_price > 0 then
        (((coalesce(sum(bue.surviving_grade_a_qty), 0) * so.unit_price) - coalesce(sum(bue.total_accumulated_cost), 0))
        / (coalesce(sum(bue.surviving_grade_a_qty), 0) * so.unit_price)) * 100.0
      else 0
    end,
    2
  ) as true_gross_margin_pct
from public.sales_orders so
left join public.v_bundle_unit_economics bue on bue.sales_order_id = so.id
group by so.id, so.tenant_id, so.order_code, so.buyer_name, so.style_code, so.style_name, so.pricing_mode, so.unit_price, so.ordered_qty;

-- 3. Sewing Line SAM Efficiency & Piece-Rate Payroll View
create or replace view public.v_sewing_line_efficiency
with (security_invoker = true) as
select
  sl.tenant_id,
  sl.sewing_line_id,
  ln.line_code,
  ln.name as line_name,
  ln.hourly_target_pcs,
  sum(sl.completed_qty) as total_completed_pcs,
  round(sum(sl.completed_qty * op.sam_minutes), 2) as total_earned_sam,
  round(sum(sl.actual_minutes_spent), 2) as total_actual_minutes,
  round(
    (sum(sl.completed_qty * op.sam_minutes) / nullif(sum(sl.actual_minutes_spent), 0)) * 100.0,
    2
  ) as sam_efficiency_pct,
  round(sum(sl.completed_qty * op.piece_rate), 2) as total_piece_rate_payroll
from public.sewing_scan_logs sl
join public.sewing_lines ln on ln.id = sl.sewing_line_id
join public.style_operations op on op.id = sl.operation_id
group by sl.tenant_id, sl.sewing_line_id, ln.line_code, ln.name, ln.hourly_target_pcs;
