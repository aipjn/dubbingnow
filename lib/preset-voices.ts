export type VoiceType = "female" | "male" | "neutral";

// Voice types and descriptions are based on the Gemini API's studio voice entries.
export const presetVoices = [
  {
    id: "Kore",
    tone: "Firm",
    voiceType: "female",
    description:
      "Direct and authoritative, with a mid-range pitch that suits news and official messages.",
  },
  {
    id: "Puck",
    tone: "Upbeat",
    voiceType: "male",
    description:
      "Energetic and approachable, with a rich tone for conversation, podcasts, and ads.",
  },
  {
    id: "Charon",
    tone: "Informative",
    voiceType: "male",
    description:
      "Low-pitched and steady. A good fit for technical explainers and documentaries.",
  },
  {
    id: "Fenrir",
    tone: "Excitable",
    voiceType: "male",
    description:
      "Passionate and high-energy, with a lower pitch for sports clips and lively intros.",
  },
  {
    id: "Aoede",
    tone: "Breezy",
    voiceType: "female",
    description:
      "Light and relaxed at a mid-range pitch, suited to travel and lifestyle vlogs.",
  },
  {
    id: "Leda",
    tone: "Youthful",
    voiceType: "female",
    description:
      "Higher-pitched, youthful energy for gaming and pop-culture updates.",
  },
  {
    id: "Orus",
    tone: "Firm",
    voiceType: "male",
    description:
      "Serious and straightforward, with a lower pitch for project reports and safety instructions.",
  },
  {
    id: "Zephyr",
    tone: "Bright",
    voiceType: "female",
    description:
      "Bright, positive delivery with a higher pitch for showreels and product announcements.",
  },
  {
    id: "Callirrhoe",
    tone: "Easy-going",
    voiceType: "female",
    description:
      "Casual, mid-range delivery for friendly walkthroughs and vlogs.",
  },
  {
    id: "Autonoe",
    tone: "Bright",
    voiceType: "female",
    description:
      "Enthusiastic mid-range delivery for promotions and product updates.",
  },
  {
    id: "Enceladus",
    tone: "Breathy",
    voiceType: "male",
    description:
      "Quiet and low-pitched, with an intimate tone for personal stories.",
  },
  {
    id: "Iapetus",
    tone: "Clear",
    voiceType: "male",
    description:
      "Crisp articulation and a lower pitch for help videos and onboarding.",
  },
  {
    id: "Umbriel",
    tone: "Easy-going",
    voiceType: "male",
    description:
      "Laid-back, lower-pitched delivery for reviews and informal explainers.",
  },
  {
    id: "Algieba",
    tone: "Smooth",
    voiceType: "male",
    description:
      "Relaxed and polished with a low pitch, well suited to company videos and explainers.",
  },
  {
    id: "Despina",
    tone: "Smooth",
    voiceType: "female",
    description:
      "Mellow and polished at a mid-range pitch, suited to ads and professional training.",
  },
  {
    id: "Erinome",
    tone: "Clear",
    voiceType: "female",
    description:
      "Precise articulation and mid-range pitch for step-by-step training and tutorials.",
  },
  {
    id: "Algenib",
    tone: "Gravelly",
    voiceType: "male",
    description:
      "Low and textured, suited to dramatic narration and intense stories.",
  },
  {
    id: "Rasalgethi",
    tone: "Informative",
    voiceType: "male",
    description: "A measured, mid-range voice for lectures and audiobooks.",
  },
  {
    id: "Laomedeia",
    tone: "Upbeat",
    voiceType: "female",
    description:
      "Lively and higher-pitched, suited to sales pitches and social videos.",
  },
  {
    id: "Achernar",
    tone: "Soft",
    voiceType: "female",
    description:
      "Soft and soothing with a higher pitch, suited to quiet, personal storytelling.",
  },
  {
    id: "Alnilam",
    tone: "Firm",
    voiceType: "male",
    description:
      "Commanding, lower-pitched delivery for instructions and announcements.",
  },
  {
    id: "Schedar",
    tone: "Even",
    voiceType: "male",
    description:
      "Balanced, lower-pitched delivery for reading documentation and neutral scripts.",
  },
  {
    id: "Gacrux",
    tone: "Mature",
    voiceType: "female",
    description:
      "Professional and authoritative at a mid-range pitch for formal presentations.",
  },
  {
    id: "Pulcherrima",
    tone: "Forward",
    voiceType: "neutral",
    description:
      "Confident and direct at a mid-range pitch, suited to sales calls and short prompts.",
  },
  {
    id: "Achird",
    tone: "Friendly",
    voiceType: "male",
    description:
      "Warm, approachable, and lower-pitched, suited to casual walkthroughs and vlogs.",
  },
  {
    id: "Zubenelgenubi",
    tone: "Casual",
    voiceType: "male",
    description:
      "Conversational, laid-back delivery for startup updates and informal pitches.",
  },
  {
    id: "Vindemiatrix",
    tone: "Gentle",
    voiceType: "female",
    description:
      "A calming, mid-range voice for children’s stories and meditation.",
  },
  {
    id: "Sadachbia",
    tone: "Lively",
    voiceType: "male",
    description:
      "Animated, low-pitched delivery that suits daily roundups and podcasts.",
  },
  {
    id: "Sadaltager",
    tone: "Knowledgeable",
    voiceType: "male",
    description:
      "Steady, mid-range delivery for science explainers and in-depth topics.",
  },
  {
    id: "Sulafat",
    tone: "Warm",
    voiceType: "female",
    description:
      "Inviting and comforting at a mid-range pitch for welcome messages and onboarding.",
  },
] as const;

export type GeminiPresetVoice = (typeof presetVoices)[number]["id"];
export type FishPresetVoice = `fish:${string}`;
export type PresetVoice = GeminiPresetVoice | FishPresetVoice;
export const presetVoiceIds = presetVoices.map(({ id }) => id);
export const isFishPresetVoice = (
  id: PresetVoice | undefined,
): id is FishPresetVoice => id?.startsWith("fish:") ?? false;

export interface FishCatalogVoice {
  id: FishPresetVoice;
  name: string;
  languages: string[];
  cover: string;
  preview?: string;
  description?: string;
  voiceTypes?: VoiceType[];
  tags?: string[];
}
