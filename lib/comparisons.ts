export interface ComparisonRow {
  feature: string;
  dubbingNow: string;
  competitor: string;
}

export interface ComparisonPageData {
  slug: string;
  competitor: string;
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  summary: string;
  verdictLead: string;
  table: readonly ComparisonRow[];
  chooseDubbingNow: readonly string[];
  chooseCompetitor: readonly string[];
  workflowNote: string;
  faqs: readonly (readonly [string, string])[];
}

export const comparisons: readonly ComparisonPageData[] = [
  {
    slug: "dubbingnow-vs-dubsmart",
    competitor: "DubSmart",
    title: "DubbingNow vs DubSmart: AI Video Dubbing Comparison | DubbingNow",
    description:
      "Compare DubbingNow and DubSmart on pricing, one-time credit packs, multi-speaker support, voice cloning, and browser workflows.",
    h1: "DubbingNow vs DubSmart",
    eyebrow: "AI DUBBING COMPARISON",
    summary:
      "DubbingNow gives new accounts 50 free welcome credits (5 minutes of standard dubbing without a watermark) and lets occasional creators buy a $9.90 one-time starter pack with no subscription, supporting up to four speakers in 12 languages.",
    verdictLead:
      "Both DubbingNow and DubSmart help creators translate videos into new languages, but they differ in how you pay for occasional clips and how multi-speaker recordings are handled.",
    table: [
      {
        feature: "Free trial allowance",
        dubbingNow: "50 welcome credits at signup (5 min standard dubbing, no watermark)",
        competitor: "Limited free trial credits; verify current cap on DubSmart pricing",
      },
      {
        feature: "Pay-once option (no subscription)",
        dubbingNow: "Yes — $9.90 one-time Starter Pack (100 credits / ~10 min standard)",
        competitor: "Primarily tiered monthly subscription plans",
      },
      {
        feature: "Speakers per recording",
        dubbingNow: "Up to 4 speakers taking turns in one file",
        competitor: "Multi-speaker support varies by plan tier",
      },
      {
        feature: "Voice options",
        dubbingNow: "Preset voices or voice cloning from clean reference speech",
        competitor: "AI voice synthesis and cloning depending on tier",
      },
      {
        feature: "Lip-sync editing",
        dubbingNow: "Not included — preserves original picture and replaces audio",
        competitor: "Check current plan for video/lip-sync add-ons",
      },
      {
        feature: "Best fit",
        dubbingNow: "Tutorials, screen recordings, and interviews dubbed occasionally without a monthly lock-in",
        competitor: "Teams already using DubSmart’s monthly workspace and language catalog",
      },
    ],
    chooseDubbingNow: [
      "You only need to dub a handful of tutorials, demos, or interviews and want a $9.90 one-time credit pack instead of another recurring subscription.",
      "You want to test a full 5-minute clip free at signup with no watermark before spending anything.",
      "Your recording has up to four speakers taking turns and you want original video assembly directly in the browser with 30-day result retention.",
    ],
    chooseCompetitor: [
      "You already rely on DubSmart’s specific editor workflow or need a target language outside DubbingNow’s 12 supported languages.",
      "You produce high monthly volume and prefer a bundled recurring workspace you already know.",
    ],
    workflowNote:
      "Tip: Before committing to either tool, test the exact same 60–90 second clip with names, numbers, and natural pauses, then have a fluent listener compare clarity and timing.",
    faqs: [
      [
        "Can I dub a single video on DubbingNow without subscribing?",
        "Yes. New accounts start with 50 welcome credits (5 minutes of standard dubbing), and the $9.90 Starter Pack adds 100 one-time credits with no recurring subscription.",
      ],
      [
        "Does DubbingNow add a watermark on free or starter outputs?",
        "No. DubbingNow keeps your original video picture clean without adding a watermark.",
      ],
      [
        "How many speakers can DubbingNow handle in one video?",
        "Up to four speakers taking turns in a single recording, with either preset voices or voice cloning from clean reference speech.",
      ],
    ],
  },
  {
    slug: "dubbingnow-vs-elevenlabs",
    competitor: "ElevenLabs",
    title: "DubbingNow vs ElevenLabs: AI Dubbing Comparison | DubbingNow",
    description:
      "Compare DubbingNow and ElevenLabs Dubbing on one-time pricing vs subscriptions, ease of use, multi-speaker clips, and creator workflows.",
    h1: "DubbingNow vs ElevenLabs",
    eyebrow: "AI DUBBING COMPARISON",
    summary:
      "DubbingNow focuses on a fast, pay-once-or-subscribe dubbing workflow: 5 free minutes at signup, a $9.90 one-time pack for 10 minutes, up to 4 speakers, and browser video assembly across 12 core languages.",
    verdictLead:
      "ElevenLabs is a broad audio AI platform with deep studio controls and APIs, while DubbingNow is built for creators who want to upload a video or audio clip, preview the dub, and pay only for what they use.",
    table: [
      {
        feature: "Pricing model",
        dubbingNow: "50 free welcome credits + $9.90 one-time pack, or optional $19/$49 plans",
        competitor: "Monthly character/credit subscriptions across the ElevenLabs suite",
      },
      {
        feature: "Core focus",
        dubbingNow: "Single-purpose video and audio dubbing workbench",
        competitor: "Full voice AI platform (TTS, voice design, SFX, Dubbing Studio, API)",
      },
      {
        feature: "Speakers per file",
        dubbingNow: "Up to 4 speakers taking turns in one recording",
        competitor: "Multi-speaker editing inside Dubbing Studio",
      },
      {
        feature: "Clip length & workflow",
        dubbingNow: "Up to 5 minutes per file; browser extracts audio and keeps source video local",
        competitor: "Cloud studio project workflow for longer productions and line-by-line edits",
      },
      {
        feature: "Lip-sync",
        dubbingNow: "Not included — audio timeline alignment only",
        competitor: "Audio dubbing focus (no native facial lip-sync)",
      },
      {
        feature: "Best fit",
        dubbingNow: "Creators and educators dubbing short tutorials or interviews without a monthly commitment",
        competitor: "Audio teams needing a full TTS/voice API suite and manual line-by-line studio editing",
      },
    ],
    chooseDubbingNow: [
      "You want a straightforward upload-to-dub workflow without navigating a complex multi-product audio suite.",
      "You dub videos occasionally and prefer paying $9.90 once rather than maintaining a monthly subscription.",
      "You want original source video kept on your device while only the audio track is uploaded for dubbing.",
    ],
    chooseCompetitor: [
      "You need granular line-by-line Dubbing Studio timeline editing for long-form productions.",
      "You already pay for ElevenLabs for text-to-speech, sound effects, or developer APIs.",
    ],
    workflowNote:
      "If you are deciding for a recurring series, run one representative 2-minute tutorial through both tools and compare pronunciation of technical terms and speaker timing.",
    faqs: [
      [
        "Is DubbingNow cheaper than ElevenLabs for occasional videos?",
        "For occasional creators, DubbingNow offers 5 free minutes at signup and a $9.90 one-time pack (100 credits) with no monthly renewal, which avoids paying for unused subscription months.",
      ],
      [
        "Does DubbingNow support voice cloning like ElevenLabs?",
        "Yes. You can choose preset voices or clone the speaker’s voice from a clean 10–30 second passage in your uploaded recording.",
      ],
      [
        "Which languages does DubbingNow support?",
        "DubbingNow supports 12 languages: English, Spanish, French, German, Portuguese, Italian, Japanese, Korean, Chinese, Hindi, Arabic, and Dutch.",
      ],
    ],
  },
  {
    slug: "dubbingnow-vs-heygen",
    competitor: "HeyGen",
    title: "DubbingNow vs HeyGen: Video Translation & Dubbing | DubbingNow",
    description:
      "Compare DubbingNow and HeyGen for video translation: audio-only dubbing vs lip-sync, one-time $9.90 credits vs subscriptions, and tutorials vs talking-head clips.",
    h1: "DubbingNow vs HeyGen",
    eyebrow: "VIDEO TRANSLATION COMPARISON",
    summary:
      "DubbingNow replaces the narration track while keeping your original video picture untouched — ideal for screen recordings, tutorials, and interviews — starting with 5 free minutes and a $9.90 one-time starter pack.",
    verdictLead:
      "HeyGen is known for AI avatars and facial lip-sync on talking-head videos, whereas DubbingNow focuses on clean, lower-cost audio dubbing without altering the video frames.",
    table: [
      {
        feature: "Video picture & lip-sync",
        dubbingNow: "Keeps original picture untouched (no lip-sync distortion on UI or slides)",
        competitor: "Includes AI lip-sync and avatar generation for close-up talking heads",
      },
      {
        feature: "Entry pricing",
        dubbingNow: "5 free min at signup + $9.90 one-time pack (no subscription required)",
        competitor: "Subscription plans geared toward regular avatar and lip-sync video production",
      },
      {
        feature: "Watermark on free/entry output",
        dubbingNow: "No watermark",
        competitor: "Free tiers typically include watermark or resolution/length limits",
      },
      {
        feature: "Speakers per file",
        dubbingNow: "Up to 4 speakers taking turns",
        competitor: "Multi-speaker video translation available on supported plans",
      },
      {
        feature: "Output files",
        dubbingNow: "Finished MP4 plus separate WAV audio track for editing",
        competitor: "Rendered translated video export",
      },
      {
        feature: "Best fit",
        dubbingNow: "Software tutorials, courses, voiceovers, podcasts, and B-roll heavy videos",
        competitor: "Close-up spokesperson or marketing videos where mouth movement must match",
      },
    ],
    chooseDubbingNow: [
      "Your videos are screen recordings, software walkthroughs, slide courses, or B-roll narrations where lip-sync is unnecessary.",
      "You want watermark-free output and a $9.90 one-time pack instead of a higher monthly video-generation subscription.",
      "You want both a ready-to-share MP4 and a clean WAV track to mix back into your editor.",
    ],
    chooseCompetitor: [
      "Your video is a close-up talking head where viewers watch the speaker’s mouth throughout and lip-sync is mandatory.",
      "You also need AI avatar presenters generated from scripts rather than dubbing existing footage.",
    ],
    workflowNote:
      "Many creators use audio dubbing for tutorials and documentation where the screen is the focus, and reserve lip-sync tools only for front-facing camera intros.",
    faqs: [
      [
        "Does DubbingNow change the speaker’s mouth movements like HeyGen?",
        "No. DubbingNow aligns the translated voice track to your timeline and keeps every original video frame untouched, which avoids visual artifacts on tutorials and screen demos.",
      ],
      [
        "Can I export a separate audio track for my video editor?",
        "Yes. DubbingNow lets you download the dubbed WAV audio alongside the assembled MP4 video.",
      ],
      [
        "How long are dubbed results kept?",
        "Completed results remain available in your account history for 30 days.",
      ],
    ],
  },
  {
    slug: "dubbingnow-vs-captions",
    competitor: "Captions",
    title: "DubbingNow vs Captions: AI Dubbing for Creators | DubbingNow",
    description:
      "Compare DubbingNow and Captions (Mirage) for AI dubbing: desktop browser workflow, multi-speaker support, one-time $9.90 credit packs, and WAV/MP4 exports.",
    h1: "DubbingNow vs Captions",
    eyebrow: "CREATOR TOOL COMPARISON",
    summary:
      "DubbingNow runs directly in your desktop or mobile browser with 5 free minutes at signup, a $9.90 one-time starter pack, up to 4 speakers, and clean MP4 + WAV exports — built for creators who do not want another monthly app subscription.",
    verdictLead:
      "Captions is popular for mobile-first short-form editing, dynamic subtitles, and camera effects, while DubbingNow focuses purely on translating and dubbing videos and audio across 12 languages.",
    table: [
      {
        feature: "Primary workflow",
        dubbingNow: "Browser-based video & audio dubbing (MP4, MOV, MP3, WAV)",
        competitor: "Mobile/web creator suite centered on short-form editing, captions, and AI effects",
      },
      {
        feature: "Pricing model",
        dubbingNow: "50 free welcome credits + $9.90 one-time Starter Pack, or optional monthly plans",
        competitor: "Recurring monthly or annual app subscription",
      },
      {
        feature: "Audio-only support",
        dubbingNow: "Yes — dedicated MP3/WAV audio dubbing for podcasts and lessons",
        competitor: "Video-centric short-form editor",
      },
      {
        feature: "Multi-speaker recordings",
        dubbingNow: "Up to 4 speakers taking turns in one upload",
        competitor: "Designed primarily around solo talking-head creator clips",
      },
      {
        feature: "On-screen captions & visual effects",
        dubbingNow: "Keeps original picture clean; edit captions in your own editor",
        competitor: "Built-in styled captions, eye-contact, and short-form video effects",
      },
      {
        feature: "Best fit",
        dubbingNow: "Desktop creators, educators, and podcasters translating tutorials and interviews",
        competitor: "Mobile short-form creators who want animated captions and editing in one app",
      },
    ],
    chooseDubbingNow: [
      "You edit on desktop and want to upload an MP4, MOV, MP3, or WAV directly in your browser without installing a mobile editing app.",
      "You have interviews or podcasts with up to four speakers, or audio-only lessons.",
      "You want to pay $9.90 once for 10 minutes of standard dubbing instead of locking into a monthly app subscription.",
    ],
    chooseCompetitor: [
      "Your main goal is filming vertical talking-head shorts on your phone with styled kinetic captions, eye-contact correction, and quick social edits.",
    ],
    workflowNote:
      "If you edit in CapCut, Premiere, or DaVinci Resolve, downloading a clean dubbed WAV from DubbingNow lets you drop the translated voice straight onto your timeline without re-encoding your captions.",
    faqs: [
      [
        "Does DubbingNow work for audio-only podcasts as well as video?",
        "Yes. You can upload MP3 or WAV files on the Audio Dubbing workflow or MP4/MOV files for full video dubbing.",
      ],
      [
        "Do I need a subscription to try DubbingNow?",
        "No. New accounts receive 50 free welcome credits (5 minutes of standard dubbing), and you can top up with a $9.90 one-time Starter Pack anytime.",
      ],
      [
        "Does DubbingNow burn subtitles into my video?",
        "No. DubbingNow keeps your original video frames clean and replaces only the audio track, so you keep full control over styling captions in your own editor.",
      ],
    ],
  },
];

export function getComparisonBySlug(slug: string) {
  return comparisons.find((item) => item.slug === slug);
}
