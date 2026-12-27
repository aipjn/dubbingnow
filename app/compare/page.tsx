import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/shell";
import { ClosingCta } from "@/components/content";
import { comparisons } from "@/lib/comparisons";

export const metadata: Metadata = {
  title: "Compare AI Dubbing Tools | DubbingNow",
  description:
    "Compare DubbingNow against DubSmart, ElevenLabs, HeyGen, and Captions on pricing, one-time credit packs, multi-speaker support, and workflows.",
  alternates: { canonical: "/compare" },
};

export default function CompareIndexPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Compare" }]} />
      <section className="hero container">
        <span className="eyebrow">SIDE-BY-SIDE COMPARISONS</span>
        <h1>Compare AI dubbing tools.</h1>
        <p className="hero-description">
          Honest, fact-based comparisons covering pricing models, free welcome
          credits, multi-speaker limits, and when another tool is a better fit.
        </p>
      </section>
      <section className="section container">
        <div className="tools-grid">
          {comparisons.map((item) => (
            <Link
              key={item.slug}
              className="tool-link-card"
              href={`/compare/${item.slug}`}
            >
              <h3>{item.h1}</h3>
              <p>{item.verdictLead}</p>
              <span>
                Read comparison <ArrowUpRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
