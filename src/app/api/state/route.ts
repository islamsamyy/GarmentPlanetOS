import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const MAX_STATE_BYTES = 2 * 1024 * 1024; // 2 MB safety limit

async function getTenantId(supabase: NonNullable<Awaited<ReturnType<typeof getSupabaseServerClient>>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, tenantId: null as string | null };
  const { data } = await supabase.rpc("current_tenant_id");
  return { user, tenantId: (data as string | null) ?? null };
}

/** Returns the authenticated tenant's saved factory snapshot (or null if none yet). */
export async function GET() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, demo: true, state: null });
  }

  const { user, tenantId } = await getTenantId(supabase);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!tenantId) return NextResponse.json({ ok: true, state: null });

  const { data, error } = await supabase
    .from("factory_state")
    .select("state, updated_at")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to load factory state" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    state: data?.state ?? null,
    updated_at: data?.updated_at ?? null,
  });
}

/** Saves the authenticated tenant's factory snapshot (RLS enforces isolation). */
export async function PUT(req: NextRequest) {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, demo: true, persisted: false });
  }

  const { user, tenantId } = await getTenantId(supabase);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!tenantId) {
    return NextResponse.json({ error: "No tenant membership found for this user" }, { status: 403 });
  }

  let body: { state?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body?.state || typeof body.state !== "object" || Array.isArray(body.state)) {
    return NextResponse.json({ error: "state object is required" }, { status: 400 });
  }

  if (JSON.stringify(body.state).length > MAX_STATE_BYTES) {
    return NextResponse.json({ error: "State payload is too large" }, { status: 413 });
  }

  const { error } = await supabase.from("factory_state").upsert(
    {
      tenant_id: tenantId,
      state: body.state,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "tenant_id" }
  );

  if (error) {
    return NextResponse.json({ error: "Unable to save factory state" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, persisted: true });
}
