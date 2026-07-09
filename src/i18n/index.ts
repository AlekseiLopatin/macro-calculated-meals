import { LocaleCode } from "./locales";
import { Dictionary } from "./types";
import en from "./dictionaries/en";
import th from "./dictionaries/th";
import zh from "./dictionaries/zh";
import ja from "./dictionaries/ja";
import ru from "./dictionaries/ru";
import uk from "./dictionaries/uk";
import fa from "./dictionaries/fa";
import fil from "./dictionaries/fil";
import af from "./dictionaries/af";

export const dictionaries: Record<LocaleCode, Dictionary> = {
  en,
  th,
  zh,
  ja,
  ru,
  uk,
  fa,
  fil,
  af,
};

export * from "./locales";
export * from "./types";
