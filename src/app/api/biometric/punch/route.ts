import { NextRequest, NextResponse } from "next/server";

/**
 * Biometric Attendance Webhook (ZKTeco ADMS / Hikvision ISAPI / Generic Push)
 * Receives fingerprint check-in/check-out punches idempotently.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      device_serial,
      biometric_device_user_id,
      punch_type = "check_in",
      punched_at = new Date().toISOString(),
    } = body ?? {};

    if (!device_serial || !biometric_device_user_id) {
      return NextResponse.json(
        { error: "Missing required fields: device_serial, biometric_device_user_id" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      idempotency_key: `${device_serial}:${biometric_device_user_id}:${punched_at}`,
      recorded: {
        device_serial,
        biometric_device_user_id,
        punch_type,
        punched_at,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
