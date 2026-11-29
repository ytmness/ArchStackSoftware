import Link from "next/link";
import { ArrowRight, Image as ImageIcon } from "lucide-react";
import type { PublicProject } from "@/lib/supabase/queries/projects";
import type { Dictionary } from "@/content/dictionaries/es";
import type { Locale } from "@/lib/i18n/config";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";

export function FeaturedProjects({
  locale,
  dict,
  projects,
}: {
  locale: Locale;
  dict: Dictionary;
  projects: PublicProject[];
}) {
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const items = featured.length ? featured : projects.slice(0, 3);

  return (
    <section className="border-t border-border py-20 md:py-28">
      <Container>
        <Reveal>
          <div className="mb-12 flex items-end justify-between">
            <div>
              <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">
                {dict.projects.eyebrow}
              </p>
              <h2 className="font-serif text-3xl font-semibold md:text-4xl">
                {dict.projects.title}
              </h2>
            </div>
            <Link
              href={`/${locale}/projects`}
              className="hidden text-sm text-primary hover:text-accent-2 md:flex md:items-center md:gap-1"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-8 md:grid-cols-3">
          {items.map((project, i) => (
            <Reveal key={project.id} delay={i * 0.08}>
              <Link
                href={`/${locale}/projects/${project.slug}`}
                className="group block"
              >
                <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl border border-border bg-surface-2">
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                    <ImageIcon className="h-12 w-12" strokeWidth={1.5} />
                  </div>
                  <div className="sr-only">
                    Placeholder: screenshot real de {project.title} necesaria
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-primary">
                    {project.metrics.primary}
                  </p>
                  <h3 className="mt-2 font-semibold group-hover:text-primary">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {project.excerpt}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <Badge key={tech} className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <div className="mt-10 text-center md:hidden">
            <Link
              href={`/${locale}/projects`}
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
