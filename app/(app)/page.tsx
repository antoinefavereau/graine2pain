import { getTranslations } from "next-intl/server";
import BackgroundGlow from "@/components/BackgroundGlow";
import Footer from "@/components/Footer";
import About from "@/components/about/About";

export async function generateMetadata() {
  const t = await getTranslations("About");
  return {
    title: `${t("title")} - Athéna Moreau`,
    description: t("description"),
  };
}

export default async function AboutPage() {
  return (
    <BackgroundGlow
      scrub
      position="bottom"
      sectionColors={["none", "primary", "secondary"]}
      className="flex flex-col justify-between overflow-x-clip"
    >
      <main className="w-full">
        <About />
      </main>

      <Footer />
    </BackgroundGlow>
  );
}
