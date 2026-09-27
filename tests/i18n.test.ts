import { describe, expect, test } from "vitest";
import { getContent, getLanguage, languages, languageSwitchUrl, localizedPath, navigation } from "../src/lib/i18n";
import { getAllPapers } from "../src/lib/papers";

describe("localized routes and content", () => {
  test("preserves the project, query, and anchor when switching languages", () => {
    expect(languageSwitchUrl("https://zhes2hen.github.io/en/projects/effective-learning-rate/?view=all#education", "zh-TW"))
      .toBe("/zh-TW/projects/effective-learning-rate/?view=all#education");
    expect(languageSwitchUrl("https://zhes2hen.github.io/zh-CN/#publications", "en")).toBe("/en/#publications");
    expect(localizedPath("zh-CN", "/en/")).toBe("/zh-CN/");
    expect(localizedPath("en", "/projects/")).toBe("/en/projects/");
    expect(getLanguage("/zh-TW/projects/")).toBe("zh-TW");
    expect(getLanguage("/")).toBe("en");
  });
  test("links Publication to the localized home without an About navigation item", () => {
    for (const language of languages) {
      expect(navigation(language).map((link) => link.href)).toEqual([
        `/${language}/#publications`, `/${language}/projects/`,
      ]);
    }
  });
  test("provides complete independent copy and keeps the Chinese name in simplified characters", () => {
    const keys = (object: object, prefix = ""): string[] => Object.entries(object).flatMap(([key,value]) =>
      value && typeof value === "object" && !Array.isArray(value) ? keys(value, prefix + key + ".") : [prefix + key]);
    for (const language of languages) expect(keys(getContent(language))).toEqual(keys(getContent("en")));
    expect(getContent("en").name).toBe("Ruiheng Zheng (郑睿恒)");
    expect(getContent("zh-CN").name).toBe("郑睿恒 (Ruiheng Zheng)");
    expect(getContent("zh-TW").name).toBe("郑睿恒 (Ruiheng Zheng)");
    expect(getContent("zh-TW").hero.research).not.toBe(getContent("zh-CN").hero.research);
  });
  test("marks only the ELR equal-contribution authors and retains complete English abstracts", () => {
    const papers = getAllPapers();
    expect(papers).toHaveLength(2);
    expect(papers[0].randomizedAuthors).toEqual(["Zihan Liu", "Ruiheng Zheng"]);
    expect(papers[1].randomizedAuthors).toEqual([]);
    expect(papers[1].authors).toEqual(["Binghui Li","Zilin Wang","Fengling Chen","Shiyang Zhao","Ruiheng Zheng","Lei Wu"]);
    for (const paper of papers) {
      expect(paper.abstract!.split(/\s+/).length).toBeGreaterThan(140);
      expect(paper.url).toMatch(/^https:\/\/arxiv\.org\/abs\//);
      expect(paper.category).toBe("Publication");
    }
  });
});
