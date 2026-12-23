import { unwrapWebhook, WebhookVerificationError } from "@whop/sdk/helpers";
import { Webhook } from "standardwebhooks";
import { describe, expect, it } from "vitest";

// Same scheme Whop uses: Standard Webhooks, HMAC keyed with the full ws_ secret string.
const secret = "ws_test_secret_0123456789abcdef";
const raw = Buffer.from(secret, "utf8").toString("base64");
const body = JSON.stringify({ type: "membership.activated", data: { id: "mem_1", user_id: "user_1", product_id: "prod_1", status: "active" } });

function sign(payload: string, key = raw) {
  const id = "msg_1", ts = new Date();
  const sig = new Webhook(key).sign(id, ts, payload);
  return { "webhook-id": id, "webhook-timestamp": String(Math.floor(ts.getTime() / 1000)), "webhook-signature": sig };
}

describe("Whop webhook verification", () => {
  it("accepts a correctly signed body", () => {
    const ev = unwrapWebhook(body, { headers: sign(body), key: secret }) as { type: string };
    expect(ev.type).toBe("membership.activated");
  });
  it("rejects a tampered body (no simulated payments)", () => {
    const h = sign(body);
    expect(() => unwrapWebhook(body.replace("active", "trialing"), { headers: h, key: secret })).toThrow(WebhookVerificationError);
  });
  it("rejects a missing signature", () => {
    expect(() => unwrapWebhook(body, { headers: {}, key: secret })).toThrow(WebhookVerificationError);
  });
});
