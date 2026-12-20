import type { Metadata } from "next";
import { HistoryView } from "@/components/history/history-view";

export const metadata: Metadata = {
  title: "History & Recordings | DubbingNow",
  robots: { index: false, follow: false },
};

export default function HistoryPage() {
  return (
    <section className="account-page account-wide container">
      <span className="eyebrow">WORKSPACE HISTORY</span>
      <h1>Your recordings & tasks.</h1>
      <HistoryView />
    </section>
  );
}
