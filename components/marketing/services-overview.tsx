"use client";

import Link from "next/link";
import type { Dictionary } from "@/content/dictionaries/es";
import type { Locale } from "@/lib/i18n/config";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";
import { ArrowRight } from "lucide-react";

type ServicesOverviewProps = {
  locale: Locale;
  dict: Dictionary;
};

export function ServicesOverview({ locale, dict }: ServicesOverviewProps) {
  const services = dict.services.list.slice(0, 6);

  return (
    <section className="border-t border-border py-20 md:py-28">
      <Container>
        <Reveal>
          <div className="mb-12 flex items-end justify-between">
            <div>
              <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">
                {dict.services.eyebrow}
              </p>
              <h2 className="font-serif text-3xl font-semibold md:text-4xl">
                {dict.services.title}
              </h2>
            </div>
            <Link
              href={`/${locale}/services`}
              className="hidden text-sm text-primary hover:text-accent-2 md:flex md:items-center md:gap-1"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.title} delay={0.05 * i}>
              <div className="group rounded-2xl border border-border bg-surface p-6 transition-all hover:border-primary/40 hover:shadow-soft">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {service.icon && <span className="text-xl">{service.icon}</span>}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{service.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <div className="mt-10 text-center md:hidden">
            <Link
              href={`/${locale}/services`}
              className="inline-flex items-center gap-1 text-sm text-primary hover:text-accent-2"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
