export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://dubbingnow.com"
).replace(/\/$/, "");

export const languages = [
  {
    code: "en",
    slug: "english",
    name: "English",
    native: "English",
    flag: "🇺🇸",
  },
  {
    code: "es",
    slug: "spanish",
    name: "Spanish",
    native: "Español",
    flag: "🇪🇸",
  },
  {
    code: "fr",
    slug: "french",
    name: "French",
    native: "Français",
    flag: "🇫🇷",
  },
  { code: "de", slug: "german", name: "German", native: "Deutsch", flag: "🇩🇪" },
  {
    code: "pt",
    slug: "portuguese",
    name: "Portuguese",
    native: "Português",
    flag: "🇧🇷",
  },
  {
    code: "it",
    slug: "italian",
    name: "Italian",
    native: "Italiano",
    flag: "🇮🇹",
  },
  {
    code: "ja",
    slug: "japanese",
    name: "Japanese",
    native: "日本語",
    flag: "🇯🇵",
  },
  { code: "ko", slug: "korean", name: "Korean", native: "한국어", flag: "🇰🇷" },
  { code: "zh", slug: "chinese", name: "Chinese", native: "中文", flag: "🇨🇳" },
  { code: "hi", slug: "hindi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
  { code: "ar", slug: "arabic", name: "Arabic", native: "العربية", flag: "🇸🇦" },
  {
    code: "nl",
    slug: "dutch",
    name: "Dutch",
    native: "Nederlands",
    flag: "🇳🇱",
  },
] as const;

export const tools = [
  {
    slug: "auto-dubbing",
    name: "Auto Dubbing",
    title: "Auto Dubbing for Videos and Audio | DubbingNow",
    eyebrow: "LESS EDITING. MORE CREATING.",
    description:
      "Auto dubbing for videos and audio with up to four speakers — translate and dub your narration in one workflow.",
    intro:
      "Auto dubbing supports up to four speakers. It brings transcription, translation, and speech generation into one workflow, so you can adapt a narrated recording without exporting every line yourself. For interviews, use clean audio with speakers taking turns.",
    accept: "all" as const,
    icon: "sparkles",
    use: "A complete recording, translated in one workflow.",
    faqs: [
      [
        "What is automatic dubbing?",
        "Automatic dubbing turns the speech in a recording into another language, then aligns the translated audio with the original timeline.",
      ],
      [
        "Do I need to split a video by speaker?",
        "No. Up to four speakers can take turns in one recording. Avoid overlapping speech so each voice is easy to identify.",
      ],
      [
        "Does auto dubbing copy the original voice?",
        "Choose voice cloning to use the original speaker’s voice, using clean reference speech from the recording. Preset voices are also available.",
      ],
      [
        "Which recordings and file formats can I use for auto dubbing?",
        "Use a clear lesson, interview, product walkthrough, podcast, or narrated presentation with up to four speakers taking turns. Choose an MP4 or MOV video, or supported audio such as MP3 or WAV. Check the upload tool for file-size and duration limits. Avoid overlapping speech so each voice is easy to identify.",
      ],
      [
        "Which languages does automatic dubbing support?",
        "Choose English, Spanish, French, German, Portuguese, Italian, Japanese, Korean, Chinese, Hindi, Arabic, or Dutch as the source or target. You can also auto-detect the source. Choose a different target language and test a short clip; the language selector does not provide separate regional accent controls.",
      ],
      [
        "How long does auto dubbing take, and can I process a whole course?",
        "There is no fixed turnaround time: duration, queue, and voice mode affect processing. Test one representative lesson first. Split longer recordings at natural topic boundaries to fit the allowance shown in the tool. Each clip and target language is a separate job; the tool does not batch a whole course automatically.",
      ],
      [
        "Will auto dubbing keep my music, subtitles, and video picture?",
        "Supported video input retains the original picture, while the generated track replaces the entire original soundtrack, including music and effects. Keep the source video available for browser assembly and download. Subtitles, on-screen text, and mouth movements are unchanged and need separate editing. Audio-only input produces audio.",
      ],
    ],
  },
  {
    slug: "ai-video-dubbing",
    name: "AI Video Dubbing",
    title: "AI Video Dubbing - Dub Videos with AI | DubbingNow",
    eyebrow: "YOUR NEXT AUDIENCE IS EVERYWHERE.",
    description:
      "AI video dubbing for videos with up to four speakers. Translate the narration and bring your video to a new audience.",
    intro:
      "AI video dubbing is designed for video creators, educators, and teams adapting visual content. Choose an MP4 or MOV and a target language, then preview and download your dubbed video on this page.",
    accept: "video" as const,
    icon: "video",
    use: "Tutorials, interviews, narrated videos, and stories.",
    faqs: [
      [
        "Which video formats can I upload?",
        "Choose an MP4 or MOV. The upload tool shows your current file-size and duration limits.",
      ],
      [
        "Will the visuals change?",
        "The workflow replaces the speech audio and retains the original video. It does not translate text embedded in the image.",
      ],
      [
        "Does this include lip sync?",
        "No. Audio timing is aligned to the recording, but the mouths and facial movements are not edited.",
      ],
    ],
  },
  {
    slug: "voice-dubbing",
    name: "Voice Dubbing",
    title: "Voice Dubbing - Dub Voices in Any Language | DubbingNow",
    eyebrow: "ONE VOICE. MORE POSSIBILITIES.",
    description:
      "Voice dubbing for videos and audio with up to four speakers, using preset voices or clones of your speakers.",
    intro:
      "Voice dubbing helps adapt narrated content. Choose a preset voice or clone the original voice using clean reference speech from the recording.",
    accept: "all" as const,
    icon: "mic",
    use: "Clear narration, tutorials, and multi-speaker recordings.",
    faqs: [
      [
        "Can I dub a video with multiple speakers?",
        "Yes. Up to four speakers can take turns. Avoid overlapping voices. In clone mode, each speaker needs a clean 10–30 second passage or their lines use a preset voice.",
      ],
      [
        "Can I clone a voice?",
        "Choose voice cloning to use clear reference speech from the speaker in your uploaded recording. Include a clean 10–30 second passage. Quality varies with the recording and the target language; review the result before sharing it.",
      ],
    ],
  },
  {
    slug: "audio-dubbing",
    name: "Audio Dubbing",
    title: "Audio Dubbing - Dub Audio Files Online | DubbingNow",
    eyebrow: "BIG IDEAS. NO LANGUAGE BARRIER.",
    description:
      "Audio dubbing for podcasts, lessons, interviews, and voice recordings with up to four speakers.",
    intro:
      "Audio dubbing translates recordings without a video track. Upload MP3 or WAV audio, choose the language for your listeners, and preview or download the resulting audio here.",
    accept: "audio" as const,
    icon: "headphones",
    use: "Podcasts, audio lessons, and voice recordings.",
    faqs: [
      [
        "Which audio formats work?",
        "Upload an MP3 or WAV file. The upload tool shows your current file-size and duration limits.",
      ],
      [
        "Can I use this for a podcast?",
        "Yes, for podcasts and interviews with up to four speakers taking turns within the duration limit shown in the upload tool.",
      ],
      [
        "Do I get a video back?",
        "Audio uploads produce audio outputs. Use AI Video Dubbing if you want a translated video.",
      ],
    ],
  },
];

export const videoTranslation = {
  path: "/video-translation",
  name: "Video Translation",
  title: "Video Translation | DubbingNow",
  description:
    "Preview one-step video translation with a sample. Compare the original English video with its Spanish translation, then download the translated video.",
};

export const translateVideo = {
  path: "/translate-video",
  name: "Translate Video",
  title: "Translate Video Online — Video Translation in Any Language",
  description:
    "Get a translated MP4 with the original picture and a new audio track, plus a separate WAV download. Preview the result in your browser.",
};

export const musicRemoval = {
  path: "/remove-music-from-video",
  name: "Remove Music From Video",
  title: "Remove Music From Video — Keep the Voice",
  description:
    "Remove background music from your video, keep the spoken dialogue, and download a finished MP4 or a separate WAV audio track.",
};

export const audioSeparation = {
  path: "/split-stems",
  name: "Audio Separation",
  heading: "Split Stems",
  title: "Split Stems: Separate Any Audio Into Individual Tracks",
  description:
    "Separate dialogue, music and sound effects from an audio or video file. Preview each track and download it as a separate WAV file.",
};

export const aiVoiceover = {
  path: "/ai-voiceover",
  name: "AI Voiceover",
  heading: "AI Voiceover Generator",
  title: "AI Voiceover Generator for Video | DubbingNow",
  description:
    "Add AI voiceover to any video online. Upload an MP4 or MOV, paste your narration script, and download a narrated MP4 plus a separate WAV audio track.",
};

// Seed Audio tools use Auth0 authentication, D1 credit billing, and R2 direct upload in production.
export const seedToolsEnabled = true;
export const separationPagesEnabled = false;
export const seedToolPages = !seedToolsEnabled
  ? []
  : separationPagesEnabled
    ? [musicRemoval, audioSeparation, translateVideo]
    : [translateVideo];

export const commonFaqs: [string, string][] = [
  [
    "How do I dub a video into another language?",
    "Choose a clear recording with up to four speakers, select the source and target languages, and start dubbing. The workflow transcribes and translates the narration, generates a preset or cloned voice, and aligns the new audio. Review the result on the same page before downloading it.",
  ],
  [
    "Do I need an account to get started?",
    "No. A guest can try a short recording after human verification. The tool shows the current trial duration and remaining uses before you start. Sign in to use account credits and see your account’s processing records; the guest allowance and account credits are separate.",
  ],
  [
    "Can I dub a video with multiple speakers?",
    "Yes. Up to four speakers can take turns. Avoid overlapping voices. In clone mode, each speaker needs a clean 10–30 second passage or their lines use a preset voice.",
  ],
  [
    "What can I try for free?",
    "Guests can use a limited short-recording trial after human verification. Eligible new accounts receive a one-time credit gift. The tool displays your allowance and quotes the credit cost before processing. Failed or cancelled jobs return their reserved credits. See Pricing for current limits and rates.",
  ],
  [
    "Does DubbingNow preserve the original speaker’s voice?",
    "Choose voice cloning to use reference speech from the original narrator in your upload. Include a clear 10–30 second passage without other voices or loud music. Cloning quality varies by source and target language, so compare the result with your original. Preset voices are also available; lip-sync editing is not included.",
  ],
  [
    "What happens to my uploaded files?",
    "Original videos stay on your device; only the audio needed for dubbing is uploaded to private storage and sent for processing. Results are available for 30 days after completion, with time-limited download links. Download the result before it expires. See the privacy notice for the full retention and provider details.",
  ],
];
