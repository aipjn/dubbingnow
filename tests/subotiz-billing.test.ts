import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { Backend } from "../server/backend";
import { computeSubotizSignature } from "../server/billing/subotiz";
import type { ServerConfig } from "../server/config";
import { Store } from "../server/store";

function makeConfig(
  dataDir: string,
  overrides: Partial<ServerConfig> = {},
): ServerConfig {
  return {
    persistence: "local",
    jobExecution: "worker",
    dataDir,
    origin: "https://dubbingnow.com",
    signingSecret: "a".repeat(48),
    googleKey: "",
    textModel: "gemini-3.8-flash",
    standardTtsModel: "gemini-3.8-flash-lite-tts",
    fidelityTtsModel: "gemini-3.8-flash-tts",
    ffmpeg: "ffmpeg",
    ffprobe: "ffprobe",
    authIssuer: "https://example.us.auth0.com/",
    authAudience: "https://api.dubbingnow.com",
    adminSubjects: [],
    turnstileSecret: "",
    allowedOrigins: ["https://dubbingnow.com"],
    trustProxy: false,
    guestIpUses: 3,
    maxFileBytes: 100_000_000,
    retentionMs: 86_400_000,
    maxSegments: 600,
    signupCreditsCap: 50,
    subotizApiBaseUrl: "https://api.sandbox.subotiz.com",
    subotizApiKey: "sk_test_current_key_123456",
    subotizPreviousApiKey: "sk_test_previous_key_999999",
    subotizPriceIds: {
      starter_pack: "price_starter_100",
      creator: "price_creator_200",
      studio: "price_studio_600",
    },
    ...overrides,
  };
}

function makeSignedWebhookRequest(
  payload: Record<string, unknown>,
  secret: string,
  timestamp = String(Date.now()),
  overrideSignature?: string,
) {
  const rawBody = JSON.stringify(payload);
  const sig =
    overrideSignature ?? computeSubotizSignature(timestamp, rawBody, secret);
  return new Request("https://dubbingnow.com/api/webhooks/subotiz", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Timestamp": timestamp,
      "X-Signature": sig,
    },
    body: rawBody,
  });
}

