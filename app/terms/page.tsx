import type { Metadata } from "next";
import Link from "next/link";
import { operatorName, supportEmail } from "@/lib/service-info";
export const metadata: Metadata = {
  title: "Service Terms | DubbingNow",
  description:
    "Recording permissions, service limits and credit handling for DubbingNow.",
  alternates: { canonical: "/terms" },
};
export default function Terms() {
  return (
    <article className="article container">
      <span className="eyebrow">A FEW CLEAR EXPECTATIONS</span>
      <h1>Service terms.</h1>
      <p className="article-lead">
        Last updated: <time dateTime="2026-12-20">December 20, 2026</time>.{" "}
        {operatorName} provides automated audio translation and voice
        generation. Availability and limits are shown before you submit a
        recording.
      </p>
      <h2>How dubbing works</h2>
      <p>
        DubbingNow transcribes and translates spoken narration, generates a new
        voice track, and aligns it with the original recording. Choose a preset
        voice or use voice cloning with reference speech from your uploaded
        recording. Review the result before publishing it.
      </p>
      <h2>Recordings you provide and acceptable use</h2>
      <p>
        Only submit recordings you have permission to use and translate. This
        service supports clear recordings with up to four speakers. Only clone a
        voice you have explicit permission to use. Cloning quality varies with
        the reference recording and target language.
      </p>
      <p>
        You may not use DubbingNow to impersonate others without consent,
        create fraudulent or deceptive audio, infringe third-party intellectual
        property or publicity rights, or generate unlawful content. We may
        suspend accounts that violate these rules.
      </p>
      <h2>Review translated content</h2>
      <p>
        AI transcription and translation can contain mistakes. Review the output
        before sharing it. Do not rely on an unreviewed dub for important
        instructions.
      </p>
      <h2>Pricing, billing, and cancellation</h2>
      <p>
        Credits are reserved when a task is accepted, consumed on completion,
        and returned if the task fails or is cancelled. Processing and upload
        attempts still count toward daily usage limits. The dubbing tool shows
        your allowance and credit quote before processing.
      </p>
      <p>
        Paid plans and credit packs are billed in USD through our third-party
        payment provider and delivered digitally to your account immediately
        upon payment confirmation. Monthly subscriptions (Creator and Studio)
        renew automatically until cancelled from your account page. See the{" "}
        <Link className="underline" href="/pricing">
          pricing page
        </Link>{" "}
        for current plan allowances and the{" "}
        <Link className="underline" href="/refund-policy">
          Refund Policy
        </Link>{" "}
        for cancellation and refund terms.
      </p>
      <h2>Outputs, availability, and liability</h2>
      <p>
        The new voice track replaces the original audio, including background
        music. The service does not edit mouths or lip movements. Results remain
        available for 30 days after completion; download them before they
        expire.
      </p>
      <p>
        The service is provided on an &ldquo;as is&rdquo; and &ldquo;as
        available&rdquo; basis. To the maximum extent permitted by law,{" "}
        {operatorName} is not liable for indirect or consequential damages
        arising from your use of generated outputs, and our total liability for
        any claim is limited to the amount you paid for the service in the 3
        months preceding the claim.
      </p>
      <p>
        {supportEmail ? (
          <>
            Contact <a href={`mailto:${supportEmail}`}>{supportEmail}</a> for
            help.
          </>
        ) : (
          "Support contact information is currently unavailable. Please try again later."
        )}
      </p>
    </article>
  );
}
