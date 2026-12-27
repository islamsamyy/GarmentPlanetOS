import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { FloorScanMutation } from "@/lib/offline-queue";

function isValidMutation(m: unknown): m is FloorScanMutation {
  if (!m || typeof m !== "object") return false;
  const x = m as Partial<FloorScanMutation>;
  return (
    typeof x.client_mutation_id === "string" &&
    x.client_mutation_id.length > 0 &&
    typeof x.bundle_code === "string" &&
    typeof x.line_code === "string" &&
    typeof x.op_code === "string" &&
    typeof x.operator_code === "string" &&
    typeof x.completed_qty === "number" &&
    x.completed_qty > 0 &&
    typeof x.actual_minutes_spent === "number" &&
    x.actual_minutes_spent > 0
  );
}

/**
 * Receives offline-first floor scan mutations from /dashboard/floor-terminal.
 * Idempotent per (tenant_id, client_mutation_id). Uses the caller's Supabase
 * session so Row-Level Security isolates each tenant; relation IDs are resolved
 * server-side from business codes. In demo mode (no Supabase) the queue is
 * acknowledged without persistence.
 */
export async function POST(req: NextRequest) {
  let body: { mutations?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const mutations = Array.isArray(body?.mutations) ? body.mutations : [];
  if (mutations.length === 0) {
    return NextResponse.json({ error: "mutations array is required" }, { status: 400 });
  }
  if (mutations.length > 200) {
    return NextResponse.json({ error: "Too many mutations (max 200 per request)" }, { status: 413 });
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      demo: true,
      persisted: false,
      synced: mutations.filter(isValidMutation).map((m) => m.client_mutation_id),
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const synced: string[] = [];
  const failed: Array<{ client_mutation_id: string; error: string }> = [];

  for (const raw of mutations) {
    if (!isValidMutation(raw)) {
      failed.push({ client_mutation_id: String((raw as { client_mutation_id?: unknown })?.client_mutation_id ?? "unknown"), error: "Invalid mutation payload" });
      continue;
    }
    const m = raw;

    const [bundleRes, lineRes, opRes] = await Promise.all([
      supabase.from("production_bundles").select("id, tenant_id").eq("bundle_code", m.bundle_code).maybeSingle(),
      supabase.from("sewing_lines").select("id").eq("line_code", m.line_code).maybeSingle(),
      supabase.from("style_operations").select("id").eq("op_code", m.op_code).limit(1).maybeSingle(),
    ]);

    if (!bundleRes.data || !lineRes.data || !opRes.data) {
      failed.push({ client_mutation_id: m.client_mutation_id, error: "Unknown bundle, line or operation code" });
      continue;
    }

    const { error } = await supabase.from("sewing_scan_logs").upsert(
      {
        tenant_id: bundleRes.data.tenant_id,
        client_mutation_id: m.client_mutation_id,
        bundle_id: bundleRes.data.id,
        sewing_line_id: lineRes.data.id,
        operation_id: opRes.data.id,
        operator_code: m.operator_code,
        operator_name: m.operator_name,
        completed_qty: m.completed_qty,
        actual_minutes_spent: m.actual_minutes_spent,
        scanned_at: m.scanned_at,
      },
      { onConflict: "tenant_id,client_mutation_id", ignoreDuplicates: true }
    );

    if (error) {
      failed.push({ client_mutation_id: m.client_mutation_id, error: "Unable to persist scan" });
    } else {
      synced.push(m.client_mutation_id);
    }
  }

  return NextResponse.json({ ok: failed.length === 0, persisted: true, synced, failed });
}
