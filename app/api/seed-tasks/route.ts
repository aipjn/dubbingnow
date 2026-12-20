import { getBackend } from "@/server/backend";
import { BackendError } from "@/server/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const backend = getBackend();
    const actor = await backend.authenticateUser(request);
    const items = await backend.store.listSeedTasks(actor, 20);
    return Response.json(
      { items },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const known = error instanceof BackendError;
    return Response.json(
      {
        error: {
          message: known
            ? error.message
            : "Could not load recent tasks.",
        },
      },
      {
        status: known ? error.status || 400 : 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
