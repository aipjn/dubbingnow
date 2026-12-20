import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/content";
import { WorkbenchPage } from "@/components/workbench-page";
import { DubbingWorkbench } from "@/components/dubbing-workbench";
import { separationSample } from "@/lib/audio-separation";
import {
  seedToolsEnabled,
  separationPagesEnabled,
  audioSeparation,
} from "@/lib/catalog";
import styles from "./page.module.css";

const { heading, path, title, description } = audioSeparation;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
};

const sections = [
  ["what-you-get", "What You Get", "Tracks and example"],
  [
    "audio-separator",
    "Audio Separator for Any Audio",
    "Recordings you can use",
  ],
  [
    "separate-vocals-from-music",
    "Separate Vocals From Music",
    "Isolate dialogue",
  ],
  ["how-to-split-stems", "How to Split Stems in 3 Steps", "How to split stems"],
  ["dubbing", "Split Stems for Dubbing", "Use stems for dubbing"],
  [
    "stem-splitter",
    "How This Compares With a Stem Splitter",
    "Compare outputs",
  ],
  ["faq", "FAQ", "FAQ"],
] as const;

export default function SplitStemsPage() {
  if (!seedToolsEnabled || !separationPagesEnabled) notFound();
  const [what, separator, vocals, steps, dubbing, comparison, faq] = sections;
  const [dialogue, music, effects] = separationSample.tracks;

  return (
    <>
      <JsonLd
        name={heading}
        description={description}
        path={path}
        breadcrumbs={[{ name: heading, path }]}
      />
      <WorkbenchPage
        heading={heading}
        description="Get up to three separate WAV tracks for dialogue, sound effects and music. Preview and download each track individually."
        anchor="stem-workbench"
      >
        <DubbingWorkbench tool="separate-audio" />
      </WorkbenchPage>
      <article className={styles.guide}>
        <nav className={styles.contents} aria-label="On this page">
          <p>On this page</p>
          <ul>
            {sections.map(([id, , label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <section className={styles.copy} id={what[0]} data-stems-copy>
          <h2>{what[1]}</h2>
          <p>
            <strong>Dialogue.</strong> Listen to the spoken words on their own.
            Use this track to check a transcript, prepare a replacement
            recording, or move a line without moving the rest of the scene with
            it.
          </p>
          <p>
            <strong>Sound effects.</strong> Keep audible details such as
            footsteps, door sounds and room ambience under the replacement
            voice. Listen around the ends of sentences, where those details are
            often easiest to pick out.
          </p>
          <p>
            <strong>Music.</strong> Save the score or background bed as a
            separate file. Lower it under a quieter speaker, bring it back
            between lines, or replace it with a different cue in your editor.
          </p>
          <figure className={styles.sample}>
            <figcaption>
              Play the prepared sample mix, then listen to its three stems at
              the same point in the clip.
            </figcaption>
            <div className={styles.sampleTrack}>
              <span>Before · Original mix</span>
              <audio
                aria-label="Example original mix"
                controls
                preload="none"
                src={separationSample.audio}
              />
            </div>
            {[dialogue, effects, music].map(({ name, url, filename }) => (
              <div className={styles.sampleTrack} key={name}>
                <span>After · {name}</span>
                <audio
                  aria-label={`Example ${name.toLowerCase()}`}
                  controls
                  preload="none"
                  src={url}
                />
                <a
                  download={filename}
                  href={url}
                  aria-label={`Download example ${name.toLowerCase()}`}
                >
                  Download WAV
                </a>
              </div>
            ))}
          </figure>
        </section>
        <section className={styles.copy} id={separator[0]} data-stems-copy>
          <h2>{separator[1]}</h2>
          <p>
            Audio from a video, podcast, interview or lesson often arrives as a
            single mix. Once the recording is separated, you can do one edit to
            the speech and a different edit to the sounds underneath it.
          </p>
          <p>
            In a video, keep the sounds from the scene when you swap a narration
            take. In a podcast, adjust how the host’s voice sits over an opening
            cue. When reviewing an interview, listen to the dialogue alone to
            catch names or dates that were hard to hear in the full mix. In a
            course recording, isolate the explanation so you can rework one
            passage and bring the surrounding sound back in your edit.
          </p>
          <p>
            The dialogue track groups the voices it finds. If you need
            independent interview tracks, begin with separate microphone
            recordings where you have them.
          </p>
          <p>
            For a first pass, choose a section that represents the rest of the
            project. An interview sample might include a quiet question, a
            louder answer and a few seconds of room tone. A lesson sample might
            include both the instructor’s explanation and the sound of a
            demonstration. Keep the original recording handy so you can compare
            anything that sounds unclear in an isolated track.
          </p>
        </section>
        <section className={styles.copy} id={vocals[0]} data-stems-copy>
          <h2>{vocals[1]}</h2>
          <p>
            Before dubbing a clip, separate the original dialogue from its music
            bed. Give the dialogue stem to the person preparing the new script,
            with the original clip available for timing. Listen to the start and
            end of the lines you plan to replace, especially where a music cue
            is loud.
          </p>
          <p>
            In the Dubbing workbench, enable{" "}
            <strong>Separate source audio</strong> before starting to send the
            isolated dialogue to transcription and translation. When you
            assemble the finished edit, place the new voice where the original
            dialogue sat. Bring in the music and effects you want to keep and
            review a few transitions against the picture.
          </p>
        </section>
        <section className={styles.copy} id={steps[0]} data-stems-copy>
          <h2>{steps[1]}</h2>
          <ol className={styles.steps}>
            <li>
              <strong>Upload.</strong> Select <strong>Choose a file</strong> or
              drop a recording into the workbench. Use MP3 or WAV up to 90 MB,
              or MP4 or MOV up to 200 MB. Choose a clip between two seconds and
              six minutes. For video, the extracted audio must also fit within
              90 MB.
            </li>
            <li>
              <strong>Separate.</strong> Sign in, click{" "}
              <strong>Separate audio</strong>, and wait for the tracks to
              appear. Start by playing the original, then check a moment when
              two layers overlap to hear what landed in each result.
            </li>
            <li>
              <strong>Download.</strong> Select <strong>Download</strong> next
              to each track you want to keep. Each WAV is a separate file. In
              your editor, place them on their own tracks and line them up with
              the original clip before trimming or moving anything.
            </li>
          </ol>
        </section>
        <section className={styles.copy} id={dubbing[0]} data-stems-copy>
          <h2>{dubbing[1]}</h2>
          <p>
            Keep the original mix as a reference when you move from the
            separated tracks to the dub. Use it to check where a pause belongs
            or how loudly the cues should play under the new voice.
          </p>
          <p>
            Upload a dialogue WAV to{" "}
            <Link href="/audio-dubbing">translate an audio recording</Link>. For
            a clear solo narrator, use Voice Dubbing to{" "}
            <Link href="/voice-dubbing">
              choose a voice for the new narration
            </Link>
            . You can also{" "}
            <Link href="/auto-dubbing">
              run automatic dubbing on a clear clip
            </Link>{" "}
            to bring transcription, translation and speech generation into one
            workflow.
          </p>
          <p>
            Make a short preview with the new voice and the stems you plan to
            keep. Listen once for intelligibility and once for how the
            transitions sound.
          </p>
        </section>
        <section className={styles.copy} id={comparison[0]} data-stems-copy>
          <h2>{comparison[1]}</h2>
          <p>
            This tool groups a recording by the role each sound plays in the
            edit. Dialogue contains the speech, effects contain scene sounds,
            and the music track holds the score as a whole. Choose a
            music-focused stem splitter if you need individual drums, bass or
            guitar tracks.
          </p>
        </section>
        <section className={styles.copy} id={faq[0]} data-stems-copy>
          <h2>{faq[1]}</h2>
          <details>
            <summary>Can I split audio into tracks and keep just one?</summary>
            <p>
              Yes. Run the separation once, then download the track you need.
              For a spoken transcript, you can keep just the dialogue WAV.
            </p>
          </details>
          <details>
            <summary>Which formats and durations are supported?</summary>
            <p>
              Use an MP3 or WAV up to 90 MB, or an MP4 or MOV up to 200 MB with
              an extracted audio track up to 90 MB. Clips must be between two
              seconds and six minutes.
            </p>
          </details>
          <details>
            <summary>
              How do an audio separator and a stem splitter differ?
            </summary>
            <p>
              An audio track separator is a broad name for tools that make
              individual tracks. An audio stem separator groups related sounds
              into a track. Here, those groups are dialogue, sound effects and
              music. Music production tools can divide a song into more specific
              parts.
            </p>
          </details>
          <details>
            <summary>Can I use a separated track for dubbing?</summary>
            <p>
              Yes. Download the dialogue WAV and upload a clear recording (up to
              four speakers taking turns) to{" "}
              <Link href="/audio-dubbing">
                dub the dialogue into another language
              </Link>
              . Keep the other tracks for the edit.
            </p>
          </details>
          <details>
            <summary>Can I try it for free?</summary>
            <p>
              You can play and download the sample stems for free without an
              account. Processing your own file requires a workspace with audio
              separation enabled. The{" "}
              <Link href="/#dubbing-tool">Dubbing guest trial</Link> covers a
              recording up to 30 seconds after verification.
            </p>
          </details>
        </section>
      </article>
    </>
  );
}
