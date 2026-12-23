import { unwrapWebhook, WebhookVerificationError } from "@whop/sdk/helpers";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { db } from "@/lib/supabase";

/**
 * Whop webhook receiver. The signature (Standard Webhooks) is verified against the RAW body
 * with the endpoint secret (ws_...). Unverified requests are rejected; nothing here trusts the client.
 */
type MembershipPayload = { id: string; user_id: string | null; product_id?: string; product?: { id: string }; status: string; renewal_period_end?: string | null };
const VALID = new Set(["active", "trialing", "canceling", "past_due"]);

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const headers = Object.fromEntries(req.headers.entries());
  let event: { type: string; data: MembershipPayload };
  try {
    event = unwrapWebhook(raw, { headers, key: env().WHOP_WEBHOOK_SECRET }) as typeof event;
  } catch (e) {
    if (e instanceof WebhookVerificationError) return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    throw e;
  }

  const supa = db();
  const webhookId = headers["webhook-id"];
  const dup = await supa.from("whop_events").insert({ webhook_id: webhookId, type: event.type, payload: event }).select("webhook_id");
  if (dup.error?.code === "23505") return NextResponse.json({ ok: true, duplicate: true }); // already processed

  if (event.type.startsWith("membership.")) {
    const m = event.data;
    const productId = m.product_id ?? m.product?.id ?? "";
    if (productId === env().WHOP_PRODUCT_ID && m.user_id) {
      const valid = event.type === "membership.deactivated" || event.type === "membership.went_invalid" ? false
        : event.type === "membership.activated" || event.type === "membership.went_valid" ? true
        : VALID.has(m.status);
      await supa.from("entitlements").upsert(
        { whop_membership_id: m.id, whop_user_id: m.user_id, whop_product_id: productId, status: m.status, valid,
          renewal_period_end: m.renewal_period_end ?? null, last_event: event.type, updated_at: new Date().toISOString() },
        { onConflict: "whop_membership_id" },
      );
    }
  }
  return NextResponse.json({ ok: true });
}
