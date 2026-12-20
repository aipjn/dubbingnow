import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/catalog";

const isStaging =
  process.env.APP_ENV === "staging" ||
  /staging\./i.test(process.env.NEXT_PUBLIC_SITE_URL || "");

export default function robots(): MetadataRoute.Robots {
  if (isStaging) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/billing/",
        "/login",
        "/register",
        "/account",
        "/admin",
        "/auth/",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
