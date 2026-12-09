"use client";

import {
  forwardRef,
  HTMLAttributes,
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { twMerge } from "tailwind-merge";
import { useTranslations } from "next-intl";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Card from "@/components/Card";
import Cursor from "@/components/Cursor";
import Icon from "@/components/Icon";
import ScrollTypewriter from "@/components/ScrollTypewriter";
import { getScrollContainer, useLenis } from "@/components/LenisProvider";

gsap.registerPlugin(ScrollTrigger);

interface SoftSkillItem {
  id: string;
  image: string;
  titleKey: string;
  descriptionKey: string;
  cursorOffset: { x: number; y: number };
  mbti: {
    leftKey: string;
    rightKey: string;
    percent: number;
  };
}

const SOFT_SKILLS_DATA: SoftSkillItem[] = [
  {
    id: "minutieuse",
    image: "/images/soft-skills/minutieuse.png",
    titleKey: "softSkills.minutieuse.title",
    descriptionKey: "softSkills.minutieuse.description",
    cursorOffset: { x: 0, y: 0 },
    mbti: {
      leftKey: "softSkills.minutieuse.mbtiLeft",
      rightKey: "softSkills.minutieuse.mbtiRight",
      percent: 61,
    },
  },
  {
    id: "empathique",
    image: "/images/soft-skills/empathique.png",
    titleKey: "softSkills.empathique.title",
    descriptionKey: "softSkills.empathique.description",
    cursorOffset: { x: 26, y: -42 },
    mbti: {
      leftKey: "softSkills.empathique.mbtiLeft",
      rightKey: "softSkills.empathique.mbtiRight",
      percent: 52,
    },
  },
  {
    id: "curieuse",
    image: "/images/soft-skills/curieuse.png",
    titleKey: "softSkills.curieuse.title",
    descriptionKey: "softSkills.curieuse.description",
    cursorOffset: { x: -16, y: 24 },
    mbti: {
      leftKey: "softSkills.curieuse.mbtiLeft",
      rightKey: "softSkills.curieuse.mbtiRight",
      percent: 60,
    },
  },
  {
    id: "ecoute-active",
    image: "/images/soft-skills/ecoute active.png",
    titleKey: "softSkills.ecouteActive.title",
    descriptionKey: "softSkills.ecouteActive.description",
    cursorOffset: { x: 14, y: -12 },
    mbti: {
      leftKey: "softSkills.ecouteActive.mbtiLeft",
      rightKey: "softSkills.ecouteActive.mbtiRight",
      percent: 65,
    },
  },
  {
    id: "proactive",
    image: "/images/soft-skills/proactive.png",
    titleKey: "softSkills.proactive.title",
    descriptionKey: "softSkills.proactive.description",
    cursorOffset: { x: 34, y: -22 },
    mbti: {
      leftKey: "softSkills.proactive.mbtiLeft",
      rightKey: "softSkills.proactive.mbtiRight",
      percent: 60,
    },
  },
];

const INITIAL_MBTI_PERCENT = SOFT_SKILLS_DATA[0].mbti.percent;
const INITIAL_MBTI_FILL_STYLE = {
  transform: `scaleX(${INITIAL_MBTI_PERCENT / 100})`,
} as const;
const INITIAL_MBTI_THUMB_STYLE = {
  left: `${INITIAL_MBTI_PERCENT}%`,
} as const;

const X_STOPS_DESKTOP = [0, 19.5, 34.5, 44, 52];
const X_STOPS_MIN_VH = [0, 21.5, 38, 48.5, 57.5];
const SCALE_STOPS = [1, 0.74, 0.61, 0.49, 0.39];
const Y_STOPS = [0, -2.5, -6.5, -10, -13];
const OPACITY_STOPS = [1, 0.72, 0.42, 0.22, 0.08];
const LABEL_OPACITY_STOPS = [1, 0.85, 0.65, 0.5, 0.2];

const SNAP_CONFIG = {
  delay: 0.22,
  minDuration: 0.4,
  maxDuration: 0.75,
  forwardThreshold: 0.08,
  backwardThreshold: 0.92,
} as const;

function sampleStops(stops: readonly number[], dist: number): number {
  if (dist <= 0) return stops[0];
  const lastIndex = stops.length - 1;
  if (dist >= lastIndex) return stops[lastIndex];
  const idx = Math.floor(dist);
  const t = dist - idx;
  return stops[idx] + (stops[idx + 1] - stops[idx]) * t;
}

export interface AboutSoftSkillsProps extends HTMLAttributes<HTMLElement> {
  firstItemImageRef?: RefObject<HTMLDivElement | null>;
  onCarouselProgress?: (activeIndex: number) => void;
}

const AboutSoftSkills = forwardRef<HTMLDivElement, AboutSoftSkillsProps>(
  function AboutSoftSkills(
    { className, firstItemImageRef, onCarouselProgress, ...props },
    ref,
  ) {
    const t = useTranslations("About");
    const trackRef = useRef<HTMLDivElement>(null);
    const stageBackRef = useRef<HTMLDivElement>(null);
    const bubbleRef = useRef<HTMLDivElement>(null);
    const cursorTargetRef = useRef<HTMLDivElement>(null);
    const cursorIdleRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
    const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const mbtiRef = useRef<HTMLDivElement>(null);
    const mbtiFillRef = useRef<HTMLDivElement>(null);
    const mbtiThumbRef = useRef<HTMLDivElement>(null);
    const mbtiPercentRef = useRef<HTMLSpanElement>(null);
    const onProgressRef = useRef(onCarouselProgress);
    onProgressRef.current = onCarouselProgress;

    const [activeSkillIndex, setActiveSkillIndex] = useState(0);
    const activeSkillIndexRef = useRef(0);
    const [hasEntered, setHasEntered] = useState(false);
    const hasEnteredRef = useRef(false);
    const hasInitializedCursorRef = useRef(false);
    const glideTlRef = useRef<gsap.core.Timeline | null>(null);
    const hasInitializedMbtiRef = useRef(false);
    const mbtiProxyRef = useRef({ value: INITIAL_MBTI_PERCENT });
    const mbtiTweenRef = useRef<gsap.core.Tween | null>(null);
    const carouselSTRef = useRef<ScrollTrigger | null>(null);
    const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
    const lenisRef = useLenis();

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
        const items = itemRefs.current.filter(Boolean) as HTMLDivElement[];
        if (!track || items.length === 0) return;

        const entryProxy = { progress: 0 };
        const carouselProxy = { active: 0 };
        let cachedVw = window.innerWidth;
        let cachedVh = window.innerHeight;
        let cachedStageH = stageBackRef.current?.clientHeight || cachedVh;

        const measureMetrics = () => {
          cachedVw = window.innerWidth;
          cachedVh = window.innerHeight;
          cachedStageH = stageBackRef.current?.clientHeight || cachedVh;
        };

        const applyCarousel = () => {
          const active = carouselProxy.active;
          const entry = Math.min(1, Math.max(0, entryProxy.progress));
          const vw = cachedVw;
          const stageH = cachedStageH;

          const canInteract = entry > 0.3;

          items.forEach((item, i) => {
            const offset = i - active;
            const d = Math.abs(offset);
            const sign = Math.sign(offset);

            const baseXPx =
              sign *
              Math.max(
                (sampleStops(X_STOPS_DESKTOP, d) / 100) * vw,
                (sampleStops(X_STOPS_MIN_VH, d) / 100) * stageH,
              );
            const scale = sampleStops(SCALE_STOPS, d);
            const yDvh = sampleStops(Y_STOPS, d);
            const baseOpacity = sampleStops(OPACITY_STOPS, d);

            const extraXPx =
              i > 0 ? (1 - entry) * Math.max(0.14 * vw, 0.18 * stageH) : 0;
            const itemOpacity = i > 0 ? baseOpacity * entry : baseOpacity;

            const xPx = baseXPx + extraXPx;
            const yPx = (yDvh / 100) * stageH;

            item.style.transform = `translate3d(calc(-50% + ${xPx}px), ${yPx}px, 0) scale(${scale})`;
            item.style.zIndex = String(Math.round(30 - d * 5));
            item.style.opacity = String(itemOpacity);
            item.style.pointerEvents = canInteract ? "auto" : "none";

            const label = labelRefs.current[i];
            if (label) {
              const focus = Math.max(0, 1 - d);
              const labelWeight = Math.round(400 + focus * 300);
              const activeColorPct = (focus * 100).toFixed(1);
              const labelBaseOpacity = sampleStops(LABEL_OPACITY_STOPS, d);
              const labelOpacity =
                i > 0 ? labelBaseOpacity * entry : labelBaseOpacity;

              label.style.transform = `translate3d(calc(-50% + ${xPx}px), ${yPx}px, 0) scale(${scale})`;
              label.style.opacity = String(labelOpacity);
              label.style.fontWeight = String(labelWeight);
              label.style.color = `color-mix(in srgb, var(--grey-lighter) ${activeColorPct}%, var(--grey-base))`;
              label.style.pointerEvents = canInteract ? "auto" : "none";
            }
          });

          const bubble = bubbleRef.current;
          if (bubble) {
            const isMobile = vw < 640;
            const entryX = (1 - entry) * (isMobile ? 48 : 110);
            const entryY = (1 - entry) * (isMobile ? 28 : 54);
            const entryScale = 0.92 + entry * 0.08;
            bubble.style.opacity = String(Math.min(1, entry * 1.4));
            bubble.style.transform = `translate3d(${entryX}px, ${entryY}px, 0) scale(${entryScale})`;
          }

          const mbti = mbtiRef.current;
          if (mbti) {
            mbti.style.opacity = String(entry);
            mbti.style.pointerEvents = canInteract ? "auto" : "none";
          }

          if (entry > 0.25 && !hasEnteredRef.current) {
            hasEnteredRef.current = true;
            setHasEntered(true);
          }

          const roundedIndex = gsap.utils.clamp(
            0,
            SOFT_SKILLS_DATA.length - 1,
            Math.round(active),
          );
          if (roundedIndex !== activeSkillIndexRef.current) {
            activeSkillIndexRef.current = roundedIndex;
            setActiveSkillIndex(roundedIndex);
          }

          onProgressRef.current?.(active);
        };

        // Entrée progressive des voisins + labels lors de la transition Hard Skills -> Soft Skills
        const scroller = getScrollContainer();
        const entryST = ScrollTrigger.create({
          trigger: track,
          scroller,
          start: "top bottom",
          end: "top top",
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            entryProxy.progress = self.progress;
            applyCarousel();
          },
          onRefresh: (self) => {
            measureMetrics();
            entryProxy.progress = self.progress;
            applyCarousel();
          },
        });

        // Défilement du carrousel tout au long de la section Soft Skills sticky avec magnétisme directionnel
        const maxIndex = SOFT_SKILLS_DATA.length - 1;

        const carouselST = ScrollTrigger.create({
          trigger: track,
          scroller,
          start: "top top",
          end: "bottom bottom",
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            carouselProxy.active = self.progress * maxIndex;
            applyCarousel();
          },
          onRefresh: (self) => {
            measureMetrics();
            carouselProxy.active = self.progress * maxIndex;
            applyCarousel();
          },
          snap: {
            directional: false,
            inertia: false,
            delay: SNAP_CONFIG.delay,
            duration: {
              min: SNAP_CONFIG.minDuration,
              max: SNAP_CONFIG.maxDuration,
            },
            ease: "power2.out",
            snapTo: (value, self) => {
              const clamped = gsap.utils.clamp(0, 1, value);
              const floatIndex = clamped * maxIndex;
              const baseIndex = Math.floor(floatIndex);
              const frac = floatIndex - baseIndex;
              const direction = self?.direction ?? 0;

              let targetIndex: number;
              if (direction > 0) {
                targetIndex =
                  frac > SNAP_CONFIG.forwardThreshold
                    ? baseIndex + 1
                    : baseIndex;
              } else if (direction < 0) {
                targetIndex =
                  frac < SNAP_CONFIG.backwardThreshold
                    ? baseIndex
                    : baseIndex + 1;
              } else {
                targetIndex = Math.round(floatIndex);
              }

              return gsap.utils.clamp(0, maxIndex, targetIndex) / maxIndex;
            },
          },
        });

        carouselSTRef.current = carouselST;
        entryProxy.progress = entryST.progress;
        carouselProxy.active = carouselST.progress * maxIndex;
        applyCarousel();

        const handleResize = () => {
          const nextVw = window.innerWidth;
          const nextStageH =
            stageBackRef.current?.clientHeight || window.innerHeight;
          if (nextVw === cachedVw && nextStageH === cachedStageH) return;
          measureMetrics();
          applyCarousel();
        };

        window.addEventListener("resize", handleResize);
        return () => {
          window.removeEventListener("resize", handleResize);
          carouselSTRef.current = null;
          scrollTweenRef.current?.kill();
        };
      },
      { scope: trackRef },
    );

    // Déplacement courbe du curseur vers un nouveau point d'ancrage à chaque soft skill
    useEffect(() => {
      const target = cursorTargetRef.current;
      if (!target) return;

      if (!hasInitializedCursorRef.current) {
        hasInitializedCursorRef.current = true;
        return;
      }

      const skill = SOFT_SKILLS_DATA[activeSkillIndex] ?? SOFT_SKILLS_DATA[0];
      const scale = window.innerWidth < 640 ? 0.35 : 1;
      const targetX = skill.cursorOffset.x * scale;
      const targetY = skill.cursorOffset.y * scale;

      glideTlRef.current?.kill();

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(target, { x: targetX, y: targetY });
        return;
      }

      const tl = gsap.timeline();
      tl.to(target, { x: targetX, duration: 0.65, ease: "power3.out" }, 0).to(
        target,
        { y: targetY, duration: 0.72, ease: "power2.out" },
        0,
      );

      glideTlRef.current = tl;

      return () => {
        tl.kill();
      };
    }, [activeSkillIndex]);

    // Transition fluide de la jauge MBTI au changement de soft skill actif
    useEffect(() => {
      const targetPercent = (
        SOFT_SKILLS_DATA[activeSkillIndex] ?? SOFT_SKILLS_DATA[0]
      ).mbti.percent;

      const applyMbti = (val: number) => {
        if (mbtiFillRef.current) {
          mbtiFillRef.current.style.transform = `scaleX(${val / 100})`;
        }
        if (mbtiThumbRef.current) {
          mbtiThumbRef.current.style.left = `${val}%`;
        }
        if (mbtiPercentRef.current) {
          mbtiPercentRef.current.textContent = `${Math.round(val)}%`;
        }
      };

      mbtiTweenRef.current?.kill();

      if (
        !hasInitializedMbtiRef.current ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        hasInitializedMbtiRef.current = true;
        mbtiProxyRef.current.value = targetPercent;
        applyMbti(targetPercent);
        return;
      }

      mbtiTweenRef.current = gsap.to(mbtiProxyRef.current, {
        value: targetPercent,
        duration: 0.55,
        ease: "power3.out",
        onUpdate: () => {
          applyMbti(mbtiProxyRef.current.value);
        },
        onComplete: () => {
          mbtiTweenRef.current = null;
        },
      });

      return () => {
        mbtiTweenRef.current?.kill();
      };
    }, [activeSkillIndex]);

    // Micro-dérive organique et irrégulière façon main humaine au repos
    useEffect(() => {
      const idle = cursorIdleRef.current;
      if (!idle || !hasEntered) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      let activeDelay: gsap.core.Tween | null = null;
      let activeTl: gsap.core.Timeline | null = null;
      let isDisposed = false;

      const scheduleDrift = () => {
        if (isDisposed) return;
        const pause = gsap.utils.random(0.9, 2.2);
        activeDelay = gsap.delayedCall(pause, () => {
          if (isDisposed) return;
          const isMobile = window.innerWidth < 640;
          const nextX = gsap.utils.random(
            isMobile ? -6 : -16,
            isMobile ? 6 : 16,
          );
          const nextY = gsap.utils.random(
            isMobile ? -5 : -11,
            isMobile ? 5 : 11,
          );
          const duration = gsap.utils.random(0.55, 1.15);

          activeTl = gsap.timeline({ onComplete: scheduleDrift });
          activeTl
            .to(idle, { x: nextX, duration, ease: "power2.inOut" }, 0)
            .to(
              idle,
              { y: nextY, duration: duration * 1.08, ease: "sine.inOut" },
              0,
            );
        });
      };

      scheduleDrift();

      return () => {
        isDisposed = true;
        activeDelay?.kill();
        activeTl?.kill();
      };
    }, [hasEntered]);

    const setScrollPosition = useCallback(
      (y: number) => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(y, { immediate: true, force: true });
          return;
        }
        carouselSTRef.current?.scroll(y);
      },
      [lenisRef],
    );

    const scrollToSkill = useCallback(
      (index: number, options?: { duration?: number; ease?: string }) => {
        const st = carouselSTRef.current;
        if (!st) return;

        const maxIndex = SOFT_SKILLS_DATA.length - 1;
        const clampedIndex = gsap.utils.clamp(0, maxIndex, index);
        const rawTarget =
          st.start + (clampedIndex / maxIndex) * (st.end - st.start);
        const targetScroll =
          clampedIndex === 0
            ? Math.ceil(rawTarget)
            : clampedIndex === maxIndex
              ? Math.floor(rawTarget)
              : Math.round(rawTarget);

        const currentScroll = st.scroll();
        if (Math.abs(targetScroll - currentScroll) < 2) return;

        scrollTweenRef.current?.kill();

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setScrollPosition(targetScroll);
          return;
        }

        const stepDistance = Math.abs(
          clampedIndex - activeSkillIndexRef.current,
        );
        const duration =
          options?.duration ??
          Math.min(1.05, Math.max(0.55, 0.45 + stepDistance * 0.2));
        const ease = options?.ease ?? "power2.inOut";
        const proxy = { y: currentScroll };

        scrollTweenRef.current = gsap.to(proxy, {
          y: targetScroll,
          duration,
          ease,
          onUpdate: () => {
            setScrollPosition(proxy.y);
          },
          onComplete: () => {
            setScrollPosition(targetScroll);
            scrollTweenRef.current = null;
          },
        });
      },
      [setScrollPosition],
    );

    // Support des gestes horizontaux (swipe tactile + molette/trackpad horizontal) synchronisés sur le scroll vertical
    useEffect(() => {
      const maxIndex = SOFT_SKILLS_DATA.length - 1;
      const EDGE_MARGIN_PX = 24;
      const LOCK_DEADZONE_PX = 10;

      const isAtCarousel = (st: ScrollTrigger) => {
        const y = st.scroll();
        return y >= st.start - 4 && y <= st.end + 4;
      };

      const getStepVisualPx = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const stageH = stageBackRef.current?.clientHeight || vh;
        return Math.max(
          (X_STOPS_DESKTOP[1] / 100) * vw,
          (X_STOPS_MIN_VH[1] / 100) * stageH,
        );
      };

      type AxisLock = "undecided" | "horizontal" | "vertical";
      let touchActive = false;
      let axisLock: AxisLock = "undecided";
      let touchStartX = 0;
      let touchStartY = 0;
      let startScrollY = 0;
      let lastX = 0;
      let lastTime = 0;
      let lastMoveTime = 0;
      let vx = 0;
      let totalDx = 0;

      let wheelTargetScroll: number | null = null;
      let lastHorizontalWheelTime = 0;

      const handleTouchStart = (e: TouchEvent) => {
        scrollTweenRef.current?.kill();
        wheelTargetScroll = null;

        if (e.touches.length !== 1) {
          touchActive = false;
          return;
        }

        const st = carouselSTRef.current;
        if (!st || !isAtCarousel(st)) {
          touchActive = false;
          return;
        }

        const targetEl = e.target instanceof Element ? e.target : null;
        if (targetEl?.closest("header, nav")) {
          touchActive = false;
          return;
        }

        const touch = e.touches[0];
        if (
          touch.clientX < EDGE_MARGIN_PX ||
          touch.clientX > window.innerWidth - EDGE_MARGIN_PX
        ) {
          touchActive = false;
          return;
        }

        touchActive = true;
        axisLock = "undecided";
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        startScrollY = gsap.utils.clamp(st.start, st.end, st.scroll());
        lastX = touch.clientX;
        lastTime = performance.now();
        lastMoveTime = lastTime;
        vx = 0;
        totalDx = 0;
      };

      const handleTouchMove = (e: TouchEvent) => {
        if (!touchActive || e.touches.length !== 1) return;

        const st = carouselSTRef.current;
        if (!st) {
          touchActive = false;
          return;
        }

        const touch = e.touches[0];
        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (axisLock === "undecided") {
          if (absDx < LOCK_DEADZONE_PX && absDy < LOCK_DEADZONE_PX) return;

          const currentY = st.scroll();
          const canMoveHorizontally =
            (dx < 0 && currentY < st.end - 1) ||
            (dx > 0 && currentY > st.start + 1);

          if (absDx > absDy * 1.25 && canMoveHorizontally) {
            axisLock = "horizontal";
            touchStartX = touch.clientX;
            startScrollY = gsap.utils.clamp(st.start, st.end, currentY);
            lastX = touch.clientX;
            lastTime = performance.now();
            lastMoveTime = lastTime;
            totalDx = 0;
          } else {
            axisLock = "vertical";
            return;
          }
        }

        if (axisLock !== "horizontal") return;

        if (e.cancelable) {
          e.preventDefault();
        }

        const now = performance.now();
        totalDx = touch.clientX - touchStartX;
        const stepScroll = (st.end - st.start) / maxIndex;
        const stepVisualPx = Math.max(1, getStepVisualPx());
        const nextY = gsap.utils.clamp(
          st.start,
          st.end,
          startScrollY - totalDx * (stepScroll / stepVisualPx),
        );
        setScrollPosition(nextY);

        const dt = now - lastTime;
        if (dt >= 8 && Math.abs(touch.clientX - lastX) > 0) {
          vx = (touch.clientX - lastX) / dt;
          lastX = touch.clientX;
          lastTime = now;
          lastMoveTime = now;
        }
      };

      const handleTouchEnd = () => {
        if (!touchActive) return;
        const wasHorizontal = axisLock === "horizontal";
        touchActive = false;
        axisLock = "undecided";

        if (!wasHorizontal) return;

        const st = carouselSTRef.current;
        if (!st) return;

        const span = Math.max(1, st.end - st.start);
        const progress = gsap.utils.clamp(
          0,
          1,
          (st.scroll() - st.start) / span,
        );
        const floatIndex = progress * maxIndex;
        const isFreshVelocity = performance.now() - lastMoveTime < 120;

        let targetIndex: number;
        if (isFreshVelocity && Math.abs(vx) > 0.35 && Math.abs(totalDx) > 24) {
          targetIndex = vx < 0 ? Math.ceil(floatIndex) : Math.floor(floatIndex);
        } else {
          targetIndex = Math.round(floatIndex);
        }

        scrollToSkill(gsap.utils.clamp(0, maxIndex, targetIndex), {
          duration: 0.38,
          ease: "power3.out",
        });
      };

      const handleWheel = (e: WheelEvent) => {
        const isShiftWheel = e.shiftKey && Math.abs(e.deltaY) > 0;
        const isHorizontalAxis =
          Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.25 &&
          Math.abs(e.deltaX) > 1;

        if (!isHorizontalAxis && !isShiftWheel) {
          scrollTweenRef.current?.kill();
          wheelTargetScroll = null;
          return;
        }

        const st = carouselSTRef.current;
        if (!st || !isAtCarousel(st)) return;

        const baseDelta = isShiftWheel ? e.deltaY : e.deltaX;
        const multiplier =
          e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerWidth : 1;
        const deltaPx = baseDelta * multiplier;
        if (deltaPx === 0) return;

        const currentY = st.scroll();
        const canMove =
          (deltaPx > 0 && currentY < st.end - 1) ||
          (deltaPx < 0 && currentY > st.start + 1);
        const now = performance.now();
        const isRecentHorizontal = now - lastHorizontalWheelTime < 500;

        if (!canMove && !isRecentHorizontal) return;

        lastHorizontalWheelTime = now;
        e.preventDefault();
        (
          e as WheelEvent & { lenisStopPropagation?: boolean }
        ).lenisStopPropagation = true;

        const stepScroll = (st.end - st.start) / maxIndex;
        const stepVisualPx = Math.max(1, getStepVisualPx());
        const deltaScroll = deltaPx * (stepScroll / stepVisualPx);
        const baseTarget =
          wheelTargetScroll !== null ? wheelTargetScroll : currentY;
        const nextTarget = gsap.utils.clamp(
          st.start,
          st.end,
          baseTarget + deltaScroll,
        );
        wheelTargetScroll = nextTarget;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setScrollPosition(nextTarget);
          wheelTargetScroll = null;
          return;
        }

        scrollTweenRef.current?.kill();
        const proxy = { y: currentY };
        scrollTweenRef.current = gsap.to(proxy, {
          y: nextTarget,
          duration: 0.42,
          ease: "power2.out",
          onUpdate: () => {
            setScrollPosition(proxy.y);
          },
          onComplete: () => {
            setScrollPosition(nextTarget);
            scrollTweenRef.current = null;
            wheelTargetScroll = null;
          },
        });
      };

      window.addEventListener("touchstart", handleTouchStart, {
        passive: true,
      });
      window.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      window.addEventListener("touchend", handleTouchEnd, { passive: true });
      window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
      window.addEventListener("wheel", handleWheel, {
        passive: false,
        capture: true,
      });

      return () => {
        window.removeEventListener("touchstart", handleTouchStart);
        window.removeEventListener("touchmove", handleTouchMove);
        window.removeEventListener("touchend", handleTouchEnd);
        window.removeEventListener("touchcancel", handleTouchEnd);
        window.removeEventListener("wheel", handleWheel, { capture: true });
        scrollTweenRef.current?.kill();
      };
    }, [scrollToSkill, setScrollPosition]);

    const activeSkill =
      SOFT_SKILLS_DATA[activeSkillIndex] ?? SOFT_SKILLS_DATA[0];

    return (
      <section
        ref={setSectionRef}
        className={twMerge(
          "relative h-[500dvh] w-full pointer-events-none",
          className,
        )}
        {...props}
      >
        <ul className="sr-only">
          {SOFT_SKILLS_DATA.map((skill) => (
            <li key={skill.id}>
              <h3>{t(skill.titleKey)}</h3>
              <p>
                {t.rich(skill.descriptionKey, {
                  bold: (chunks) => <strong>{chunks}</strong>,
                })}
              </p>
              <p>
                {t(skill.mbti.leftKey)} {skill.mbti.percent}% /{" "}
                {t(skill.mbti.rightKey)}
              </p>
            </li>
          ))}
        </ul>

        <div className="absolute inset-0 z-5">
          <div className="sticky top-0 h-dvh w-full max-md:pb-[calc(6rem+env(safe-area-inset-bottom))] overflow-x-clip">
            <div
              ref={stageBackRef}
              data-soft-skills-stage
              className="relative h-full w-full"
            >
              {SOFT_SKILLS_DATA.map((skill, index) => (
                <div
                  key={skill.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  role="button"
                  tabIndex={hasEntered ? 0 : -1}
                  aria-label={t(skill.titleKey)}
                  aria-current={index === activeSkillIndex ? "true" : undefined}
                  onClick={() => scrollToSkill(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      scrollToSkill(index);
                    } else if (e.key === "ArrowRight") {
                      e.preventDefault();
                      scrollToSkill(index + 1);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      scrollToSkill(index - 1);
                    }
                  }}
                  className={twMerge(
                    "absolute bottom-[22%] md:bottom-[19%] left-1/2 h-[56%] md:h-[60%] origin-bottom will-change-transform select-none",
                    index === activeSkillIndex
                      ? "cursor-default"
                      : "cursor-pointer",
                  )}
                >
                  {/* Halo violet sous les pieds */}
                  <svg
                    width="140"
                    height="61"
                    viewBox="0 0 140 61"
                    aria-hidden="true"
                    className={twMerge(
                      "absolute bottom-[-5%] left-1/2 -translate-x-1/2 w-3/4 h-auto -z-10 blur-sm transition-opacity duration-300",
                      index === activeSkillIndex ? "opacity-50" : "opacity-0",
                    )}
                  >
                    <path
                      d="M67.1084 10.005C79.3735 10.1571 87.3127 14.4363 96.9971 17.3512C109.157 21.0114 128.563 22.9748 129.921 28.9112C131.289 34.8956 114.618 38.8171 102.797 42.7145C92.2735 46.1841 80.7597 48.7673 67.1084 49.6201C50.1379 50.6803 29.7605 52.7587 17.67 48.0324C5.5902 43.3102 10.5052 35.4042 14.1329 28.9112C16.9306 23.9038 25.5051 20.0596 35.2397 16.5854C44.4398 13.302 54.5964 9.84989 67.1084 10.005Z"
                      fill="var(--secondary-base)"
                    />
                  </svg>

                  {/* Silhouette pleine hauteur */}
                  <div
                    ref={index === 0 ? firstItemImageRef : undefined}
                    style={index === 0 ? { visibility: "hidden" } : undefined}
                    className="relative h-full aspect-9/20"
                  >
                    <Image
                      src={skill.image}
                      alt=""
                      fill
                      priority={index === 0}
                      sizes="(max-width: 768px) 240px, 340px"
                      className="object-contain object-bottom"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute inset-0 z-15">
          <div className="sticky top-0 h-dvh w-full max-md:pb-[calc(6rem+env(safe-area-inset-bottom))] overflow-x-clip">
            <div className="relative h-full w-full">
              {/* Card pill fixe sous le soft skill actif */}
              <Card
                wrapperClassName="absolute top-[78%] md:top-[81%] left-1/2 -translate-x-1/2 z-[32] pointer-events-none"
                className="grid px-5 py-3 text-sm sm:text-base font-bold bg-grey-darker rounded-full before:rounded-full"
                aria-hidden="true"
              >
                {SOFT_SKILLS_DATA.map((skill) => (
                  <span
                    key={skill.id}
                    className="col-start-1 row-start-1 invisible whitespace-nowrap"
                  >
                    {t(skill.titleKey)}
                  </span>
                ))}
              </Card>

              {/* Textes des soft skills qui défilent pour venir se caler dans la Card fixe */}
              {SOFT_SKILLS_DATA.map((skill, index) => (
                <button
                  key={skill.id}
                  ref={(el) => {
                    labelRefs.current[index] = el;
                  }}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={() => scrollToSkill(index)}
                  className={twMerge(
                    "absolute top-[78%] md:top-[81%] left-1/2 z-35 origin-top py-3 text-sm sm:text-base whitespace-nowrap will-change-transform select-none",
                    index === activeSkillIndex
                      ? "cursor-default"
                      : "cursor-pointer",
                  )}
                >
                  {t(skill.titleKey)}
                </button>
              ))}

              {/* Bulle commentaire Figma violette fixe (réécrite à chaque soft skill) */}
              <div
                ref={bubbleRef}
                aria-live="polite"
                aria-atomic="true"
                className="absolute top-[44%] left-1/2 sm:left-[calc(50%+5dvh)] z-40 w-[min(calc(50vw-1.25rem),230px)] sm:w-[260px] opacity-0 pointer-events-none will-change-transform"
              >
                <div
                  ref={cursorTargetRef}
                  className="will-change-transform origin-top-left"
                >
                  <div ref={cursorIdleRef} className="will-change-transform">
                    <Cursor
                      color="secondary"
                      contentClassName="max-sm:px-3 max-sm:py-1.5"
                    >
                      <ScrollTypewriter
                        as="p"
                        mode="change"
                        active={hasEntered}
                        changeKey={activeSkill.id}
                        charsPerSecond={130}
                        eraseCharsPerSecond={280}
                        className="min-h-[1.4em]"
                      >
                        {t.rich(activeSkill.descriptionKey, {
                          bold: (chunks) => (
                            <strong className="font-bold">{chunks}</strong>
                          ),
                        })}
                      </ScrollTypewriter>
                    </Cursor>
                  </div>
                </div>
              </div>

              {/* Jauge MBTI en bas de section */}
              <div
                ref={mbtiRef}
                className="absolute bottom-0 md:bottom-[3%] left-1/2 -translate-x-1/2 z-35 w-[min(90vw,560px)] opacity-0 pointer-events-none"
              >
                <div className="flex items-baseline justify-between mb-2 text-xs sm:text-sm">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-grey-lighter">
                      {t(activeSkill.mbti.leftKey)}
                    </span>
                    <span
                      ref={mbtiPercentRef}
                      className="text-grey-base tabular-nums"
                    >
                      {INITIAL_MBTI_PERCENT}%
                    </span>
                  </div>
                  <span className="font-bold text-grey-lighter">
                    {t(activeSkill.mbti.rightKey)}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${t(activeSkill.mbti.leftKey)} / ${t(activeSkill.mbti.rightKey)}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={activeSkill.mbti.percent}
                  aria-valuetext={`${t(activeSkill.mbti.leftKey)} ${activeSkill.mbti.percent}%`}
                  className="relative h-2.5 sm:h-3 w-full rounded-full bg-secondary-darker/80"
                >
                  <div
                    ref={mbtiFillRef}
                    className="h-full w-full rounded-full bg-linear-to-r from-secondary-base to-secondary-light/85 origin-left will-change-transform"
                    style={INITIAL_MBTI_FILL_STYLE}
                  />
                  <div
                    ref={mbtiThumbRef}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 sm:w-4 h-5 rounded-md bg-secondary-base border-2 border-grey-lighter shadow-[0_0_10px_rgba(155,107,255,0.45)]"
                    style={INITIAL_MBTI_THUMB_STYLE}
                  />
                </div>

                <a
                  href="https://www.16personalities.com/fr/profils/b14e476773b62"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-grey-base hover:text-grey-lighter focus-visible:text-grey-lighter transition-colors"
                >
                  <span className="underline underline-offset-2">
                    {t("softSkills.mbtiSource")}
                  </span>
                  <Icon name="open_in_new" className="text-sm!" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  },
);

export default AboutSoftSkills;
