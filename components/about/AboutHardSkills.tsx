"use client";

import {
  CSSProperties,
  forwardRef,
  HTMLAttributes,
  useCallback,
  useRef,
} from "react";
import { twMerge } from "tailwind-merge";
import { useTranslations } from "next-intl";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Card from "@/components/Card";
import Icon from "@/components/Icon";
import { getScrollContainer } from "@/components/LenisProvider";
import type { IconType } from "react-icons";
import {
  SiFigma,
  SiJira,
  SiNotion,
  SiClaude,
  SiGooglegemini,
} from "react-icons/si";
import { TbBrandAdobe } from "react-icons/tb";
import { RiOpenaiFill } from "react-icons/ri";

gsap.registerPlugin(ScrollTrigger);

const PILL_CLASS =
  "inline-flex items-center rounded-full border border-grey-base/70 bg-grey-black/30 px-2.5 py-0.5 text-xs text-grey-lighter whitespace-nowrap";

const MOBILE_STACK_WRAPPER_CLASS =
  "max-md:col-start-1 max-md:row-start-1 max-md:min-w-0 opacity-0 md:will-change-transform pointer-events-auto";

const MOBILE_STACK_CARD_BOTTOM_PADDING_CLASS =
  "max-md:pb-[calc(6rem+env(safe-area-inset-bottom))]";

const GOOGLE_LETTERS = [
  { char: "G", color: "#4285F4" },
  { char: "o", color: "#EA4335" },
  { char: "o", color: "#FBBC05" },
  { char: "g", color: "#4285F4" },
  { char: "l", color: "#34A853" },
  { char: "e", color: "#EA4335" },
] as const;

interface SoftwareItem {
  name?: string;
  labelKey?: string;
  icon: IconType;
  badgeKey?: string;
}

interface SoftwareCategory {
  titleKey: string;
  items: SoftwareItem[];
}

interface MethodologyCategory {
  titleKey: string;
  items: string[];
}

const HARD_SKILLS_DATA: {
  software: SoftwareCategory[];
  methodologies: MethodologyCategory[];
  certifications: string[];
} = {
  software: [
    {
      titleKey: "hardSkills.creativity",
      items: [
        { name: "Figma", icon: SiFigma, badgeKey: "hardSkills.specialty" },
        { labelKey: "hardSkills.adobeSuite", icon: TbBrandAdobe },
      ],
    },
    {
      titleKey: "hardSkills.planning",
      items: [
        { name: "Jira", icon: SiJira },
        { name: "Notion", icon: SiNotion },
      ],
    },
    {
      titleKey: "hardSkills.ai",
      items: [
        { name: "Claude", icon: SiClaude },
        { name: "Gemini", icon: SiGooglegemini },
        { name: "Chat GPT", icon: RiOpenaiFill },
      ],
    },
  ],
  methodologies: [
    {
      titleKey: "hardSkills.discovery",
      items: [
        "hardSkills.uxResearch",
        "hardSkills.userTesting",
        "hardSkills.workshops",
      ],
    },
    {
      titleKey: "hardSkills.delivery",
      items: [
        "hardSkills.highFidelityUi",
        "hardSkills.interfaceSimplification",
        "hardSkills.advancedDesignSystems",
      ],
    },
    {
      titleKey: "hardSkills.bonus",
      items: ["hardSkills.frontendBasics"],
    },
  ],
  certifications: ["Introduction to LLM", "Introduction to Generative AI"],
};

export interface AboutHardSkillsProps extends HTMLAttributes<HTMLElement> {}

