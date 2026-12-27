import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DubbingWorkbench } from "@/components/dubbing-workbench";
import styles from "@/components/dubbing-workbench.module.css";
import { AutoDubbingGuide } from "@/components/auto-dubbing-guide";
import {
  VoiceDubbingGuide,
  voiceDubbingWorkflowFaqs,
} from "@/components/voice-dubbing-guide";
import { Breadcrumbs } from "@/components/shell";
import {
  Faq,
  HowItWorks,
  JsonLd,
  ToolLinks,
  WhySection,
} from "@/components/content";
import { seedToolsEnabled, commonFaqs, musicRemoval, tools, translateVideo } from "@/lib/catalog";

const voiceDubbingIntros: Partial<Record<string, string>> = {
  "auto-dubbing":
    "To carry the original narrator’s voice into another language, see",
  "ai-video-dubbing":
    "To use a clone of the original narrator’s voice in your translated video, see",
  "audio-dubbing":
    "To keep the sound of your own voice in a translated audio recording, see",
};

export function generateStaticParams() {
  return tools.map((tool) => ({ tool: tool.slug }));
}
export const dynamicParams = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ tool: string }>;
}): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  return tool
    ? {
        title: tool.title,
        description: tool.description,
        alternates: { canonical: `/${tool.slug}` },
      }
    : {};
}
export default async function ToolPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}) {
  const { tool: slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) notFound();
  const voiceDubbingIntro = voiceDubbingIntros[slug];
  return (
    <>
      <JsonLd
        name={tool.name}
        description={tool.description}
        path={`/${tool.slug}`}
        breadcrumbs={[{ name: tool.name, path: `/${tool.slug}` }]}
      />
      <Breadcrumbs items={[{ name: tool.name }]} />
      <section className={`hero tool-hero container ${styles.workbenchHero}`}>
        <span className="eyebrow">{tool.eyebrow}</span>
        <h1>{tool.name}</h1>
        <p className="hero-description">{tool.description}</p>
        <DubbingWorkbench kind={tool.accept} />
      </section>
      <div className="tool-intro container">
        <p>{tool.intro}</p>
        {voiceDubbingIntro && (
          <p>
            {voiceDubbingIntro}{" "}
            <Link className="underline" href="/voice-dubbing">
              voice dubbing
            </Link>
            .
          </p>
        )}
        {seedToolsEnabled && (slug === "auto-dubbing" || slug === "ai-video-dubbing") && (
          <p>
            For a finished MP4 and a separate audio track,{" "}
            <Link className="underline" href={translateVideo.path}>
              translate video
            </Link>{" "}
            in the one-step workflow.
          </p>
        )}
        {seedToolsEnabled && (slug === "audio-dubbing" || slug === "auto-dubbing") && (
          <p>
            If the original narration is mixed with a soundtrack,{" "}
            <Link className="underline" href={musicRemoval.path}>
              {slug === "audio-dubbing"
                ? "remove background music from the video"
                : "remove music from your video"}
            </Link>{" "}
            before preparing the audio for dubbing.
          </p>
        )}
        <p>
          New to dubbing? Follow our{" "}
          <Link className="underline" href="/how-to-dub-a-video">
            step-by-step guide on how to dub a video in another language
          </Link>
          , or{" "}
          <Link className="underline" href="/compare">
            compare DubbingNow with other AI dubbing tools
          </Link>
          .
        </p>
      </div>
      <HowItWorks />
      {tool.slug === "auto-dubbing" && <AutoDubbingGuide />}
      {tool.slug === "voice-dubbing" && <VoiceDubbingGuide />}
      <WhySection />
      <Faq
        items={
          tool.slug === "voice-dubbing"
            ? [
                ...tool.faqs,
                ...voiceDubbingWorkflowFaqs,
                commonFaqs[3],
                commonFaqs[5],
              ]
            : [...tool.faqs, ...commonFaqs.slice(2, 5)]
        }
      />
      <ToolLinks exclude={tool.slug} limit={3} />
    </>
  );
}
