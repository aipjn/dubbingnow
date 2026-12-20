import { languages } from "./catalog";

export const videoTranslationLanguages = [
  ...languages.filter(({ code }) => code !== "es" && code !== "pt"),
  { code: "es-ES", name: "Spanish (Spain)" },
  { code: "es-MX", name: "Spanish (Mexico)" },
  { code: "pt-BR", name: "Portuguese (Brazil)" },
  { code: "pt-PT", name: "Portuguese (Portugal)" },
  { code: "cs", name: "Czech" },
  { code: "da", name: "Danish" },
  { code: "fil", name: "Filipino" },
  { code: "fi", name: "Finnish" },
  { code: "el", name: "Greek" },
  { code: "hu", name: "Hungarian" },
  { code: "id", name: "Indonesian" },
  { code: "ms", name: "Malay" },
  { code: "no", name: "Norwegian" },
  { code: "pl", name: "Polish" },
  { code: "ro", name: "Romanian" },
  { code: "ru", name: "Russian" },
  { code: "sv", name: "Swedish" },
  { code: "th", name: "Thai" },
  { code: "tr", name: "Turkish" },
  { code: "vi", name: "Vietnamese" },
].sort((first, second) => first.name.localeCompare(second.name, "en"));

export function videoTranslationTarget(code: string) {
  if (code === "es") return "es-ES";
  if (code === "pt") return "pt-BR";
  return code;
}
