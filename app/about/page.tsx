import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "About DubbingNow",
  description:
    "Translate videos and audio with up to four speakers using DubbingNow. Learn about voice cloning, preset voices, and supported recording types.",
  alternates: { canonical: "/about" },
};
export default function About() {
  return (
    <article className="article container">
      <span className="eyebrow">GOOD STORIES TRAVEL</span>
      <h1>
        A world of voices.
        <br />
        One simple workflow.
      </h1>
      <p className="article-lead">
        DubbingNow helps creators translate videos and audio recordings with up
        to four speakers into other languages.
      </p>
      <h2>Start with your story</h2>
      <p>
        Our goal is to make the first step simple: upload a video or audio
        recording with clear speech, choose a language, and review the
        translated audio in one workflow.
      </p>
      <h2>Choose the voices for your story</h2>
      <p>
        Choose a preset voice or use voice cloning with reference speech from
        your recording. Voice cloning uses the narrator from each upload.
        Quality varies with the source and target language, so listen to the
        result before sharing it.
      </p>
      <h2>Supported recordings</h2>
      <p>
        DubbingNow supports up to four speakers taking turns in one recording.
        Overlapping dialogue, lip-sync editing, and translated on-screen text
        are not supported. The tool displays current duration limits and credit
        costs before processing.
      </p>
    </article>
  );
}
