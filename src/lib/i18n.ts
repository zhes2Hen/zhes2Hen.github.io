import en from "../data/locales/en.json";
import zhCN from "../data/locales/zh-CN.json";
import zhTW from "../data/locales/zh-TW.json";

export const languages = ["en", "zh-CN", "zh-TW"] as const;
export type Language = typeof languages[number];
export type Content = typeof en;
export const languageNames: Record<Language, string> = { en: "English", "zh-CN": "简体中文", "zh-TW": "繁體中文" };
export const locales: Record<Language, string> = { en: "en_US", "zh-CN": "zh_CN", "zh-TW": "zh_TW" };
const content: Record<Language, Content> = { en, "zh-CN": zhCN, "zh-TW": zhTW };

export function getLanguage(path: string): Language {
  const segment = path.split("/")[1];
  return languages.find((language) => language === segment) ?? "en";
}
export function getContent(language: Language): Content { return content[language]; }
export function localizedPath(language: Language, path = "/"): string {
  const suffix = path.replace(/^\/(en|zh-CN|zh-TW)(?=\/|$|[?#])/, "") || "/";
  return `/${language}${suffix.startsWith("/") ? suffix : "/" + suffix}`;
}
export function languageSwitchUrl(currentUrl: string, language: Language): string {
  const url = new URL(currentUrl);
  return localizedPath(language, url.pathname) + url.search + url.hash;
}
export function navigation(language: Language) {
  const copy = getContent(language);
  return [
    { label: copy.nav.publications, href: `/${language}/#publications` },
    { label: copy.nav.projects, href: `/${language}/projects/` },
  ];
}
export function projectTitle(id: string, fallback: string, language: Language): string {
  const titles: Record<string, string> = getContent(language).projects.titles;
  return titles[id] ?? fallback;
}
