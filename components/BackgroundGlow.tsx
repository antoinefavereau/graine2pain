"use client";

import { ReactNode, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { twMerge } from "tailwind-merge";
import { getScrollContainer } from "@/components/LenisProvider";

gsap.registerPlugin(ScrollTrigger);

export type GlowColor = "primary" | "secondary" | "none";
export type GlowPosition = "scroll" | "top" | "center" | "bottom";

export interface BackgroundGlowProps {
  children: ReactNode;
  /** Initial glow color on the first section when alternating automatically (default "secondary") */
  initialColor?: Exclude<GlowColor, "none">;
  /** Optional explicit color sequence per matched section; supports "none" to hide the glow on a section */
  sectionColors?: GlowColor[];
  /** CSS selector used to discover sections inside the container (default "section") */
  sectionSelector?: string;
  /** GSAP ScrollTrigger scrub setting (true = 1:1 with Lenis, number = smoothing lag; default 0.8) */
  scrub?: boolean | number;
  /** Vertical placement of the glow inside the viewport (default "scroll") */
  position?: GlowPosition;
  /** Additional classes for the outer wrapper */
  className?: string;
}

interface SectionHold {
  holdStart: number;
  holdEnd: number;
  color: GlowColor;
}

const POSITION_TOP: Record<GlowPosition, number | string> = {
  scroll: 0,
  top: 0,
  center: "50%",
  bottom: "100%",
};

const createGlowGradient = (cssVar: string) =>
  `radial-gradient(circle, color-mix(in srgb, ${cssVar} 12%, transparent) 0%, color-mix(in srgb, ${cssVar} 11%, transparent) 15%, color-mix(in srgb, ${cssVar} 8.2%, transparent) 30%, color-mix(in srgb, ${cssVar} 5.1%, transparent) 45%, color-mix(in srgb, ${cssVar} 2.6%, transparent) 60%, color-mix(in srgb, ${cssVar} 1.1%, transparent) 75%, transparent 100%)`;

const SECONDARY_GLOW_BG = createGlowGradient("var(--secondary-base)");
const PRIMARY_GLOW_BG = createGlowGradient("var(--primary-base)");

export default function BackgroundGlow({
  children,
  initialColor = "secondary",
  sectionColors,
  sectionSelector = "section",
  scrub = 0.8,
  position = "scroll",
  className,
}: BackgroundGlowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowWrapperRef = useRef<HTMLDivElement>(null);
  const secondaryLayerRef = useRef<HTMLDivElement>(null);
  const primaryLayerRef = useRef<HTMLDivElement>(null);

  const sectionColorsKey = sectionColors?.join(",") ?? "";
  const ssrVisibleColor =
    sectionColors?.find((c) => c !== "none") ?? initialColor;

  useGSAP(
    () => {
      const container = containerRef.current;
      const glow = glowWrapperRef.current;
      const secondaryLayer = secondaryLayerRef.current;
      const primaryLayer = primaryLayerRef.current;
      if (!container || !glow || !secondaryLayer || !primaryLayer) return;

      const sections = Array.from(
        container.querySelectorAll<HTMLElement>(sectionSelector),
      );
      const getColor = (idx: number): GlowColor => {
        if (sectionColors && sectionColors[idx] !== undefined) {
          return sectionColors[idx];
        }
        const opposite = initialColor === "secondary" ? "primary" : "secondary";
        return idx % 2 === 0 ? initialColor : opposite;
      };

      const vh = window.innerHeight;
      const containerRect = container.getBoundingClientRect();
      const totalScroll = container.scrollHeight - vh;

      const holds: SectionHold[] =
        sections.length > 1 && totalScroll > 0
          ? sections.map((sec, idx) => {
              const secRect = sec.getBoundingClientRect();
              const secTop = secRect.top - containerRect.top;
              const secHeight = sec.offsetHeight;
              const color = getColor(idx);

              // Tall sticky scroll-track sections hold their color from arrival ("top top") until departure ("bottom bottom")
              if (secHeight > vh * 1.5) {
                const startP = gsap.utils.clamp(0, 1, secTop / totalScroll);
                const endP = gsap.utils.clamp(
                  startP,
                  1,
                  (secTop + secHeight - vh) / totalScroll,
                );
                return { holdStart: startP, holdEnd: endP, color };
              }

              if (idx === 0) {
                return { holdStart: 0, holdEnd: 0, color };
              }
              if (idx === sections.length - 1) {
                return { holdStart: 1, holdEnd: 1, color };
              }

              const centerScroll = secTop + secHeight / 2 - vh / 2;
              const point = gsap.utils.clamp(0, 1, centerScroll / totalScroll);
              return { holdStart: point, holdEnd: point, color };
            })
          : sections.length > 1
            ? sections.map((_, i) => {
                const p = i / (sections.length - 1);
                return { holdStart: p, holdEnd: p, color: getColor(i) };
              })
            : [{ holdStart: 0, holdEnd: 1, color: getColor(0) }];

      // Guarantee monotonically non-decreasing intervals
      for (let i = 1; i < holds.length; i++) {
        if (holds[i].holdStart < holds[i - 1].holdEnd) {
          holds[i].holdStart = holds[i - 1].holdEnd;
        }
        if (holds[i].holdEnd < holds[i].holdStart) {
          holds[i].holdEnd = holds[i].holdStart;
        }
      }

      const initialSectionColor = holds[0]?.color ?? initialColor;
      const firstVisibleColor =
        holds.find((h) => h.color !== "none")?.color ?? initialColor;
      const initialOpacity = initialSectionColor === "none" ? 0 : 1;

      gsap.set(glow, {
        top: POSITION_TOP[position],
        y: 0,
        yPercent: -50,
        opacity: initialOpacity,
        force3D: true,
      });
      gsap.set(secondaryLayer, {
        opacity: firstVisibleColor === "secondary" ? 1 : 0,
        force3D: true,
      });
      gsap.set(primaryLayer, {
        opacity: firstVisibleColor === "primary" ? 1 : 0,
        force3D: true,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          scroller: getScrollContainer(),
          start: "top top",
          end: "bottom bottom",
          scrub,
          invalidateOnRefresh: true,
        },
      });

      // Anchor timeline duration to [0, 1] so progress ratios align 1:1 with totalScroll
      tl.set({}, {}, 1);

      if (position === "scroll") {
        tl.fromTo(
          glow,
          { y: 0, yPercent: -50 },
          {
            y: () => window.innerHeight,
            yPercent: -50,
            duration: 1,
            ease: "none",
          },
          0,
        );
      }

      for (let i = 0; i < holds.length - 1; i++) {
        const current = holds[i];
        const next = holds[i + 1];
        if (current.color === next.color) continue;

        const duration = Math.max(0.01, next.holdStart - current.holdEnd);

        if (current.color === "none" && next.color !== "none") {
          tl.set(
            secondaryLayer,
            { opacity: next.color === "secondary" ? 1 : 0 },
            current.holdEnd,
          );
          tl.set(
            primaryLayer,
            { opacity: next.color === "primary" ? 1 : 0 },
            current.holdEnd,
          );
          tl.to(
            glow,
            { opacity: 1, duration, ease: "power1.inOut" },
            current.holdEnd,
          );
        } else if (current.color !== "none" && next.color === "none") {
          tl.to(
            glow,
            { opacity: 0, duration, ease: "power1.inOut" },
            current.holdEnd,
          );
        } else {
          tl.to(
            secondaryLayer,
            {
              opacity: next.color === "secondary" ? 1 : 0,
              duration,
              ease: "power1.inOut",
            },
            current.holdEnd,
          );
          tl.to(
            primaryLayer,
            {
              opacity: next.color === "primary" ? 1 : 0,
              duration,
              ease: "power1.inOut",
            },
            current.holdEnd,
          );
        }
      }

      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);

      return () => {
        clearTimeout(timer);
      };
    },
    {
      scope: containerRef,
      dependencies: [
        initialColor,
        sectionColorsKey,
        sectionSelector,
        scrub,
        position,
      ],
    },
  );

  return (
    <div
      ref={containerRef}
      className={twMerge("relative isolate w-full min-h-dvh", className)}
    >
      {/* Background Glow Container */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden -z-10"
        style={{ contain: "strict" }}
      >
        <div
          ref={glowWrapperRef}
          className="absolute left-1/2 -translate-x-1/2 w-[240vh] h-[240vh] pointer-events-none will-change-[transform,opacity]"
          style={
            sectionColors?.[0] === "none"
              ? { top: POSITION_TOP[position], opacity: 0 }
              : { top: POSITION_TOP[position] }
          }
        >
          {/* Secondary Layer (Base #9B6BFF) */}
          <div
            ref={secondaryLayerRef}
            className="absolute inset-0 will-change-opacity"
            style={{
              background: SECONDARY_GLOW_BG,
              opacity: ssrVisibleColor === "secondary" ? 1 : 0,
            }}
          />

          {/* Primary Layer (Crossfaded #3DDC97) */}
          <div
            ref={primaryLayerRef}
            className="absolute inset-0 will-change-opacity"
            style={{
              background: PRIMARY_GLOW_BG,
              opacity: ssrVisibleColor === "primary" ? 1 : 0,
            }}
          />
        </div>
      </div>

      {/* Page Content */}
      <div className="relative z-0">{children}</div>
    </div>
  );
}
