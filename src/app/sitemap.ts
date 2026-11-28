import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE = "https://abraaoalves.github.io";

// One logical page → one entry per locale, cross-linked with hreflang so Google
// indexes both languages. `x-default` points at the canonical (English) URL.
const PAGES: { path: string; changeFrequency: "monthly" | "weekly" | "yearly"; priority: number }[] = [
  // v1 publishes only the home card; about/lab/work live in private
  // `_about`/`_lab`/`_work` folders until they return.
  { path: "", changeFrequency: "monthly", priority: 1 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PAGES.flatMap(({ path, changeFrequency, priority }) => {
    const languages = {
      en: `${BASE}/en${path}`,
      pt: `${BASE}/pt${path}`,
      "x-default": `${BASE}/en${path}`,
    };
    return (["en", "pt"] as const).map((lang) => ({
      url: `${BASE}/${lang}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