test("Subotiz checkout, webhook idempotency, subscription renewal, and key rotation", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "dubbingnow-subotiz-"));
  const store = new Store(makeConfig(dir));
  const capturedBodies: Record<string, unknown>[] = [];
  const capturedHeaders: Headers[] = [];

  const mockFetch: typeof fetch = async (_url, init) => {
    capturedHeaders.push(new Headers(init?.headers));
    capturedBodies.push(JSON.parse(String(init?.body || "{}")));
    return Response.json({
      session_id: "sess_subotiz_001",
      url: "https://checkout.sandbox.subotiz.com/s/sess_subotiz_001",
      expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
    });
  };

  const identities: Record<string, { subject: string; email: string; name: string }> = {
    "user-a": { subject: "auth0|alice", email: "alice@example.com", name: "Alice" },
    "user-b": { subject: "auth0|bob", email: "bob@example.com", name: "Bob" },
  };

  const config = makeConfig(dir);
  const backend = new Backend(config, store, {
    billingFetch: mockFetch,
    verifyIdentity: async (token) => {
      const id = identities[token];
      if (!id) throw new Error("unknown token");
      return { issuer: config.authIssuer, ...id };
    },
  });

  try {
    // 1. Plans list includes starter_pack + creator + studio with available=true
    const plansRes = await backend.handle(
      new Request("https://dubbingnow.com/v1/billing/plans"),
      ["billing", "plans"],
    );
    assert.equal(plansRes.status, 200);
    const plans = (await plansRes.json()) as {
      id: string;
      amountMinor: number;
      includedCredits: number;
      available: boolean;
    }[];
    assert.deepEqual(
      plans.map((p) => [p.id, p.amountMinor, p.includedCredits, p.available]),
      [
        ["free", 0, 50, true],
        ["starter_pack", 990, 100, true],
        ["creator", 1900, 200, true],
        ["studio", 4900, 600, true],
      ],
    );

    // Sign in user-a and user-b
    const meA = await backend.handle(
      new Request("https://dubbingnow.com/v1/users/me", {
        headers: { Authorization: "Bearer user-a" },
      }),
      ["users", "me"],
    );
    assert.equal(meA.status, 200);
    const userA = (await meA.json()) as { id: string };
    const quotaA = (await (
      await backend.handle(
        new Request("https://dubbingnow.com/v1/quota", {
          headers: { Authorization: "Bearer user-a" },
        }),
        ["quota"],
      )
    ).json()) as { availableCredits: number };
    assert.equal(quotaA.availableCredits, 50);

    await backend.handle(
      new Request("https://dubbingnow.com/v1/users/me", {
        headers: { Authorization: "Bearer user-b" },
      }),
      ["users", "me"],
    );

    // 2. Create Starter Pack checkout
    const checkoutRes = await backend.handle(
      new Request("https://dubbingnow.com/v1/billing/checkout", {
        method: "POST",
        headers: {
          Authorization: "Bearer user-a",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId: "starter_pack" }),
      }),
      ["billing", "checkout"],
    );
    assert.equal(checkoutRes.status, 201);
    const checkout = (await checkoutRes.json()) as {
      id: string;
      url: string;
      expiresAt: string;
    };
    assert.equal(
      checkout.url,
      "https://checkout.sandbox.subotiz.com/s/sess_subotiz_001",
    );
    assert.equal(
      capturedHeaders[0].get("authorization"),
      "Bearer sk_test_current_key_123456",
    );
    assert.ok(capturedHeaders[0].get("request-id"));
    assert.equal(capturedBodies[0].order_id, checkout.id);
    assert.equal(capturedBodies[0].payer_id, userA.id);
    assert.equal(capturedBodies[0].email, "alice@example.com");
    assert.equal(capturedBodies[0].integration_method, "hosted");
    assert.deepEqual(capturedBodies[0].line_items, [
      { price_id: "price_starter_100", quantity: "1" },
    ]);

    // Owner sees pending; another user gets 410
    const statusPending = await backend.handle(
      new Request(`https://dubbingnow.com/v1/billing/checkouts/${checkout.id}`, {
        headers: { Authorization: "Bearer user-a" },
      }),
      ["billing", "checkouts", checkout.id],
    );
    assert.equal(statusPending.status, 200);
    assert.deepEqual(await statusPending.json(), {
      id: checkout.id,
      status: "pending",
      creditsGranted: 0,
    });

    const statusOther = await backend.handle(
      new Request(`https://dubbingnow.com/v1/billing/checkouts/${checkout.id}`, {
        headers: { Authorization: "Bearer user-b" },
      }),
      ["billing", "checkouts", checkout.id],
    );
    assert.equal(statusOther.status, 410);

    // 3. Webhook endpoint probe succeeds without signature
    const probeRes = await backend.handleSubotizWebhook(
      new Request("https://dubbingnow.com/api/webhooks/subotiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "check_callback_url" }),
      }),
    );
    assert.equal(probeRes.status, 200);

    // 4. Invalid signature is rejected with 401
    const badSigRes = await backend.handleSubotizWebhook(
      makeSignedWebhookRequest(
        {
          id: "evt_bad",
          type: "v2.invoice.paid",
          data: { order_id: checkout.id },
        },
        config.subotizApiKey!,
        String(Date.now()),
        "0".repeat(64),
      ),
    );
    assert.equal(badSigRes.status, 401);

    // 5. Valid v2.invoice.paid grants 100 credits once; replays are idempotent
    const paidPayload = {
      id: "evt_pack_paid_1",
      type: "v2.invoice.paid",
      data: {
        order_id: checkout.id,
        invoice_type: "onetime",
        subscription_id: "0",
        amount: "9.90",
        currency: "USD",
      },
    };
    const wh1 = await backend.handleSubotizWebhook(
      makeSignedWebhookRequest(paidPayload, config.subotizApiKey!),
    );
    assert.equal(wh1.status, 200);
    assert.deepEqual(await wh1.json(), {
      ok: true,
      duplicate: false,
      creditsGranted: 100,
      owner: userA.id,
    });

    assert.equal(store.get("SELECT id FROM subscriptions WHERE id='0'"), undefined);
    assert.equal(store.get<{ subscription_id: string | null }>(
      "SELECT subscription_id FROM billing_events WHERE id=?", paidPayload.id,
    )?.subscription_id, null);

    const whReplay = await backend.handleSubotizWebhook(
      makeSignedWebhookRequest(paidPayload, config.subotizApiKey!),
    );
    assert.equal(whReplay.status, 200);
    assert.deepEqual(await whReplay.json(), {
      ok: true,
      duplicate: true,
      creditsGranted: 0,
      owner: null,
    });

    const statusPaid = await backend.handle(
      new Request(`https://dubbingnow.com/v1/billing/checkouts/${checkout.id}`, {
        headers: { Authorization: "Bearer user-a" },
      }),
      ["billing", "checkouts", checkout.id],
    );
    assert.deepEqual(await statusPaid.json(), {
      id: checkout.id,
      status: "paid",
      creditsGranted: 100,
    });

    // 6. Creator subscription initial + renewal + key rotation + cancellation
    const subCheckoutRes = await backend.handle(
      new Request("https://dubbingnow.com/v1/billing/checkout", {
        method: "POST",
        headers: {
          Authorization: "Bearer user-a",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId: "creator" }),
      }),
      ["billing", "checkout"],
    );
    const subCheckout = (await subCheckoutRes.json()) as { id: string };

    // Initial subscription payment signed with PREVIOUS key (rotation window)
    const subInit = await backend.handleSubotizWebhook(
      makeSignedWebhookRequest(
        {
          id: "evt_sub_init_1",
          type: "v2.invoice.paid",
          data: {
            order_id: subCheckout.id,
            subscription_id: "sub_creator_99",
            customer_id: "cus_alice",
            invoice_type: "initial",
            cycle_start: "2026-12-20T00:00:00Z",
            cycle_end: "2027-01-20T00:00:00Z",
          },
        },
        config.subotizPreviousApiKey!,
      ),
    );
    assert.equal(subInit.status, 200);
    assert.equal(((await subInit.json()) as { creditsGranted: number }).creditsGranted, 200);

    // Next month renewal (no order_id, matched by subscription_id)
    const subRenew = await backend.handleSubotizWebhook(
      makeSignedWebhookRequest(
        {
          id: "evt_sub_renew_2",
          type: "v2.invoice.paid",
          data: {
            subscription_id: "sub_creator_99",
            invoice_type: "renewal",
            cycle_start: "2027-01-20T00:00:00Z",
            cycle_end: "2027-02-20T00:00:00Z",
          },
        },
        config.subotizApiKey!,
      ),
    );
    assert.equal(subRenew.status, 200);
    assert.equal(((await subRenew.json()) as { creditsGranted: number }).creditsGranted, 200);

    // Final balance: 50 signup + 100 starter_pack + 200 creator init + 200 creator renewal = 550
    const quotaAfter = await backend.handle(
      new Request("https://dubbingnow.com/v1/quota", {
        headers: { Authorization: "Bearer user-a" },
      }),
      ["quota"],
    );
    const afterData = (await quotaAfter.json()) as {
      availableCredits: number;
    };
    assert.equal(afterData.availableCredits, 550);

    // Subscription cancellation updates status cleanly
    const subCancel = await backend.handleSubotizWebhook(
      makeSignedWebhookRequest(
        {
          id: "evt_sub_cancel_3",
          type: "v2.subscription.canceled",
          data: { subscription_id: "sub_creator_99" },
        },
        config.subotizApiKey!,
      ),
    );
    assert.equal(subCancel.status, 200);
    const subRow = store.get<{ status: string }>(
      "SELECT status FROM subscriptions WHERE id=?",
      "sub_creator_99",
    );
    assert.equal(subRow?.status, "canceled");
  } finally {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
