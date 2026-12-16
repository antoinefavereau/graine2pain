import type { Project } from "@/types/Project";

import Image from "next/image";

import HeroIntro from "@/components/HeroIntro";
import LaptopFrame from "@/components/LaptopFrame";
import PhoneMockupGroup from "@/components/PhoneMockupGroup";
import Navbar from "@/components/Navbar";

interface ProjectHeroProps {
  project: Project;
}

export default function ProjectHero({ project }: ProjectHeroProps) {
  const hero = project.heroMedia?.[0];

  return (
    <section className="min-h-dvh flex flex-col justify-between pb-24 max-md:pb-[calc(9rem+env(safe-area-inset-bottom))] px-6 sm:px-8 md:px-12 relative overflow-hidden">
      {/* ── 3 images : téléphones en fond ── */}
      {hero?.blockType === "phoneMockups" && (
        <div className="absolute inset-y-24 top-40 inset-x-6 sm:inset-x-8 md:inset-x-12 -z-10">
          <PhoneMockupGroup
            images={[
              { image: hero.leftImage },
              { image: hero.centerImage },
              { image: hero.rightImage },
            ]}
            title={project.title}
            maxItems={3}
          />
        </div>
      )}

      {/* ── 1 image : mockup PC portable ── */}
      {hero?.blockType === "laptopMockup" && hero.image?.url && (
        <div className="absolute top-8 bottom-[calc(14rem+env(safe-area-inset-bottom))] md:bottom-20 inset-x-6 sm:inset-x-8 md:inset-x-12 -z-10 flex items-center justify-center">
          <LaptopFrame
            src={hero.image.url}
            alt={project.title}
            priority
            variant="hero"
            className="w-full"
            style={{ maxWidth: "min(38rem, 52dvh, 68vw)" }}
          />
        </div>
      )}

      {/* ── 1 image : fond plein ── */}
      {hero?.blockType === "singleImage" && hero.image?.url && (
        <div className="absolute inset-y-24 top-40 inset-x-6 sm:inset-x-8 md:inset-x-12 -z-10">
          <Image
            src={hero.image.url}
            alt={project.title}
            fill
            className="object-contain"
          />
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-grey-black from-0% via-grey-black via-30% to-transparent to-70%" />

      <Navbar />

      {/* Content */}
      <div className="relative flex flex-col">
        {project.subTitle && (
          <p className="text-base sm:text-xl lg:text-2xl font-extralight tracking-[120%] uppercase text-secondary-light text-center mb-2 sm:mb-4">
            {project.subTitle}
          </p>
        )}
        <HeroIntro
          title={project.title}
          titleHighlight={project.titleHighlight}
        />
      </div>
    </section>
  );
}
