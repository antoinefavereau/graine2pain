"use client";

import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { twMerge } from "tailwind-merge";
import { useLocale, useTranslations } from "next-intl";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

import Card from "@/components/Card";
import Icon from "@/components/Icon";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useScrollContainer } from "@/components/LenisProvider";

type ColorType = "primary" | "secondary" | "warning" | "info";

type NavbarLink = {
  href: string;
  label: string;
  icon: string;
  color: ColorType;
};

const colorStyles: Record<
  ColorType,
  {
    active: string;
    hover: string;
    text: string;
  }
> = {
  primary: {
    active: "bg-primary-base text-grey-darkest",
    hover: "hover:text-primary-base hover:bg-primary-base/10",
    text: "text-primary-base",
  },
  secondary: {
    active: "bg-secondary-base text-grey-darkest",
    hover: "hover:text-secondary-base hover:bg-secondary-base/10",
    text: "text-secondary-base",
  },
  warning: {
    active: "bg-warning-base text-grey-darkest",
    hover: "hover:text-warning-base hover:bg-warning-base/10",
    text: "text-warning-base",
  },
  info: {
    active: "bg-info-base text-grey-darkest",
    hover: "hover:text-info-base hover:bg-info-base/10",
    text: "text-info-base",
  },
};

// Persistent flags across client-side page navigations
let hasAnimatedInitialEntrance = false;
let wasScrolledGlobal = false;
let previousIndicatorState: {
  pathname: string;
  left: number;
  width: number;
  color: ColorType;
} | null = null;

export interface NavbarProps {
  className?: string;
}

