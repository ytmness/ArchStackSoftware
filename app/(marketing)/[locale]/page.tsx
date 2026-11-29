import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getPublishedProjects } from "@/lib/supabase/queries/projects";
import { MarketingHeroClean } from "@/components/marketing/hero-section-clean";
import { TrustStripSection } from "@/components/marketing/trust-strip-section";
import { DeferredHomeSections } from "@/components/marketing/deferred-home-sections";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 60;

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) notFound();
  const dict = await getDictionary(raw);
  const projects = await getPublishedProjects(raw);

  return (
    <>
      <MarketingHeroClean locale={raw} dict={dict} />

      <DeferredHomeSections locale={raw} dict={dict} projects={projects} />

      <section className="border-t border-border bg-surface-2 py-16 md:py-20">
        <Container>
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-serif text-3xl font-semibold md:text-4xl">
                {dict.contact.title}
              </h2>
              <p className="mx-auto mt-4 text-muted-foreground">
                {dict.contact.description}
              </p>
              <Button asChild size="lg" className="mt-8">
                <Link href={`/${raw}/contact`}>{dict.nav.cta}</Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
