import { getBackend } from "@/server/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return getBackend().handleSubotizWebhook(request);
}
