import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getTranslations } from "next-intl/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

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
    // Temporaire tant que la page reste un écran d'attente
    robots: {
      index: false,
      follow: true,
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

export default async function Contact() {
  const t = await getTranslations("Contact");

  return (
    <div className="flex flex-col min-h-dvh gap-5">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center gap-5 text-center">
        <h1 className="text-7xl font-bold">{t("title")}</h1>
        <p className="text-2xl font-light">{t("soon")}</p>
      </main>
      <Footer />
    </div>
  );
}
