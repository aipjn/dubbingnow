"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { getApi } from "@/lib/api";
import { listSeedTasks, type SeedTaskItem } from "@/lib/api/seed-audio";
import { separationPagesEnabled } from "@/lib/catalog";
import type { JobHistory } from "@/lib/api/types";
import { useAccount } from "./account/provider";
import styles from "./dubbing-workbench.module.css";

export type WorkbenchRecentTool =
  | "dubbing-tool"
  | "video-translation"
  | "separate-audio"
  | "remove-music-tool"
  | "voice-library";

interface RecentEntry {
  key: string;
  label: string;
  meta: string;
  status: string;
  href: string;
  createdAt: number;
}

function seedHref(task: SeedTaskItem): string {
  const path =
    task.workflow === "separation"
      ? "/split-stems"
      : task.workflow === "voiceover"
        ? "/ai-voiceover"
        : "/translate-video";
  return `${path}?ticket=${encodeURIComponent(task.ticket)}`;
}

function seedLabel(task: SeedTaskItem): string {
  const prefix =
    task.workflow === "separation"
      ? "Stems"
      : task.workflow === "voiceover"
        ? "Voiceover"
        : "Translate";
  const lang = task.targetLanguage
    ? ` · ${task.targetLanguage.toUpperCase()}`
    : "";
  return `${prefix}${lang}`;
}

function scopeMeta(tool?: WorkbenchRecentTool): {
  title: string;
  allHref: string;
  includeDubbing: boolean;
  seedWorkflow?: SeedTaskItem["workflow"];
} {
  switch (tool) {
    case "dubbing-tool":
      return {
        title: "Recent Dubbing",
        allHref: "/history?tab=dubbing",
        includeDubbing: true,
      };
    case "video-translation":
      return {
        title: "Recent Translations",
        allHref: "/history?tab=translation",
        includeDubbing: false,
        seedWorkflow: "translation",
      };
    case "separate-audio":
      return {
        title: "Recent Stems",
        allHref: "/history?tab=separation",
        includeDubbing: false,
        seedWorkflow: "separation",
      };
    case "remove-music-tool":
      return {
        title: "Recent Stems",
        allHref: "/history?tab=separation",
        includeDubbing: false,
        seedWorkflow: "separation",
      };
    default:
      return {
        title: "Recent",
        allHref: "/history",
        includeDubbing: true,
      };
  }
}

export function WorkbenchRecent({ tool }: { tool?: WorkbenchRecentTool }) {
  const { session } = useAccount();
  const [items, setItems] = useState<RecentEntry[]>([]);
  const scope = scopeMeta(tool);

  useEffect(() => {
    if (!session?.user) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    const fetchDubbing = scope.includeDubbing
      ? getApi()
          .listJobs(undefined, controller.signal)
          .then((res) => res.items)
          .catch(() => [] as JobHistory["items"])
      : Promise.resolve([] as JobHistory["items"]);
    const fetchSeeds =
      scope.seedWorkflow || !tool || tool === "voice-library"
        ? listSeedTasks(controller.signal).catch(() => [] as SeedTaskItem[])
        : Promise.resolve([] as SeedTaskItem[]);

    Promise.all([fetchDubbing, fetchSeeds]).then(([dubbingJobs, seedTasks]) => {
      if (controller.signal.aborted) return;
      const filteredSeeds = seedTasks.filter((t) =>
        scope.seedWorkflow
          ? t.workflow === scope.seedWorkflow
          : t.workflow !== "voiceover" &&
            (separationPagesEnabled || t.workflow !== "separation"),
      );
      const merged: RecentEntry[] = [
        ...dubbingJobs
          .filter(
            (j) =>
              j.resultAvailable ||
              !["completed", "failed", "cancelled"].includes(j.status),
          )
          .map((j) => ({
            key: `dub:${j.id}`,
            label: `Dubbing · ${j.targetLanguage.toUpperCase()}`,
            meta: new Date(j.createdAt).toLocaleDateString(),
            status: j.status,
            href: `/?job=${encodeURIComponent(j.id)}`,
            createdAt: Date.parse(j.createdAt) || 0,
          })),
        ...filteredSeeds.map((t) => ({
          key: `seed:${t.id}`,
          label: seedLabel(t),
          meta: t.filename || new Date(t.createdAt).toLocaleDateString(),
          status: t.status,
          href: seedHref(t),
          createdAt: Date.parse(t.createdAt) || 0,
        })),
      ];
      merged.sort((a, b) => b.createdAt - a.createdAt);
      setItems(merged.slice(0, 5));
    });
    return () => controller.abort();
  }, [session?.user?.id, tool, scope.includeDubbing, scope.seedWorkflow]);

  if (!session?.user) return null;

  return (
    <div className={styles.recent}>
      <div className={styles.recentHeader}>
        <span className={styles.navTitle}>
          <Clock size={12} aria-hidden="true" /> {scope.title}
        </span>
        <Link className={styles.recentAll} href={scope.allHref}>
          All →
        </Link>
      </div>
      {items.length === 0 ? (
        <p className={styles.recentEmpty}>
          Results for this tool stay here for 30 days.
        </p>
      ) : (
        <ul className={styles.recentList}>
          {items.map((item) => (
            <li key={item.key}>
              <Link className={styles.recentItem} href={item.href}>
                <strong>{item.label}</strong>
                <span>
                  {item.status} · {item.meta}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
