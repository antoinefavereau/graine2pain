"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";

import AboutHero from "@/components/about/AboutHero";
import AboutHardSkills from "@/components/about/AboutHardSkills";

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
  const scanBarRef = useRef<HTMLDivElement>(null);
  const scanPercentRef = useRef<HTMLSpanElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const athenaWrapper = athenaWrapperRef.current;
      const athena = athenaRef.current;
      const athenaImageBox = athenaImageBoxRef.current;
      const athena3d = athena3dRef.current;
      const athenaReal = athenaRealRef.current;
      const scanBar = scanBarRef.current;
      const scanPercent = scanPercentRef.current;
      const section2 = section2Ref.current;
      if (
        !athenaWrapper ||
        !athena ||
        !athenaImageBox ||
        !athena3d ||
        !athenaReal ||
        !scanBar ||
        !scanPercent ||
        !section2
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

      gsap.set(athena, {
        scale: 1,
        height: "70dvh",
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
          p <= 0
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

      // Scrub progressif au scroll entre Section 1 (Hero) et Section 2 (Hard Skills)
      const scrollTl = gsap.timeline({
        onUpdate: applyScan,
        scrollTrigger: {
          trigger: section2,
          scroller: document.body,
          start: "top bottom",
          end: "top top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      scrollTl
        .fromTo(
          athenaWrapper,
          { x: getInitialX },
          { x: 0, ease: "none" }, // Se déplace au centre horizontal
          0,
        )
        .fromTo(
          athena,
          { scale: 1, height: "70dvh" },
          {
            scale: 3.2, // Zoome pour couper l'image au niveau des coudes
            height: "60dvh", // Hauteur ajustée à 60dvh sur la section 2
            ease: "none",
          },
          0,
        );

      // Disparition douce lors de la sortie de la Section 2 vers le Footer
      gsap.to(athenaWrapper, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section2,
          scroller: document.body,
          start: "bottom 35%",
          end: "bottom top",
          scrub: 0.5,
        },
      });

      applyScan();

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
          className="absolute bottom-[8vh] left-0 w-full h-[70dvh] will-change-transform"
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
              <Image
                src="/images/soft-skills/minutieuse.png"
                alt={t("avatarAlt")}
                fill
                priority
                sizes="(max-width: 768px) 400px, 650px"
                className="object-contain object-bottom origin-top scale-[1.35]"
              />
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
            <div className="absolute bottom-full inset-x-0 h-10 bg-linear-to-t from-primary-base/20 to-transparent" />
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

      {/* ── Section 2 : Hard Skills (100dvh) ── */}
      <AboutHardSkills ref={section2Ref} />
    </div>
  );
}
