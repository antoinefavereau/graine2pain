"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { twMerge } from "tailwind-merge";

export interface LaptopFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  priority?: boolean;
  children?: React.ReactNode;
  showGlare?: boolean;
  animate?: boolean;
  variant?: "hero" | "card";
  closedAngle?: number;
  openAngle?: number;
  durationMultiplier?: number;
}

const KEY_ROWS: number[][] = [
  [1.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.2],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.85],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.35],
  [1.1, 1.1, 1.1, 1.35, 5.2, 1.35, 1.1, 1, 1, 1],
];

const VARIANT_RIG_ROTATION: Record<
  "hero" | "card",
  { rotateX: number; rotateY: number; rotateZ: number }
> = {
  hero: { rotateX: -6, rotateY: 18, rotateZ: 18 },
  card: { rotateX: -6, rotateY: 20, rotateZ: 18 },
};

const DEFAULT_DURATION_MULTIPLIER = 1;

export default function LaptopFrame({
  src,
  alt = "",
  priority = false,
  children,
  showGlare = true,
  animate = true,
  variant = "hero",
  closedAngle = -106,
  openAngle = 5,
  durationMultiplier = DEFAULT_DURATION_MULTIPLIER,
  className,
  style,
  ...props
}: LaptopFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const rotation = VARIANT_RIG_ROTATION[variant];

  useGSAP(
    () => {
      if (!containerRef.current || !rigRef.current || !lidRef.current) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (!animate || prefersReducedMotion) {
        gsap.set(containerRef.current, { opacity: 1 });
        gsap.set(rigRef.current, { ...rotation, yPercent: 0, scale: 1 });
        gsap.set(lidRef.current, { rotateX: openAngle });
        return;
      }

      const tl = gsap.timeline();

      tl.fromTo(
        containerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out" },
        0,
      )
        .fromTo(
          rigRef.current,
          {
            ...rotation,
            rotateY: rotation.rotateY + 210,
            yPercent: -85,
            scale: 0.9,
          },
          {
            ...rotation,
            yPercent: 0,
            scale: 1,
            duration: 1.55,
            ease: "power3.out",
          },
          0,
        )
        .fromTo(
          lidRef.current,
          { rotateX: closedAngle },
          {
            rotateX: openAngle,
            duration: 1.3,
            ease: "power3.out",
          },
          0.25,
        );

      tl.timeScale(1 / Math.max(durationMultiplier, 0.01));
    },
    {
      scope: containerRef,
      dependencies: [
        animate,
        closedAngle,
        openAngle,
        variant,
        durationMultiplier,
      ],
    },
  );

  return (
    <div
      ref={containerRef}
      {...props}
      className={twMerge("relative select-none", className)}
      style={{
        containerType: "inline-size",
        opacity: animate ? 0 : 1,
        ...style,
      }}
    >
      <div
        className="relative w-full pt-[10cqw] pb-[32cqw]"
        style={{ perspective: "900cqw" }}
      >
        {/* ── 3D Laptop Rig ── */}
        <div
          ref={rigRef}
          className="relative w-full will-change-transform"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateZ(${rotation.rotateZ}deg) rotateY(${rotation.rotateY}deg) rotateX(${rotation.rotateX}deg)`,
          }}
        >
          {/* ── Hinged Display Lid Assembly ── */}
          <div
            ref={lidRef}
            className="relative w-full will-change-transform"
            style={{
              aspectRatio: "16 / 10.4",
              transformOrigin: "bottom center",
              transformStyle: "preserve-3d",
              transform: `rotateX(${openAngle}deg)`,
            }}
          >
            {/* Front Display Face — Pure Edge-to-Edge Matte Black Bezel */}
            <div
              className="relative w-full h-full p-[1.5cqw] pb-[2.3cqw] bg-[#0b0c0e] rounded-t-[2.4cqw] rounded-b-[0.6cqw] flex flex-col"
              style={{ backfaceVisibility: "hidden" }}
            >
              {/* Top Camera Notch */}
              <div
                className="absolute top-[1.4cqw] left-1/2 -translate-x-1/2 w-[16cqw] h-[2.1cqw] bg-[#0b0c0e] rounded-b-[0.9cqw] z-20 flex items-center justify-center"
                aria-hidden="true"
              >
                <div className="w-[0.9cqw] h-[0.9cqw] rounded-full bg-[#1a1d24] ring-[0.15cqw] ring-white/10" />
              </div>

              {/* Screen Viewport */}
              <div className="relative w-full h-full rounded-[0.8cqw] overflow-hidden bg-grey-black">
                {src && (
                  <Image
                    src={src}
                    alt={alt}
                    fill
                    priority={priority}
                    className="object-cover"
                  />
                )}
                {children}

                {/* Glass Reflection Sheen */}
                {showGlare && (
                  <div
                    className="absolute inset-0 bg-linear-to-tr from-transparent via-white/3 to-white/8 pointer-events-none z-10"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>

            {/* 3D Silver Aluminum Lid Thickness Edges */}
            <div
              aria-hidden="true"
              className="absolute top-[1.8cqw] bottom-[0.4cqw] left-0 w-[0.9cqw] bg-linear-to-r from-[#d8dce3] via-[#aeb4be] to-[#878d98]"
              style={{
                transformOrigin: "left center",
                transform: "rotateY(90deg)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-[1.8cqw] bottom-[0.4cqw] right-0 w-[0.9cqw] bg-linear-to-l from-[#d8dce3] via-[#aeb4be] to-[#878d98]"
              style={{
                transformOrigin: "right center",
                transform: "rotateY(-90deg)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-0 left-[1.8cqw] right-[1.8cqw] h-[0.9cqw] bg-linear-to-b from-[#d8dce3] via-[#aeb4be] to-[#878d98]"
              style={{
                transformOrigin: "top center",
                transform: "rotateX(-90deg)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-[0.4cqw] right-[0.4cqw] h-[0.9cqw] bg-linear-to-t from-[#d8dce3] via-[#aeb4be] to-[#878d98]"
              style={{
                transformOrigin: "bottom center",
                transform: "rotateX(90deg)",
              }}
            />

            {/* Outer Brushed Aluminum Back Lid (Depth & Closed State) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-br from-[#d8dce3] via-[#b4bac4] to-[#9198a3] rounded-t-[2.4cqw] rounded-b-[0.6cqw] border-[0.25cqw] border-white/40"
              style={{
                transform: "translateZ(-0.9cqw)",
              }}
            />
          </div>

          {/* ── Clutch Hinge Bar ── */}
          <div
            aria-hidden="true"
            className="relative w-[84%] h-[1.3cqw] mx-auto mt-[-0.4cqw] bg-linear-to-b from-[#1a1c20] via-[#0b0c0e] to-[#2b2e35] rounded-full"
          />

          {/* ── Unibody Keyboard Deck (6-Face 3D Box) ── */}
          <div
            aria-hidden="true"
            className="absolute top-full left-0 right-0"
            style={{
              aspectRatio: "16 / 10.2",
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
              transform: "rotateX(72deg)",
            }}
          >
            {/* Top Deck Face */}
            <div
              className="absolute inset-0 bg-linear-to-b from-[#e4e7ec] via-[#d2d6de] to-[#c2c7d0] rounded-t-[0.8cqw] rounded-b-[2.8cqw] border-[0.25cqw] border-white/60 px-[3.2cqw] pt-[2.2cqw] pb-[2.8cqw] flex flex-col justify-between"
              style={{ backfaceVisibility: "hidden" }}
            >
              {/* Speaker Grilles + Keyboard Well */}
              <div className="flex items-stretch gap-[1.8cqw] flex-1">
                {/* Left Speaker Grille */}
                <div
                  className="w-[4.5cqw] rounded-[0.6cqw] opacity-45"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, #3c4048 0.18cqw, transparent 0.22cqw)",
                    backgroundSize: "0.7cqw 0.7cqw",
                  }}
                />

                {/* Recessed Dark Keyboard Well */}
                <div className="flex-1 bg-[#14161a] rounded-[1cqw] p-[0.9cqw] flex flex-col gap-[0.55cqw]">
                  {KEY_ROWS.map((row, rowIdx) => (
                    <div key={rowIdx} className="flex flex-1 gap-[0.5cqw]">
                      {row.map((weight, keyIdx) => (
                        <div
                          key={keyIdx}
                          className="rounded-[0.35cqw] bg-linear-to-b from-[#2c3037] to-[#1e2126] border-t border-white/10"
                          style={{ flexGrow: weight, flexBasis: 0 }}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                {/* Right Speaker Grille */}
                <div
                  className="w-[4.5cqw] rounded-[0.6cqw] opacity-45"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, #3c4048 0.18cqw, transparent 0.22cqw)",
                    backgroundSize: "0.7cqw 0.7cqw",
                  }}
                />
              </div>

              {/* Force Touch Trackpad */}
              <div className="w-[34%] h-[29%] mx-auto mt-[2.2cqw] rounded-[1.2cqw] bg-linear-to-b from-[#c7ccd4] to-[#d0d5dd] border-[0.2cqw] border-black/15" />
            </div>

            {/* Bottom Underside Aluminum Plate */}
            <div
              className="absolute inset-0 bg-linear-to-b from-[#b4bac4] via-[#9aa0ab] to-[#878d98] rounded-t-[0.8cqw] rounded-b-[2.8cqw] border-[0.25cqw] border-white/25"
              style={{ transform: "translateZ(-2.8cqw)" }}
            >
              <div className="absolute top-[2.5cqw] left-[3.5cqw] w-[3.4cqw] h-[3.4cqw] rounded-full bg-[#1a1c22]" />
              <div className="absolute top-[2.5cqw] right-[3.5cqw] w-[3.4cqw] h-[3.4cqw] rounded-full bg-[#1a1c22]" />
              <div className="absolute bottom-[3cqw] left-[3.5cqw] w-[3.4cqw] h-[3.4cqw] rounded-full bg-[#1a1c22]" />
              <div className="absolute bottom-[3cqw] right-[3.5cqw] w-[3.4cqw] h-[3.4cqw] rounded-full bg-[#1a1c22]" />
            </div>

            {/* 3D Rear Aluminum Edge */}
            <div
              className="absolute top-0 left-[0.4cqw] right-[0.4cqw] h-[2.8cqw] bg-linear-to-b from-[#9ea4ae] to-[#7c828c]"
              style={{
                transformOrigin: "top center",
                transform: "rotateX(-90deg)",
              }}
            />

            {/* 3D Left Aluminum Side Edge with Ports */}
            <div
              className="absolute top-[0.6cqw] bottom-[0.6cqw] left-0 w-[2.8cqw] bg-linear-to-r from-[#d8dce3] via-[#aeb4be] to-[#878d98] rounded-l-[1cqw] border-y border-white/40 flex flex-col justify-start gap-[2.2cqw] pt-[5cqw] items-center"
              style={{
                transformOrigin: "left center",
                transform: "rotateY(90deg)",
              }}
            >
              <div className="w-[0.9cqw] h-[3.2cqw] rounded-full bg-[#1a1c22]" />
              <div className="w-[0.7cqw] h-[2.2cqw] rounded-full bg-[#1a1c22]" />
              <div className="w-[0.7cqw] h-[2.2cqw] rounded-full bg-[#1a1c22]" />
            </div>

            {/* 3D Right Aluminum Side Edge */}
            <div
              className="absolute top-[0.6cqw] bottom-[0.6cqw] right-0 w-[2.8cqw] bg-linear-to-l from-[#d8dce3] via-[#aeb4be] to-[#878d98] rounded-r-[1cqw] border-y border-white/40"
              style={{
                transformOrigin: "right center",
                transform: "rotateY(-90deg)",
              }}
            />

            {/* 3D Front Aluminum Lip with Thumb Cutout */}
            <div
              className="absolute top-full left-[0.4cqw] right-[0.4cqw] h-[2.8cqw] bg-linear-to-b from-[#d8dce3] via-[#aeb4be] to-[#878d98] rounded-b-[1.2cqw] border-t border-white/50"
              style={{
                transformOrigin: "top center",
                transform: "rotateX(-90deg)",
              }}
            >
              <div className="w-[15%] h-[1.1cqw] mx-auto rounded-b-full bg-linear-to-b from-[#8b919b] to-[#b5bbc4]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
