import { defineSiteConfig } from "./src/config/site";
import en from "./src/data/locales/en.json";
import { profile } from "./src/data/profile";

export const siteConfig = defineSiteConfig({
  author: "Ruiheng Zheng",
  title: en.siteTitle,
  siteUrl: "https://zhes2hen.github.io",
  language: "en",
  locale: "en_US",
  description: en.description,
  keywords: ["Ruiheng Zheng", "郑睿恒", "pretraining optimization", "scaling laws", "optimizer design"],
  hero: {
    headline: en.hero.motto,
    subheadline: en.hero.research,
    profileImage: "/profile.jpg",
    profileAlt: en.hero.avatarAlt,
    profileImageWidth: 360,
    profileImageHeight: 360,
  },
  affiliations: [{
    role: en.hero.role, department: en.hero.school,
    institution: en.hero.university, url: profile.schoolUrl,
  }],
  researchInterests: en.hero.interests,
  socialLinks: [
    { label: "Email", href: `mailto:${profile.email}`, icon: "i-mdi:email-outline" },
    { label: "GitHub", href: profile.github, icon: "i-mdi:github" },
  ],
  navLinks: [
    { label: "Publication", href: "/en/#publications" },
    { label: "Projects", href: "/en/projects/" },
  ],
  footer: { showProfileLinks: false, showAuthor: true },
  homeBlocks: { posts: { enabled: false } },
});
export default siteConfig;
