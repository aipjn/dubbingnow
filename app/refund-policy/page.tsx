import type { Metadata } from "next";
import Link from "next/link";
import { supportEmail } from "@/lib/service-info";

export const metadata: Metadata = {
  title: "Refund Policy — DubbingNow",
  description:
    "Refund eligibility for DubbingNow subscriptions and credit packs, and how to request a refund.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicy() {
  return (
    <article className="article container">
      <h1>Refund Policy</h1>
      <p className="article-lead">
        Last updated: <time dateTime="2026-12-20">December 20, 2026</time>
      </p>

      <h2>Free trial</h2>
      <p>
        You can try dubbing once for up to 30 seconds after verification,
        without creating an account. Eligible new accounts receive a one-time
        grant of 50 credits, enough for 5 minutes of standard dubbing. Both
        allowances are free.
      </p>

      <h2>Failed or cancelled jobs</h2>
      <p>
        If a dubbing job fails or you cancel it before it finishes, any credits
        reserved for the job are automatically returned to your account. The job
        uses none of your credits.
      </p>

      <h2>Subscriptions and credit packs</h2>
      <p>
        You can cancel a monthly subscription (Creator or Studio) from your
        account at any time to stop the next renewal; your remaining allowance
        stays available until the end of the current billing period.
      </p>
      <p>
        Because dubbing credits are delivered digitally and consume third-party
        compute on use, charges are generally nonrefundable once credits have
        been used. However, if you have not used any credits from your most
        recent subscription charge or one-time credit pack purchase, you may
        request a full refund within 7 days of the payment date. We also review
        refund requests for duplicate charges or verified technical failures
        that prevented delivery of the service.
      </p>

      <h2>How to request a refund</h2>
      <p>
        {supportEmail ? (
          <>
            Email{" "}
            <a className="underline" href={`mailto:${supportEmail}`}>
              {supportEmail}
            </a>
          </>
        ) : (
          <>
            Get in touch through our{" "}
            <Link className="underline" href="/contact">
              contact page
            </Link>
          </>
        )}{" "}
        and include the email address on your account, payment date, and order
        or transaction reference. We review requests within 3 business days.
        Approved refunds are returned to the original payment method within 5–10
        business days, depending on your card issuer or payment provider.
      </p>
    </article>
  );
}
