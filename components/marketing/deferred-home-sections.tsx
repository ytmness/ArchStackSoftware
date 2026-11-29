"use client";

import dynamic from "next/dynamic";
import type { Dictionary } from "@/content/dictionaries/es";
import type { Locale } from "@/lib/i18n/config";
import type { PublicProject } from "@/lib/supabase/queries/projects";
import { LazySection } from "@/components/marketing/lazy-section";

const FeaturedProjects = dynamic(
  () =>
    import("@/components/marketing/featured-projects").then(
      (m) => m.FeaturedProjects,
    ),
  { ssr: false },
);

const ServicesOverview = dynamic(
  () =>
    import("@/components/marketing/services-overview").then(
      (m) => m.ServicesOverview,
    ),
  { ssr: false },
);

const ProcessOverview = dynamic(
  () =>
    import("@/components/marketing/process-overview").then(
      (m) => m.ProcessOverview,
    ),
  { ssr: false },
);

type DeferredHomeSectionsProps = {
  locale: Locale;
  dict: Dictionary;
  projects: PublicProject[];
};

export function DeferredHomeSections({
  locale,
  dict,
  projects,
}: DeferredHomeSectionsProps) {
  return (
    <>
      <LazySection placeholderClassName="min-h-[400px]">
        <FeaturedProjects locale={locale} dict={dict} projects={projects} />
      </LazySection>
      <LazySection placeholderClassName="min-h-[500px]">
        <ServicesOverview locale={locale} dict={dict} />
      </LazySection>
      <LazySection placeholderClassName="min-h-[400px]">
        <ProcessOverview locale={locale} dict={dict} />
      </LazySection>
    </>
  );
}
