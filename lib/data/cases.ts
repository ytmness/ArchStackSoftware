export type CaseStudy = {
  id: string;
  title: string;
  problem: string;
  result: string;
  stack: string[];
  metric: string;
  gradient: string;
};

export const caseStudies: CaseStudy[] = [
  {
    id: "somnus",
    title: "Somnus — boletería y control de accesos",
    problem:
      "Sistema de venta de boletos y control de accesos para eventos que requería QR seguros, validación en tiempo real y panel de operaciones.",
    result:
      "Plataforma completa de boletería con códigos QR únicos, validación offline-first y dashboard de operaciones en tiempo real.",
    stack: ["Next.js", "Prisma", "PostgreSQL", "Stripe", "Supabase"],
    metric: "Sistema completo de boletería",
    gradient: "from-green-500/20 via-green-600/10 to-transparent",
  },
  {
    id: "concretos-estampados",
    title: "Concretos Estampados — presencia y catálogo",
    problem:
      "Negocio local en Monterrey sin presencia digital efectiva ni catálogo accesible para clientes.",
    result:
      "Sitio optimizado con catálogo visual, sin CMS pesado, enfocado en velocidad y conversión local.",
    stack: ["HTML/CSS/JS", "Tailwind", "Supabase"],
    metric: "Presencia digital local",
    gradient: "from-violet-500/20 via-indigo-600/10 to-transparent",
  },
  {
    id: "thrive-formative",
    title: "Thrive Formative — clínica digital",
    problem:
      "Clínica que necesitaba sistema de citas, gestión de pacientes y flujos de onboarding digitales.",
    result:
      "Plataforma de gestión clínica con reserva de citas, historiales y experiencia visual moderna.",
    stack: ["Next.js", "Supabase", "Three.js", "Framer Motion"],
    metric: "Plataforma clínica completa",
    gradient: "from-emerald-500/20 via-teal-600/10 to-transparent",
  },
];
