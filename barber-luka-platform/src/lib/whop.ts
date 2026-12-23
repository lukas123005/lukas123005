import "server-only";
import { WhopClient } from "@whop/sdk";
import { env } from "./env";

/** Server-side Whop client authenticated with the app API key. */
export function whop() {
  return new WhopClient({ token: env().WHOP_API_KEY });
}

/**
 * Live access check against Whop: is this user a paying customer of the product?
 * Used at sign-in and as a fallback when no webhook has been received yet.
 */
export async function checkWhopAccess(whopUserId: string) {
  const res = await whop().users.checkAccess({ id: whopUserId, resource_id: env().WHOP_PRODUCT_ID });
  return { hasAccess: res.has_access, level: res.access_level };
}

const OAUTH_AUTHORIZE = "https://whop.com/oauth/";
const OAUTH_TOKEN = "https://api.whop.com/api/oauth/token";

export function authorizeUrl(state: string) {
  const u = new URL(OAUTH_AUTHORIZE);
  u.searchParams.set("client_id", env().WHOP_APP_ID);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", "read_user");
  u.searchParams.set("state", state);
  u.searchParams.set("redirect_uri", `${env().NEXT_PUBLIC_SITE_URL}/api/auth/callback`);
  return u.toString();
}

/** Exchanges the OAuth code for a user token, then reads who the user is. */
export async function exchangeCode(code: string) {
  const r = await fetch(OAUTH_TOKEN, {
    method: "POST",
    headers: { "content-type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      code,
      client_id: env().WHOP_APP_ID,
      client_secret: env().WHOP_API_KEY,
      grant_type: "authorization_code",
      redirect_uri: `${env().NEXT_PUBLIC_SITE_URL}/api/auth/callback`,
    }),
  });
  if (!r.ok) throw new Error(`Whop token exchange failed: ${r.status}`);
  const tokens = (await r.json()) as { access_token: string };
  const me = await new WhopClient({ token: tokens.access_token }).users.me();
  return { id: me.id, username: me.username ?? null, email: (me as { email?: string | null }).email ?? null, name: me.name ?? null };
}
