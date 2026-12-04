import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://jdtox.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/privacidad", "/terminos"].map((p) => ({ url: `${SITE}${p}`, changeFrequency: "monthly", priority: p ? 0.3 : 1 }));
}
