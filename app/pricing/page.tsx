import type { Metadata } from "next";
import Link from "next/link";
import { PricingCards } from "@/components/pricing";
import { Breadcrumbs } from "@/components/shell";
import { Faq } from "@/components/content";
export const metadata: Metadata = {
  title: "AI Dubbing Pricing – Pay Once or Subscribe | DubbingNow",
  description:
    "Dub one video without a subscription. Get 5 free minutes at signup or pay $9.90 once for 10 minutes of standard dubbing. Upload up to 5 minutes per file.",
  alternates: { canonical: "/pricing" },
};

const pricingRows = [
  {
    name: "Free",
    amountMinor: 0,
    suffix: "",
    allowance: "50 credits (5 minutes per target language) on signup",
  },
  {
    name: "Starter Pack",
    amountMinor: 990,
    suffix: " one-time",
    allowance: "100 credits (10 minutes per target language, never expire)",
  },
  {
    name: "Creator",
    amountMinor: 1900,
    suffix: " per month",
    allowance: "200 credits (20 minutes per target language)",
  },
  {
    name: "Studio",
    amountMinor: 4900,
    suffix: " per month",
    allowance: "600 credits (60 minutes per target language)",
  },
];

export default function PricingPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Pricing" }]} />
      <section className="page-heading container">
        <h1>AI dubbing pricing and credit plans</h1>
        <p>
          Need to dub just one video? Pay $9.90 once for the Starter Pack.
          You get 100 credits for up to 10 minutes of standard dubbing.
          No subscription required. Unused pack credits never expire.
          Upload up to 5 minutes per file.
        </p>
      </section>
      <section className="container">
        <table className="language-guidance-table mb-8">
          <caption className="sr-only">
            AI dubbing plan prices and allowances
          </caption>
          <thead>
            <tr>
              <th scope="col">Plan</th>
              <th scope="col">Price</th>
              <th scope="col">Standard dubbing allowance</th>
            </tr>
          </thead>
          <tbody>
            {pricingRows.map(({ name, amountMinor, suffix, allowance }) => (
              <tr key={name}>
                <th scope="row">
                  {name}
                  {name === "Creator" && (
                    <span className="block text-xs">Most Popular</span>
                  )}
                </th>
                <td data-amount-minor={amountMinor}>
                  {`$${amountMinor % 100 === 0 ? amountMinor / 100 : (amountMinor / 100).toFixed(2)}${suffix}`}
                </td>
                <td>{allowance}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mb-8">
          Each target language is billed separately against your plan’s shared
          balance.
        </p>
        <PricingCards />
      </section>
      <section className="container my-12">
        <h2 className="mb-3 text-2xl font-semibold">
          How much does it cost to dub one video?
        </h2>
        <p className="mb-4">
          These examples assume a new account with all 50 signup credits,
          standard dubbing and one target language. None requires a subscription.
        </p>
        <table className="language-guidance-table">
          <caption className="sr-only">One-time costs by video length</caption>
          <thead>
            <tr>
              <th scope="col">Video length</th>
              <th scope="col">Upfront cost</th>
              <th scope="col">Files to upload</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["3 minutes", "$0 with signup credits", "One file"],
              ["5 minutes", "$0 with signup credits", "One file"],
              ["8 minutes", "$9.90 Starter Pack", "Two 4-minute clips"],
              ["10 minutes", "$9.90 Starter Pack", "Two 5-minute clips"],
            ].map(([length, cost, files]) => (
              <tr key={length}>
                <th scope="row">{length}</th>
                <td>{cost}</td>
                <td>{files}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Faq
        items={[
          [
            "Can I pay once to dub a video without a subscription?",
            "Yes. The $9.90 Starter Pack includes 100 credits with no recurring billing. That covers 10 minutes of standard dubbing or 5 minutes of high-fidelity dubbing.",
          ],
          [
            "Do unused Starter Pack credits expire?",
            "No. If you only dub videos occasionally, you can save unused Starter Pack credits for your next video.",
          ],
          [
            "How much does it cost to dub a 10-minute video?",
            "One $9.90 Starter Pack covers 10 minutes of standard dubbing in one target language. Split the video into two 5-minute clips and submit each separately. High-fidelity dubbing takes 200 credits for the same video.",
          ],
          [
            "How much does AI dubbing cost?",
            "AI dubbing starts at $0.82 per minute with Studio. Creator includes 20 minutes for $19 per month, and Studio includes 60 minutes for $49 per month. New accounts get 5 minutes of standard dubbing once at signup.",
          ],
          [
            "How are credits counted?",
            "A minute costs 10 credits in standard mode and 20 credits in high-fidelity mode. Each target language is a separate job. Downloading an existing result or retrying a download uses no additional credits.",
          ],
          [
            "What counts as a minute?",
            "We count the duration of the original video or audio for each target language. Signed-in uploads can be up to 5 minutes per file. Split longer videos into shorter clips and submit them separately.",
          ],
          [
            "What happens if a job fails or I cancel it?",
            "You can cancel a dubbing job while it is processing. If a job fails or the service confirms the cancellation, we automatically return its reserved credits to your account.",
          ],
          [
            "Can I cancel anytime?",
            <>
              Yes. You can cancel a monthly subscription at any time to stop
              the next renewal. See the{" "}
              <Link className="underline" href="/refund-policy">
                Refund Policy
              </Link>{" "}
              for cancellation and refund details.
            </>,
          ],
        ]}
      />
      <p className="container pb-12">
        <Link className="text-link underline" href="/refund-policy">
          Refund Policy
        </Link>
      </p>
    </>
  );
}
