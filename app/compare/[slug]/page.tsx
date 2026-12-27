import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shell";
import { ClosingCta, Faq, JsonLd } from "@/components/content";
import { comparisons, getComparisonBySlug } from "@/lib/comparisons";

export function generateStaticParams() {
  return comparisons.map((item) => ({ slug: item.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getComparisonBySlug(slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.description,
    alternates: { canonical: `/compare/${item.slug}` },
  };
}

export default async function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getComparisonBySlug(slug);
  if (!item) notFound();

  const otherComparisons = comparisons.filter((c) => c.slug !== item.slug);

  return (
    <>
      <JsonLd
        name={item.h1}
        description={item.description}
        path={`/compare/${item.slug}`}
        breadcrumbs={[
          { name: "Compare", path: "/compare" },
          { name: item.h1, path: `/compare/${item.slug}` },
        ]}
      />
      <Breadcrumbs
        items={[
          { name: "Compare", href: "/compare" },
          { name: item.h1 },
        ]}
      />
      <article className="article container">
        <span className="eyebrow">{item.eyebrow}</span>
        <h1>{item.h1}</h1>
        <p className="article-lead">{item.verdictLead}</p>
        <p>{item.summary}</p>

        <h2>Side-by-side comparison</h2>
        <div className="overflow-x-auto my-6">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15">
                <th className="py-3 pr-4 font-semibold">Feature</th>
                <th className="py-3 px-4 font-semibold">DubbingNow</th>
                <th className="py-3 pl-4 font-semibold">{item.competitor}</th>
              </tr>
            </thead>
            <tbody>
              {item.table.map((row) => (
                <tr key={row.feature} className="border-b border-black/10 align-top">
                  <th className="py-3 pr-4 font-medium">{row.feature}</th>
                  <td className="py-3 px-4">{row.dubbingNow}</td>
                  <td className="py-3 pl-4">{row.competitor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>When DubbingNow is the better fit</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          {item.chooseDubbingNow.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        <h2>When {item.competitor} is the better fit</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          {item.chooseCompetitor.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        <h2>How to test before deciding</h2>
        <p>{item.workflowNote}</p>
        <p>
          New to dubbing? Follow our{" "}
          <Link className="underline" href="/how-to-dub-a-video">
            step-by-step guide on how to dub a video in another language
          </Link>
          , or review transparent per-minute rates on{" "}
          <Link className="underline" href="/pricing">
            DubbingNow pricing
          </Link>
          .
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="button button-dark" href="/">
            Try DubbingNow with 50 free credits →
          </Link>
          <Link className="button" href="/pricing">
            See one-time &amp; monthly plans
          </Link>
        </div>

        <h2>More AI dubbing comparisons</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          {otherComparisons.map((other) => (
            <li key={other.slug}>
              <Link className="underline" href={`/compare/${other.slug}`}>
                {other.h1}
              </Link>
            </li>
          ))}
        </ul>
      </article>
      <Faq
        title={`${item.h1}: common questions`}
        items={item.faqs}
      />
      <ClosingCta />
    </>
  );
}
