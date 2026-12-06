"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";

import AboutHero from "@/components/about/AboutHero";
import AboutHardSkills from "@/components/about/AboutHardSkills";
import AboutSoftSkills from "@/components/about/AboutSoftSkills";
import FigmaEditCard from "@/components/FigmaEditCard";
import ScrollTypewriter from "@/components/ScrollTypewriter";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const t = useTranslations("About");
  const [isScanning, setIsScanning] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const athenaWrapperRef = useRef<HTMLDivElement>(null);
  const athenaRef = useRef<HTMLDivElement>(null);
  const athenaImageBoxRef = useRef<HTMLDivElement>(null);
  const athena3dRef = useRef<HTMLDivElement>(null);
  const athenaRealRef = useRef<HTMLDivElement>(null);
  const athenaRealInnerRef = useRef<HTMLDivElement>(null);
  const scanBarRef = useRef<HTMLDivElement>(null);
  const scanPercentRef = useRef<HTMLSpanElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const section3Ref = useRef<HTMLDivElement>(null);
  const firstSoftSkillImgRef = useRef<HTMLDivElement>(null);
  const carouselActiveRef = useRef(0);
  const syncHandoffRef = useRef<() => void>(() => {});

  const handleCarouselProgress = useCallback((activeIndex: number) => {
    carouselActiveRef.current = activeIndex;
    syncHandoffRef.current();
  }, []);

  useGSAP(
    () => {
      const athenaWrapper = athenaWrapperRef.current;
      const athena = athenaRef.current;
      const athenaImageBox = athenaImageBoxRef.current;
      const athena3d = athena3dRef.current;
      const athenaReal = athenaRealRef.current;
      const athenaRealInner = athenaRealInnerRef.current;
      const scanBar = scanBarRef.current;
      const scanPercent = scanPercentRef.current;
      const section2 = section2Ref.current;
      const section3 = section3Ref.current;
      if (
        !athenaWrapper ||
        !athena ||
        !athenaImageBox ||
        !athena3d ||
        !athenaReal ||
        !athenaRealInner ||
        !scanBar ||
        !scanPercent ||
        !section2 ||
        !section3
      )
        return;

      // Position de départ dans le Hero (décalée sur la droite)
      const getInitialX = () => {
        if (window.innerWidth >= 1024) return "24.5vw";
        return "22vw";
      };

      gsap.set(athenaWrapper, {
        x: getInitialX,
        opacity: 1,
        force3D: true,
      });

      // Effet de scan laser sur toute la durée de la Section 2 (Hard Skills)
      const scanProxy = { progress: 0 };
      let lastScanProgress = 0;
      let isMoving = false;
      let idleTimer: ReturnType<typeof setTimeout> | null = null;

      const setMoving = (next: boolean) => {
        if (next === isMoving) return;
        isMoving = next;
        setIsScanning(next);
      };

      const applyScan = () => {
        const p = Math.min(1, Math.max(0, scanProxy.progress));

        if (p <= 0.001 || p >= 0.999) {
          if (idleTimer) {
            clearTimeout(idleTimer);
            idleTimer = null;
          }
          setMoving(false);
          lastScanProgress = p;
        } else if (Math.abs(p - lastScanProgress) > 0.0004) {
          lastScanProgress = p;
          setMoving(true);
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            setMoving(false);
          }, 350);
        }

        const imgRect = athenaImageBox.getBoundingClientRect();
        const yStart = Math.max(0, imgRect.top);
        const yEnd = window.innerHeight;
        const scanY = yStart + p * (yEnd - yStart);
        const clipPct =
          p >= 0.999
            ? 100
            : p <= 0
              ? 0
              : imgRect.height > 0
                ? Math.min(
                    100,
                    Math.max(0, ((scanY - imgRect.top) / imgRect.height) * 100),
                  )
                : 0;

        athena3d.style.clipPath = `inset(${clipPct}% 0 0 0)`;
        athenaReal.style.clipPath = `inset(0 -50% ${100 - clipPct}% -50%)`;

        const barOpacity =
          p <= 0.001 || p >= 0.999 ? 0 : Math.min(1, p / 0.04, (1 - p) / 0.04);

        const barWidth = Math.min(imgRect.width, window.innerWidth - 32);

        scanBar.style.width = `${barWidth}px`;
        scanBar.style.transform = `translate3d(-50%, ${scanY}px, 0)`;
        scanBar.style.opacity = String(barOpacity);
        scanPercent.textContent = `${Math.round(p * 100)} %`;
      };

      // État déterministe à deux paliers pour Hero -> Hard Skills -> Soft Skills
      const stage = { heroToHard: 0, hardToSoft: 0 };

      const syncHandoff = () => {
        const handedOff =
          stage.hardToSoft >= 0.995 || carouselActiveRef.current > 0.005;
        athenaWrapper.style.visibility = handedOff ? "hidden" : "visible";
        if (firstSoftSkillImgRef.current) {
          firstSoftSkillImgRef.current.style.visibility = handedOff
            ? "visible"
            : "hidden";
        }
      };

      syncHandoffRef.current = syncHandoff;

      const applyAthenaTransform = () => {
        const p1 = stage.heroToHard;
        const p2 = stage.hardToSoft;

        const scale = gsap.utils.interpolate(
          gsap.utils.interpolate(1, 3.2, p1),
          1,
          p2,
        );
        const heightDvh = gsap.utils.interpolate(
          gsap.utils.interpolate(70, 60, p1),
          62,
          p2,
        );
        const yPx =
          (gsap.utils.interpolate(0, -4, p2) / 100) * window.innerHeight;
        const realScale = gsap.utils.interpolate(1.35, 1, p2);

        gsap.set(athena, {
          scale,
          height: `${heightDvh}dvh`,
          y: yPx,
          force3D: true,
        });
        gsap.set(athenaRealInner, {
          scale: realScale,
          force3D: true,
        });

        applyScan();
        syncHandoff();
      };

      applyAthenaTransform();

      // Scrub progressif au scroll entre Section 1 (Hero) et Section 2 (Hard Skills)
      gsap.fromTo(
        athenaWrapper,
        { x: getInitialX },
        {
          x: 0, // Se déplace au centre horizontal
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: section2,
            scroller: document.body,
            start: "top bottom",
            end: "top top",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );

      gsap.fromTo(
        stage,
        { heroToHard: 0 },
        {
          heroToHard: 1,
          ease: "none",
          immediateRender: false,
          onUpdate: applyAthenaTransform,
          scrollTrigger: {
            trigger: section2,
            scroller: document.body,
            start: "top bottom",
            end: "top top",
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: applyAthenaTransform,
          },
        },
      );

      // Scrub progressif au scroll entre Section 2 (Hard Skills) et Section 3 (Soft Skills)
      gsap.fromTo(
        stage,
        { hardToSoft: 0 },
        {
          hardToSoft: 1,
          ease: "none",
          immediateRender: false,
          onUpdate: applyAthenaTransform,
          scrollTrigger: {
            trigger: section3,
            scroller: document.body,
            start: "top bottom",
            end: "top top",
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: applyAthenaTransform,
          },
        },
      );

      gsap.fromTo(
        scanProxy,
        { progress: 0 },
        {
          progress: 1,
          ease: "none",
          immediateRender: false,
          onUpdate: applyScan,
          scrollTrigger: {
            trigger: section2,
            scroller: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: applyScan,
          },
        },
      );

      return () => {
        if (idleTimer) clearTimeout(idleTimer);
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="relative w-full">
      {/* ── Illustration 3D d'Athéna + barre de scan (Partagées & animées au scroll) ── */}
      <div
        ref={athenaWrapperRef}
        className="fixed inset-0 select-none pointer-events-none z-10 will-change-transform translate-x-[22vw] lg:translate-x-[24.5vw]"
      >
        <div
          ref={athenaRef}
          className="absolute bottom-[8dvh] left-0 w-full h-[70dvh] will-change-transform"
          style={{
            transformOrigin: "50% 5%",
          }}
        >
          <div
            ref={athenaImageBoxRef}
            className="relative h-full aspect-864/2540 mx-auto"
          >
            <div
              ref={athenaRealRef}
              className="absolute inset-0"
              style={{ clipPath: "inset(0 -50% 100% -50%)" }}
            >
              <div
                ref={athenaRealInnerRef}
                className="absolute inset-0 origin-top scale-[1.35] will-change-transform"
              >
                <Image
                  src="/images/soft-skills/minutieuse.png"
                  alt={t("avatarAlt")}
                  fill
                  priority
                  sizes="(max-width: 768px) 400px, 650px"
                  className="object-contain object-bottom"
                />
              </div>
            </div>
            <div
              ref={athena3dRef}
              className="absolute inset-0"
              style={{ clipPath: "inset(0% 0 0 0)" }}
            >
              <Image
                src="/images/athena-3d.png"
                alt={t("avatarAlt")}
                fill
                priority
                sizes="(max-width: 768px) 280px, 320px"
                className="object-contain object-bottom"
              />
            </div>
          </div>
        </div>

        {/* ── Barre laser de scan horizontal ── */}
        <div
          ref={scanBarRef}
          aria-hidden="true"
          className="absolute top-0 left-1/2 pointer-events-none opacity-0 will-change-transform"
        >
          <div className="relative w-full">
            <div className="absolute bottom-full inset-x-0 flex items-center justify-between pb-1.5 text-xs sm:text-sm font-medium text-primary-base">
              <span className="grid">
                <span
                  className={twMerge(
                    "col-start-1 row-start-1 transition-opacity duration-300 whitespace-nowrap",
                    isScanning ? "opacity-100" : "opacity-0",
                  )}
                >
                  {t("hardSkills.scanning")}
                </span>
                <span
                  className={twMerge(
                    "col-start-1 row-start-1 transition-opacity duration-300 whitespace-nowrap",
                    isScanning ? "opacity-0" : "opacity-100",
                  )}
                >
                  {t("hardSkills.scrollToScan")}
                </span>
              </span>
              <span ref={scanPercentRef} className="tabular-nums">
                0 %
              </span>
            </div>
            <div className="h-0.5 w-full bg-primary-base shadow-[0_0_12px_2px_rgba(61,220,151,0.65)]" />
          </div>
        </div>
      </div>

      {/* ── Section 1 : Hero ── */}
      <AboutHero />

      {/* ── Sections 2 & 3 : Compétences (Hard Skills + Soft Skills) avec titre sticky partagé ── */}
      <div className="relative w-full">
        <div className="sticky top-0 h-dvh mb-[-100dvh] z-30 w-full pointer-events-none flex flex-col items-start gap-2 md:gap-4 pt-12 sm:pt-14 md:pt-16 px-6 sm:px-10 lg:px-14">
          <FigmaEditCard
            color="primary"
            className="px-3"
            showBorder
            showCorners
          >
            <ScrollTypewriter
              as="h2"
              triggerRef={section2Ref}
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
        </div>

        {/* ── Section 2 : Hard Skills ── */}
        <AboutHardSkills ref={section2Ref} />

        {/* ── Section 3 : Soft Skills ── */}
        <AboutSoftSkills
          ref={section3Ref}
          firstItemImageRef={firstSoftSkillImgRef}
          onCarouselProgress={handleCarouselProgress}
        />
      </div>
    </div>
  );
}
