"use client";

import { forwardRef, HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

export interface AboutSoftSkillsProps extends HTMLAttributes<HTMLElement> {}

const AboutSoftSkills = forwardRef<HTMLDivElement, AboutSoftSkillsProps>(
  function AboutSoftSkills({ className, ...props }, ref) {
    return (
      <section
        ref={ref}
        className={twMerge(
          "relative h-[300dvh] w-full z-20 pointer-events-none",
          className,
        )}
        {...props}
      >
        <div className="sticky top-0 h-dvh w-full flex flex-col items-start pt-40 sm:pt-44 md:pt-52 lg:pt-60 px-6 sm:px-10 lg:px-14 overflow-hidden">
          {/* Carrousel Soft Skills (étape suivante) */}
        </div>
      </section>
    );
  },
);

export default AboutSoftSkills;
