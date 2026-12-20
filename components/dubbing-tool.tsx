"use client";
import { track } from "@/lib/analytics";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  CheckCircle2,
  ChevronDown,
  Download,
  FileAudio2,
  Film,
  Globe2,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { useAccount } from "./account/provider";
import { HumanVerification } from "./account/human-verification";
import { RecordingUpload } from "./recording-upload";
import { getApi } from "@/lib/api";
import { languages } from "@/lib/catalog";
import { flowOnly } from "@/lib/workbench-mode";
import { useLiveReadiness } from "./use-live-readiness";
import { presetVoiceIds } from "@/lib/preset-voices";
import {
  useDubbingVoice,
  DubbingVoiceSettings,
} from "./dubbing-voice-settings";
import {
  dubbingSampleInput,
  previewJob,
  fixedTestVideo,
} from "@/lib/fixed-dubbing-fixture";
import { ApiError, errorMessage } from "@/lib/api/errors";
import type {
  Capabilities,
  CreateJobRequest,
  Job,
  Quota,
} from "@/lib/api/types";
import { hashFile, type MediaKind, validateFile } from "@/lib/media";
import { dubbingPreflight } from "@/lib/dubbing-preflight";
import { useConsentCheck } from "./use-consent-check";
import { useFilePreview } from "./use-file-preview";
import { extractVideoAudio, mergeVideoAudio } from "@/lib/local-media";
import {
  loadJobSourceVideo,
  saveJobSourceVideo,
} from "@/lib/local-video-cache";
import type { VideoTimeline } from "@/lib/local-media-types";
import { BrowserDubbingTimings } from "@/lib/dubbing-timings";
import { DubbingMix } from "./dubbing-mix";
import { DubbingWorkspace } from "./dubbing-workspace";
import { seedToolsEnabled } from "@/lib/catalog";
import { separationSample } from "@/lib/audio-separation";
import { useRecordingCheck } from "./use-recording-check";
import { useDubbingSeparation } from "./use-dubbing-separation";

const labels: Record<string, string> = {
  queued: "Waiting to start",
  transcribing: "Transcribing your recording",
  translating: "Translating your story",
  synthesizing: "Generating translated speech",
  aligning: "Getting the timing just right",
  rendering: "Putting it all together",
  completed: "Your recording is ready",
  cancelled: "Dubbing cancelled",
  failed: "Dubbing couldn’t finish",
};
const sameLanguageMessage =
  "Choose a different target language from the source language.";
const failureStages: Partial<Record<Job["status"], string>> = {
  queued: "Starting the task",
  transcribing: "Transcription",
  translating: "Translation",
  synthesizing: "Speech synthesis",
  aligning: "Audio alignment",
  rendering: "Preparing the result",
};

interface VideoContext {
  filename: string;
  sizeBytes: number;
  sha256: string;
  timeline: VideoTimeline;
  jobId?: string;
}
const terminal = (job: Job) =>
  ["completed", "failed", "cancelled"].includes(job.status);
function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    signal.addEventListener("abort", abort, { once: true });
  });
}

export type DubbingSettings = {
  kind?: MediaKind;
  defaultTarget?: string;
};

type DubbingToolProps = DubbingSettings & {
  fixedFixture?: boolean;
};

