"use client";

import { CSSProperties, useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";

import AboutHero from "@/components/about/AboutHero";
import AboutHardSkills from "@/components/about/AboutHardSkills";
import AboutSoftSkills from "@/components/about/AboutSoftSkills";
import AthenaDepthCanvas, {
  type AthenaDepthCanvasHandle,
} from "@/components/about/AthenaDepthCanvas";
import FigmaEditCard from "@/components/FigmaEditCard";
import ScrollTypewriter from "@/components/ScrollTypewriter";
import { getScrollContainer } from "@/components/LenisProvider";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const t = useTranslations("About");
  const [isScanning, setIsScanning] = useState(false);
  const [isSoftSkills, setIsSoftSkills] = useState(false);
  const [isDepthReady, setIsDepthReady] = useState(false);
  const isSoftSkillsRef = useRef(false);
  const depthCanvasRef = useRef<AthenaDepthCanvasHandle>(null);
  const skillsHeaderRef = useRef<HTMLDivElement>(null);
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
      const getInitialXVw = () => {
        if (window.innerWidth >= 1024) return 24.5;
        if (window.innerWidth >= 768) return 22;
        return 29;
      };

      const getInitialHeightDvh = () => {
        if (window.innerWidth >= 768) return 70;
        return 50;
      };

      const getBaseBottomDvh = () => {
        if (window.innerWidth >= 768) return 8;
        return 28;
      };

      const getHardSkillsScale = () => {
        if (window.innerWidth >= 1024) return 3.2;
        if (window.innerWidth >= 768) return 2.6;
        return 2;
      };

      // Effet de scan laser sur toute la durée de la Section 2 (Hard Skills)
      const scanProxy = { progress: 0 };
      let lastScanProgress = 0;
      let lastScanSettled: "start" | "end" | null = null;
      let isMoving = false;
      let idleTimer: ReturnType<typeof setTimeout> | null = null;

      const setMoving = (next: boolean) => {
        if (next === isMoving) return;
        isMoving = next;
        setIsScanning(next);
      };

      const applyScan = () => {
        const p = Math.min(1, Math.max(0, scanProxy.progress));

        if (p <= 0.001) {
          if (idleTimer) {
            clearTimeout(idleTimer);
            idleTimer = null;
          }
          setMoving(false);
          lastScanProgress = p;
          if (lastScanSettled !== "start") {
            lastScanSettled = "start";
            athena3d.style.clipPath = "inset(-10% -10% -10% -10%)";
            athenaReal.style.clipPath = "inset(0 -50% 100% -50%)";
            scanBar.style.opacity = "0";
            scanPercent.textContent = "0 %";
            depthCanvasRef.current?.updateState({
              scanY: 0,
              scanIntensity: 0,
            });
          }
          return;
        }

        if (p >= 0.999) {
          if (idleTimer) {
            clearTimeout(idleTimer);
            idleTimer = null;
          }
          setMoving(false);
          lastScanProgress = p;
          if (lastScanSettled !== "end") {
            lastScanSettled = "end";
            athena3d.style.clipPath = "inset(110% -10% -10% -10%)";
            athenaReal.style.clipPath = "inset(0 -50% 0% -50%)";
            scanBar.style.opacity = "0";
            scanPercent.textContent = "100 %";
            depthCanvasRef.current?.updateState({
              scanY: 1,
              scanIntensity: 0,
            });
          }
          return;
        }

        lastScanSettled = null;
        if (Math.abs(p - lastScanProgress) > 0.0004) {
          lastScanProgress = p;
          setMoving(true);
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            setMoving(false);
          }, 350);
        }

        const imgRect = athenaImageBox.getBoundingClientRect();
        const yStart = Math.max(0, imgRect.top);
        const yEnd = cachedVh;
        const scanY = yStart + p * (yEnd - yStart);
        const clipPct =
          imgRect.height > 0
            ? Math.min(
                100,
                Math.max(0, ((scanY - imgRect.top) / imgRect.height) * 100),
              )
            : 0;

        athena3d.style.clipPath = `inset(${clipPct}% -10% -10% -10%)`;
        athenaReal.style.clipPath = `inset(0 -50% ${100 - clipPct}% -50%)`;

        const barOpacity = Math.min(1, p / 0.04, (1 - p) / 0.04);

        const barWidth = Math.min(imgRect.width, window.innerWidth - 32);

        scanBar.style.width = `${barWidth}px`;
        scanBar.style.transform = `translate3d(-50%, ${scanY}px, 0)`;
        scanBar.style.opacity = String(barOpacity);
        scanPercent.textContent = `${Math.round(p * 100)} %`;
        depthCanvasRef.current?.updateState({
          scanY: clipPct / 100,
          scanIntensity: barOpacity,
        });
      };

      // État déterministe à deux paliers pour Hero -> Hard Skills -> Soft Skills
      const stage = { heroToHard: 0, hardToSoft: 0 };
      let softStageEl: HTMLElement | null = null;
      let cachedVh = athenaWrapper.clientHeight || window.innerHeight;
      let cachedIsDesktop = window.innerWidth >= 768;
      let cachedStageH = cachedVh;
      let cachedInitialXVw = getInitialXVw();
      let cachedInitialHeightDvh = getInitialHeightDvh();
      let cachedBaseBottomDvh = getBaseBottomDvh();
      let cachedHardSkillsScale = getHardSkillsScale();
      let lastHeightDvh: number = cachedInitialHeightDvh;
      let lastHandedOff: boolean | null = null;
      let lastSecondaryPct = "";

      const measureMetrics = () => {
        cachedVh = athenaWrapper.clientHeight || window.innerHeight;
        cachedIsDesktop = window.innerWidth >= 768;
        softStageEl =
          firstSoftSkillImgRef.current?.closest<HTMLElement>(
            "[data-soft-skills-stage]",
          ) ?? null;
        cachedStageH = softStageEl?.clientHeight || cachedVh;
        cachedInitialXVw = getInitialXVw();
        cachedInitialHeightDvh = getInitialHeightDvh();
        if (!athena.style.height) {
          lastHeightDvh = cachedInitialHeightDvh;
        }
        cachedBaseBottomDvh = getBaseBottomDvh();
        cachedHardSkillsScale = getHardSkillsScale();
      };

      measureMetrics();

      const syncHandoff = () => {
        const handedOff = stage.hardToSoft >= 0.9995;
        if (handedOff === lastHandedOff) return;
        lastHandedOff = handedOff;
        athenaWrapper.style.visibility = handedOff ? "hidden" : "visible";
        if (firstSoftSkillImgRef.current) {
          firstSoftSkillImgRef.current.style.visibility = handedOff
            ? "visible"
            : "hidden";
        }
      };

      const applyAthenaTransform = () => {
        const p1 = stage.heroToHard;
        const rawP2 = Math.min(1, Math.max(0, stage.hardToSoft));
        const p2 = rawP2;
        const vh = cachedVh;
        const isDesktop = cachedIsDesktop;
        const stageH = cachedStageH;
        const bottomPadPx = Math.max(0, vh - stageH);
        const softHeightDvh = (((isDesktop ? 0.6 : 0.56) * stageH) / vh) * 100;
        const softBottomDvh =
          ((bottomPadPx + (isDesktop ? 0.19 : 0.22) * stageH) / vh) * 100;

        const endScale = softHeightDvh / 60;
        const effectiveSoftBottomDvh = softBottomDvh - 57 * (1 - endScale);

        const xVw = gsap.utils.interpolate(cachedInitialXVw, 0, p1);
        const scale = gsap.utils.interpolate(
          gsap.utils.interpolate(1, cachedHardSkillsScale, p1),
          endScale,
          p2,
        );
        const heightDvh = gsap.utils.interpolate(
          cachedInitialHeightDvh,
          60,
          p1,
        );
        const baseBottomDvh = cachedBaseBottomDvh;
        const targetBottomDvh = gsap.utils.interpolate(
          gsap.utils.interpolate(baseBottomDvh, 8, p1),
          effectiveSoftBottomDvh,
          p2,
        );
        const yPx = ((baseBottomDvh - targetBottomDvh) / 100) * vh;
        const realScale = gsap.utils.interpolate(1.35, 1, p2);

        gsap.set(athenaWrapper, {
          x: `${xVw}vw`,
          opacity: 1,
          force3D: true,
        });
        if (Math.abs(heightDvh - lastHeightDvh) > 0.001) {
          lastHeightDvh = heightDvh;
          athena.style.height = `${heightDvh}dvh`;
        }
        gsap.set(athena, {
          scale,
          y: yPx,
          force3D: true,
        });
        gsap.set(athenaRealInner, {
          scale: realScale,
          force3D: true,
        });

        const parallaxWeight = gsap.utils.interpolate(1, 0.42, p1) * (1 - p2);
        const scrollTilt = Math.sin(p1 * Math.PI) * 0.65;
        depthCanvasRef.current?.updateState({
          parallaxWeight,
          scrollTilt,
          accentMix: p1 * (1 - p2),
        });

        applyScan();
        syncHandoff();

        if (skillsHeaderRef.current) {
          const secondaryPct = (rawP2 * 100).toFixed(1);
          if (secondaryPct !== lastSecondaryPct) {
            lastSecondaryPct = secondaryPct;
            skillsHeaderRef.current.style.setProperty(
              "--skills-accent",
              `color-mix(in srgb, var(--secondary-base) ${secondaryPct}%, var(--primary-base))`,
            );
          }
        }

        const inSoftSkills = stage.hardToSoft >= 0.5;
        if (inSoftSkills !== isSoftSkillsRef.current) {
          isSoftSkillsRef.current = inSoftSkills;
          setIsSoftSkills(inSoftSkills);
        }
      };

      // Transitions synchronisées 1:1 avec Lenis (zéro inertie GSAP pour éviter toute désync avec sticky)
      const scroller = getScrollContainer();
      const heroToHardST = ScrollTrigger.create({
        trigger: section2,
        scroller,
        start: "top bottom",
        end: "top top",
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          stage.heroToHard = self.progress;
          applyAthenaTransform();
        },
        onRefresh: (self) => {
          measureMetrics();
          stage.heroToHard = self.progress;
          applyAthenaTransform();
        },
      });

      const hardToSoftST = ScrollTrigger.create({
        trigger: section3,
        scroller,
        start: "top bottom",
        end: "top top",
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          stage.hardToSoft = self.progress;
          applyAthenaTransform();
        },
        onRefresh: (self) => {
          measureMetrics();
          stage.hardToSoft = self.progress;
          applyAthenaTransform();
        },
      });

      const scanST = ScrollTrigger.create({
        trigger: section2,
        scroller,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scanProxy.progress = self.progress;
          applyScan();
        },
        onRefresh: (self) => {
          scanProxy.progress = self.progress;
          applyScan();
        },
      });

      stage.heroToHard = heroToHardST.progress;
      stage.hardToSoft = hardToSoftST.progress;
      scanProxy.progress = scanST.progress;
      applyAthenaTransform();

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
        className="fixed inset-0 select-none pointer-events-none z-10 will-change-transform translate-x-[29vw] md:translate-x-[22vw] lg:translate-x-[24.5vw]"
      >
        <div
          ref={athenaRef}
          className="absolute bottom-[28dvh] md:bottom-[8dvh] left-0 w-full h-[50dvh] md:h-[70dvh] will-change-transform"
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
              aria-hidden="true"
              className="absolute inset-0"
              style={{ clipPath: "inset(0 -50% 100% -50%)" }}
            >
              <div
                ref={athenaRealInnerRef}
                className="absolute inset-0 origin-top scale-[1.35] will-change-transform"
              >
                <Image
                  src="/images/soft-skills/minutieuse.png"
                  alt=""
                  fill
                  loading="lazy"
                  fetchPriority="low"
                  sizes="(max-width: 768px) 400px, 650px"
                  className="object-contain object-bottom"
                />
              </div>
            </div>
            <div
              ref={athena3dRef}
              className="absolute inset-0"
              style={{ clipPath: "inset(-10% -10% -10% -10%)" }}
            >
              <Image
                src="/images/athena-3d.png"
                alt={t("avatarAlt")}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 18vh, 24vh"
                className={twMerge(
                  "object-contain object-bottom transition-opacity duration-200",
                  isDepthReady ? "opacity-0" : "opacity-100",
                )}
              />
              <AthenaDepthCanvas
                ref={depthCanvasRef}
                onReadyChange={setIsDepthReady}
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
        <div
          ref={skillsHeaderRef}
          style={{ "--skills-accent": "var(--primary-base)" } as CSSProperties}
          className="sticky top-0 h-dvh mb-[-100dvh] z-30 w-full pointer-events-none flex flex-col items-start gap-2 md:gap-4 pt-12 sm:pt-14 md:pt-16 px-6 sm:px-10 lg:px-14"
        >
          <FigmaEditCard
            color="primary"
            borderColor="var(--skills-accent)"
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
          <ScrollTypewriter
            as="p"
            mode="change"
            animateOnMount={false}
            changeKey={isSoftSkills ? "soft" : "hard"}
            charsPerSecond={18}
            eraseCharsPerSecond={28}
            hideCursorOnComplete
            cursorHideDelay={1000}
            className="text-sm sm:text-lg md:text-xl text-(--skills-accent) min-h-[1.5em]"
          >
            {isSoftSkills ? t("skillsSubtitleSoft") : t("skillsSubtitle")}
          </ScrollTypewriter>
        </div>

        {/* ── Section 2 : Hard Skills ── */}
        <AboutHardSkills ref={section2Ref} />

        {/* ── Section 3 : Soft Skills ── */}
        <AboutSoftSkills
          ref={section3Ref}
          firstItemImageRef={firstSoftSkillImgRef}
        />
      </div>
    </div>
  );
}
