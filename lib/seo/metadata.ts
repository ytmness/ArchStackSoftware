import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/config";

type PageMeta = {
  title: string;
  description: string;
  locale: Locale;
  path?: string;
  ogImage?: string;
};

export function buildMetadata({
  title,
  description,
  locale,
  path = "",
  ogImage,
}: PageMeta): Metadata {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://archstacksoftware.com";
  const url = `${siteUrl}/${locale}${path}`;
  const defaultOgImage = `${siteUrl}/og-image.png`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        "x-default": `${siteUrl}/es${path}`,
        es: `${siteUrl}/es${path}`,
        en: `${siteUrl}/en${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "ArchStack Software",
      locale: locale === "es" ? "es_ES" : "en_US",
      type: "website",
      images: [
        {
          url: ogImage || defaultOgImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage || defaultOgImage],
    },
  };
}