const AboutHardSkills = forwardRef<HTMLDivElement, AboutHardSkillsProps>(
  function AboutHardSkills({ className, ...props }, ref) {
    const t = useTranslations("About");
    const trackRef = useRef<HTMLDivElement>(null);
    const softwareBlockRef = useRef<HTMLDivElement>(null);
    const methodologiesBlockRef = useRef<HTMLDivElement>(null);
    const googleSkillsBlockRef = useRef<HTMLDivElement>(null);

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

    useGSAP(
      () => {
        const track = trackRef.current;
        const softwareBlock = softwareBlockRef.current;
        const methodologiesBlock = methodologiesBlockRef.current;
        const googleSkillsBlock = googleSkillsBlockRef.current;
        if (
          !track ||
          !softwareBlock ||
          !methodologiesBlock ||
          !googleSkillsBlock
        )
          return;

        const softwareSections = Array.from(
          softwareBlock.querySelectorAll<HTMLElement>(
            "[data-software-section]",
          ),
        );
        const methodologySections = Array.from(
          methodologiesBlock.querySelectorAll<HTMLElement>(
            "[data-methodology-section]",
          ),
        );

        const scroller = getScrollContainer();
        const createTimeline = () =>
          gsap.timeline({
            scrollTrigger: {
              trigger: track,
              scroller,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });

        const addSkeletonReveal = (
          tl: gsap.core.Timeline,
          el: HTMLElement,
          duration = 0.85,
        ) => {
          const proxy = { value: 1 };
          el.style.setProperty("--skeleton", "1");
          tl.fromTo(
            proxy,
            { value: 1 },
            {
              value: 0,
              duration,
              ease: "power1.inOut",
              immediateRender: false,
              onUpdate: () => {
                el.style.setProperty("--skeleton", String(proxy.value));
              },
            },
          );
        };

        const addSectionReveals = (
          tl: gsap.core.Timeline,
          sections: HTMLElement[],
        ) => {
          sections.forEach((section, index) => {
            addSkeletonReveal(tl, section);

            const nextSection = sections[index + 1];
            if (nextSection) {
              tl.fromTo(
                nextSection,
                { height: 0, opacity: 0 },
                {
                  height: "auto",
                  opacity: 1,
                  duration: 0.85,
                  ease: "power2.out",
                  immediateRender: false,
                },
                "<",
              );
            }
          });
        };

        const resetCollapsedSections = () => {
          gsap.set(
            [...softwareSections.slice(1), ...methodologySections.slice(1)],
            {
              height: 0,
              opacity: 0,
            },
          );
        };

        const mm = gsap.matchMedia();

        mm.add("(min-width: 768px)", () => {
          resetCollapsedSections();
          const tl = createTimeline();

          // 1. Bloc 1 entre avec son titre et la première section en skeleton
          tl.fromTo(
            softwareBlock,
            { x: -60, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.9, ease: "power2.out" },
          );

          // 2. Révélation de chaque section + expansion de la suivante en skeleton
          addSectionReveals(tl, softwareSections);

          // 3. Bloc 2 arrive pendant la révélation de la dernière section du Bloc 1
          tl.fromTo(
            methodologiesBlock,
            { x: 60, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.9, ease: "power2.out" },
            "<+=0.2",
          );

          // 4. Révélation séquentielle des sections du Bloc 2
          addSectionReveals(tl, methodologySections);

          // 5. Bloc 3 (Google Skills) arrive en skeleton pendant la dernière révélation
          tl.fromTo(
            googleSkillsBlock,
            { x: 60, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.85, ease: "power2.out" },
            "<+=0.2",
          );

          // 6. Révélation des tags Google Skills puis pause en fin de section
          addSkeletonReveal(tl, googleSkillsBlock, 0.8);
          tl.to({}, { duration: 0.6 });
        });

        mm.add("(max-width: 767.98px)", () => {
          const softwareTitle = softwareBlock.querySelector("h3");
          const methodologiesTitle = methodologiesBlock.querySelector("h3");
          const titles = [softwareTitle, methodologiesTitle].filter(
            (el): el is HTMLHeadingElement => el !== null,
          );

          gsap.set([...softwareSections, ...methodologySections], {
            height: "auto",
            opacity: 1,
          });
          if (titles.length > 0) {
            gsap.set(titles, { opacity: 1 });
          }
          [
            ...softwareSections,
            ...methodologySections,
            googleSkillsBlock,
          ].forEach((el) => {
            el.style.setProperty("--skeleton", "0");
          });
          gsap.set([softwareBlock, methodologiesBlock, googleSkillsBlock], {
            x: 0,
            y: "100dvh",
            opacity: 1,
          });

          const tl = createTimeline();

          // 1. Bloc 1 glisse directement à sa place définitive
          tl.to(softwareBlock, {
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "power2.out",
          });

          // 2. Bloc 2 arrive par-dessus à sa place définitive en laissant le titre du Bloc 1 visible
          tl.to(
            methodologiesBlock,
            {
              x: 0,
              y: 0,
              duration: 0.9,
              ease: "power2.out",
            },
            "+=0.5",
          ).to(
            softwareSections,
            {
              opacity: 0,
              duration: 0.5,
              ease: "power1.out",
            },
            "<",
          );
          if (softwareTitle) {
            tl.to(
              softwareTitle,
              {
                opacity: 0.65,
                duration: 0.9,
                ease: "power2.out",
              },
              "<",
            );
          }

          // 3. Bloc 3 arrive au premier plan à sa place définitive en laissant les titres des Blocs 1 et 2 visibles
          tl.to(
            googleSkillsBlock,
            {
              x: 0,
              y: 0,
              duration: 0.85,
              ease: "power2.out",
            },
            "+=0.5",
          ).to(
            methodologySections,
            {
              opacity: 0,
              duration: 0.5,
              ease: "power1.out",
            },
            "<",
          );
          if (softwareTitle) {
            tl.to(
              softwareTitle,
              {
                opacity: 0.45,
                duration: 0.85,
                ease: "power2.out",
              },
              "<",
            );
          }
          if (methodologiesTitle) {
            tl.to(
              methodologiesTitle,
              {
                opacity: 0.65,
                duration: 0.85,
                ease: "power2.out",
              },
              "<",
            );
          }

          tl.to({}, { duration: 0.7 });
        });

        return () => {
          mm.revert();
        };
      },
      { scope: trackRef },
    );

    return (
      <section
        ref={setSectionRef}
        className={twMerge(
          "relative h-[400dvh] w-full z-20 pointer-events-none",
          className,
        )}
        {...props}
      >
        <div className="sticky top-0 h-dvh w-full max-md:grid max-md:grid-cols-1 max-md:content-end max-md:pt-36 md:flex md:flex-col md:items-start md:pt-52 lg:pt-60 md:px-10 lg:px-14 overflow-clip">
          {/* Bloc 1 : Logiciels principaux (Gauche) */}
          <Card
            ref={softwareBlockRef}
            wrapperClassName={twMerge(
              MOBILE_STACK_WRAPPER_CLASS,
              "max-md:z-10 max-md:mt-0 w-full md:max-w-[270px] lg:max-w-[290px]",
            )}
            className={twMerge(
              "p-5 flex flex-col max-md:h-full",
              MOBILE_STACK_CARD_BOTTOM_PADDING_CLASS,
            )}
          >
            <h3 className="text-lg sm:text-xl font-bold text-grey-lighter mb-4">
              {t("hardSkills.softwareTitle")}
            </h3>

            {HARD_SKILLS_DATA.software.map((category, categoryIndex) => (
              <div
                key={category.titleKey}
                data-software-section
                style={{ "--skeleton": 1 } as CSSProperties}
                className={
                  categoryIndex > 0
                    ? "md:overflow-hidden md:h-0 md:opacity-0"
                    : undefined
                }
              >
                <div
                  className={
                    categoryIndex > 0
                      ? "pt-4 flex flex-col gap-4"
                      : "flex flex-col gap-2"
                  }
                >
                  {categoryIndex > 0 && (
                    <div className="h-px w-full bg-white/10" />
                  )}
                  <div className="flex flex-col gap-2">
                    <p className="skeleton-item w-fit rounded-md text-sm font-medium text-secondary-base">
                      {t(category.titleKey)}
                    </p>
                    {category.items.map((item) => {
                      const ItemIcon = item.icon;
                      const label = item.labelKey
                        ? t(item.labelKey)
                        : item.name;
                      const itemKey = item.labelKey ?? item.name;

                      return (
                        <div
                          key={itemKey}
                          className="flex items-center justify-between gap-2 text-sm text-grey-lighter"
                        >
                          <span className="skeleton-item rounded-md flex items-center gap-2.5">
                            <ItemIcon
                              aria-hidden="true"
                              className="w-4 h-4 shrink-0 text-grey-lighter"
                            />
                            <span>{label}</span>
                          </span>
                          {item.badgeKey && (
                            <span className="skeleton-item inline-flex items-center gap-1 rounded-full bg-secondary-black/80 border border-secondary-darker px-2.5 py-0.5 text-[11px] text-grey-lighter whitespace-nowrap">
                              <Icon
                                name="star"
                                className="text-[13px]! text-secondary-light"
                              />
                              <span>{t(item.badgeKey)}</span>
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </Card>

          {/* Colonne droite : Méthodologies + Google Skills */}
          <div className="contents md:flex md:flex-col md:justify-between md:items-start md:gap-4 md:absolute md:top-24 lg:top-28 md:bottom-10 lg:bottom-12 md:right-10 lg:right-14 md:w-full md:max-w-[330px] lg:max-w-[375px] xl:max-w-[400px]">
            {/* Bloc 2 : Méthodologies (Haut droite) */}
            <Card
              ref={methodologiesBlockRef}
              wrapperClassName={twMerge(
                MOBILE_STACK_WRAPPER_CLASS,
                "max-md:z-20 max-md:mt-14 w-full",
              )}
              className={twMerge(
                "p-5 flex flex-col max-md:h-full",
                MOBILE_STACK_CARD_BOTTOM_PADDING_CLASS,
              )}
            >
              <h3 className="text-lg sm:text-xl font-bold text-grey-lighter mb-4">
                {t("hardSkills.methodologiesTitle")}
              </h3>

              {HARD_SKILLS_DATA.methodologies.map((category, categoryIndex) => {
                const isLast =
                  categoryIndex === HARD_SKILLS_DATA.methodologies.length - 1;

                return (
                  <div
                    key={category.titleKey}
                    data-methodology-section
                    style={{ "--skeleton": 1 } as CSSProperties}
                    className={
                      categoryIndex > 0
                        ? "md:overflow-hidden md:h-0 md:opacity-0"
                        : undefined
                    }
                  >
                    <div
                      className={
                        categoryIndex > 0
                          ? "pt-4 flex flex-col gap-2"
                          : "flex flex-col gap-2"
                      }
                    >
                      <p className="skeleton-item w-fit rounded-md text-sm font-medium text-secondary-base">
                        {t(category.titleKey)}
                      </p>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {category.items.map((itemKey) => (
                          <span
                            key={itemKey}
                            className={twMerge(PILL_CLASS, "skeleton-item")}
                          >
                            {t(itemKey)}
                          </span>
                        ))}
                      </div>
                      {isLast && (
                        <p className="skeleton-item w-fit rounded-md mt-2 text-xs sm:text-sm text-grey-base">
                          {t("hardSkills.andMore")}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </Card>

            {/* Bloc 3 : Tags Google Skills (Bas droite, regroupés en un seul bloc) */}
            <Card
              ref={googleSkillsBlockRef}
              wrapperStyle={{ "--skeleton": 1 } as CSSProperties}
              wrapperClassName={twMerge(
                MOBILE_STACK_WRAPPER_CLASS,
                "max-md:z-30 max-md:mt-28 max-md:w-full",
              )}
              className={twMerge(
                "p-5 flex flex-col items-start gap-2.5 max-md:h-full md:p-0 md:bg-transparent md:backdrop-blur-none md:rounded-none md:before:hidden",
                MOBILE_STACK_CARD_BOTTOM_PADDING_CLASS,
              )}
            >
              <h3 className="text-lg sm:text-xl font-bold text-grey-lighter mb-1.5 md:sr-only">
                {t("hardSkills.certificationsTitle")}
              </h3>
              {HARD_SKILLS_DATA.certifications.map((certTitle) => (
                <Card
                  key={certTitle}
                  wrapperClassName="max-md:w-full"
                  className="px-3.5 py-2 flex items-center gap-2 rounded-[14px] before:rounded-[14px] max-md:backdrop-blur-none"
                >
                  <div className="skeleton-item min-w-0 rounded-md flex items-center gap-2">
                    <Icon
                      name="verified"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      className="text-info-base text-[18px]! shrink-0"
                    />
                    <p className="text-xs sm:text-sm text-grey-lighter sm:whitespace-nowrap">
                      <span>{certTitle}</span>
                      <span className="mx-1.5 text-grey-base">—</span>
                      <span>
                        <span className="sr-only">Google</span>
                        <span aria-hidden="true">
                          {GOOGLE_LETTERS.map((letter, idx) => (
                            <span key={idx} style={{ color: letter.color }}>
                              {letter.char}
                            </span>
                          ))}
                        </span>{" "}
                        <span className="text-grey-base">Skills</span>
                      </span>
                    </p>
                  </div>
                </Card>
              ))}
            </Card>
          </div>
        </div>
      </section>
    );
  },
);

export default AboutHardSkills;