export default function Navbar({ className }: NavbarProps = {}) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("Navbar");
  const scrollContainerRef = useScrollContainer();
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [isScrolled, setIsScrolled] = useState(wasScrolledGlobal);
  const [shouldAnimateEntrance] = useState(() => !hasAnimatedInitialEntrance);
  const [measuredIndicator, setMeasuredIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);

  const isNewRoute =
    previousIndicatorState !== null &&
    previousIndicatorState.pathname !== pathname;
  const [animatingRoute, setAnimatingRoute] = useState(isNewRoute);
  const [isRouteTransition, setIsRouteTransition] = useState(isNewRoute);

  useEffect(() => {
    if (!animatingRoute) return;
    const timer = setTimeout(() => {
      setAnimatingRoute(false);
    }, 20);
    return () => clearTimeout(timer);
  }, [animatingRoute]);

  useEffect(() => {
    if (!isRouteTransition) return;
    const timer = setTimeout(() => {
      setIsRouteTransition(false);
    }, 420);
    return () => clearTimeout(timer);
  }, [isRouteTransition]);

  const links: NavbarLink[] = [
    {
      href: "/",
      label: t("about"),
      icon: "person",
      color: "secondary",
    },
    {
      href: "/projects",
      label: t("projects"),
      icon: "folder_open",
      color: "warning",
    },
    {
      href: "/contact",
      label: t("contact"),
      icon: "chat_bubble",
      color: "info",
    },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  const activeIndex = links.findIndex((link) => isLinkActive(link.href));
  const currentLink = activeIndex !== -1 ? links[activeIndex] : null;
  const currentLinkColor: ColorType = currentLink
    ? currentLink.color
    : "primary";

  // Mesure réelle de l'item actif via ResizeObserver (s'adapte au scroll, aux traductions et au viewport)
  useIsomorphicLayoutEffect(() => {
    if (activeIndex === -1) {
      setMeasuredIndicator(null);
      return;
    }

    let isDisposed = false;
    const updateIndicator = () => {
      if (isDisposed) return;
      const el = itemRefs.current[activeIndex];
      if (!el) return;
      const left = el.offsetLeft;
      const width = el.offsetWidth;
      setMeasuredIndicator((prev) =>
        prev && prev.left === left && prev.width === width
          ? prev
          : { left, width },
      );
    };

    updateIndicator();

    const ro = new ResizeObserver(updateIndicator);
    if (listRef.current) ro.observe(listRef.current);
    itemRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });

    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(updateIndicator);
    }

    return () => {
      isDisposed = true;
      ro.disconnect();
    };
  }, [activeIndex, locale]);

  // Si on arrive depuis une autre page, on démarre à la position et couleur de la page précédente
  // pour que la transition CSS glisse fluidement vers le nouveau lien
  const currentIndicator =
    animatingRoute && previousIndicatorState
      ? {
          left: previousIndicatorState.left,
          width: previousIndicatorState.width,
        }
      : measuredIndicator;

  const indicatorLeft = currentIndicator?.left ?? 0;
  const indicatorWidth = currentIndicator?.width ?? 0;

  const displayColor: ColorType =
    animatingRoute && previousIndicatorState
      ? previousIndicatorState.color
      : currentLinkColor;

  // Maintien à jour de previousIndicatorState une fois stabilisé
  useEffect(() => {
    if (!animatingRoute && measuredIndicator && activeIndex !== -1) {
      previousIndicatorState = {
        pathname,
        left: measuredIndicator.left,
        width: measuredIndicator.width,
        color: currentLinkColor,
      };
    }
  }, [
    animatingRoute,
    pathname,
    measuredIndicator,
    currentLinkColor,
    activeIndex,
  ]);

  // Scroll detection with hysteresis to avoid any flickering / bouncing
  useEffect(() => {
    let lastScrolled = wasScrolledGlobal;
    const scrollEl =
      scrollContainerRef.current ?? document.getElementById("app-scroll");
    const getScrollY = () => (scrollEl ? scrollEl.scrollTop : window.scrollY);
    const getDistanceFromBottom = () => {
      if (scrollEl) {
        return (
          scrollEl.scrollHeight - (scrollEl.scrollTop + scrollEl.clientHeight)
        );
      }
      return (
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight)
      );
    };
    const scrollTarget: EventTarget = scrollEl ?? window;

    const handleScroll = () => {
      const y = getScrollY();
      const distanceFromBottom = getDistanceFromBottom();

      if (!lastScrolled && y > 50 && distanceFromBottom > 50) {
        lastScrolled = true;
        wasScrolledGlobal = true;
        setIsScrolled(true);
      } else if (lastScrolled && (y < 20 || distanceFromBottom < 20)) {
        lastScrolled = false;
        wasScrolledGlobal = false;
        setIsScrolled(false);
      }
    };

    if (wasScrolledGlobal) {
      // Si on arrive depuis une page déjà scrollée, on laisse le composant s'afficher
      // en état réduit au montage puis on anime l'agrandissement vers l'état étendu
      const timer = setTimeout(() => {
        handleScroll();
      }, 60);

      scrollTarget.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleScroll, { passive: true });
      return () => {
        clearTimeout(timer);
        scrollTarget.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleScroll);
      };
    } else {
      handleScroll();
      scrollTarget.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleScroll, { passive: true });
      return () => {
        scrollTarget.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleScroll);
      };
    }
  }, [scrollContainerRef]);

  // Marque l'animation d'entrée initiale comme jouée pour ne pas la rejouer lors des navigations suivantes
  useEffect(() => {
    hasAnimatedInitialEntrance = true;
  }, []);

  return (
    <header
      className={twMerge(
        "relative w-full h-0 md:h-24 pointer-events-none",
        className,
      )}
    >
      <div className="fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex justify-center pointer-events-none md:inset-x-auto md:bottom-auto md:top-6 md:right-8">
        <Card
          wrapperClassName={
            shouldAnimateEntrance ? "animate-navbar-enter" : undefined
          }
          className="pointer-events-auto flex items-center py-2 px-3 rounded-full before:rounded-full gap-1.5"
        >
          <nav
            aria-label={t("mainNavigation")}
            className="flex flex-row-reverse md:flex-row items-center gap-2"
          >
            <ul ref={listRef} className="relative flex items-center gap-1.5">
              {/* Sliding active indicator (comme LocaleSwitcher avec fondu croisé de couleur comme ProjectBackgroundGlow) */}
              {activeIndex !== -1 && (
                <li
                  aria-hidden="true"
                  className={twMerge(
                    "absolute top-0 bottom-0 rounded-full pointer-events-none overflow-hidden z-0 shadow-xs",
                    isRouteTransition &&
                      "transition-[transform,width] duration-400 ease-in-out will-change-transform",
                    indicatorWidth > 0 ? "opacity-100" : "opacity-0",
                  )}
                  style={{
                    transform: `translateX(${indicatorLeft}px)`,
                    width: `${indicatorWidth}px`,
                  }}
                >
                  {/* Couches de couleur à fondu croisé accéléré matériellement */}
                  <div
                    className={twMerge(
                      "absolute inset-0 rounded-full bg-primary-base transition-opacity duration-400 ease-in-out will-change-opacity",
                      displayColor === "primary" ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div
                    className={twMerge(
                      "absolute inset-0 rounded-full bg-secondary-base transition-opacity duration-400 ease-in-out will-change-opacity",
                      displayColor === "secondary"
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                  <div
                    className={twMerge(
                      "absolute inset-0 rounded-full bg-warning-base transition-opacity duration-400 ease-in-out will-change-opacity",
                      displayColor === "warning" ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div
                    className={twMerge(
                      "absolute inset-0 rounded-full bg-info-base transition-opacity duration-400 ease-in-out will-change-opacity",
                      displayColor === "info" ? "opacity-100" : "opacity-0",
                    )}
                  />
                </li>
              )}

              {links.map((link, index) => {
                const active = isLinkActive(link.href);
                const colorConfig = colorStyles[link.color];

                return (
                  <li
                    key={link.href}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    className="relative z-10"
                  >
                    <Link
                      href={link.href}
                      title={link.label}
                      aria-label={link.label}
                      aria-current={active ? "page" : undefined}
                      className={twMerge(
                        "h-10 min-w-10 rounded-full flex items-center justify-center cursor-pointer select-none",
                        "transition-[padding,background-color,color] duration-400 ease-in-out",
                        active
                          ? indicatorWidth > 0
                            ? "text-grey-darkest font-semibold hover:text-grey-darkest hover:bg-transparent"
                            : `${colorConfig.active} font-semibold hover:text-grey-darkest`
                          : `text-grey-light ${colorConfig.hover}`,
                        isScrolled ? "px-2" : "px-2 md:px-3",
                      )}
                    >
                      <Icon
                        name={link.icon}
                        className={twMerge(
                          "text-[20px]! shrink-0 transition-colors duration-400 ease-in-out",
                          active ? "text-grey-darkest" : "text-current",
                        )}
                      />
                      <span
                        className={twMerge(
                          "hidden md:grid transition-[grid-template-columns,opacity,margin] duration-400 ease-in-out",
                          isScrolled
                            ? "grid-cols-[0fr] opacity-0 ml-0"
                            : "grid-cols-[1fr] opacity-100 ml-2",
                        )}
                      >
                        <span className="min-w-0 overflow-x-clip whitespace-nowrap text-xs font-semibold uppercase select-none trim-cap">
                          {link.label}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <LocaleSwitcher />
          </nav>
        </Card>
      </div>
    </header>
  );
}
