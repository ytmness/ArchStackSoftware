"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Dictionary } from "@/content/dictionaries/es";
import type { Locale } from "@/lib/i18n/config";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

type MarketingHeroProps = {
  locale: Locale;
  dict: Dictionary;
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1 + 0.2,
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export function MarketingHeroClean({ locale, dict }: MarketingHeroProps) {
  const reduce = useReducedMotion();
  const variants = reduce
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.3 } },
      }
    : fadeUp;

  return (
    <section className="relative flex w-full flex-col items-center justify-center border-b border-border bg-surface py-20 md:py-32">
      <Container className="max-w-4xl">
        <div className="text-center">
          <motion.div
            custom={0}
            variants={variants}
            initial="hidden"
            animate="visible"
            className="mb-5"
          >
            <p className="text-sm font-medium uppercase tracking-wider text-primary">
              {dict.hero.eyebrow}
            </p>
          </motion.div>

          <motion.h1
            custom={1}
            variants={variants}
            initial="hidden"
            animate="visible"
            className="font-serif text-5xl font-semibold leading-tight tracking-tight text-foreground sm:text-6xl md:text-7xl"
          >
            {dict.hero.title}
          </motion.h1>

          <motion.p
            custom={2}
            variants={variants}
            initial="hidden"
            animate="visible"
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl"
          >
            {dict.hero.subtitle}
          </motion.p>

          <motion.div
            custom={3}
            variants={variants}
            initial="hidden"
            animate="visible"
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Button asChild size="lg">
              <Link href={`/${locale}/contact`}>
                {dict.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a
                href="https://wa.me/528113161942"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                WhatsApp
              </a>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <a href="mailto:hola@archstacksoftware.com">
                <Mail className="h-4 w-4" aria-hidden />
                {locale === "es" ? "Escribir" : "Email"}
              </a>
            </Button>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
