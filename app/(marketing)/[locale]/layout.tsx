import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildMetadata } from "@/lib/seo/metadata";
import { getOrganizationSchema, getProfessionalServiceSchema } from "@/lib/seo/structured-data";
import { MarketingHeader } from "@/components/marketing/header";
import { MarketingFooter } from "@/components/marketing/footer";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) return {};
  const dict = await getDictionary(raw);
  return buildMetadata({
    title: dict.meta.siteName,
    description: dict.meta.description,
    locale: raw,
  });
}

export default async function MarketingLayout({ children, params }: Props) {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = await getDictionary(locale);

  const organizationSchema = getOrganizationSchema();
  const serviceSchema = getProfessionalServiceSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema),
        }}
      />
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:block focus:rounded-xl focus:border focus:border-primary/30 focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        {locale === "es" ? "Saltar al contenido" : "Skip to content"}
      </a>
      <MarketingHeader locale={locale} dict={dict} />
      <main id="main-content" className="flex-1 pt-16">
        {children}
      </main>
      <MarketingFooter locale={locale} dict={dict} />
    </>
  );
}
