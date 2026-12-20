"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getApi } from "@/lib/api";
import { errorMessage } from "@/lib/api/errors";
import { listSeedTasks, type SeedTaskItem } from "@/lib/api/seed-audio";
import type { JobHistory } from "@/lib/api/types";
import { separationPagesEnabled } from "@/lib/catalog";
import { useAccount } from "@/components/account/provider";

type FilterTab = "all" | "dubbing" | "translation" | "separation";

const FILTER_TABS: { id: FilterTab; label: string }[] = separationPagesEnabled
  ? [
      { id: "all", label: "All" },
      { id: "dubbing", label: "Dubbing" },
      { id: "translation", label: "Translate Video" },
      { id: "separation", label: "Audio Separation" },
    ]
  : [
      { id: "all", label: "All" },
      { id: "dubbing", label: "Dubbing" },
      { id: "translation", label: "Translate Video" },
    ];

function parseTab(raw: string | null): FilterTab {
  if (raw === "dubbing" || raw === "translation") return raw;
  if (separationPagesEnabled && raw === "separation") return raw;
  return "all";
}

interface HistoryRow {
  key: string;
  tab: Exclude<FilterTab, "all">;
  createdAt: string;
  timestamp: number;
  title: string;
  status: string;
  href: string | null;
  actionLabel: string;
}

function seedPath(workflow: SeedTaskItem["workflow"]): string {
  if (workflow === "separation") return "/split-stems";
  return "/translate-video";
}

function seedTitle(task: SeedTaskItem): string {
  const base =
    task.workflow === "separation"
      ? "Audio separation"
      : task.workflow === "voiceover"
        ? "AI voiceover"
        : `Translate video${task.targetLanguage ? ` · ${task.targetLanguage.toUpperCase()}` : ""}`;
  return task.filename ? `${base} — ${task.filename}` : base;
}

export function HistoryView() {
  const { session, loading, error: sessionError } = useAccount();
  const [jobs, setJobs] = useState<JobHistory>({ items: [], nextCursor: null });
  const [seedTasks, setSeedTasks] = useState<SeedTaskItem[]>([]);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [fetching, setFetching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    setFilter(parseTab(new URLSearchParams(window.location.search).get("tab")));
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    let alive = true;
    setFetching(true);
    setError("");
    Promise.all([
      getApi().listJobs(),
      listSeedTasks().catch(() => [] as SeedTaskItem[]),
    ])
      .then(([tasks, seeds]) => {
        if (!alive) return;
        setJobs(tasks);
        setSeedTasks(seeds);
      })
      .catch((err) => {
        if (alive) setError(errorMessage(err));
      })
      .finally(() => {
        if (alive) setFetching(false);
      });
    return () => {
      alive = false;
    };
  }, [session?.user?.id]);

  const rows = useMemo<HistoryRow[]>(() => {
    const dubbingRows: HistoryRow[] = jobs.items.map((job) => {
      const canOpen =
        job.resultAvailable ||
        !["completed", "failed", "cancelled"].includes(job.status);
      return {
        key: `dub:${job.id}`,
        tab: "dubbing",
        createdAt: job.createdAt,
        timestamp: Date.parse(job.createdAt) || 0,
        title: `Dubbing · ${job.targetLanguage.toUpperCase()}`,
        status: job.status,
        href: canOpen ? `/?job=${encodeURIComponent(job.id)}` : null,
        actionLabel: canOpen
          ? "Open recording"
          : job.status === "completed"
            ? "Expired"
            : "—",
      };
    });

    const seedRows: HistoryRow[] = seedTasks
      .filter(
        (task) =>
          task.workflow !== "voiceover" &&
          (separationPagesEnabled || task.workflow !== "separation"),
      )
      .map((task) => {
        const canOpen = task.status !== "failed";
        return {
          key: `seed:${task.id}`,
          tab: task.workflow as Exclude<FilterTab, "all" | "dubbing">,
          createdAt: task.createdAt,
          timestamp: Date.parse(task.createdAt) || 0,
          title: seedTitle(task),
          status: task.status,
          href: canOpen
            ? `${seedPath(task.workflow)}?ticket=${encodeURIComponent(task.ticket)}`
            : null,
          actionLabel: canOpen ? "Open result" : "—",
        };
      });

    const merged = [...dubbingRows, ...seedRows].sort(
      (a, b) => b.timestamp - a.timestamp,
    );
    if (filter === "all") return merged;
    return merged.filter((row) => row.tab === filter);
  }, [jobs.items, seedTasks, filter]);

  function selectTab(tab: FilterTab) {
    setFilter(tab);
    if (typeof window !== "undefined") {
      const url = tab === "all" ? "/history" : `/history?tab=${tab}`;
      window.history.replaceState(null, "", url);
    }
  }

  if (loading) return <p role="status">Loading your history…</p>;
  if (sessionError) {
    return (
      <p className="account-error" role="alert">
        {sessionError} <Link href="/login">Sign in again</Link>
      </p>
    );
  }
  if (!session?.user) {
    return (
      <div className="account-card">
        <h2>Sign in to view your recordings & tasks.</h2>
        <p>
          Completed dubbing, translation, and stem separation results stay
          available in your workspace for 30 days.
        </p>
        <div className="account-actions">
          <Link className="button button-dark" href="/login">
            Sign in
          </Link>
          <Link className="button button-light" href="/register">
            Create account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="account-dashboard">
      {error && (
        <p className="account-error" role="alert">
          {error}
        </p>
      )}
      <section className="account-card">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2>Recordings & task history</h2>
            <p>
              Results are available for 30 days after completion. Open any item
              to replay or refresh its download link.
            </p>
          </div>
          <div className="account-actions" role="tablist" aria-label="Filter by tool">
            {FILTER_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                className={`button ${filter === item.id ? "button-dark" : "button-light"}`}
                onClick={() => selectTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {fetching ? (
          <p role="status">Loading recordings…</p>
        ) : rows.length === 0 ? (
          <p>
            No results in this tab yet.{" "}
            <Link href="/#dubbing-tool">Start a new job →</Link>
          </p>
        ) : (
          <div className="account-table-wrap">
            <table className="account-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Tool / File</th>
                  <th>Status</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td>{new Date(row.createdAt).toLocaleString()}</td>
                    <td>{row.title}</td>
                    <td>{row.status}</td>
                    <td>
                      {row.href ? (
                        <Link href={row.href}>{row.actionLabel}</Link>
                      ) : (
                        row.actionLabel
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {jobs.nextCursor && (filter === "all" || filter === "dubbing") && (
          <button
            type="button"
            className="button button-light"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setError("");
              getApi()
                .listJobs(jobs.nextCursor!)
                .then((next) => {
                  setJobs((current) => ({
                    items: [...current.items, ...next.items],
                    nextCursor: next.nextCursor,
                  }));
                })
                .catch((err) => setError(errorMessage(err)))
                .finally(() => setBusy(false));
            }}
          >
            Load more dubbing jobs
          </button>
        )}
      </section>
    </div>
  );
}
