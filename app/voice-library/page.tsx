import type { Metadata } from "next";
import { WorkbenchPage } from "@/components/workbench-page";
import { DubbingWorkbench } from "@/components/dubbing-workbench";

const description =
  "Preview Gemini and Fish Audio voices by language and choose a dubbing preset.";

export const metadata: Metadata = {
  title: "Voice Library | DubbingNow",
  description,
  alternates: { canonical: "/voice-library" },
};

export default function VoiceLibraryPage() {
  return (
    <WorkbenchPage heading="Voice Library" description={description}>
      <DubbingWorkbench tool="voice-library" />
    </WorkbenchPage>
  );
}
