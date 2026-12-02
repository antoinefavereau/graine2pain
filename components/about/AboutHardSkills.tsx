"use client";

import { forwardRef, HTMLAttributes, useCallback, useRef } from "react";
import { twMerge } from "tailwind-merge";
import { useTranslations } from "next-intl";

import FigmaEditCard from "@/components/FigmaEditCard";
import ScrollTypewriter from "@/components/ScrollTypewriter";

export interface AboutHardSkillsProps extends HTMLAttributes<HTMLElement> {}

const AboutHardSkills = forwardRef<HTMLDivElement, AboutHardSkillsProps>(
  function AboutHardSkills({ className, ...props }, ref) {
    const t = useTranslations("About");
    const trackRef = useRef<HTMLDivElement>(null);

    const setSectionRef = useCallback(
      (node: HTMLDivElement | null) => {
        trackRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    return (
      <section
        ref={setSectionRef}
        className={twMerge(
          "relative h-[300dvh] w-full z-20 pointer-events-none",
          className,
        )}
        {...props}
      >
        <div className="sticky top-0 h-dvh w-full flex flex-col items-start gap-2 md:gap-4 pt-12 sm:pt-14 md:pt-16 px-6 sm:px-10 lg:px-14 overflow-hidden">
          <FigmaEditCard
            color="primary"
            className="px-3"
            showBorder
            showCorners
          >
            <ScrollTypewriter
              as="h2"
              triggerRef={trackRef}
              start="top 80%"
              end="top 30%"
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight"
            >
              {t("skillsTitle")}
            </ScrollTypewriter>
          </FigmaEditCard>
          <p className="text-sm sm:text-lg md:text-xl text-primary-base">
            {t("skillsSubtitle")}
          </p>
          {/* Future scrubbed hard-skills blocks */}
        </div>
      </section>
    );
  },
);

export default AboutHardSkills;
