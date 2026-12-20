import Link from "next/link";

export function AutoDubbingGuide() {
  return (
    <section
      className="section container dubbing-guide"
      aria-labelledby="auto-dubbing-guide-heading"
    >
      <div className="section-heading align-left">
        <span className="eyebrow">PLAN YOUR FIRST AUTOMATIC DUB</span>
        <h2 id="auto-dubbing-guide-heading">
          What recordings are suitable for auto dubbing?
        </h2>
        <p>
          Start with one clear narrator and a complete explanation your audience
          can follow in another language.
        </p>
      </div>
      <div className="guide-grid">
        <section>
          <h3>Lessons and narrated presentations</h3>
          <p>
            A focused lesson, a slide presentation with one narrator, or a
            recorded explanation is a useful starting point. Choose a clip with
            a clear beginning and end, leave pauses between ideas, and remove
            classroom questions from other speakers. For a course aimed at
            learners in India, the{" "}
            <Link href="/languages/hindi/dub-video-to-hindi">
              Hindi dubbing guide
            </Link>{" "}
            explains how to review English terms within translated narration.
          </p>
        </section>
        <section>
          <h3>Product demos and customer onboarding</h3>
          <p>
            Screen recordings work well when the relevant button or menu stays
            visible while it is explained. Keep each instruction focused on one
            action and pause while pages load. The{" "}
            <Link href="/languages/spanish/dub-video-to-spanish">
              Spanish dubbing guide
            </Link>{" "}
            covers regional wording for Spain and Latin America; the{" "}
            <Link href="/languages/german/dub-video-to-german">
              German video dubbing page
            </Link>{" "}
            lets you start a German version. Ask a fluent reviewer to check
            technical terms and follow the task using the generated audio.
          </p>
        </section>
        <section>
          <h3>Solo podcasts and creator explanations</h3>
          <p>
            A solo podcast segment, a spoken introduction, or a creator
            explaining an idea can use the same workflow without a video track.
            Keep speech clear of loud music, echo, and competing voices. If your
            next audience is in Brazil or Portugal, read the{" "}
            <Link href="/languages/portuguese/dub-video-to-portuguese">
              Portuguese dubbing guide
            </Link>{" "}
            before choosing a review brief. Audio-only input produces an audio
            download; it does not create a new video.
          </p>
        </section>
        <section>
          <h3>Recordings that need preparation</h3>
          <p>
            Interviews with several speakers, panel discussions, overlapping
            conversations, and recordings with barely audible narration need
            preparation before they fit this workflow. Record a clean solo
            explanation when necessary. For customer training, plan a register
            check as well as a translation check: start a sample on the{" "}
            <Link href="/languages/japanese/dub-video-to-japanese">
              Japanese video dubbing page
            </Link>{" "}
            and ask a Japanese-speaking reviewer whether the politeness suits
            the intended learners. Selecting a language does not guarantee a
            regional accent or a particular style of address.
          </p>
        </section>
        <section className="guide-overview">
          <h3>Test one clip before adapting a library</h3>
          <p>
            Choose a representative passage containing your usual names,
            terminology, and screen changes. Select the source and target
            languages, choose a voice, and check the allowance and quote before
            starting. Review the generated speech for meaning and timing before
            submitting more recordings. Each clip and target language is a
            separate job. Automatic audio alignment follows the original
            timeline; captions, on-screen text, and visible mouth movements need
            separate editing. For video, keep the source file available for
            assembly and download the approved result before its link expires.
          </p>
        </section>
      </div>
    </section>
  );
}
