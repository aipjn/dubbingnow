import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, AudioLines, Globe2, UsersRound } from "lucide-react";
import { DubbingWorkbench } from "@/components/dubbing-workbench";
import { DubbingGuide } from "@/components/dubbing-guide";
import { seedToolsEnabled, translateVideo } from "@/lib/catalog";
import styles from "@/components/dubbing-workbench.module.css";
import {
  ClosingCta,
  Faq,
  HowItWorks,
  JsonLd,
  LanguageSection,
  SampleSection,
  ToolLinks,
  WhySection,
} from "@/components/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <JsonLd
        name="DubbingNow"
        description="AI dubbing for videos and audio recordings with up to four speakers, with preset or cloned voices."
      />
      <section
        className={`hero container ${styles.workbenchHero} ${styles.homeHero}`}
      >
        <div className={styles.intro}>
          <div className="hero-eyebrow">
            <span className="eyebrow-dot" />
            YOUR STORY, WITHOUT BORDERS
          </div>
          <h1>
            AI Dubbing <em>Online.</em>
          </h1>
          <p className="hero-description">
            Your voice. Your whole story. A whole new audience.
          </p>
        </div>
        <DubbingWorkbench />
        {seedToolsEnabled && <p className="tool-intro container">
          For a ready-to-share MP4 in another language,{" "}
          <Link className="underline" href={translateVideo.path}>
            translate video
          </Link>{" "}
          and preview the new soundtrack.
        </p>}
        <div className="hero-benefits">
          <span>
            <UsersRound size={16} />
            Clear narration, one file
          </span>
          <span>
            <Globe2 size={16} />
            Video & audio dubbing
          </span>
          <span>
            <AudioLines size={16} />
            Distinct preset voices
          </span>
        </div>
        <a className="see-how" href="#how-it-works">
          A little less editing. A lot more possibility. <ArrowDown size={14} />
        </a>
      </section>
      <HowItWorks />
      <SampleSection />
      <WhySection />
      <LanguageSection />
      <DubbingGuide />
      <ToolLinks voiceDubbingAnchor="voice dubbing" />
      <Faq />
      <ClosingCta />
    </>
  );
}
