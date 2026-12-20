import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/shell";
import { languages } from "@/lib/catalog";

const languageAdvice: Record<(typeof languages)[number]["slug"], string> = {
  english:
    "Choose English for an international lesson or product guide when your intended viewers use it. Review regional vocabulary, names, and natural phrasing. Keep instructions direct, and check that a fluent voice preserves every condition in the original explanation.",
  spanish:
    "Start with Spanish for customers or learners who request it. Define Spain or a Latin American market in your review brief, then check regional vocabulary and forms of address. The target selector does not choose a country-specific accent.",
  french:
    "Choose French for lessons or customer guidance aimed at French-speaking viewers. Ask a reviewer to check names, liaison, spoken numbers, dates, and measurements. Keep pauses around important quantities so listeners can follow the instruction without reading the source script.",
  german:
    "Consider German for technical explanations, training, and product walkthroughs. Check specialist terminology and longer sentences at normal playback speed. Leave enough time for each instruction before changing the screen, and verify that the generated wording identifies the visible control.",
  portuguese:
    "Define whether your Portuguese recording addresses Brazil or Portugal before reviewing it. Product onboarding and conversational lessons need familiar expressions and recognizable names. Ask a local listener to assess pronunciation; a flag or cloned voice does not guarantee a regional accent.",
  italian:
    "Consider Italian for food, lifestyle, or instructional recordings intended for Italian-speaking viewers. Review regional food names, expressive phrasing, and the warmth of the delivery with a fluent listener. Check that stylistic choices preserve the practical steps of a demonstration.",
  japanese:
    "Choose Japanese when your learners or customers need Japanese narration. Brief the reviewer on the relationship between narrator and listener, then check honorifics, politeness, and product names. A fluent delivery still needs a register check before publishing customer guidance.",
  korean:
    "Use Korean for a lesson or walkthrough prepared for Korean-speaking viewers. Review speech level and forms of address consistently across the recording. Ask a fluent listener to follow the full task, including English brand names and any interface labels left unchanged.",
  chinese:
    "For a Mandarin narration project, test a short Chinese result and review pronunciation, names, and technical terms. Decide separately whether accompanying written material needs Simplified or Traditional Chinese. Dubbing changes speech and leaves slides, captions, and interface text unchanged.",
  hindi:
    "Choose Hindi for learners who prefer spoken Hindi instructions, including courses and app demonstrations for audiences in India. Keep sentences focused and leave pauses. Review English product names and interface labels within the Hindi narration rather than assuming automatic consistency.",
  arabic:
    "Distinguish a Modern Standard Arabic brief from one intended for a local dialect audience. The tool does not guarantee a dialect. Have an Arabic-speaking reviewer assess the actual wording and pronunciation before adapting a full course or customer help library.",
  dutch:
    "Consider Dutch when your product guides serve Dutch-speaking customers, including alongside a separately reviewed German version. Check Dutch pronunciation and terminology independently. Give the reviewer the visible interface labels so each spoken instruction leads to the correct action on screen.",
};

export const metadata: Metadata = {
  title: "Dubbing Languages - Explore Video Translation | DubbingNow",
  description:
    "Explore target languages for AI video and audio dubbing, from Spanish and French to Japanese and Chinese.",
  alternates: { canonical: "/languages" },
};
export default function LanguagesPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Languages" }]} />
      <section className="page-heading container">
        <span className="eyebrow">YOUR STORY CAN GO FURTHER</span>
        <h1>A world of languages.</h1>
        <p>
          Choose the next language for your video or audio.
          <br />
          Explore 12 supported languages for videos and audio with up to four speakers.
        </p>
      </section>
      <section
        className="section container dubbing-guide"
        aria-labelledby="first-target-language-heading"
      >
        <div className="section-heading align-left">
          <h2 id="first-target-language-heading">
            How to choose your first target language
          </h2>
          <p>
            Start with evidence from your own audience: requests for translated
            lessons, customer support conversations, or the countries and
            languages in your viewer analytics. Choose one language where a
            useful recording and a fluent reviewer are both available. A clear
            audience need is a stronger starting point than translating into
            every supported language at once.
          </p>
          <p>
            Pick a representative clip with clear speech and your usual names,
            terminology, and screen changes. Define who will hear it and what
            they should be able to do afterward. Test a preset or cloned voice,
            then have the reviewer check meaning, pronunciation, formality, and
            timing against that goal. Use the notes below to prepare the review
            brief. Language choices do not guarantee regional accents, and
            translated narration does not update text inside the picture.
          </p>
        </div>
      </section>
      <section className="container language-grid">
        {languages.map((lang) => (
          <Link
            key={lang.code}
            aria-label={`${lang.name} dubbing`}
            href={`/languages/${lang.slug}/dub-video-to-${lang.slug}`}
          >
            <span className="language-flag">{lang.flag}</span>
            <h2>{lang.name} dubbing</h2>
            <span>{lang.native}</span>
            <p className="language-grid-description">
              {languageAdvice[lang.slug]}
            </p>
            <span className="language-grid-cta">
              Dub into {lang.name}
              <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </section>
      <p className="container catalog-note">
        Choose a source and target language in the tool. Review translated
        speech for meaning, pronunciation, and timing before sharing it.
      </p>
      <section className="article container language-editorial">
        <h2>Turn a reviewed sample into a language rollout</h2>
        <p>
          Approve the sample before processing a whole series. Keep a checklist
          of recurring terms and review each recording against it. Check the
          allowance before uploading longer lessons, and split them at complete
          topic boundaries when needed. Each clip and target language is a
          separate job. The{" "}
          <Link href="/auto-dubbing">auto dubbing workflow</Link> brings
          transcription, translation, voice generation, and alignment together;
          the <Link href="/how-to-dub-a-video">video dubbing guide</Link> covers
          source preparation and final review.
        </p>
      </section>
    </>
  );
}
