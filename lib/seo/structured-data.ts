import type { Organization, WithContext } from "schema-dts";

export function getOrganizationSchema(): WithContext<Organization> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://archstacksoftware.com";
  
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "ArchStack Software",
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    description:
      "Arquitectura digital para empresas que escalan. Diseñamos y construimos sistemas digitales completos.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Monterrey",
      addressRegion: "Nuevo León",
      addressCountry: "MX",
    },
    areaServed: ["MX", "US"],
    knowsAbout: [
      "Software Architecture",
      "Web Development",
      "Mobile Development",
      "Cloud Infrastructure",
      "API Development",
      "AI Integration",
    ],
    sameAs: [],
  };
}

export function getProfessionalServiceSchema() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://archstacksoftware.com";
  
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#service`,
    name: "ArchStack Software",
    url: siteUrl,
    description:
      "Servicios de ingeniería de software: desarrollo de plataformas web, aplicaciones móviles, infraestructura cloud, integración de IA y asesoría técnica.",
    provider: {
      "@id": `${siteUrl}/#organization`,
    },
    areaServed: {
      "@type": "Country",
      name: "Mexico",
    },
    serviceType: [
      "Software Development",
      "Web Application Development",
      "Mobile Application Development",
      "Cloud Infrastructure",
      "Technical Consulting",
    ],
  };
}
