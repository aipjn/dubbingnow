"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AudioLines,
  Check,
  ChevronDown,
  Globe2,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { languages } from "@/lib/catalog";
import { flowOnly, isFixedDubbingFixture } from "@/lib/workbench-mode";
import { getApi } from "@/lib/api";
import {
  presetVoices,
  type FishCatalogVoice,
  type PresetVoice,
  type VoiceType,
} from "@/lib/preset-voices";
import {
  chineseVoiceDescriptions,
  chineseVoiceTags,
} from "@/lib/preset-voices-zh";
import {
  removeSavedPresetVoice,
  savePresetVoice,
  usePresetVoice,
  useSavedPresetVoices,
  type SavedPresetVoice,
  type VoiceChoice,
} from "@/lib/preset-voice-selection";
import { VoiceSpeech } from "./voice-speech";
import type { Capabilities } from "@/lib/api/types";
import styles from "./voice-library.module.css";

const targetLanguages = new Set<string>(languages.map(({ code }) => code));
const displayNames = new Intl.DisplayNames(["en"], { type: "language" });
const pageSize = 24;
const voiceTypeLabels: Record<VoiceType, string> = {
  female: "Female",
  male: "Male",
  neutral: "Neutral",
};
const chineseVoiceTypeLabels: Record<VoiceType, string> = {
  female: "女声",
  male: "男声",
  neutral: "中性声",
};
const cardTags = new Set([
  "breathy",
  "calm",
  "cantonese",
  "clear",
  "confident",
  "conversational",
  "deep",
  "dramatic",
  "educational",
  "energetic",
  "gentle",
  "measured",
  "narration",
  "professional",
  "soft",
  "storytelling",
  "warm",
]);
type Provider = "Gemini" | "Fish Audio";
type Voice = VoiceChoice & {
  provider: Provider;
  description?: string;
  voiceTypes: readonly VoiceType[];
  tags: string[];
  cover?: string;
  preview?: string;
};
const geminiVoices: Voice[] = presetVoices.map(
  ({ id, tone, voiceType, description }) => ({
    id,
    name: id,
    provider: "Gemini",
    description,
    voiceTypes: [voiceType],
    tags: [tone],
    preview: `/demo/preset-voices/${id.toLowerCase()}.mp3`,
  }),
);

function normalizeKeywords(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("-", " ");
}

function VoiceDescription({
  description,
  language,
}: {
  description: string;
  language?: string;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const long = description.length > 130;
  return (
    <div className={styles.description}>
      <p
        id={id}
        lang={language}
        data-clamped={long && !expanded ? true : undefined}
      >
        {description}
      </p>
      {long && (
        <button
          type="button"
          className={styles.descriptionToggle}
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "Full description"}
        </button>
      )}
    </div>
  );
}

