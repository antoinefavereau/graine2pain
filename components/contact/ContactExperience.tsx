"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLocale, useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";

import Button from "@/components/Button";
import Card from "@/components/Card";
import Cursor from "@/components/Cursor";
import Icon from "@/components/Icon";

const TOPIC_IDS = ["recruitment", "freelance", "designSystem", "hello"] as const;
type TopicId = (typeof TOPIC_IDS)[number];

export interface ContactExperienceProps {
  email: string;
  linkedinUrl: string;
  available: boolean;
  availabilityLabel?: string | null;
  cvUrl?: string | null;
  cvFilename?: string | null;
}

function buildMailtoHref(email: string, subject: string, body: string): string {
  const params = new URLSearchParams({
    subject,
    body,
  });
  return `mailto:${email}?${params.toString().replace(/\+/g, "%20")}`;
}

export default function ContactExperience({
  email,
  linkedinUrl,
  available,
  availabilityLabel,
  cvUrl,
  cvFilename,
}: ContactExperienceProps) {
  const t = useTranslations("Contact");
  const locale = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const badgeCardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selectedTopic, setSelectedTopic] = useState<TopicId | null>(null);
  const [copied, setCopied] = useState(false);
  const [parisTime, setParisTime] = useState<string | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Live Paris clock initialized client-side to prevent SSR hydration mismatch
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat(locale, {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      minute: "2-digit",
    });

    const updateTime = () => setParisTime(formatter.format(new Date()));
    updateTime();

    const interval = setInterval(updateTime, 30_000);
    return () => clearInterval(interval);
  }, [locale]);

  useEffect(() => {
    setIsReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const targets = containerRef.current.querySelectorAll(".contact-reveal");
      if (targets.length === 0) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(targets, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        targets,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    },
    { scope: containerRef },
  );

  const activeSubject = selectedTopic
    ? t(`topics.${selectedTopic}.subject`)
    : t("defaultSubject");
  const activeBody = selectedTopic
    ? t(`topics.${selectedTopic}.body`)
    : t("defaultBody");
  const mailtoHref = buildMailtoHref(email, activeSubject, activeBody);

  const cvRequestMailto = buildMailtoHref(
    email,
    t("cv.requestSubject"),
    t("cv.requestBody"),
  );

  const handleCopy = async () => {
    let success = false;
    try {
      await navigator.clipboard.writeText(email);
      success = true;
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleBadgePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReducedMotion || e.pointerType === "touch") return;
    const card = badgeCardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 14;
    const rotateX = (0.5 - py) * 14;

    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;

    if (sheenRef.current) {
      sheenRef.current.style.opacity = "1";
      sheenRef.current.style.background = `radial-gradient(280px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, color-mix(in srgb, var(--info-base) 16%, transparent), transparent 70%)`;
    }
  };

  const handleBadgePointerLeave = () => {
    if (badgeCardRef.current) {
      badgeCardRef.current.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  };

  const statusText =
    availabilityLabel?.trim() || (available ? t("available") : t("unavailable"));

  return (
    <section
      ref={containerRef}
      className="relative flex-1 flex flex-col justify-center px-4 sm:px-8 md:px-12 lg:px-20 pt-8 md:pt-10 pb-16 max-md:pb-[calc(7.5rem+env(safe-area-inset-bottom))]"
    >
      {/* Ambient info-tinted glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[78vw] max-w-4xl h-[55vh] rounded-full blur-3xl opacity-70"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--info-base) 14%, transparent) 0%, color-mix(in srgb, var(--secondary-base) 6%, transparent) 45%, transparent 75%)",
          }}
        />
      </div>

      <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 lg:gap-10">
        {/* ── Editorial Header ── */}
        <header className="contact-reveal flex flex-col gap-4 opacity-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-grey-darkest/60 border border-white/10 backdrop-blur-sm text-xs text-grey-light">
              <span className="relative flex h-2 w-2">
                {available && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-base opacity-75" />
                )}
                <span
                  className={twMerge(
                    "relative inline-flex rounded-full h-2 w-2",
                    available ? "bg-primary-base" : "bg-grey-base",
                  )}
                />
              </span>
              <span className="trim-cap">{statusText}</span>
            </div>

            {parisTime && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-grey-darkest/40 border border-white/5 text-xs text-grey-base">
                <Icon name="schedule" className="text-sm! text-info-base" />
                <span className="trim-cap">
                  Paris · {parisTime}
                </span>
              </div>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extralight text-grey-light tracking-tight leading-[1.08]">
            {t("headlinePrefix")}{" "}
            <span className="font-normal bg-linear-to-r from-info-base via-secondary-base to-primary-base bg-clip-text text-transparent">
              {t("headlineHighlight")}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-grey-base max-w-xl leading-relaxed">
            {t("subtitle")}
          </p>
        </header>

        {/* ── 12-Column Bento Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* Left: 1-Click Mail Composer */}
          <div className="lg:col-span-7 contact-reveal opacity-0">
            <Card className="relative h-full p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-br from-info-base/10 via-transparent to-secondary-base/5"
              />

              {/* Decorative Figma Cursor */}
              <div
                aria-hidden="true"
                className="hidden sm:block pointer-events-none absolute top-5 right-6 z-10"
              >
                <Cursor title="Moreau Athéna" />
              </div>

              <div className="relative flex flex-col gap-5">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-medium uppercase tracking-wider text-grey-base">
                    {t("topicLabel")}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TOPIC_IDS.map((topicId) => {
                      const isSelected = selectedTopic === topicId;
                      return (
                        <button
                          key={topicId}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setSelectedTopic((prev) =>
                              prev === topicId ? null : topicId,
                            )
                          }
                          className={twMerge(
                            "px-3.5 py-2 rounded-full text-xs sm:text-sm border transition-all duration-200 cursor-pointer select-none",
                            isSelected
                              ? "bg-info-base/15 border-info-base text-info-lighter font-medium"
                              : "bg-grey-black/40 border-white/10 text-grey-light hover:border-info-base/50 hover:text-grey-lighter",
                          )}
                        >
                          <span className="trim-cap">
                            {t(`topics.${topicId}.label`)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Subject Preview Strip */}
                <div className="rounded-xl bg-grey-black/50 border border-white/5 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm">
                  <span className="text-grey-base shrink-0">
                    {t("subjectPreviewLabel")} :
                  </span>
                  <span className="text-grey-lighter font-medium truncate">
                    {activeSubject}
                  </span>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="relative flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[18px] text-sm font-medium bg-info-base hover:bg-info-light text-grey-darkest transition-colors duration-200"
                >
                  <Icon name="mail" className="text-lg!" />
                  <span className="trim-cap">{t("sendEmail")}</span>
                  <Icon name="north_east" className="text-lg!" />
                </a>

                <Button
                  type="button"
                  variant="outline"
                  color="grey"
                  onClick={handleCopy}
                >
                  <Icon
                    name={copied ? "check" : "copy"}
                    className={twMerge(
                      "text-base!",
                      copied ? "text-primary-base" : "text-grey-light",
                    )}
                  />
                  <span className="trim-cap">
                    {copied ? t("copied") : email}
                  </span>
                </Button>

                <span className="sr-only" aria-live="polite">
                  {copied ? t("copied") : ""}
                </span>
              </div>
            </Card>
          </div>

          {/* Right: 3D Designer Badge + LinkedIn & CV Cards */}
          <div className="lg:col-span-5 flex flex-col gap-5 lg:gap-6">
            {/* Interactive 3D Tilt Designer Badge */}
            <div
              className="contact-reveal opacity-0"
              onPointerMove={handleBadgePointerMove}
              onPointerLeave={handleBadgePointerLeave}
            >
              <div
                ref={badgeCardRef}
                role="button"
                tabIndex={0}
                onClick={handleCopy}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCopy();
                  }
                }}
                aria-label={`${email} — ${t("card.copyHint")}`}
                className="group relative transition-transform duration-200 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-base rounded-[18px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <Card className="relative p-6 flex flex-col justify-between gap-6 overflow-hidden">
                  {/* Specular sheen following pointer */}
                  <div
                    ref={sheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
                  />

                  {/* Subtle Figma selection corner accents on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-2.5 w-1.5 h-1.5 border border-info-base bg-grey-darkest opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 right-2.5 w-1.5 h-1.5 border border-info-base bg-grey-darkest opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2.5 left-2.5 w-1.5 h-1.5 border border-info-base bg-grey-darkest opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2.5 right-2.5 w-1.5 h-1.5 border border-info-base bg-grey-darkest opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium uppercase tracking-wider text-info-base">
                        {t("card.role")}
                      </span>
                      <p className="text-xl sm:text-2xl font-normal text-grey-lighter">
                        Athéna Moreau
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-grey-base bg-grey-black/50 border border-white/5 rounded-full px-2.5 py-1 shrink-0">
                      <Icon
                        name={copied ? "check" : "copy"}
                        className={twMerge(
                          "text-xs!",
                          copied ? "text-primary-base" : "text-grey-base",
                        )}
                      />
                      <span className="trim-cap">
                        {copied ? t("copied") : t("card.copyHint")}
                      </span>
                    </span>
                  </div>

                  <div className="relative grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs text-grey-base">
                    <div className="flex items-center gap-2">
                      <Icon
                        name="location_on"
                        className="text-base! text-info-base"
                      />
                      <span className="truncate">{t("card.location")}</span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <Icon
                        name="schedule"
                        className="text-base! text-primary-base"
                      />
                      <span className="truncate">{t("card.responseTime")}</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            {/* Bottom 2-Card Row: LinkedIn & CV PDF */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 flex-1">
              {/* LinkedIn Card */}
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-reveal group block opacity-0"
              >
                <Card className="h-full p-5 flex flex-col justify-between gap-4 transition-colors duration-200 hover:bg-info-base/10">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-info-base/15 border border-info-base/25 flex items-center justify-center text-info-base">
                      <Icon name="linkedin" className="text-base!" />
                    </span>
                    <Icon
                      name="north_east"
                      className="text-lg! text-grey-base group-hover:text-info-light group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-grey-lighter">
                      {t("linkedin.title")}
                    </span>
                    <span className="text-xs text-grey-base">
                      {t("linkedin.subtitle")}
                    </span>
                  </div>
                </Card>
              </a>

              {/* CV PDF Card */}
              {cvUrl ? (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={cvFilename || undefined}
                  className="contact-reveal group block opacity-0"
                >
                  <Card className="h-full p-5 flex flex-col justify-between gap-4 transition-colors duration-200 hover:bg-info-base/10">
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-primary-base/15 border border-primary-base/25 flex items-center justify-center text-primary-base">
                        <Icon name="description" className="text-lg!" />
                      </span>
                      <Icon
                        name="download"
                        className="text-lg! text-grey-base group-hover:text-primary-light group-hover:translate-y-0.5 transition-transform duration-200"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-grey-lighter">
                        {t("cv.title")}
                      </span>
                      <span className="text-xs text-grey-base">
                        {t("cv.downloadSubtitle")}
                      </span>
                    </div>
                  </Card>
                </a>
              ) : (
                <a
                  href={cvRequestMailto}
                  className="contact-reveal group block opacity-0"
                >
                  <Card className="h-full p-5 flex flex-col justify-between gap-4 transition-colors duration-200 hover:bg-info-base/10">
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-primary-base/15 border border-primary-base/25 flex items-center justify-center text-primary-base">
                        <Icon name="description" className="text-lg!" />
                      </span>
                      <Icon
                        name="north_east"
                        className="text-lg! text-grey-base group-hover:text-primary-light group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-grey-lighter">
                        {t("cv.title")}
                      </span>
                      <span className="text-xs text-grey-base">
                        {t("cv.requestSubtitle")}
                      </span>
                    </div>
                  </Card>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
