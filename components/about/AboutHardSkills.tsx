"use client";

import { forwardRef, HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";
import { useTranslations } from "next-intl";

import FigmaEditCard from "@/components/FigmaEditCard";
import ScrollTypewriter from "@/components/ScrollTypewriter";

export interface AboutHardSkillsProps extends HTMLAttributes<HTMLElement> {}

const AboutHardSkills = forwardRef<HTMLDivElement, AboutHardSkillsProps>(
  function AboutHardSkills({ className, ...props }, ref) {
    const t = useTranslations("About");

    return (
      <section
        ref={ref}
        className={twMerge(
          "relative min-h-dvh w-full flex flex-col items-start gap-2 md:gap-4 pt-12 sm:pt-14 md:pt-16 px-6 sm:px-10 lg:px-14 z-20 pointer-events-none",
          className,
        )}
        {...props}
      >
        <FigmaEditCard color="primary" className="px-3" showBorder showCorners>
          <ScrollTypewriter
            as="h2"
            start="top 85%"
            end="top 25%"
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight"
          >
            {t("skillsTitle")}
          </ScrollTypewriter>
        </FigmaEditCard>
        <p className="text-sm sm:text-lg md:text-xl text-primary-base">
          {t("skillsSubtitle")}
        </p>
      </section>
    );
  },
);

export default AboutHardSkills;
