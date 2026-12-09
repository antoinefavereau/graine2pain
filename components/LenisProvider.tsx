"use client";

import {
  createContext,
  ReactNode,
  RefObject,
  useContext,
  useEffect,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const APP_SCROLL_ID = "app-scroll";

export const getScrollContainer = (): HTMLElement | undefined =>
  typeof document !== "undefined"
    ? (document.getElementById(APP_SCROLL_ID) ?? undefined)
    : undefined;

if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const LenisContext = createContext<RefObject<Lenis | null>>({ current: null });
const ScrollContainerContext = createContext<RefObject<HTMLDivElement | null>>({
  current: null,
});

export const useLenis = () => useContext(LenisContext);
export const useScrollContainer = () => useContext(ScrollContainerContext);

interface LenisProviderProps {
  children: ReactNode;
}

export default function LenisProvider({
  children,
}: Readonly<LenisProviderProps>) {
  const lenisRef = useRef<Lenis | null>(null);
  const scrollWrapperRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const wrapper = scrollWrapperRef.current;
    const content = scrollContentRef.current;
    if (!wrapper || !content) return;

    // Désactiver la restauration automatique du scroll du navigateur
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.2,
    });

    lenisRef.current = lenis;

    // === 1. Synchroniser Lenis avec GSAP ticker ===
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    // === 2. Synchroniser les mises à jour ScrollTrigger avec Lenis ===
    const updateScrollTrigger = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", updateScrollTrigger);
    ScrollTrigger.refresh();

    // Cleanup
    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.off("scroll", updateScrollTrigger);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reset scroll en haut lors des changements de page
  useEffect(() => {
    const resetScroll = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
      }
      if (scrollWrapperRef.current) {
        scrollWrapperRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      ScrollTrigger.refresh();
    };

    resetScroll();

    // Re-trigger après un court délai pour s'assurer que le rendu/DOM est stable
    const timer = setTimeout(() => {
      resetScroll();
    }, 50);

    return () => {
      clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <LenisContext.Provider value={lenisRef}>
      <ScrollContainerContext.Provider value={scrollWrapperRef}>
        <div
          ref={scrollWrapperRef}
          id={APP_SCROLL_ID}
          className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-y-none"
        >
          <div ref={scrollContentRef} className="min-h-full w-full">
            {children}
          </div>
        </div>
      </ScrollContainerContext.Provider>
    </LenisContext.Provider>
  );
}
