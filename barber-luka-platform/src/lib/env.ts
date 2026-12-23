import "server-only";
import { z } from "zod";

/** Server-only configuration. Never import this file from a client component. */
const schema = z.object({
  WHOP_API_KEY: z.string().min(10),
  WHOP_APP_ID: z.string().startsWith("app_"),
  WHOP_PRODUCT_ID: z.string().startsWith("prod_"),
  WHOP_WEBHOOK_SECRET: z.string().startsWith("ws_"),
  WHOP_CHECKOUT_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
  SESSION_SECRET: z.string().min(32),
  ADMIN_WHOP_USER_IDS: z.string().default(""),
});

let cached: z.infer<typeof schema> | null = null;
export function env() {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}
