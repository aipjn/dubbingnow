import { getBackend } from "@/server/backend";
import { randomUUID } from "node:crypto";
export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";
async function handle(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_WORKBENCH_MODE === "flow"
  )
    return Response.json(
      {
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Live endpoints are disabled in flow preview.",
          retryable: false,
        },
      },
      { status: 503 },
    );
  try {
    return await getBackend().handle(request, (await context.params).path);
  } catch {
    const requestId = randomUUID();
    console.error(
      `Backend initialization failed (${requestId}). Check server configuration.`,
    );
    return Response.json(
      {
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "The service is temporarily unavailable.",
          retryable: true,
          requestId,
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
export {
  handle as GET,
  handle as HEAD,
  handle as POST,
  handle as PUT,
  handle as PATCH,
  handle as OPTIONS,
};
