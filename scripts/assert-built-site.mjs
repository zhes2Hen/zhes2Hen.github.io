import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL("../dist/", import.meta.url));
const source = join(dirname(dist), "src");
const languages = ["en", "zh-CN", "zh-TW"];
const read = (path) => readFile(join(dist, path), "utf8");
const main = (html) => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
const decode = (text) => text.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#(?:39|x27);/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n));
const plain = (html) => decode(html.replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
const bib = await readFile(join(source, "data/publications.bib"), "utf8");
const paperCount = [...bib.matchAll(/^@(?!comment|string|preamble)\w+\{/gim)].length;
const hasRandomGroup = /randomized\s*=/.test(bib);
const exists = async (path) => { try { await access(path); return true; } catch { return false; } };

const root = await read("index.html");
assert.match(root, /http-equiv="refresh" content="0;url=\/en\/"/);
assert.match(root, /window.location.replace/);
for (const removed of ["about", "researches", "projects", "posts", "teaching"]) {
  assert.equal(await exists(join(dist, removed, "index.html")), false, "Obsolete standalone route: " + removed);
}

let englishAbstracts;
for (const language of languages) {
  const copy = JSON.parse(await readFile(join(source, "data/locales", language + ".json"), "utf8"));
  const html = await read(language + "/index.html");
  const content = main(html);
  const visible = plain(content);
  assert.match(html, new RegExp('<html lang="' + language + '"'));
  assert.ok(visible.includes(copy.name), "Localized full name missing");
  const sectionOrder = [...content.matchAll(/<section id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(sectionOrder, ["profile", "education", "internship", "publications", "projects"]);
  assert.ok(!html.includes('href="/' + language + '/#about"'));
  assert.doesNotMatch(content, /id="about-heading"/);
  assert.ok(html.includes('href="/' + language + '/#publications"'));
  assert.ok(html.includes('href="/' + language + '/projects/"'));
  assert.ok(html.includes("data-language-switch"));
  assert.ok(html.includes('href="mailto:ruihengzheng@stu.pku.edu.cn"'));
  assert.ok(visible.includes(copy.hero.age) && visible.includes(copy.hero.gender) && visible.includes(copy.hero.role));
  assert.ok(visible.includes(copy.hero.motto));
  assert.ok(visible.includes(copy.about.phdPeriod));
  assert.ok(visible.includes(copy.about.award));
  const hero = content.match(/<section id="profile"[\s\S]*?<\/section>/)?.[0] ?? "";
  const internship = content.match(/<section id="internship"[\s\S]*?<\/section>/)?.[0] ?? "";
  const internshipUrl = "https://www.ant-ling.com/" + (language === "en" ? "en/" : "");
  assert.ok(hero.includes(copy.about.internOrg) && hero.includes('href="' + internshipUrl + '"'));
  assert.ok(internship.includes('href="' + internshipUrl + '"') && internship.includes(copy.about.internDescription));
  assert.match(internship, /data-internship class="surface-card/);
  assert.ok(hero.includes(copy.hero.availability));
  assert.doesNotMatch(content, /Information and Computing Science|Working Paper|data-citation|arxiv\.org\/pdf\//);
  assert.equal([...content.matchAll(/data-paper-id=/g)].length, paperCount);
  assert.equal(content.includes("data-empty-publications"), paperCount === 0);
  if (hasRandomGroup) {
    assert.equal([...content.matchAll(/aria-label="Equal contribution; randomly ordered"/g)].length, 2);
    const paper = content.match(/<article lang="en" data-paper-id="[^"]+"[\s\S]*?<\/article>/)?.[0] ?? "";
    assert.ok(paper.indexOf("data-paper-authors") < paper.indexOf("data-random-order-note"));
    assert.ok(paper.indexOf("data-random-order-note") < paper.indexOf("data-paper-venue"));
    assert.ok(paper.includes("arXiv preprint"));
    assert.ok(!paper.includes("scholarly-pill"));
  }
  const abstracts = [...content.matchAll(/<p data-paper-abstract[^>]*>([\s\S]*?)<\/p>/g)].map((match) => plain(match[1]));
  if (language === "en") englishAbstracts = abstracts;
  else assert.deepEqual(abstracts, englishAbstracts, "Paper abstracts must remain English in every language");
  if (language === "zh-TW") {
    assert.ok(visible.includes("郑睿恒"));
    assert.ok(!visible.includes("鄭睿恆"));
  }
  for (const institution of ["https://math.pku.edu.cn/","https://www.pku.edu.cn/","https://leiwu0.github.io/",internshipUrl]) assert.ok(content.includes('href="' + institution + '"'));
}

const pages = (await readdir(dist, { recursive:true })).filter((file) => file.endsWith(".html") && file !== "index.html");
for (const file of pages) {
  const html = await read(file);
  const route = "/" + file.replaceAll("\\","/").replace(/index\.html$/, "");
  const language = route.split("/")[1];
  assert.ok(languages.includes(language), "Page is missing its language prefix: " + route);
  assert.equal([...html.matchAll(/<title>/g)].length, 1);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).pathname, route);
  assert.ok(html.includes('"inLanguage":"' + language + '"'));
  for (const target of languages) {
    const alternate = "/" + [target, ...route.split("/").slice(2)].join("/");
    assert.ok(html.includes('hreflang="' + target + '"'));
    assert.ok(await exists(join(dist, alternate, "index.html")), "Missing translated counterpart: " + alternate);
  }
  assert.ok(html.includes('href="/favicon.svg"'));
  assert.doesNotMatch(main(html), /Mira Latticewell|example\.com|data-citation-trigger|arxiv\.org\/pdf\//);
  for (const [, rawHref] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    const href = decode(rawHref);
    if (!href.startsWith("/") && !href.startsWith("#")) continue;
    const url = new URL(href, "https://local.test" + route);
    const target = join(dist, url.pathname, "index.html");
    assert.ok(await exists(target), "Broken local link: " + route + " -> " + href);
    if (url.hash) {
      const targetHtml = await readFile(target, "utf8");
      assert.ok(targetHtml.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), "Missing anchor: " + href);
    }
  }
}
console.log("Passed: localized routes, anchors, metadata, language counterparts, profile, publication authors/abstracts, and internal links.");
