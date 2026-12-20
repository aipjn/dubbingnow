import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, SampleSection, ToolLinks } from "@/components/content";
import { WorkbenchPage } from "@/components/workbench-page";
import { DubbingWorkbench } from "@/components/dubbing-workbench";
import { seedToolsEnabled, audioSeparation, languages, translateVideo } from "@/lib/catalog";
import { videoTranslationLanguages } from "@/lib/video-translation";
import styles from "./page.module.css";

const { name, path, title, description } = translateVideo;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
};

export default function TranslateVideoPage() {
  if (!seedToolsEnabled) notFound();
  return (
    <>
      <JsonLd
        name={name}
        description={description}
        path={path}
        breadcrumbs={[{ name, path }]}
      />
      <WorkbenchPage
        heading={name}
        description="Get a finished MP4 with your original picture and a translated soundtrack, plus a separate WAV download for the replacement audio. Start with a video that has clear English or Chinese speech."
      >
        <DubbingWorkbench tool="video-translation" />
      </WorkbenchPage>
      <SampleSection />
      <article className={`container article ${styles.guide}`}>
        <section>
          <h2>Video Translation for Any Platform</h2>
          <p>
            <strong>YouTube.</strong> Translate a product walkthrough, tutorial,
            or narrated clip. Review the new voice against scene changes, then
            upload the MP4 as a localized version or use the WAV in your edit.
          </p>
          <p>
            <strong>TikTok.</strong> Start with a short clip where the first
            spoken line establishes the point. Check that the new wording gets
            to the point before the shot changes and that any visible text makes
            sense to the new audience.
          </p>
          <p>
            <strong>Reels.</strong> Use the translated MP4 for a creator
            introduction, a recipe step, or a product demonstration. If music is
            part of the clip, save the original music track for your final edit.
          </p>
          <p>
            <strong>Courses.</strong> Translate one lesson or a self-contained
            excerpt first. Listen for correct names and terms, and make sure
            each instruction lands while the corresponding slide or screen is
            visible.
          </p>
        </section>
        <section>
          <h2>Translate Video to English</h2>
          <p>
            For a Chinese-language original, choose <strong>English</strong> as
            the target. Review names, numbers, and spoken instructions in the
            preview before downloading the English MP4 or its separate WAV.
          </p>
          <p>
            Start with{" "}
            <Link href="/languages/english/dub-video-to-english">
              the English translation guide
            </Link>{" "}
            or <a href="#translation-languages">browse the language guides</a>{" "}
            if you are preparing several localized versions.
          </p>
        </section>
        <section>
          <h2>AI Video Translation</h2>
          <p>
            AI video translation handles the speech translation and generates
            the new voice in one job. That can reduce the production cost of a
            first version because you can preview the spoken result before
            commissioning separate translation, recording, and editing.
          </p>
          <p>
            A human translation service can adapt terminology, cultural
            references, and brand tone to a brief, then review the spoken
            version for context and accuracy. If the final wording matters, ask
            a fluent reviewer to check the automated result against the original
            before publishing.
          </p>
        </section>
        <section>
          <h2>How to Translate a Video in 3 Steps</h2>
          <ol className={styles.steps}>
            <li>
              <strong>Upload a video.</strong> In the{" "}
              <a href="#video-translation">video translation tool</a>, select{" "}
              <strong>Choose a file</strong> or drop in an MP4 or MOV with clear
              speech.
            </li>
            <li>
              <strong>Choose a language.</strong> Open{" "}
              <strong>Target language</strong>, pick the language you want
              viewers to hear, and select <strong>Translate video</strong>.
            </li>
            <li>
              <strong>Preview and download.</strong> Compare the original and
              translated players. Select <strong>Download video</strong> for the
              MP4 or <strong>Download translated audio</strong> for the WAV.
            </li>
          </ol>
        </section>
        <section>
          <h2>Voice, Music and Timing</h2>
          <p>
            <strong>Voice.</strong> The translated speech is generated from the
            source recording. Listen for the speaker’s tone and the
            pronunciation of names in the preview. For a preset voice or more
            control over the translated script, use{" "}
            <Link href="/ai-video-dubbing">
              the step-by-step dubbing workbench
            </Link>
            .
          </p>
          <p>
            <strong>Music.</strong> The finished MP4 uses the returned
            soundtrack in place of the original. To keep your original music,
            save the music track from your project or{" "}
            <Link href={audioSeparation.path}>separate it from the source</Link>
            , then mix it under the translated WAV in your editor.
          </p>
          <p>
            <strong>Timing.</strong> The tool combines the new soundtrack with
            the original video timeline and checks the duration before export.
            Play through cuts and on-screen instructions to check that the
            spoken cues still land where you expect.
          </p>
        </section>
        <section
          id="translation-languages"
          aria-labelledby="translation-languages-heading"
        >
          <h2 id="translation-languages-heading">
            Translate Video to Spanish, Hindi and More
          </h2>
          <p>
            These guides cover what to listen for when reviewing each language.
            Pick the target in the workbench above when you are ready to
            translate.
          </p>
          <ul className={styles.languages}>
            {languages.map(({ slug, name }) => (
              <li key={slug}>
                <Link href={`/languages/${slug}/dub-video-to-${slug}`}>
                  {name} translation guide
                </Link>
              </li>
            ))}
            <li>
              <Link href="/languages">All language guides</Link>
            </li>
          </ul>
        </section>
        <section className={styles.faq}>
          <h2>FAQ</h2>
          <details>
            <summary>
              Which files can I use with this video translation tool?
            </summary>
            <p>
              Use an MP4 or MOV with clear English or Chinese speech. The clip
              can be 4 seconds to 6 minutes long and up to 200 MB. Export at
              12–60 fps and roughly 480p to 1080p.
            </p>
          </details>
          <details>
            <summary>
              Can I try this video translation service for free, and how is it
              priced?
            </summary>
            <p>
              Yes. New accounts include 50 free welcome credits so you can sign
              in and test one-step video translation on your own clip right
              away.
            </p>
            <p>
              One-step video translation uses 30 credits per minute (minimum 5
              credits per video). See the{" "}
              <Link href="/pricing">pricing page</Link> for one-time credit
              packs and monthly plans.
            </p>
          </details>
          <details>
            <summary>
              What is the difference between video translation and dubbing?
            </summary>
            <p>
              Video translation changes the language of the spoken message and
              records the new words as a replacement soundtrack. Dubbing is the
              step of replacing speech and can also use a script in the original
              language, for example when you re-record a line to improve its
              delivery.
            </p>
          </details>
          <details>
            <summary>How many languages can I translate into?</summary>
            <p>
              The tool offers {videoTranslationLanguages.length} target options,
              including regional choices for Spanish and Portuguese. The source
              needs clear English or Chinese speech. Open{" "}
              <strong>Target language</strong> for the full list.
            </p>
          </details>
          <details>
            <summary>
              Can I translate just the subtitles and keep the original audio?
            </summary>
            <p>
              When you translate video online here, the tool replaces the spoken
              audio. For subtitles only, use a caption editor to translate the
              subtitle file and keep your original soundtrack.
            </p>
          </details>
          <details>
            <summary>
              Can I translate a video to audio only (standalone WAV)?
            </summary>
            <p>
              Yes. Every completed video translation includes both a finished
              MP4 and a separate translated WAV audio download, so you can drop
              the translated voice track directly into Premiere, Final Cut, or
              CapCut.
            </p>
          </details>
          <details>
            <summary>
              Can I translate a video with AI for free without a watermark?
            </summary>
            <p>
              Yes. New accounts receive 50 free welcome credits at signup with
              no watermark on exported video or audio. You can also preview the
              sample above before creating an account.
            </p>
          </details>
          <details>
            <summary>
              Can I translate a video to Arabic, Russian, or other languages?
            </summary>
            <p>
              Yes. Open <strong>Target language</strong> in the workbench above
              to choose from {videoTranslationLanguages.length} target options,
              including Spanish, Portuguese, French, German, Arabic, Russian,
              Japanese, Korean, Hindi, and English.
            </p>
          </details>
        </section>
      </article>
      <ToolLinks title="More video and audio workflows" />
    </>
  );
}
