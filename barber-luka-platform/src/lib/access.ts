import "server-only";
import { checkWhopAccess } from "./whop";
import { getSession, type Session } from "./session";
import { db } from "./supabase";

/**
 * Paid-access gate. Order: staff role -> entitlement written by the verified webhook ->
 * live Whop API check (covers the seconds before the first webhook arrives).
 * There is no client-side or simulated path to access.
 */
export async function requireAccess(): Promise<{ session: Session } | { error: "signin" | "payment" }> {
  const session = await getSession();
  if (!session) return { error: "signin" };
  if (session.role !== "customer") return { session };
  const { data } = await db().from("entitlements").select("valid").eq("whop_user_id", session.whop).eq("valid", true).limit(1);
  if (data?.length) return { session };
  const live = await checkWhopAccess(session.whop).catch(() => ({ hasAccess: false }));
  return live.hasAccess ? { session } : { error: "payment" };
}
