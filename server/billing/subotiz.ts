import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { BillingPlan, PaidPlanId } from "../../lib/api/types";
import type { ServerConfig } from "../config";
import { BackendError } from "../errors";

export interface PaidPlanDefinition {
  id: PaidPlanId;
  name: string;
  amountMinor: number;
  currency: "USD";
  includedCredits: number;
  interval: "one_time" | "month";
}

export const PAID_PLANS: readonly PaidPlanDefinition[] = [
  {
    id: "starter_pack",
    name: "Starter Pack",
    amountMinor: 990,
    currency: "USD",
    includedCredits: 100,
    interval: "one_time",
  },
  {
    id: "creator",
    name: "Creator",
    amountMinor: 1900,
    currency: "USD",
    includedCredits: 200,
    interval: "month",
  },
  {
    id: "studio",
    name: "Studio",
    amountMinor: 4900,
    currency: "USD",
    includedCredits: 600,
    interval: "month",
  },
];

export function getPaidPlan(id: PaidPlanId): PaidPlanDefinition {
  const plan = PAID_PLANS.find((p) => p.id === id);
  if (!plan)
    throw new BackendError("INVALID_REQUEST", "Unknown billing plan.", 400);
  return plan;
}

export function getSubotizPriceId(
  config: ServerConfig,
  planId: PaidPlanId,
): string {
  return config.subotizPriceIds?.[planId]?.trim() || "";
}

export function isPlanCheckoutAvailable(
  config: ServerConfig,
  planId: PaidPlanId,
): boolean {
  return Boolean(config.subotizApiKey?.trim() && getSubotizPriceId(config, planId));
}

export function buildBillingPlans(
  config: ServerConfig,
  signupCredits: number,
): BillingPlan[] {
  return [
    {
      id: "free",
      name: "Free",
      amountMinor: 0,
      currency: "USD",
      includedCredits: signupCredits,
      interval: "one_time",
      available: true,
    },
    ...PAID_PLANS.map((plan) => ({
      id: plan.id,
      name: plan.name,
      amountMinor: plan.amountMinor,
      currency: plan.currency,
      includedCredits: plan.includedCredits,
      interval: plan.interval,
      available: isPlanCheckoutAvailable(config, plan.id),
    })),
  ];
}

export interface CreateSubotizSessionInput {
  orderId: string;
  payerId: string;
  email: string;
  priceId: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface SubotizSessionResult {
  sessionId: string;
  url: string;
  expiresAt: string;
}

function readStringField(
  obj: Record<string, unknown> | undefined,
  keys: readonly string[],
): string {
  if (!obj) return "";
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

export async function createSubotizCheckoutSession(
  config: ServerConfig,
  input: CreateSubotizSessionInput,
  fetchImpl: typeof fetch = fetch,
): Promise<SubotizSessionResult> {
  const apiKey = config.subotizApiKey?.trim();
  if (!apiKey) {
    throw new BackendError(
      "SERVICE_UNAVAILABLE",
      "Payment checkout is not configured yet.",
      503,
    );
  }
  const baseUrl = (
    config.subotizApiBaseUrl?.trim() || "https://api.subotiz.com"
  ).replace(/\/$/, "");
  const payload = {
    order_id: input.orderId,
    payer_id: input.payerId,
    email: input.email,
    line_items: [{ price_id: input.priceId, quantity: "1" }],
    integration_method: "hosted",
    return_url: input.returnUrl,
    cancel_url: input.cancelUrl,
  };

  let res: Response;
  try {
    res = await fetchImpl(`${baseUrl}/api/v1/session`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Request-Id": randomUUID(),
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new BackendError(
      "SERVICE_UNAVAILABLE",
      "Could not reach the payment provider. Please try again shortly.",
      502,
      true,
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  if (!res.ok) {
    throw new BackendError(
      "SERVICE_UNAVAILABLE",
      "Could not start checkout with the payment provider.",
      res.status >= 500 ? 502 : 503,
      res.status >= 500,
    );
  }

  const nested =
    body.data && typeof body.data === "object" && !Array.isArray(body.data)
      ? (body.data as Record<string, unknown>)
      : undefined;

  const url =
    readStringField(body, ["url", "checkout_url", "session_url", "hosted_url"]) ||
    readStringField(nested, ["url", "checkout_url", "session_url", "hosted_url"]);
  const sessionId =
    readStringField(body, ["session_id", "id"]) ||
    readStringField(nested, ["session_id", "id"]) ||
    input.orderId;
  const rawExpiry =
    readStringField(body, ["expires_at", "expired_at"]) ||
    readStringField(nested, ["expires_at", "expired_at"]);
  const expiresAt =
    rawExpiry && !Number.isNaN(Date.parse(rawExpiry))
      ? new Date(rawExpiry).toISOString()
      : new Date(Date.now() + 30 * 60_000).toISOString();

  if (!url || !/^https?:\/\//i.test(url)) {
    throw new BackendError(
      "SERVICE_UNAVAILABLE",
      "Payment provider returned an invalid checkout URL.",
      502,
      true,
    );
  }

  return { sessionId, url, expiresAt };
}

export function computeSubotizSignature(
  timestamp: string,
  rawBody: string,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
}

export function verifySubotizWebhookSignature(
  rawBody: string,
  timestampHeader: string | null,
  signatureHeader: string | null,
  secrets: readonly string[],
  nowMs = Date.now(),
  maxSkewMs = 15 * 60_000,
): boolean {
  const timestamp = timestampHeader?.trim() || "";
  const signature = signatureHeader?.trim().toLowerCase() || "";
  const validSecrets = secrets.map((s) => s.trim()).filter(Boolean);
  if (!timestamp || !signature || validSecrets.length === 0) return false;
  if (!/^[a-f0-9]{64}$/.test(signature)) return false;

  const parsedTs = Number(timestamp);
  if (Number.isFinite(parsedTs) && parsedTs > 0) {
    // Subotiz sends millisecond timestamps (e.g. 1525872629832); tolerate seconds too just in case.
    const tsMs = parsedTs < 1e12 ? parsedTs * 1000 : parsedTs;
    if (Math.abs(nowMs - tsMs) > maxSkewMs) return false;
  }

  const provided = Buffer.from(signature, "hex");
  for (const secret of validSecrets) {
    const expected = Buffer.from(
      computeSubotizSignature(timestamp, rawBody, secret),
      "hex",
    );
    if (
      expected.length === provided.length &&
      timingSafeEqual(expected, provided)
    ) {
      return true;
    }
  }
  return false;
}

export interface SubotizWebhookEvent {
  id: string;
  type: string;
  created?: string;
  data: Record<string, unknown>;
}

export function parseSubotizWebhookEvent(
  rawBody: string,
): SubotizWebhookEvent | null {
  try {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    const type = typeof parsed.type === "string" ? parsed.type.trim() : "";
    const id =
      typeof parsed.id === "string" || typeof parsed.id === "number"
        ? String(parsed.id)
        : "";
    if (!type) return null;
    const data =
      parsed.data &&
      typeof parsed.data === "object" &&
      !Array.isArray(parsed.data)
        ? (parsed.data as Record<string, unknown>)
        : {};
    return {
      id,
      type,
      created: typeof parsed.created === "string" ? parsed.created : undefined,
      data,
    };
  } catch {
    return null;
  }
}
