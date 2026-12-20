import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/content";
import { WorkbenchPage } from "@/components/workbench-page";
import { DubbingWorkbench } from "@/components/dubbing-workbench";
import { separationMaxSeconds } from "@/lib/audio-separation";
import {
  seedToolsEnabled,
  separationPagesEnabled,
  musicRemoval,
  translateVideo,
} from "@/lib/catalog";
import { seedAudioMaxBytes, seedVideoMaxBytes } from "@/lib/seed-audio";

const { name, path, title, description } = musicRemoval;
const maxMinutes = separationMaxSeconds / 60;
const maxVideoMb = seedVideoMaxBytes / 1_000_000;
const maxAudioMb = seedAudioMaxBytes / 1_000_000;

const faqs = [
  [
    "Can I remove only the music and keep the voice?",
    "Yes. The tool separates the soundtrack and combines the dialogue and sound effects in the cleaned output. Compare the versions at a point where the voice and music overlap before publishing.",
  ],
  [
    "Can I download the cleaned audio on its own?",
    "Yes. Choose Download audio to save the same cleaned soundtrack as a standalone WAV. Choose Download video for an MP4 with the original picture and that soundtrack.",
  ],
  [
    "Can I try it for free?",
    "Yes. The fixed sample plays and downloads for free without an account. Processing your own upload requires access to the separation service.",
  ],
  [
    "How is this different from “remove audio from video”?",
    "Removing audio from a video mutes the whole soundtrack, including speech and sound effects. Removing music keeps the spoken dialogue and effects audible.",
  ],
  [
    "What is the longest video I can use?",
    `Up to ${maxMinutes} minutes. Use an MP4 or MOV up to ${maxVideoMb} MB, with an extracted audio track up to ${maxAudioMb} MB. The audio must be at least two seconds long.`,
  ],
] as const;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
};

export default function RemoveMusicPage() {
  if (!seedToolsEnabled || !separationPagesEnabled) notFound();
  return (
    <>
      <JsonLd
        name={name}
        description={description}
        path={path}
        breadcrumbs={[{ name, path }]}
      />
      <WorkbenchPage heading={name} description={description}>
        <DubbingWorkbench tool="remove-music-tool" />
      </WorkbenchPage>
      <article className="article container">
        <section>
          <h2>Remove Background Music From Video</h2>
          <p>
            When a tutorial, interview, or product demo has music mixed into the
            only audio track, the tool separates the soundtrack so you can take
            out the music and keep the speech. Use the cleaned MP4 as your
            finished clip, or bring the WAV into your editor to add a new score.
          </p>
        </section>
        <section>
          <h2>Keep the Voice, Remove the Music</h2>
          <p>
            Yes, you can remove background music from a video and keep the
            talking. The tool uses the separated dialogue and sound effects
            tracks to rebuild the soundtrack. The MP4 keeps the original
            picture.
          </p>
          <p>
            Preview the original and the cleaned clip at the same moment,
            especially where a loud music cue overlaps with speech. Listen for
            quiet words and pauses before you export.
          </p>
        </section>
        <section>
          <h2>Remove Music From Video Free</h2>
          <p>
            Create a free account to receive 50 welcome credits and remove
            background music from your own video right in the workbench. You can
            preview the cleaned video and download both the finished MP4 and
            separate WAV track.
          </p>
          <p>
            Audio separation uses 10 credits per minute (minimum 2 credits per
            clip). See{" "}
            <Link className="underline" href="/pricing">
              dubbing plans and credit packs
            </Link>
            .
          </p>
        </section>
        <section>
          <h2>How to Remove Music in 3 Steps</h2>
          <ol className="list-decimal space-y-3 pl-5 leading-relaxed">
            <li>
              <strong>Upload.</strong> In the{" "}
              <a className="underline" href="#remove-music-tool">
                workbench
              </a>
              , click <strong>Choose a file</strong> or drop in an MP4 or MOV.
              Use a video up to {maxMinutes} minutes and {maxVideoMb} MB. The
              extracted audio must be at least two seconds and up to{" "}
              {maxAudioMb} MB.
            </li>
            <li>
              <strong>Separate.</strong> Click <strong>Remove music</strong>,
              then compare the preview with the original to check that the
              dialogue is clear.
            </li>
            <li>
              <strong>Download.</strong> Click <strong>Download video</strong>{" "}
              for the finished MP4 or <strong>Download audio</strong> for the
              separate WAV.
            </li>
          </ol>
        </section>
        <section>
          <h2>Then Dub It in Another Language</h2>
          <p>
            Use the cleaned WAV to{" "}
            <Link className="underline" href="/audio-dubbing">
              dub the audio recording
            </Link>
            . For a complete recording, use{" "}
            <Link className="underline" href="/auto-dubbing">
              automatic dubbing
            </Link>{" "}
            to combine transcription, translation, and voice generation in one
            workflow. To keep the picture and export a translated MP4,{" "}
            <Link className="underline" href={translateVideo.path}>
              translate the cleaned video
            </Link>
            .
          </p>
        </section>
        <section className="faq-list">
          <h2>FAQ</h2>
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </article>
    </>
  );
}