export function DubbingTool(props: DubbingToolProps) {
  const { session } = useAccount();
  return (
    <DubbingToolContent
      key={props.fixedFixture ? "test" : session?.user?.id || "guest"}
      {...props}
    />
  );
}
function DubbingToolContent({
  kind = "all",
  defaultTarget = "es",
  fixedFixture = false,
}: DubbingToolProps) {
  const account = useAccount();
  const readiness = useLiveReadiness();
  const fixtureMedia = kind === "audio" ? "audio" : "video";
  const recoveryStorage =
    !fixedFixture && typeof window !== "undefined"
      ? window.sessionStorage
      : undefined;
  const activeKey = `dubbingnow.active-job.v2.${account.session?.id || "initial"}`;
  const pendingKey = `dubbingnow.pending-job.v2.${account.session?.id || "initial"}`;
  const videoKey = `dubbingnow.local-video.v2.${account.session?.id || "initial"}`;
  const separationKey = `dubbingnow.separation.v1.${account.session?.id || "initial"}`;
  const [separateSource, setSeparateSource] = useState(false);
  const [humanToken, setHumanToken] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verificationReset, setVerificationReset] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);
  const [file, setFile] = useState<File | null>(null);
  const [loadingSample, setLoadingSample] = useState<"audio" | "video" | null>(
    null,
  );
  const [sampleKind, setSampleKind] = useState<"audio" | "video" | null>(null);
  const localInput = flowOnly && !sampleKind && !!file;
  const checkedFile = useRecordingCheck(
    fixedFixture && !localInput ? null : file,
    kind,
  );
  const filePreview = useFilePreview(file);
  const [extractedAudio, setExtractedAudio] = useState<Blob>();
  const [source, setSource] = useState(fixedFixture ? "en" : "auto");
  const [target, setTarget] = useState(fixedFixture ? "es" : defaultTarget);
  useEffect(() => {
    if (fixedFixture) return;
    const requested = new URLSearchParams(window.location.search).get(
      "presetLanguage",
    );
    if (requested && languages.some(({ code }) => code === requested))
      setTarget(requested);
  }, [fixedFixture]);
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const voice = useDubbingVoice(target, capabilities);
  const {
    consentFiles,
    selectedPresetVoice,
    voiceMode,
    presetUnavailable,
    consentRequired,
    simulateFailure,
  } = voice;
  const [quota, setQuota] = useState<Quota | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [phase, setPhaseState] = useState<
    | "idle"
    | "extracting"
    | "separating"
    | "hashing"
    | "uploading"
    | "creating"
    | "processing"
    | "merging"
  >("idle");
  const browserTimings = useRef(new BrowserDubbingTimings());
  const timingKey = `dubbingnow.client-timing.v1.${account.session?.id || "initial"}`;
  const setPhase = useCallback(
    (next: typeof phase) => {
      const report = browserTimings.current.transition(next);
      if (report)
        try {
          recoveryStorage?.setItem(timingKey, JSON.stringify(report));
        } catch {
          /* Diagnostics must not interrupt processing. */
        }
      setPhaseState(next);
    },
    [recoveryStorage, timingKey],
  );
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(!process.env.NEXT_PUBLIC_API_BASE_URL);
  const showVoiceOptions = fixedFixture || !demo;
  const [connectionAttempt, reconnect] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedJob = fixedFixture ? null : searchParams.get("job");
  const [initializing, setInitializing] = useState(true);
  const [recoverable, setRecoverable] = useState(false);
  const [localProgress, setLocalProgress] = useState(0);
  const [videoContext, setVideoContext] = useState<VideoContext | null>(null);
  const [localVideo, setLocalVideo] = useState<{
    url: string;
    filename: string;
  } | null>(null);
  const [pending, setPending] = useState<{
    input: CreateJobRequest;
    key: string;
    separationTicket?: string;
  } | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const workspaceScrollRequested = useRef(false);
  const revealSubmitError = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const jobRef = useRef<Job | null>(null);
  const originalVideoRef = useRef<File | null>(null);
  const videoContextRef = useRef<VideoContext | null>(null);
  const trialVerified =
    fixedFixture ||
    !!(
      quota?.trial?.remainingUses &&
      quota.trial.verifiedUntil &&
      Date.parse(quota.trial.verifiedUntil) > now
    );
  async function verifyTrial() {
    if (verifying || !humanToken) return;
    setVerifying(true);
    setError("");
    try {
      const verified = await getApi().verifyGuest({ token: humanToken });
      if (!account.session) await account.refresh();
      setQuota(verified);
      setNow(Date.now());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setVerifying(false);
      setHumanToken("");
      setVerificationReset((value) => value + 1);
    }
  }
  const busy = phase !== "idle";
  const checkingFile = (!fixedFixture || localInput) && !!file && !checkedFile;
  const cloning = showVoiceOptions && voiceMode === "clone";
  const consentCheck = useConsentCheck(
    consentFiles,
    cloning && consentRequired,
  );
  const {
    estimatedCredits,
    creditError,
    error: recordingError,
  } = dubbingPreflight({
    checkedFile,
    quota,
    capabilities,
    policy: account.policy,
    cloning,
    separateSource,
  });
  const fileError =
    recordingError ||
    consentCheck.error ||
    ((!fixedFixture || flowOnly) && source === target
      ? sameLanguageMessage
      : "");
  const visibleError = job ? error : fileError || error || readiness.error;
  useEffect(() => {
    if (busy || !visibleError || (!revealSubmitError.current && !fileError))
      return;
    revealSubmitError.current = false;
    errorRef.current?.focus({ preventScroll: true });
    errorRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [busy, fileError, visibleError]);
  useEffect(
    () => () => {
      if (localVideo?.url.startsWith("blob:"))
        URL.revokeObjectURL(localVideo.url);
    },
    [localVideo],
  );

  const updateVideoContext = useCallback(
    (context: VideoContext | null) => {
      videoContextRef.current = context;
      setVideoContext(context);
      if (context) recoveryStorage?.setItem(videoKey, JSON.stringify(context));
      else recoveryStorage?.removeItem(videoKey);
    },
    [recoveryStorage, videoKey],
  );

  const finishLocalVideo = useCallback(
    async (completed: Job, signal: AbortSignal) => {
      if (!completed.result || completed.status !== "completed") return;
      let original = originalVideoRef.current;
      if (!original) {
        original = await loadJobSourceVideo(completed.id);
        if (signal.aborted) return;
        if (original) {
          originalVideoRef.current = original;
          setFile(original);
        }
      }
      if (!original) return;
      setPhase("merging");
      setLocalProgress(0);
      const response = await fetch(completed.result.download.url, {
        signal,
        credentials: "omit",
      });
      if (!response.ok)
        throw new Error(
          "Your video could not be prepared. Refresh the download links and try again.",
        );
      const merged = await mergeVideoAudio(original, await response.blob(), {
        enforceAlignment: !completed.result.isDemo,
        signal,
        onProgress: setLocalProgress,
      });
      if (signal.aborted) return;
      setLocalVideo({
        url: URL.createObjectURL(
          new Blob([merged.buffer], { type: merged.contentType }),
        ),
        filename: merged.filename,
      });
    },
    [],
  );

  const updateJob = useCallback(
    (next: Job) => {
      setJob(next);
      jobRef.current = next;
      if (!terminal(next)) recoveryStorage?.setItem(activeKey, next.id);
      else recoveryStorage?.removeItem(activeKey);
      if (
        next.status === "completed" &&
        !fixedFixture &&
        typeof window !== "undefined"
      ) {
        const url = new URL(window.location.href);
        if (url.searchParams.get("job") !== next.id) {
          url.searchParams.set("job", next.id);
          router.replace(url.pathname + url.search + url.hash, {
            scroll: false,
          });
        }
      }
    },
    [activeKey, fixedFixture, recoveryStorage, router],
  );

  const watchJob = useCallback(
    async (initial: Job, signal: AbortSignal) => {
      const alreadyTerminal = terminal(initial);
      if (!alreadyTerminal) setPhase("processing");
      let current = initial;
      updateJob(current);
      while (!terminal(current)) {
        await sleep(
          Math.max(500, Math.min(current.pollAfterMs, 10_000)),
          signal,
        );
        current = await getApi().getJob(current.id, signal);
        if (signal.aborted) return;
        updateJob(current);
      }
      if (!alreadyTerminal && getApi().mode === "live") {
        if (current.status === "completed") track("job_completed");
        if (current.status === "failed")
          track("job_failed", { reason: current.error?.code ?? "other" });
      }
      if (current.status === "failed") {
        revealSubmitError.current = true;
        setError(
          current.error?.message ||
            "This recording couldn’t be processed. Your reserved allowance will be returned.",
        );
      }
      // Refresh quota only when a running job just finished (skip redundant roundtrip on history open).
      if (!alreadyTerminal) {
        try {
          setQuota(await getApi().getQuota(signal));
        } catch {
          if (signal.aborted) return;
          if (current.status !== "failed")
            setError(
              "Couldn’t refresh your credit balance. Check your account before the next dub.",
            );
        }
        await finishLocalVideo(current, signal);
        setPhase("idle");
        setRecoverable(false);
        return;
      }
      // Opening a completed history job: show audio + transcript immediately,
      // and remux cached local MP4 in the background without blocking the UI.
      setPhase("idle");
      setRecoverable(false);
      void finishLocalVideo(current, signal)
        .catch(() => {})
        .finally(() => {
          if (!signal.aborted) setPhase("idle");
        });
    },
    [finishLocalVideo, updateJob],
  );

  useEffect(() => {
    if (fixedFixture) return;
    if (!account.session && !account.policy) {
      if (account.error) {
        setError(account.error);
        setInitializing(false);
      }
      return;
    }
    const activeSaved = recoveryStorage?.getItem(activeKey) || null;
    const saved = requestedJob || activeSaved;
    // Synchronously reset to a clean upload page when navigating to Home / Dubbing tab without ?job=.
    if (!saved && jobRef.current && terminal(jobRef.current)) {
      setJob(null);
      jobRef.current = null;
      setLocalVideo(null);
      updateVideoContext(null);
      setFile(null);
      originalVideoRef.current = null;
      setPhase("idle");
      setError("");
    }
    let alive = true;
    const api = getApi();
    setDemo(api.mode === "demo");
    const controller = new AbortController();
    controllerRef.current = controller;
    async function init() {
      try {
        const [capabilityRequest, quotaRequest, jobRequest] =
          await Promise.allSettled([
            api.getCapabilities(),
            account.session ? api.getQuota() : Promise.resolve(null),
            saved && account.session
              ? api.getJob(saved, controller.signal)
              : Promise.resolve(null),
          ]);
        if (!alive) return;
        if (capabilityRequest.status === "rejected")
          throw capabilityRequest.reason;
        const caps = capabilityRequest.value;
        setCapabilities(caps);
        if (
          !caps.languages.some(
            (l) => l.code === defaultTarget && l.supportsTarget,
          )
        )
          setTarget(caps.languages.find((l) => l.supportsTarget)?.code || "");
        if (quotaRequest.status === "rejected") throw quotaRequest.reason;
        if (!caps.languages.some((l) => l.supportsTarget))
          throw new Error(
            "No target languages are available. Reconnect to refresh the list.",
          );
        if (!quotaRequest.value) {
          const { guestTrialUses, guestTrialSeconds } = account.policy!;
          // Public limits are for preflight only. Verification returns the real allowance.
          setQuota({
            kind: "guest",
            availableCredits: 0,
            reservedCredits: 0,
            trial: {
              remainingUses: guestTrialUses,
              maxDurationSeconds: guestTrialSeconds,
              verifiedUntil: null,
            },
            maxDurationSeconds: guestTrialSeconds,
            maxFileBytes: caps.maxFileBytes,
            voiceTier: "standard",
          });
          return;
        }
        setQuota(quotaRequest.value);
        const request = recoveryStorage?.getItem(pendingKey);
        const storedVideo = recoveryStorage?.getItem(videoKey);
        if (storedVideo) {
          try {
            const context = JSON.parse(storedVideo) as VideoContext;
            if ((!saved && request) || (saved && context.jobId === saved)) {
              updateVideoContext(context);
            } else {
              recoveryStorage?.removeItem(videoKey);
            }
          } catch {
            recoveryStorage?.removeItem(videoKey);
          }
        }
        if (request) {
          try {
            setPending(JSON.parse(request));
            setRecoverable(true);
            setError(
              "A previous request needs a status check. Resume it before starting another recording.",
            );
          } catch {
            recoveryStorage?.removeItem(pendingKey);
          }
        }
        if (saved) {
          try {
            const fetched =
              jobRequest.status === "fulfilled" && jobRequest.value
                ? jobRequest.value
                : jobRequest.status === "rejected"
                  ? (() => {
                      throw jobRequest.reason;
                    })()
                  : await api.getJob(saved, controller.signal);
            await watchJob(fetched, controller.signal);
          } catch (err) {
            if (alive && !(err instanceof Error && err.name === "AbortError")) {
              if (
                err instanceof ApiError &&
                ["RESULT_EXPIRED", "JOB_NOT_FOUND"].includes(err.code)
              ) {
                recoveryStorage?.removeItem(activeKey);
                recoveryStorage?.removeItem(videoKey);
                updateVideoContext(null);
                setRecoverable(false);
                setPhase("idle");
                setError(errorMessage(err));
                return;
              }
              setError(errorMessage(err));
              setRecoverable(!jobRef.current || !terminal(jobRef.current));
              setPhase("idle");
            }
          }
        }
      } catch (err) {
        if (alive) setError(errorMessage(err));
      } finally {
        if (alive) setInitializing(false);
      }
    }
    void init();
    return () => {
      alive = false;
      controller.abort();
    };
  }, [
    defaultTarget,
    connectionAttempt,
    requestedJob,
    watchJob,
    updateVideoContext,
    account.session?.id,
    account.policy,
    account.error,
    recoveryStorage,
    fixedFixture,
  ]);

  useEffect(() => {
    if (!fixedFixture || localInput) return;
    const controller = new AbortController();
    setInitializing(true);
    setError("");
    setFile(null);
    async function loadFixture() {
      try {
        const sample = dubbingSampleInput[fixtureMedia];
        const response = await fetch(
          separateSource ? separationSample[fixtureMedia] : sample.url,
          { signal: controller.signal },
        );
        if (!response.ok)
          throw new Error(
            `The fixed test ${fixtureMedia} could not be loaded.`,
          );
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        setCapabilities({
          presetVoices: presetVoiceIds,
          fishPresetVoices: true,
          voiceCloning: {
            provider: "fish",
            enabled: true,
            singleVoiceTest: false,
            requiresConsentRecording: false,
          },
          languages: languages.map(({ code, name }) => ({
            code,
            name,
            supportsSource: true,
            supportsTarget: true,
          })),
          maxFileBytes: 100_000_000,
          acceptedContentTypes: ["audio/mp4", "audio/mpeg", "audio/wav"],
        });
        setFile(new File([blob], sample.filename, { type: sample.type }));
        setSampleKind(fixtureMedia);
      } catch (err) {
        if (!controller.signal.aborted) setError(errorMessage(err));
      } finally {
        if (!controller.signal.aborted) setInitializing(false);
      }
    }
    void loadFixture();
    return () => {
      controller.abort();
      controllerRef.current?.abort();
    };
  }, [
    fixedFixture,
    fixtureMedia,
    separateSource,
    connectionAttempt,
    localInput,
  ]);
  useEffect(() => () => controllerRef.current?.abort(), []);

  function chooseFile(next: File) {
    if (
      (fixedFixture && !flowOnly) ||
      busy ||
      pending ||
      (jobRef.current && !terminal(jobRef.current))
    )
      return;
    try {
      const contentType = validateFile(
        next,
        kind,
        /\.(mp4|mov)$/i.test(next.name)
          ? 500_000_000
          : Math.min(
              quota?.maxFileBytes || 500_000_000,
              capabilities?.maxFileBytes || 500_000_000,
            ),
      );
      setSampleKind(null);
      setExtractedAudio(undefined);
      track("recording_selected", {
        media: contentType.startsWith("video/") ? "video" : "audio",
      });
      setFile(next);
      originalVideoRef.current = contentType.startsWith("video/") ? next : null;
      updateVideoContext(null);
      setLocalVideo(null);
      setError("");
      setJob(null);
      jobRef.current = null;
      setRecoverable(false);
    } catch (err) {
      track("recording_rejected");
      if (!flowOnly) {
        setFile(null);
        setSampleKind(null);
        originalVideoRef.current = null;
      }
      revealSubmitError.current = true;
      setError(errorMessage(err));
    }
  }
  async function useSample(media: "audio" | "video") {
    if (
      fixedFixture ||
      initializing ||
      loadingSample ||
      busy ||
      pending ||
      recoverable
    )
      return;
    setLoadingSample(media);
    setError("");
    try {
      const sample = dubbingSampleInput[media];
      const response = await fetch(sample.url);
      if (!response.ok)
        throw new Error(
          "The sample is unavailable. Please choose your own recording.",
        );
      chooseFile(
        new File([await response.blob()], sample.filename, {
          type: sample.type,
        }),
      );
      setSource("en");
      setSampleKind(media);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingSample(null);
    }
  }
  async function submit(resume = false) {
    if (busy || (fixedFixture && (!file || initializing))) return;
    if (
      !resume &&
      (checkingFile ||
        consentCheck.pending ||
        fileError ||
        readiness.error ||
        readiness.checking)
    )
      return;
    workspaceScrollRequested.current = true;
    revealSubmitError.current = false;
    if (fixedFixture) {
      const controller = new AbortController();
      controllerRef.current = controller;
      setError("");
      setPhase("processing");
      updateJob(previewJob("transcribing"));
      try {
        await sleep(600, controller.signal);
        if (simulateFailure && voiceMode === "clone") {
          updateJob(previewJob("failed"));
          return;
        }
        updateJob(previewJob("translating"));
        await sleep(600, controller.signal);
        updateJob(previewJob("completed"));
        if (file && /\.(mp4|mov)$/i.test(file.name))
          setLocalVideo(fixedTestVideo);
      } catch (cause) {
        if (!controller.signal.aborted) setError(errorMessage(cause));
      } finally {
        if (!controller.signal.aborted) setPhase("idle");
      }
      return;
    }
    const controller = new AbortController();
    controllerRef.current = controller;
    setError("");
    setRecoverable(false);
    setPhase(resume ? "processing" : "hashing");
    let request = pending;
    try {
      const api = getApi();
      if (resume && jobRef.current && !terminal(jobRef.current)) {
        await watchJob(
          await api.getJob(jobRef.current.id, controller.signal),
          controller.signal,
        );
        return;
      }
      const savedJob =
        resume && !jobRef.current ? recoveryStorage?.getItem(activeKey) : null;
      if (savedJob) {
        await watchJob(
          await api.getJob(savedJob, controller.signal),
          controller.signal,
        );
        return;
      }
      if (!request) {
        if (api.mode === "live")
          track("dubbing_started", { voice: cloning ? "clone" : "preset", target });
        if (!file) throw new Error("Choose a recording to start a dub.");
        if (!quota || !capabilities)
          throw new Error(
            "Dubbing couldn’t load your allowance. Reconnect and try again.",
          );
        if (source === target) throw new Error(sameLanguageMessage);
        if (
          showVoiceOptions &&
          voiceMode === "clone" &&
          consentRequired &&
          consentFiles.some((f) => !f)
        )
          throw new Error("Add a consent recording for each original speaker.");
        const inputType = validateFile(file, kind);
        let upload = file;
        let sourceHash: string | undefined;
        let separationTicket: string | undefined;
        let timeline: VideoTimeline | undefined;
        if (inputType.startsWith("video/")) {
          setPhase("extracting");
          setLocalProgress(0);
          const extracted = await extractVideoAudio(file, {
            preferM4a:
              !separateSource &&
              capabilities.acceptedContentTypes.includes("audio/mp4"),
            maxDurationSeconds: quota.maxDurationSeconds,
            signal: controller.signal,
            onProgress: setLocalProgress,
          });
          upload = new File([extracted.buffer], extracted.filename, {
            type: extracted.contentType,
          });
          setExtractedAudio(upload);
          timeline = extracted.timeline;
          setPhase("hashing");
          sourceHash = await hashFile(file, controller.signal);
          updateVideoContext({
            filename: file.name,
            sizeBytes: file.size,
            sha256: sourceHash,
            timeline,
          });
        }
        setPhase("hashing");
        if (separateSource) {
          setPhase("separating");
          const dialogue = await separation.prepareDialogue(
            upload,
            sourceHash ?? (await hashFile(file, controller.signal)),
            controller.signal,
          );
          upload = dialogue.file;
          separationTicket = dialogue.ticket;
          setPhase("hashing");
        }
        const contentType = validateFile(
          upload,
          "audio",
          Math.min(quota.maxFileBytes, capabilities.maxFileBytes),
        );
        if (!capabilities.acceptedContentTypes.includes(contentType))
          throw new Error(
            "The service does not currently support this file format.",
          );
        const sha256 = demo
          ? "0".repeat(64)
          : await hashFile(upload, controller.signal);
        const ticket = await api.createUpload(
          {
            filename: upload.name,
            sizeBytes: upload.size,
            contentType,
            sha256,
          },
          controller.signal,
        );
        setPhase("uploading");
        setUploadProgress(0);
        await api.uploadFile(
          ticket,
          upload,
          setUploadProgress,
          controller.signal,
        );
        const media = await api.completeUpload(ticket.id, controller.signal);
        if (api.mode === "live") track("upload_completed");
        const requiredSeconds = Math.ceil(
          Math.max(media.durationSeconds, timeline?.durationSeconds || 0),
        );
        if (requiredSeconds > quota.maxDurationSeconds)
          throw new Error(
            `Choose a recording up to ${quota.maxDurationSeconds} seconds, or sign in for a longer recording.`,
          );
        const consentUploads: { speaker: number; uploadId: string }[] = [];
        if (showVoiceOptions && voiceMode === "clone" && consentRequired) {
          for (const [speaker, consent] of consentFiles.entries()) {
            const consentType = validateFile(consent!, "audio", 2_000_000);
            const consentHash = await hashFile(consent!, controller.signal);
            const consentTicket = await api.createUpload(
              {
                filename: consent!.name,
                sizeBytes: consent!.size,
                contentType: consentType,
                sha256: consentHash,
              },
              controller.signal,
            );
            await api.uploadFile(
              consentTicket,
              consent!,
              setUploadProgress,
              controller.signal,
            );
            await api.completeUpload(consentTicket.id, controller.signal);
            consentUploads.push({ speaker, uploadId: consentTicket.id });
          }
        }
        const input = {
          uploadId: media.id,
          sourceLanguage: source,
          targetLanguage: target,
          voiceTier: quota.voiceTier,
          ...(showVoiceOptions && voiceMode === "clone"
            ? { voiceMode, ...(consentRequired ? { consentUploads } : {}) }
            : {}),
          ...(showVoiceOptions && voiceMode === "preset" && selectedPresetVoice
            ? { presetVoice: selectedPresetVoice.id }
            : {}),
          ...(timeline ? { timeline } : {}),
        };
        const quote = await api.quoteJob(input, controller.signal);
        request = {
          input: { ...input, quoteId: quote.id },
          key: crypto.randomUUID(),
          separationTicket,
        };
        setPending(request);
        recoveryStorage?.setItem(pendingKey, JSON.stringify(request));
      }
      setPhase("creating");
      const created = await api.createJob(
        request.input,
        request.key,
        controller.signal,
      );
      if (api.mode === "live") track("job_created");
      if (originalVideoRef.current) {
        void saveJobSourceVideo(created.id, originalVideoRef.current);
      }
      updateJob(created);
      separation.attach(created.id, request.separationTicket);
      if (videoContextRef.current)
        updateVideoContext({ ...videoContextRef.current, jobId: created.id });
      recoveryStorage?.removeItem(pendingKey);
      setPending(null);
      request = null;
      await watchJob(created, controller.signal);
    } catch (err) {
      if (controller.signal.aborted) return;
      track("dubbing_interrupted", {
        reason: err instanceof ApiError ? err.code : "other",
      });
      workspaceScrollRequested.current = false;
      revealSubmitError.current = true;
      setError(errorMessage(err));
      if (
        err instanceof ApiError &&
        [
          "HUMAN_VERIFICATION_REQUIRED",
          "HUMAN_VERIFICATION_FAILED",
          "TRIAL_LIMIT_EXCEEDED",
          "INSUFFICIENT_CREDITS",
        ].includes(err.code)
      ) {
        setVerificationReset((value) => value + 1);
        try {
          setQuota(await getApi().getQuota());
        } catch {}
      }
      if (
        request &&
        err instanceof ApiError &&
        !err.retryable &&
        err.status >= 400 &&
        err.status < 500 &&
        err.status !== 401 &&
        err.status !== 429
      ) {
        setPending(null);
        recoveryStorage?.removeItem(pendingKey);
        request = null;
      }
      setRecoverable(
        (!!jobRef.current && !terminal(jobRef.current)) ||
          !!recoveryStorage?.getItem(activeKey) ||
          !!request,
      );
      setPhase("idle");
    }
  }
  async function cancel() {
    if (fixedFixture) {
      controllerRef.current?.abort();
      setPhase("idle");
      reset(true);
      return;
    }
    const current = jobRef.current;
    if (current && !terminal(current)) {
      try {
        const cancelled = await getApi().cancelJob(current.id);
        controllerRef.current?.abort();
        updateJob(cancelled);
        setQuota(await getApi().getQuota());
        setPhase("idle");
        setRecoverable(false);
        setError("");
      } catch (err) {
        setError(errorMessage(err));
      }
    } else if (
      phase === "hashing" ||
      phase === "uploading" ||
      phase === "extracting" ||
      phase === "separating" ||
      phase === "merging"
    ) {
      controllerRef.current?.abort();
      setPhase("idle");
    }
  }
  function reset(keepRecording = false) {
    if (!keepRecording) {
      if (!fixedFixture) setFile(null);
      originalVideoRef.current = null;
      setSeparateSource(false);
      separation.reset();
    }
    setExtractedAudio(undefined);
    setJob(null);
    jobRef.current = null;
    setError("");
    setRecoverable(false);
    updateVideoContext(null);
    setLocalVideo(null);
    recoveryStorage?.removeItem(activeKey);
    if (
      !fixedFixture &&
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("job")
    ) {
      const url = new URL(window.location.href);
      url.searchParams.delete("job");
      router.replace(url.pathname + url.search + url.hash, { scroll: false });
    }
  }
  async function retryLocalMerge() {
    if (!jobRef.current || busy) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setError("");
    try {
      await finishLocalVideo(jobRef.current, controller.signal);
    } catch (err) {
      if (!(err instanceof Error && err.name === "AbortError"))
        setError(errorMessage(err));
    } finally {
      setPhase("idle");
    }
  }
  async function restoreOriginal(next: File) {
    if (!videoContextRef.current || busy) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setPhase("hashing");
    setError("");
    try {
      validateFile(next, "video");
      if (
        next.size !== videoContextRef.current.sizeBytes ||
        (await hashFile(next, controller.signal)) !==
          videoContextRef.current.sha256
      )
        throw new Error(
          "This is not the original video for this task. Please select the same original file.",
        );
      originalVideoRef.current = next;
      setFile(next);
      if (jobRef.current)
        await finishLocalVideo(jobRef.current, controller.signal);
    } catch (err) {
      if (!(err instanceof Error && err.name === "AbortError"))
        setError(errorMessage(err));
    } finally {
      setPhase("idle");
    }
  }
  const result =
    job?.status === "completed" &&
    (!videoContext || localVideo || (!busy && !initializing))
      ? job.result
      : null;
  const failedJob = job?.status === "failed" ? job : null;
  const activeJob = job && !terminal(job) ? job : null;
  const failedStage = failedJob?.error?.stage;
  const referenceFailure =
    failedJob?.error?.code === "VOICE_REFERENCE_REQUIRED" ||
    (failedJob?.error?.code === "PROCESSING_FAILED" &&
      /^Speaker \d+ needs a clean, natural 10–30 second passage/.test(
        failedJob.error.message,
      ));
  const stoppedAt = referenceFailure
    ? "Voice reference check"
    : failedStage && failureStages[failedStage];
  const separation = useDubbingSeparation({
    fixedFixture,
    requested: separateSource,
    completedId: job?.status === "completed" ? job.id : undefined,
    storage: recoveryStorage,
    storageKey: separationKey,
  });
  const workspaceActive = Boolean(
    result ||
    failedJob ||
    activeJob ||
    (busy &&
      job &&
      (phase === "processing" ||
        phase === "merging" ||
        job.status === "completed")),
  );
  const workspaceRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!workspaceActive || initializing) return;
    if (window.location.hash === "#top" && !workspaceScrollRequested.current)
      return;
    workspaceScrollRequested.current = false;
    workspaceRef.current?.scrollIntoView({ block: "start" });
  }, [workspaceActive, initializing]);
  const completedResult = job?.status === "completed" ? job.result : null;
  const isExample = Boolean(
    completedResult?.isDemo &&
    (sampleKind ||
      (!file &&
        (!videoContext ||
          videoContext.filename === "a-story-worth-sharing.mp4"))),
  );
  const sourceMedia = filePreview
    ? {
        url: filePreview,
        video: Boolean(file && /\.(mp4|mov)$/i.test(file.name)),
      }
    : isExample
      ? {
          url: videoContext ? "/demo/english.mp4" : "/demo/english.wav",
          video: Boolean(videoContext),
        }
      : undefined;
  const renderedMedia = localVideo
    ? { url: localVideo.url, video: true }
    : completedResult
      ? { url: completedResult.preview.url, video: false }
      : undefined;
  const activeProgress = busy
    ? {
        label:
          phase === "processing" && job
            ? labels[job.status]
            : (
                {
                  extracting: "Preparing your recording",
                  separating: "Separating dialogue from the source audio",
                  hashing: "Preparing your recording",
                  uploading: "Uploading your recording",
                  creating: "Starting your task",
                  processing: "Waiting to start",
                  merging: "Finishing your video",
                } as const
              )[phase],
        progress:
          phase === "extracting" || phase === "merging"
            ? localProgress
            : phase === "uploading"
              ? uploadProgress
              : phase === "processing"
                ? job?.progress || 0
                : 0,
        cancel: phase !== "creating" ? () => void cancel() : undefined,
      }
    : undefined;
  const languageName = (code: string) =>
    capabilities?.languages.find((language) => language.code === code)?.name ||
    (code === "auto" ? "Auto-detect" : code.toUpperCase());
  const format =
    kind === "video"
      ? "MP4, MOV"
      : kind === "audio"
        ? "MP3, WAV, M4A"
        : "MP4, MOV, MP3, WAV, M4A";
  const accept =
    kind === "video"
      ? ".mp4,.mov"
      : kind === "audio"
        ? ".mp3,.wav,.m4a"
        : ".mp4,.mov,.mp3,.wav,.m4a";
  const loadedSample = filePreview && !workspaceActive && (
    <div className="loaded-sample">
      {sampleKind && (
        <p role="status">
          {fixedFixture ? (
            `Fixed ${fixtureMedia} loaded. Click Dub ${fixtureMedia === "audio" ? "Audio" : "Video"} to open its saved result.`
          ) : (
            <>
              {sampleKind === "video" ? "Video" : "Audio"} example loaded.
              Preview it below, choose a language, then click Dub{" "}
              {sampleKind === "video" ? "Video" : "Audio"}.
              {quota?.kind === "guest" && !trialVerified
                ? " Unlock your free trial to enable dubbing."
                : ""}
            </>
          )}
        </p>
      )}
      {sourceMedia?.video ? (
        <video
          controls
          playsInline
          preload="metadata"
          src={filePreview}
          aria-label={
            sampleKind ? "Loaded video example preview" : "Source video preview"
          }
        />
      ) : (
        <audio
          controls
          preload="metadata"
          src={filePreview}
          aria-label={
            sampleKind ? "Loaded audio example preview" : "Source audio preview"
          }
        />
      )}
    </div>
  );
  const inlineError =
    !workspaceActive && !!file && (!!quota || flowOnly) && !!capabilities;
  const errorPanel = visibleError && (
    <div
      id={errorId}
      ref={errorRef}
      tabIndex={-1}
      className="tool-error"
      role="alert"
    >
      <p>{visibleError}</p>
      {recoverable ? (
        <button onClick={() => void submit(true)} disabled={busy}>
          Resume / check status <RefreshCw size={13} />
        </button>
      ) : visibleError === readiness.error ? (
        <button type="button" onClick={readiness.retry}>
          Check service again
        </button>
      ) : !capabilities || (!quota && !fixedFixture) ? (
        <button
          disabled={initializing}
          onClick={async () => {
            setInitializing(true);
            setError("");
            if (!fixedFixture && !account.session) {
              try {
                await account.refresh();
              } catch (cause) {
                setError(errorMessage(cause));
                setInitializing(false);
                return;
              }
            }
            reconnect((value) => value + 1);
          }}
        >
          Reconnect <RefreshCw size={13} />
        </button>
      ) : visibleError === creditError ? (
        <Link href="/pricing">
          Explore credits <ArrowUpRight size={13} />
        </Link>
      ) : null}
    </div>
  );
  const released = failedJob?.released;
  const failureMessage = failedJob?.error?.message;
  const failureNotice = failedJob && (
    <div
      id={errorId}
      ref={errorRef}
      tabIndex={-1}
      className="dubbing-failure"
      role="alert"
    >
      {stoppedAt && (
        <p className="dubbing-failure-step">Stopped at {stoppedAt}</p>
      )}
      <p>
        {(released
          ? failureMessage?.replace(
              / Your reservation (?:was|will be) returned\.$/,
              "",
            )
          : failureMessage) ||
          visibleError ||
          "This recording couldn’t be processed."}
      </p>
      {referenceFailure && (
        <p>
          Try trimming to a clear passage or choosing another recording of the
          same speaker. Your cloning settings are kept.
        </p>
      )}
      {fixedFixture ? (
        <p>Simulation only. No credits were used.</p>
      ) : released?.kind === "trial" ? (
        <p>Your free trial was restored.</p>
      ) : released?.kind === "credits" ? (
        <p>
          {released.credits === 1
            ? "1 reserved credit was returned."
            : `${released.credits} reserved credits were returned.`}
        </p>
      ) : null}
      <button type="button" disabled={busy} onClick={() => reset(true)}>
        Review recording and settings
      </button>
    </div>
  );
  const statusNotice = activeJob && !busy && recoverable && visibleError && (
    <div
      id={errorId}
      ref={errorRef}
      tabIndex={-1}
      className="dubbing-failure"
      role="alert"
    >
      <p className="dubbing-failure-step">Couldn’t check the task status</p>
      <p>
        Last known step:{" "}
        {failureStages[activeJob.status] || labels[activeJob.status]}
      </p>
      <p>{visibleError}</p>
      <button type="button" onClick={() => void submit(true)}>
        Check status
      </button>
    </div>
  );
  const workspaceNotice = failureNotice || statusNotice;

  return (
    <div
      className="tool-wrap"
      ref={workspaceRef}
      style={workspaceActive ? { maxWidth: 1100 } : undefined}
    >
      <div className="tool-card">
        <div className="tool-card-heading">
          <span>
            <span className="live-dot" />{" "}
            {result
              ? "Your new voice is ready"
              : failedJob
                ? "Dubbing stopped"
                : "Let’s give your story a new voice"}
          </span>
          {!workspaceNotice && (
            <span className="tool-free">
              {localInput
                ? "Local preview"
                : fixedFixture
                  ? `Fixed test ${fixtureMedia}`
                  : demo
                    ? "Interactive demo"
                    : "Free to start"}
            </span>
          )}
        </div>
        {workspaceActive && (
          <DubbingWorkspace
            key={job?.id || "preparing"}
            heading={
              result
                ? fixedFixture
                  ? "Fixed test result"
                  : result.isDemo
                    ? "Meet your sample result."
                    : "Ready for a new audience."
                : failedJob
                  ? labels.failed
                  : "Dubbing workspace"
            }
            filename={file?.name || videoContext?.filename}
            original={sourceMedia}
            dubbed={renderedMedia}
            originalWave={
              fixedFixture && separateSource
                ? separationSample.audio
                : isExample
                  ? "/demo/english.wav"
                  : extractedAudio
            }
            dubbedWave={completedResult?.preview.url}
            separatedTracks={separation.tracks}
            duration={
              isExample
                ? 8.867
                : completedResult?.durationSeconds ||
                  videoContext?.timeline.durationSeconds
            }
            offset={isExample ? 0 : videoContext?.timeline.audioOffsetSeconds}
            script={completedResult?.segments}
            sample={isExample && !fixedFixture}
            sourceLanguage={languageName(
              completedResult?.sourceLanguage || source,
            )}
            targetLanguage={languageName(
              completedResult?.targetLanguage || target,
            )}
            status={job?.status}
            loading={activeProgress}
            notice={workspaceNotice}
            onMediaError={() =>
              setError(
                "The preview could not be loaded. Refresh its links and try again.",
              )
            }
          />
        )}
        {result ? (
          <div className="result-panel">
            <p>
              {fixedFixture
                ? "Saved English-to-Spanish example. Your recording and voice settings were not sent for processing."
                : result.isDemo
                  ? videoContext
                    ? "This video uses a fixed Spanish audio sample. Your selected file has not been translated."
                    : "This English → Spanish sample demonstrates the result player. Your selected file has not been translated."
                  : `${result.speakerCount} ${result.speakerCount === 1 ? "speaker" : "speakers"} · ${Math.ceil(result.durationSeconds / 60)} min · ${result.targetLanguage.toUpperCase()}${result.presetVoice ? ` · ${result.presetVoiceName || result.presetVoice}` : ""}`}
            </p>
            {result.fallbackSpeakers?.length ? (
              <p role="status">
                We used a preset voice for {result.fallbackSpeakers.map(n => `Speaker ${n}`).join(", ")}
                {" "}because we couldn’t find 10–30 seconds of clean, uninterrupted speech.
              </p>
            ) : null}
            <div className="result-actions">
              <a
                className="button button-dark"
                href={localVideo?.url || result.download.url}
                onClick={() => track("download_clicked")}
                download={localVideo?.filename || result.download.filename}
              >
                <Download size={17} />
                {localVideo
                  ? "Download video"
                  : result.isDemo
                    ? "Download sample"
                    : "Download recording"}
              </a>
              <button
                className="button button-light"
                onClick={() => reset()}
                disabled={busy}
              >
                <RefreshCw size={16} />
                Dub another
              </button>
              {localVideo && (
                <a
                  className="button button-light"
                  href={result.download.url}
                  onClick={() => track("download_clicked")}
                  download={result.download.filename}
                >
                  <FileAudio2 size={16} />
                  Download audio
                </a>
              )}
            </div>
            {separation.tracks && (!fixedFixture || !localInput) && (
              <DubbingMix
                key={job?.id}
                tracks={separation.tracks}
                voiceUrl={
                  fixedFixture ? fixedTestVideo.audioUrl : result.download.url
                }
                duration={result.durationSeconds}
                offset={videoContext?.timeline.audioOffsetSeconds ?? 0}
                video={
                  localVideo
                    ? fixedFixture
                      ? file
                      : originalVideoRef.current
                    : null
                }
              />
            )}
            {videoContext && !localVideo && (
              <div className="video-recovery">
                {busy ? (
                  <div role="status">
                    <Loader2 size={16} className="spin" />
                    Preparing your video…
                    <button
                      className="button button-light"
                      onClick={() => void cancel()}
                    >
                      Cancel
                    </button>
                  </div>
                ) : originalVideoRef.current ? (
                  <button
                    className="button button-light"
                    onClick={() => void retryLocalMerge()}
                  >
                    <Film size={16} />
                    Retry video download
                  </button>
                ) : (
                  <>
                    <p>
                      To download your video after refreshing, select{" "}
                      <strong>{videoContext.filename}</strong> again. Your
                      dubbing task is saved; you won’t be charged again.
                    </p>
                    <input
                      type="file"
                      accept=".mp4,.mov"
                      aria-label="Reselect original video"
                      onChange={(e) => {
                        if (e.target.files?.[0])
                          void restoreOriginal(e.target.files[0]);
                        e.target.value = "";
                      }}
                    />
                  </>
                )}
              </div>
            )}
            {!result.isDemo && result.download.expiresAt && (
              <small>
                Download link expires{" "}
                {new Date(result.download.expiresAt).toLocaleString()}.
              </small>
            )}
          </div>
        ) : requestedJob && job?.id !== requestedJob && !error ? (
          <div className="result-panel" role="status">
            <p>
              <Loader2 size={16} className="spin" /> Loading your saved
              recording…
            </p>
          </div>
        ) : !workspaceActive ? (
          <>
            <div className="tool-body">
              <div className="upload-column">
                <RecordingUpload
                  inputId="recording-file"
                  accept={accept}
                  fileName={file?.name}
                  prompt={`Drop your ${kind === "audio" ? "audio" : kind === "video" ? "video" : "video or audio"} here`}
                  details={
                    checkingFile
                      ? "Checking duration and audio track…"
                      : file
                        ? `${(file.size / 1_000_000).toFixed(1)} MB${fileError ? "" : ` · Ready to ${demo ? "preview" : "dub"}`}`
                        : quota || capabilities
                          ? `${format} · Up to ${Math.round(Math.min(quota?.maxFileBytes || Infinity, capabilities?.maxFileBytes || Infinity) / 1_000_000)} MB`
                          : format
                  }
                  disabled={
                    (fixedFixture
                      ? !flowOnly || initializing
                      : account.loading) ||
                    busy ||
                    !!loadingSample ||
                    !!pending ||
                    recoverable
                  }
                  onFile={chooseFile}
                />
                <span className="file-security">
                  <LockKeyhole size={12} />
                  {demo || fixedFixture
                    ? "Your files stay on this device"
                    : "Private upload. Secure download."}
                </span>
              </div>
              <div className="settings-column">
                <label className="field-label" htmlFor="source-language">
                  Original language
                </label>
                <div className="select-wrap">
                  <AudioLines size={16} />
                  <select
                    id="source-language"
                    value={source}
                    disabled={
                      (fixedFixture && !flowOnly) ||
                      busy ||
                      !!loadingSample ||
                      !!pending ||
                      recoverable
                    }
                    onChange={(e) => {
                      setSource(e.target.value);
                      if (error === sameLanguageMessage) setError("");
                    }}
                  >
                    <option value="auto">Auto-detect</option>
                    {capabilities?.languages
                      .filter((l) => l.supportsSource)
                      .map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name}
                        </option>
                      ))}
                  </select>
                  <ChevronDown size={14} />
                </div>
                <label
                  className="field-label target-label"
                  htmlFor="target-language"
                >
                  Dub into
                </label>
                <div className="select-wrap">
                  <Globe2 size={16} />
                  <select
                    id="target-language"
                    value={target}
                    disabled={
                      (fixedFixture && !flowOnly) ||
                      busy ||
                      !!pending ||
                      recoverable ||
                      !capabilities
                    }
                    onChange={(e) => {
                      setTarget(e.target.value);
                      if (error === sameLanguageMessage) setError("");
                    }}
                  >
                    {capabilities ? (
                      capabilities.languages
                        .filter((l) => l.supportsTarget)
                        .map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.name}
                          </option>
                        ))
                    ) : (
                      <option value={target}>
                        {initializing
                          ? "Loading languages…"
                          : "Languages unavailable"}
                      </option>
                    )}
                  </select>
                  <ChevronDown size={14} />
                </div>
                {showVoiceOptions && (
                  <DubbingVoiceSettings
                    voice={voice}
                    disabled={
                      busy || !!loadingSample || !!pending || recoverable
                    }
                    checkingConsent={consentCheck.pending}
                    fixedFixture={fixedFixture}
                  />
                )}
                <div className="dub-action">
                  <button
                    className="dub-button"
                    type="button"
                    aria-describedby={
                      inlineError && visibleError ? errorId : undefined
                    }
                    disabled={
                      !file ||
                      checkingFile ||
                      readiness.checking ||
                      !!readiness.error ||
                      consentCheck.pending ||
                      !!fileError ||
                      (flowOnly && !!error) ||
                      !!loadingSample ||
                      busy ||
                      initializing ||
                      (!fixedFixture && !quota) ||
                      !capabilities ||
                      recoverable ||
                      !!pending ||
                      (!fixedFixture &&
                        voiceMode === "preset" &&
                        presetUnavailable) ||
                      (!fixedFixture &&
                        separateSource &&
                        separation.availability !== true) ||
                      (showVoiceOptions &&
                        voiceMode === "clone" &&
                        (capabilities?.voiceCloning?.singleVoiceTest ||
                          (consentRequired && consentFiles.some((f) => !f)))) ||
                      (!fixedFixture &&
                        !!quota &&
                        (quota.kind === "guest"
                          ? !trialVerified
                          : quota.availableCredits <
                            (account.policy?.minimumCredits || 1)))
                    }
                    onClick={() => void submit()}
                  >
                    {busy ? (
                      <>
                        <Loader2 size={17} className="spin" />
                        {phase === "hashing"
                          ? "Preparing your file"
                          : phase === "extracting"
                            ? "Preparing your file"
                            : phase === "separating"
                              ? "Separating source dialogue"
                              : phase === "merging"
                                ? "Finishing your video"
                                : phase === "uploading"
                                  ? `Uploading ${uploadProgress}%`
                                  : phase === "creating"
                                    ? "Starting your dub"
                                    : "Dubbing in progress"}
                      </>
                    ) : (
                      <>
                        <Sparkles size={17} />
                        Dub{" "}
                        {kind === "audio" || file?.type.startsWith("audio/")
                          ? "Audio"
                          : "Video"}
                        {quota?.kind === "guest" && !fixedFixture
                          ? " Free"
                          : ""}
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                  {activeProgress && !workspaceActive && (
                    <div className="dub-preparing">
                      <progress
                        value={activeProgress.progress}
                        max={100}
                        aria-label={activeProgress.label}
                      />
                      {phase !== "creating" && phase !== "processing" && (
                        <button type="button" onClick={() => void cancel()}>
                          Cancel
                        </button>
                      )}
                    </div>
                  )}
                  {inlineError && errorPanel}
                </div>
                <span className="allowance">
                  {readiness.checking ? (
                    "Checking the dubbing service…"
                  ) : fixedFixture ? (
                    "Saved Spanish sample · No API requests"
                  ) : quota ? (
                    <>
                      <span className="allowance-dot" />
                      {quota.kind === "guest"
                        ? `${quota.trial?.maxDurationSeconds || 30}s free trial · ${quota.trial?.remainingUses || 0} ${quota.trial?.remainingUses === 1 ? "try" : "tries"} left`
                        : `${quota.availableCredits} credits available${estimatedCredits !== null ? ` · Estimated cost ${estimatedCredits} credits` : ""}${quota.reservedCredits ? ` · ${quota.reservedCredits} reserved` : ""}`}
                    </>
                  ) : initializing ? (
                    "Loading your allowance…"
                  ) : (
                    "Allowance unavailable"
                  )}
                </span>
                {seedToolsEnabled && <label className="dubbing-separation-option">
                  <input
                    type="checkbox"
                    checked={separateSource}
                    disabled={busy || !!pending || recoverable}
                    onChange={(event) => {
                      if (fixedFixture && !localInput) setInitializing(true);
                      setSeparateSource(event.target.checked);
                    }}
                  />
                  <span>
                    <strong>Separate source audio (+5 credits/min)</strong>
                    <small>
                      {!fixedFixture &&
                      separateSource &&
                      separation.availability === false
                        ? "Audio separation is unavailable. Uncheck this option to dub the original mix."
                        : "Uses 5 extra credits/min. Dub the dialogue, then preview and export a mix with the original music and effects."}
                    </small>
                  </span>
                </label>}
              </div>
              {loadedSample}
            </div>
            {quota?.kind === "guest" &&
              !!quota.trial?.remainingUses &&
              !trialVerified &&
              !busy &&
              !pending &&
              !recoverable && (
                <div className="trial-verification">
                  <p>
                    Verify to unlock your {quota.trial.maxDurationSeconds}
                    -second free trial.
                  </p>
                  <HumanVerification
                    action="guest_trial"
                    onToken={setHumanToken}
                    resetKey={verificationReset}
                    disabled={verifying}
                  />
                  <button
                    className="button button-light"
                    disabled={!humanToken || verifying}
                    onClick={() => void verifyTrial()}
                  >
                    {verifying ? "Verifying…" : "Unlock free trial"}
                  </button>
                </div>
              )}
            {quota?.kind === "user" && account.policy && (
              <p className="credit-rate">
                {account.policy.creditsPerMinute[quota.voiceTier]} credits /
                minute ·{" "}
                {account.policy.rounding === "per_second"
                  ? "billed by the second"
                  : "per started minute"}
                . Failed or cancelled jobs return their credits.
              </p>
            )}
            <div className="tool-bottom">
              <span>
                <CheckCircle2 size={14} />
                {quota?.kind === "user"
                  ? "Your credits, your stories"
                  : "No sign-up required"}
              </span>
              <div
                className="sample-actions"
                aria-label="Load an example recording"
                aria-busy={!!loadingSample}
              >
                {(["video", "audio"] as const)
                  .filter((media) => kind === "all" || kind === media)
                  .map((media) => (
                    <button
                      key={media}
                      type="button"
                      onClick={() => void useSample(media)}
                      disabled={
                        fixedFixture ||
                        busy ||
                        initializing ||
                        !!pending ||
                        recoverable ||
                        !!loadingSample
                      }
                    >
                      {loadingSample === media ? (
                        <Loader2 size={16} className="spin" />
                      ) : media === "video" ? (
                        <Film size={16} />
                      ) : (
                        <FileAudio2 size={16} />
                      )}
                      {loadingSample === media
                        ? "Loading…"
                        : `Load ${media} example`}
                    </button>
                  ))}
              </div>
            </div>
          </>
        ) : null}
        {!result &&
          quota &&
          (quota.kind === "guest"
            ? quota.trial?.remainingUses === 0
            : quota.availableCredits <
              (account.policy?.minimumCredits || 1)) && (
            <div className="quota-upgrade">
              <span>
                {quota.kind === "guest"
                  ? "Your free trial is used. Create an account for free credits."
                  : "You need more credits for your next dub."}
              </span>
              <Link href={quota.kind === "guest" ? "/register" : "/pricing"}>
                {quota.kind === "guest" ? "Create account" : "Explore credits"}{" "}
                <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
        {!workspaceNotice && !inlineError && errorPanel}
      </div>
      {!workspaceNotice && (
        <div className="tool-caption">
          {fixedFixture ? (
            "Flow preview uses a saved Spanish dub. File and voice choices do not change the sample."
          ) : demo ? (
            <>
              <span className="demo-dot" />
              Demo preview · No files are uploaded or translated. Results use a
              fixed Spanish sample.
            </>
          ) : (
            <>
              <Film size={13} />
              <FileAudio2 size={13} />
              Preview your dub here, then download and share it.
            </>
          )}
        </div>
      )}
    </div>
  );
}
