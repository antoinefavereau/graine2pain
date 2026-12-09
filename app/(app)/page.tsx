import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import BackgroundGlow from "@/components/BackgroundGlow";
import Footer from "@/components/Footer";
import About from "@/components/about/About";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  const fullTitle = `${SITE_NAME} - Product Designer UX/UI`;
  const description = t("description");

  return {
    title: {
      absolute: fullTitle,
    },
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: fullTitle,
      description,
      url: SITE_URL,
    },
    twitter: {
      title: fullTitle,
      description,
    },
  };
}

export default async function AboutPage() {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("About"),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: SITE_NAME,
        url: SITE_URL,
        jobTitle: "Product Designer UX/UI",
        description: t("description"),
        email: "mailto:cheveche.d.athena05@gmail.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Paris",
          addressCountry: "FR",
        },
        sameAs: ["https://www.linkedin.com/in/ath%C3%A9na-moreau-80a397239"],
        knowsAbout: [
          "UX Design",
          "UI Design",
          "Product Design",
          "Design Systems",
          "UX Research",
          "Figma",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: locale,
        author: {
          "@id": `${SITE_URL}/#person`,
        },
      },
    ],
  };

  return (
    <BackgroundGlow
      scrub
      position="bottom"
      sectionColors={["none", "primary", "secondary"]}
      className="flex flex-col justify-between overflow-x-clip"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="w-full">
        <About />
      </main>

      <Footer />
    </BackgroundGlow>
  );
}
