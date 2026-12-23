"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AudioLines,
  Clapperboard,
  Headphones,
  Languages,
  Music2,
} from "lucide-react";
import {
  seedToolsEnabled,
  separationPagesEnabled,
  audioSeparation,
  musicRemoval,
  translateVideo,
  videoTranslation,
} from "@/lib/catalog";
import {
  devWorkbenchEnabled,
  flowOnly,
  liveOnly,
  setFixedDubbingFixture,
  useFixedDubbingFixture,
  workbenchHref,
} from "@/lib/workbench-mode";
import { DubbingTool, type DubbingSettings } from "./dubbing-tool";
import { AudioSeparationTool } from "./audio-separation-tool";
import { MusicRemovalTool } from "./music-removal-tool";
import { SeedVideoTool } from "./seed-video-tool";
import { VoiceLibrary } from "./voice-library";
import { WorkbenchRecent } from "./workbench-recent";
import styles from "./dubbing-workbench.module.css";

const dubbing = {
  id: "dubbing-tool",
  path: "/",
  label: "Dubbing",
  summary: "Edit and review each step",
  icon: Languages,
} as const;

const translation = {
  id: "video-translation",
  path: translateVideo.path,
  label: translateVideo.name,
  summary: "Translate a video in one go",
  icon: Clapperboard,
} as const;

const separation = {
  id: "separate-audio",
  path: audioSeparation.path,
  label: audioSeparation.name,
  summary: "Separate dialogue, music & effects",
  icon: AudioLines,
} as const;

const removeMusic = {
  id: "remove-music-tool",
  path: musicRemoval.path,
  label: "Remove Music",
  summary: "Keep dialogue and sound effects",
  icon: Music2,
} as const;

const voices = {
  id: "voice-library",
  path: "/voice-library",
  label: "Voice Library",
  summary: "Preview and choose a preset",
  icon: Headphones,
} as const;

const tools = !seedToolsEnabled
  ? ([dubbing, voices] as const)
  : separationPagesEnabled
    ? ([dubbing, translation, separation, removeMusic, voices] as const)
    : ([dubbing, translation, voices] as const);
type WorkbenchTool =
  | (typeof dubbing)["id"]
  | (typeof translation)["id"]
  | (typeof separation)["id"]
  | (typeof removeMusic)["id"]
  | (typeof voices)["id"];

function DubbingPanel({
  fixedFixture,
  ...settings
}: DubbingSettings & { fixedFixture: boolean }) {
  return (
    <div id={dubbing.id} className={styles.panel}>
      <DubbingTool {...settings} fixedFixture={fixedFixture} />
    </div>
  );
}

export function EmbeddedDubbingTool(settings: DubbingSettings) {
  const fixedFixture = useFixedDubbingFixture();

  return (
    <div className={`${styles.workbench} ${styles.embedded}`}>
      <Suspense fallback={null}>
        <DubbingPanel {...settings} fixedFixture={fixedFixture} />
      </Suspense>
    </div>
  );
}

export function DubbingWorkbench({
  tool = dubbing.id,
  ...settings
}: DubbingSettings & { tool?: WorkbenchTool }) {
  const pathname = usePathname();
  const router = useRouter();
  const fixedFixture = useFixedDubbingFixture();
  const usesLiveApi =
    liveOnly || !!process.env.NEXT_PUBLIC_API_BASE_URL || tool !== dubbing.id;

  useEffect(() => {
    // Send saved links from the in-page workbench to the corresponding route.
    const fragment = window.location.hash.slice(1);
    const destination = tools.find(({ id }) => id === fragment);
    if (destination && destination.id !== tool) {
      const anchor = destination === dubbing ? "#dubbing-tool" : "";
      router.replace(`${destination.path}${window.location.search}${anchor}`);
    }
  }, [pathname, router, tool]);

  return (
    <div className={styles.workbench}>
      <nav className={styles.sidebar} aria-label="Workbench tools">
        <p className={styles.navTitle}>Workbench</p>
        {tools.map(({ id, path, label, summary, icon: Icon }) => (
          <Link
            key={id}
            href={`${workbenchHref(path, fixedFixture)}${id === dubbing.id ? "#top" : ""}`}
            className={styles.tool}
            onNavigate={
              id === dubbing.id && pathname === path
                ? () => window.scrollTo({ top: 0, behavior: "instant" })
                : undefined
            }
            aria-current={
              tool === id ? (pathname === path ? "page" : "true") : undefined
            }
          >
            <span className={styles.toolIcon}>
              <Icon size={18} aria-hidden="true" />
            </span>
            <span className={styles.toolText}>
              <strong>{label}</strong>
              <span>{summary}</span>
            </span>
          </Link>
        ))}
        <WorkbenchRecent tool={tool} />
        {devWorkbenchEnabled && (
          <div className={styles.mode}>
            {(fixedFixture || liveOnly || devWorkbenchEnabled) && (
              <strong>
                {fixedFixture
                  ? "Flow preview · No API calls"
                  : usesLiveApi
                    ? "Live API · Charges may apply"
                    : "Local demo"}
              </strong>
            )}
            {!flowOnly && !liveOnly && tool !== voices.id && (
              <label className={styles.fixtureSwitch}>
                <input
                  type="checkbox"
                  role="switch"
                  checked={fixedFixture}
                  onChange={(event) =>
                    setFixedDubbingFixture(event.target.checked)
                  }
                />
                <span>
                  Use fixed test{" "}
                  {tool === separation.id ||
                  (tool === dubbing.id && settings.kind === "audio")
                    ? "audio"
                    : "video"}
                </span>
              </label>
            )}
          </div>
        )}
      </nav>
      <div className={styles.content}>
        <Suspense fallback={null}>
        {tool === dubbing.id && (
          <DubbingPanel {...settings} fixedFixture={fixedFixture} />
        )}
        {tool === translation.id && (
          <section
            id={translation.id}
            className={styles.panel}
            aria-label={videoTranslation.name}
          >
            <SeedVideoTool
              workflow="translation"
              defaultTarget={settings.defaultTarget}
              fixedFixture={fixedFixture}
            />
          </section>
        )}
        {tool === separation.id && (
          <section
            id={separation.id}
            className={styles.panel}
            aria-label={separation.label}
          >
            <AudioSeparationTool fixedFixture={fixedFixture} />
          </section>
        )}
        {tool === removeMusic.id && (
          <section
            id={removeMusic.id}
            className={styles.panel}
            aria-label={musicRemoval.name}
          >
            <MusicRemovalTool fixedFixture={fixedFixture} />
          </section>
        )}
        {tool === voices.id && <VoiceLibrary fixedFixture={fixedFixture} />}
        </Suspense>
      </div>
    </div>
  );
}
