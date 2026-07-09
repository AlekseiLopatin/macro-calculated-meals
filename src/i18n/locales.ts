export type LocaleCode = "en" | "th" | "zh" | "ja" | "ru" | "uk" | "fa" | "fil" | "af";

export interface LocaleMeta {
  code: LocaleCode;
  label: string;
  flag: string;
  rtl?: boolean;
}

export const LOCALES: LocaleMeta[] = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "th", label: "ไทย", flag: "🇹🇭" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "uk", label: "Українська", flag: "🇺🇦" },
  { code: "fa", label: "فارسی", flag: "🇮🇷", rtl: true },
  { code: "fil", label: "Filipino", flag: "🇵🇭" },
  { code: "af", label: "Afrikaans", flag: "🇿🇦" },
];

export const DEFAULT_LOCALE: LocaleCode = "en";
