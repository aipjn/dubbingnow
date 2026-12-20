import { createSeedAudioRoute } from "@/server/seed-audio-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const { GET, POST } = createSeedAudioRoute("translation");
