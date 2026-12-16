import type { Metadata } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactExperience from "@/components/contact/ContactExperience";
import type { Media } from "@/payload-types";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const DEFAULT_EMAIL = "cheveche.d.athena05@gmail.com";
const DEFAULT_LINKEDIN = "https://www.linkedin.com/in/athena-moreau";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  const title = t("title");
  const fullTitle = `${title} - ${SITE_NAME}`;
  const description = t("description");

  return {
    title,
    description,
    alternates: {
      canonical: "/contact",
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `${SITE_URL}/contact`,
    },
    twitter: {
      title: fullTitle,
      description,
    },
  };
}

export default async function ContactPage() {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("Contact"),
  ]);

  let email = DEFAULT_EMAIL;
  let linkedinUrl = DEFAULT_LINKEDIN;
  let available = true;
  let availabilityLabel: string | null = null;
  let cvUrl: string | null = null;
  let cvFilename: string | null = null;

  try {
    const payload = await getPayload({ config });
    const contactData = await payload.findGlobal({
      slug: "contact",
      locale: locale as "fr" | "en",
      depth: 1,
    });

    if (contactData) {
      email = contactData.email || DEFAULT_EMAIL;
      linkedinUrl = contactData.linkedinUrl || DEFAULT_LINKEDIN;
      available = contactData.available ?? true;
      availabilityLabel = contactData.availabilityLabel ?? null;

      if (contactData.cv && typeof contactData.cv === "object") {
        const cvMedia = contactData.cv as Media;
        cvUrl = cvMedia.url ?? null;
        cvFilename = cvMedia.filename ?? null;
      }
    }
  } catch (error) {
    console.error("[payload] Failed to load contact global", error);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `${t("title")} - ${SITE_NAME}`,
    description: t("description"),
    url: `${SITE_URL}/contact`,
    inLanguage: locale,
    mainEntity: {
      "@id": `${SITE_URL}/#person`,
    },
  };

  return (
    <div className="flex flex-col min-h-dvh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <ContactExperience
          email={email}
          linkedinUrl={linkedinUrl}
          available={available}
          availabilityLabel={availabilityLabel}
          cvUrl={cvUrl}
          cvFilename={cvFilename}
        />
      </main>
      <Footer />
    </div>
  );
}