export function VoiceLibrary({
  targetLanguage,
  fixedFixture = false,
  fishEnabled,
  geminiEnabled,
  onChoose,
}: {
  targetLanguage?: string;
  fixedFixture?: boolean;
  fishEnabled?: boolean;
  geminiEnabled?: boolean;
  onChoose?: (voice: VoiceChoice, persisted: boolean) => void;
}) {
  const router = useRouter();
  const languageId = useId();
  const searchId = useId();
  const voiceTypeId = useId();
  const geminiPreviewNote = useId();
  const [interactive, setInteractive] = useState(false);
  const [libraryLanguage, setLibraryLanguage] = useState("en");
  const language = targetLanguage || libraryLanguage;
  const chinese = language === "zh";
  const [provider, setProvider] = useState<Provider | "All">("All");
  const [voiceType, setVoiceType] = useState<VoiceType | "all">("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [fish, setFish] = useState<FishCatalogVoice[]>();
  const [serviceError, setServiceError] = useState(false);
  const [serviceAttempt, retryService] = useState(0);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [capabilities, setCapabilities] = useState({
    gemini: false,
    fish: false,
  });
  const [speech, setSpeech] = useState<SavedPresetVoice>();
  const [access, setAccess] = useState<Capabilities["speech"]>();
  function speechButton(voice: VoiceChoice, lang: string, saved = false) {
    return (
      <button
        type="button"
        className={saved ? undefined : styles.speech}
        aria-label={"Create speech with " + voice.name}
        onClick={() => {
          stopPreview();
          setSpeech({ id: voice.id, name: voice.name, language: lang });
        }}
      >
        <AudioLines size={16} />
        Create speech
      </button>
    );
  }
  const [playing, setPlaying] = useState<PresetVoice>();
  const [previewError, setPreviewError] = useState<PresetVoice>();
  const [choiceError, setChoiceError] = useState(false);
  const [showAllSaved, setShowAllSaved] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const selected = usePresetVoice(language);
  const saved = useSavedPresetVoices();
  const visiblePresets = onChoose
    ? saved.filter((voice) => voice.language === language)
    : saved;

  useEffect(() => {
    setInteractive(true);
    const player = audio.current;
    return () => player?.pause();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/demo/fish-voices.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Fish voice catalog unavailable");
        return response.json() as Promise<FishCatalogVoice[]>;
      })
      .then(setFish)
      .catch(() => {
        if (!controller.signal.aborted) setCatalogError(true);
      });
    return () => controller.abort();
  }, [catalogAttempt]);

  useEffect(() => {
    if (onChoose || fixedFixture || flowOnly || isFixedDubbingFixture()) return;
    setServiceError(false);
    const controller = new AbortController();
    getApi()
      .getCapabilities(controller.signal)
      .then((caps) => {
        setAccess(caps.speech);
        setCapabilities({
          gemini: !!caps.presetVoices?.length,
          fish: !!caps.fishPresetVoices,
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setServiceError(true);
      });
    return () => controller.abort();
  }, [fixedFixture, onChoose, serviceAttempt]);

  const languageChoices = Array.from(
    new Set([
      ...targetLanguages,
      ...(fish?.flatMap((voice) => voice.languages) ?? []),
    ]),
  )
    .map((code) => ({ code, name: displayNames.of(code) || code }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const isDubbingLanguage = targetLanguages.has(language);
  const fishVoices: Voice[] = (fish ?? [])
    .filter((voice) => voice.languages.includes(language))
    .map(({ id, name, cover, preview, description, voiceTypes, tags }) => ({
      id,
      name,
      cover,
      preview,
      description,
      voiceTypes: voiceTypes ?? [],
      tags: tags ?? [],
      provider: "Fish Audio",
    }));
  const voices = isDubbingLanguage
    ? [...fishVoices, ...geminiVoices]
    : fishVoices;
  const keywords = normalizeKeywords(search)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const localizedDescription = (voice: Voice) =>
    chinese
      ? (chineseVoiceDescriptions[voice.id] ?? voice.description)
      : voice.description;
  const localizedTag = (tag: string) =>
    chinese ? (chineseVoiceTags[tag.toLowerCase()] ?? tag) : tag;
  const matches = voices.filter((voice) => {
    if (provider !== "All" && voice.provider !== provider) return false;
    if (voiceType !== "all" && !voice.voiceTypes.includes(voiceType))
      return false;
    if (!keywords.length) return true;
    const searchable = normalizeKeywords(
      [
        voice.name,
        voice.description,
        localizedDescription(voice),
        ...voice.tags,
        ...voice.tags.map(localizedTag),
      ].join(" "),
    );
    return keywords.every((word) => searchable.includes(word));
  });
  const providers: Provider[] =
    language === "en" ? ["Gemini", "Fish Audio"] : ["Fish Audio", "Gemini"];
  const groups = providers
    .map((provider) => ({
      provider,
      voices: matches.filter((voice) => voice.provider === provider),
    }))
    .filter((group) => group.voices.length);
  const SectionHeading = onChoose ? "h3" : "h2";
  const providerEnabled = (provider: Provider) =>
    fixedFixture
      ? true
      : provider === "Gemini"
        ? (geminiEnabled ?? capabilities.gemini)
        : (fishEnabled ?? capabilities.fish);

  function stopPreview() {
    audio.current?.pause();
    setPlaying(undefined);
    setPreviewError(undefined);
  }

  function resetPage() {
    setLimit(pageSize);
    stopPreview();
  }

  function preview(voice: Voice) {
    const player = audio.current;
    if (!player || !voice.preview) return;
    if (playing === voice.id) {
      stopPreview();
      return;
    }
    player.src =
      chinese && voice.provider === "Gemini"
        ? `/demo/preset-voices/zh/${voice.id.toLowerCase()}.mp3`
        : voice.preview;
    setPlaying(voice.id);
    setPreviewError(undefined);
    void player.play().catch((error: DOMException) => {
      if (error.name === "AbortError") return;
      setPlaying(undefined);
      setPreviewError(voice.id);
    });
  }

  function choose(voice: VoiceChoice) {
    stopPreview();
    const choice = { id: voice.id, name: voice.name };
    let persisted = false;
    try {
      savePresetVoice(language, choice);
      setChoiceError(false);
      persisted = true;
    } catch {
      if (!onChoose) setChoiceError(true);
    }
    onChoose?.(choice, persisted);
  }

  function useInDubbing({ language, ...voice }: SavedPresetVoice) {
    stopPreview();
    try {
      savePresetVoice(language, voice);
      router.push(
        `/?presetLanguage=${encodeURIComponent(language)}#dubbing-tool`,
      );
    } catch {
      setChoiceError(true);
    }
  }

  function removeSaved(voice: SavedPresetVoice) {
    try {
      removeSavedPresetVoice(voice);
      setChoiceError(false);
    } catch {
      setChoiceError(true);
    }
  }

  return (
    <>
      <div className={styles.library}>
        {(!onChoose || visiblePresets.length > 0) && (
          <section aria-label="Preset voices" className={styles.saved}>
            <SectionHeading>Preset voices</SectionHeading>
            {visiblePresets.length ? (
              <ul className={styles.savedList}>
                {(showAllSaved
                  ? visiblePresets
                  : visiblePresets.slice(0, 4)
                ).map((voice) => {
                  const provider = voice.id.startsWith("fish:")
                    ? "Fish Audio"
                    : "Gemini";
                  const isSelected = selected?.id === voice.id;
                  const available = providerEnabled(provider);
                  return (
                    <li
                      key={`${voice.language}:${voice.id}`}
                      className={styles.savedVoice}
                    >
                      <div className={styles.savedName}>
                        <strong>{voice.name}</strong>
                        <span>
                          {displayNames.of(voice.language)} · {provider}
                        </span>
                      </div>
                      <div className={styles.savedActions}>
                        {onChoose ? (
                          <button
                            type="button"
                            disabled={isSelected || !available}
                            onClick={() => choose(voice)}
                            aria-label={`${isSelected ? "Selected preset" : !available ? "Unavailable preset" : "Use saved preset"} ${voice.name}`}
                          >
                            {isSelected && (
                              <Check size={14} aria-hidden="true" />
                            )}
                            {isSelected
                              ? "Selected"
                              : !available
                                ? "Unavailable"
                                : "Use voice"}
                          </button>
                        ) : (
                          <>
                            {speechButton(voice, voice.language, true)}
                            {!fixedFixture && available && (
                              <button
                                type="button"
                                onClick={() => useInDubbing(voice)}
                                aria-label={`Use in Dubbing: ${voice.name}, ${displayNames.of(voice.language)}`}
                              >
                                <span className={styles.fullUseLabel}>
                                  Use in Dubbing
                                </span>
                                <span className={styles.shortUseLabel}>
                                  Use
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeSaved(voice)}
                              aria-label={`Remove ${voice.name}, ${displayNames.of(voice.language)} preset`}
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p>Save a voice from the library to use it again.</p>
            )}
            {visiblePresets.length > 4 && (
              <button
                type="button"
                className={styles.savedMore}
                aria-expanded={showAllSaved}
                onClick={() => setShowAllSaved(!showAllSaved)}
              >
                {showAllSaved
                  ? "Show fewer presets"
                  : `Show all ${visiblePresets.length} presets`}
              </button>
            )}
          </section>
        )}
        <div className={styles.filters}>
          <div className={styles.field}>
            <label htmlFor={languageId}>Language</label>
            <span className={styles.control}>
              <Globe2
                className={styles.controlIcon}
                size={16}
                aria-hidden="true"
              />
              <select
                id={languageId}
                value={language}
                disabled={!interactive || !!targetLanguage}
                onChange={(event) => {
                  setLibraryLanguage(event.target.value);
                  resetPage();
                }}
              >
                {languageChoices.map(({ code, name }) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={styles.controlArrow}
                size={15}
                aria-hidden="true"
              />
            </span>
          </div>
          <div className={styles.field}>
            <label htmlFor={voiceTypeId}>Voice type</label>
            <span className={styles.control}>
              <SlidersHorizontal
                className={styles.controlIcon}
                size={16}
                aria-hidden="true"
              />
              <select
                id={voiceTypeId}
                disabled={!interactive}
                value={voiceType}
                onChange={(event) => {
                  setVoiceType(event.target.value as VoiceType | "all");
                  resetPage();
                }}
              >
                <option value="all">All voice types</option>
                {Object.entries(voiceTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={styles.controlArrow}
                size={15}
                aria-hidden="true"
              />
            </span>
          </div>
          <div className={`${styles.field} ${styles.searchField}`}>
            <label htmlFor={searchId}>Search voices</label>
            <span className={styles.control}>
              <Search
                className={styles.controlIcon}
                size={16}
                aria-hidden="true"
              />
              <input
                id={searchId}
                disabled={!interactive}
                type="search"
                placeholder="Name or keywords"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
              />
            </span>
          </div>
        </div>
        <div className={styles.toolbar}>
          <div
            className={styles.providers}
            role="group"
            aria-label="Voice provider"
          >
            {(["All", ...providers] as const).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={provider === name}
                onClick={() => {
                  setProvider(name);
                  resetPage();
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <p className={styles.count} role="status">
            {matches.length} {matches.length === 1 ? "voice" : "voices"}
          </p>
        </div>
        {serviceError && !fixedFixture && (
          <p className={styles.notice} role="alert">
            Couldn’t check which voices are available for dubbing.{" "}
            <button type="button" onClick={() => retryService((n) => n + 1)}>
              Retry
            </button>
          </p>
        )}
        {catalogError && (
          <p className={styles.notice} role="alert">
            Fish Audio voices couldn’t load.{" "}
            <button
              type="button"
              onClick={() => {
                setCatalogError(false);
                setCatalogAttempt((attempt) => attempt + 1);
              }}
            >
              Retry
            </button>
          </p>
        )}
        {!fish && !catalogError && provider !== "Gemini" && (
          <p className={styles.notice} role="status">
            Loading Fish Audio voices…
          </p>
        )}
        {choiceError && (
          <p className={styles.notice} role="alert">
            Your browser couldn’t update your presets. Check that storage is
            enabled and try again.
          </p>
        )}
        {!isDubbingLanguage && (
          <p className={styles.notice}>
            You can preview these voices. Dubbing is unavailable in{" "}
            {displayNames.of(language)}.
          </p>
        )}
        {matches.length === 0 && (fish || provider === "Gemini") && (
          <p className={styles.notice}>No voices match your filters.</p>
        )}
        {groups.map((group) => {
          const sampleNote =
            group.provider === "Gemini" && language !== "en"
              ? chinese
                ? "普通话试听"
                : "English samples"
              : chinese
                ? "中文试听 · 含粤语"
                : "";
          return (
            <section className={styles.voiceGroup} key={group.provider}>
              <div className={styles.groupHeading}>
                <SectionHeading>{group.provider}</SectionHeading>
                {sampleNote && (
                  <span
                    id={
                      group.provider === "Gemini"
                        ? geminiPreviewNote
                        : undefined
                    }
                    lang={chinese ? "zh" : undefined}
                  >
                    {sampleNote}
                  </span>
                )}
              </div>
              <ul
                className={styles.grid}
                aria-label={`${displayNames.of(language)} ${group.provider} voices`}
              >
                {group.voices.slice(0, limit).map((voice, index) => {
                  const tags =
                    voice.provider === "Gemini"
                      ? voice.tags
                      : [
                          ...(voice.tags.includes("cantonese")
                            ? ["cantonese"]
                            : []),
                          ...voice.tags.filter(
                            (tag) => tag !== "cantonese" && cardTags.has(tag),
                          ),
                        ].slice(0, 3);
                  const isSelected = selected?.id === voice.id;
                  const description = localizedDescription(voice);
                  const isSaved = saved.some(
                    (item) =>
                      item.id === voice.id && item.language === language,
                  );
                  return (
                    <li
                      key={voice.id}
                      className={styles.card}
                      data-selected={isSelected || undefined}
                    >
                      <div className={styles.identity}>
                        <span
                          className={styles.avatar}
                          data-hue={voice.name.charCodeAt(0) % 4}
                          aria-hidden="true"
                        >
                          {voice.cover ? (
                            <AudioLines size={22} />
                          ) : (
                            voice.name.slice(0, 2)
                          )}
                          {voice.cover && !fixedFixture && !flowOnly && (
                            <img
                              alt=""
                              src={voice.cover}
                              width={48}
                              height={48}
                              loading={index < 6 ? "eager" : "lazy"}
                              onError={(event) => {
                                event.currentTarget.hidden = true;
                              }}
                            />
                          )}
                        </span>
                        <div className={styles.voiceText}>
                          <strong title={voice.name}>{voice.name}</strong>
                          {voice.voiceTypes.length > 0 && (
                            <span>
                              {voice.voiceTypes
                                .map(
                                  (type) =>
                                    (chinese
                                      ? chineseVoiceTypeLabels
                                      : voiceTypeLabels)[type],
                                )
                                .join(" · ")}
                            </span>
                          )}
                        </div>
                      </div>
                      {description && (
                        <VoiceDescription
                          description={description}
                          language={chinese ? "zh" : undefined}
                        />
                      )}
                      {tags.length > 0 && (
                        <div className={styles.tags}>
                          {tags.map((tag) => (
                            <span key={tag} lang={chinese ? "zh" : undefined}>
                              {localizedTag(tag)}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className={styles.cardFooter}>
                        <div className={styles.actions}>
                          {(fixedFixture || flowOnly) &&
                          voice.provider === "Fish Audio" ? (
                            <span>Online preview only</span>
                          ) : voice.preview ? (
                            <button
                              type="button"
                              className={styles.preview}
                              aria-pressed={playing === voice.id}
                              aria-describedby={
                                sampleNote && group.provider === "Gemini"
                                  ? geminiPreviewNote
                                  : undefined
                              }
                              onClick={() => preview(voice)}
                              aria-label={`${playing === voice.id ? "Pause" : "Preview"} ${voice.name}`}
                            >
                              {playing === voice.id ? (
                                <Pause size={15} />
                              ) : (
                                <Play size={15} />
                              )}
                              {playing === voice.id ? "Pause" : "Preview"}
                            </button>
                          ) : (
                            <a
                              href={`https://fish.audio/m/${voice.id.slice(5)}/`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View on Fish Audio
                            </a>
                          )}
                          {isDubbingLanguage &&
                            providerEnabled(voice.provider) && (
                              <button
                                type="button"
                                className={styles.choose}
                                disabled={!onChoose && isSaved}
                                onClick={() => choose(voice)}
                                aria-label={
                                  onChoose
                                    ? `Use ${voice.name} as preset`
                                    : `${isSaved ? "Saved preset" : "Save preset"} for ${voice.name}`
                                }
                              >
                                {(onChoose ? isSelected : isSaved) ? (
                                  <>
                                    <Check size={14} />{" "}
                                    {onChoose ? "Selected" : "Saved"}
                                  </>
                                ) : onChoose ? (
                                  "Use voice"
                                ) : (
                                  "Save preset"
                                )}
                              </button>
                            )}
                        </div>
                        {!onChoose && speechButton(voice, language)}
                        {previewError === voice.id && (
                          <p role="alert" className={styles.previewError}>
                            Couldn’t play this preview. Try again.
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {groups.some((group) => group.voices.length > limit) && (
          <button
            className={styles.more}
            type="button"
            onClick={() => setLimit(limit + pageSize)}
          >
            Show more voices
          </button>
        )}
        <audio
          ref={audio}
          preload="none"
          onEnded={() => setPlaying(undefined)}
        />
      </div>{" "}
      {!onChoose && (
        <VoiceSpeech
          choice={speech}
          fixture={fixedFixture || flowOnly}
          access={access}
          failed={serviceError}
          onClose={() => setSpeech(undefined)}
        />
      )}
    </>
  );
}

export function VoiceLibraryDialog({
  fixedFixture,
  language,
  fishEnabled,
  geminiEnabled,
  onChoose,
  onClose,
}: {
  fixedFixture: boolean;
  language: string;
  fishEnabled: boolean;
  geminiEnabled: boolean;
  onChoose: (voice: VoiceChoice, persisted: boolean) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      className={styles.dialog}
      ref={dialog}
      aria-labelledby="preset-dialog-title"
      onClose={onClose}
    >
      <div className={styles.dialogHeader}>
        <h2 id="preset-dialog-title">Choose a preset voice</h2>
        <button
          type="button"
          aria-label="Close voice library"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} />
        </button>
      </div>
      <VoiceLibrary
        fixedFixture={fixedFixture}
        targetLanguage={language}
        fishEnabled={fishEnabled}
        geminiEnabled={geminiEnabled}
        onChoose={(voice, persisted) => {
          onChoose(voice, persisted);
          dialog.current?.close();
        }}
      />
    </dialog>
  );
}
