import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_PUNCH_TYPES = ["check_in", "check_out", "break_start", "break_end"] as const;

/**
 * Biometric Attendance Webhook (ZKTeco ADMS / Hikvision ISAPI / Generic Push)
 * Receives fingerprint check-in/check-out punches idempotently.
 *
 * - When Supabase service-role env vars are configured, the punch is persisted
 *   into `biometric_attendance_punches` with the DB unique constraint providing
 *   idempotency (tenant_id, device_serial, biometric_device_user_id, punched_at).
 * - When `BIOMETRIC_WEBHOOK_SECRET` is set, requests must send a matching
 *   `x-webhook-secret` header.
 * - Without Supabase, the route responds in demo mode with `persisted: false`.
 */
export async function POST(req: NextRequest) {
  try {
    const expectedSecret = process.env.BIOMETRIC_WEBHOOK_SECRET;
    if (expectedSecret && req.headers.get("x-webhook-secret") !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized device" }, { status: 401 });
    }

    const body = await req.json();
    const {
      device_serial,
      biometric_device_user_id,
      punch_type = "check_in",
      punched_at = new Date().toISOString(),
      tenant_id,
    } = body ?? {};

    if (!device_serial || !biometric_device_user_id) {
      return NextResponse.json(
        { error: "Missing required fields: device_serial, biometric_device_user_id" },
        { status: 400 }
      );
    }

    if (!ALLOWED_PUNCH_TYPES.includes(punch_type)) {
      return NextResponse.json(
        { error: `Invalid punch_type. Allowed: ${ALLOWED_PUNCH_TYPES.join(", ")}` },
        { status: 400 }
      );
    }

    const punchedDate = new Date(punched_at);
    if (Number.isNaN(punchedDate.getTime())) {
      return NextResponse.json({ error: "Invalid punched_at timestamp" }, { status: 400 });
    }

    const idempotencyKey = `${device_serial}:${biometric_device_user_id}:${punched_at}`;
    const admin = getSupabaseAdminClient();
    const resolvedTenantId = tenant_id || process.env.BIOMETRIC_TENANT_ID;

    if (!admin) {
      return NextResponse.json({
        ok: true,
        persisted: false,
        demo: true,
        idempotency_key: idempotencyKey,
        recorded: { device_serial, biometric_device_user_id, punch_type, punched_at },
      });
    }

    if (!resolvedTenantId) {
      return NextResponse.json(
        { error: "Missing tenant_id (provide in payload or BIOMETRIC_TENANT_ID)" },
        { status: 400 }
      );
    }

    const { data: operator } = await admin
      .from("operators")
      .select("id")
      .eq("tenant_id", resolvedTenantId)
      .eq("biometric_device_user_id", biometric_device_user_id)
      .maybeSingle();

    const { data: inserted, error } = await admin
      .from("biometric_attendance_punches")
      .upsert(
        {
          tenant_id: resolvedTenantId,
          device_serial,
          biometric_device_user_id,
          operator_id: operator?.id ?? null,
          punch_type,
          punched_at: punchedDate.toISOString(),
          raw_payload: body,
        },
        {
          onConflict: "tenant_id,device_serial,biometric_device_user_id,punched_at",
          ignoreDuplicates: true,
        }
      )
      .select("id")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Unable to record punch" }, { status: 500 });
    }

    return NextResponse.json(
      {
        ok: true,
        persisted: true,
        duplicate: !inserted,
        idempotency_key: idempotencyKey,
        punch_id: inserted?.id ?? null,
      },
      { status: inserted ? 201 : 200 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
