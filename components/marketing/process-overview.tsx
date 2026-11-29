"use client";

import Link from "next/link";
import type { Dictionary } from "@/content/dictionaries/es";
import type { Locale } from "@/lib/i18n/config";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";
import { ArrowRight } from "lucide-react";

type ProcessOverviewProps = {
  locale: Locale;
  dict: Dictionary;
};

export function ProcessOverview({ locale, dict }: ProcessOverviewProps) {
  const steps = dict.process.steps.slice(0, 5);

  return (
    <section className="border-t border-border bg-surface-2 py-20 md:py-28">
      <Container>
        <Reveal>
          <div className="mb-12">
            <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">
              {dict.process.eyebrow}
            </p>
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">
              {dict.process.title}
            </h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              {dict.process.description}
            </p>
          </div>
        </Reveal>

        <div className="grid gap-8 md:grid-cols-5">
          {steps.map((step, i) => (
            <Reveal key={step.phase} delay={0.05 * i}>
              <div className="relative">
                <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </div>
                <h3 className="mb-2 font-semibold">{step.phase}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <div className="mt-12 text-center">
            <Link
              href={`/${locale}/process`}
              className="inline-flex items-center gap-1 text-sm text-primary hover:text-accent-2"
            >
              {locale === "es" ? "Ver proceso completo" : "View full process"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
