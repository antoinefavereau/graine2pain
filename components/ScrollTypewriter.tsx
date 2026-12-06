"use client";

import {
  cloneElement,
  ElementType,
  Fragment,
  isValidElement,
  ReactNode,
  RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import {
  JSXConvertersFunction,
  RichText,
} from "@payloadcms/richtext-lexical/react";

gsap.registerPlugin(ScrollTrigger);

const jsxConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  text: ({ node }) => {
    if (!node.text) return null;

    const parts = node.text.split(/(\s+)/);
    const defaultTextConverter = defaultConverters?.text;

    return parts.map((part, i) => {
      if (/^\s+$/.test(part)) {
        return (
          <span
            key={i}
            data-char
            className="char-space inline-block whitespace-pre opacity-0"
          >
            {part}
          </span>
        );
      }
      if (!part) return null;

      const chars = part.split("");
      return (
        <span key={i} className="word inline-block">
          {chars.map((char, j) => {
            const charNode = { ...node, text: char };
            const renderedChar =
              typeof defaultTextConverter === "function"
                ? (defaultTextConverter as any)({ node: charNode })
                : char;
            return (
              <span key={j} data-char className="char inline-block opacity-0">
                {renderedChar}
              </span>
            );
          })}
        </span>
      );
    });
  },
});

function splitTextToChars(text: string): ReactNode {
  const parts = text.split(/(\s+)/);
  return parts.map((part, i) => {
    if (/^\s+$/.test(part)) {
      return (
        <span
          key={i}
          data-char
          className="char-space inline-block whitespace-pre opacity-0"
        >
          {part}
        </span>
      );
    }
    if (!part) return null;

    const chars = part.split("");
    return (
      <span key={i} className="word inline-block">
        {chars.map((char, j) => (
          <span key={j} data-char className="char inline-block opacity-0">
            {char}
          </span>
        ))}
      </span>
    );
  });
}

function processChildren(children: ReactNode): ReactNode {
  if (typeof children === "string" || typeof children === "number") {
    return splitTextToChars(String(children));
  }
  if (Array.isArray(children)) {
    return children.map((child, idx) => (
      <Fragment key={idx}>{processChildren(child)}</Fragment>
    ));
  }
  if (isValidElement<{ children?: ReactNode }>(children)) {
    if (children.props.children !== undefined) {
      return cloneElement(
        children,
        undefined,
        processChildren(children.props.children),
      );
    }
    return children;
  }
  return children;
}

function updateTypingVisuals(
  containerEl: HTMLElement | null,
  cursorEl: HTMLSpanElement | null,
  charElements: NodeListOf<HTMLElement>,
  count: number,
): number {
  const totalChars = charElements.length;
  const currentCount = Math.min(totalChars, Math.max(0, Math.round(count)));

  charElements.forEach((el, idx) => {
    el.style.opacity = idx < currentCount ? "1" : "0";
  });

  if (!containerEl || !cursorEl || totalChars === 0) {
    if (cursorEl) cursorEl.style.opacity = "0";
    return currentCount;
  }

  const containerRect = containerEl.getBoundingClientRect();
  if (containerRect.width === 0 && containerRect.height === 0) {
    cursorEl.style.opacity = "0";
    return currentCount;
  }

  const targetEl =
    currentCount > 0
      ? charElements[Math.min(currentCount - 1, totalChars - 1)]
      : charElements[0];

  if (targetEl) {
    const targetRect = targetEl.getBoundingClientRect();
    const atEnd = currentCount > 0;
    const offsetMargin = atEnd ? 2 : 0;
    const x =
      (atEnd ? targetRect.right : targetRect.left) -
      containerRect.left -
      containerEl.clientLeft +
      offsetMargin;
    const y = targetRect.top - containerRect.top - containerEl.clientTop;
    const height = targetRect.height || targetEl.offsetHeight || 24;

    cursorEl.style.height = `${height}px`;
    cursorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    cursorEl.style.opacity = "1";
  }

  return currentCount;
}

export interface ScrollTypewriterProps {
  /** Payload Lexical RichText state */
  content?: SerializedEditorState | null;
  /** Plain text string or React node */
  children?: ReactNode;
  /** Additional wrapper CSS classes */
  className?: string;
  /** Start scroll trigger position (default "top 75%") */
  start?: string;
  /** End scroll trigger position (default "bottom 75%") */
  end?: string;
  /** Maximum typing speed in characters per second (default 100) */
  charsPerSecond?: number;
  /** Maximum erasing speed in characters per second (default 200) */
  eraseCharsPerSecond?: number;
  /** HTML element tag to render for the wrapper (default "div") */
  as?: "div" | "h1" | "h2" | "h3" | "p";
  /** Optional external ScrollTrigger element (useful inside sticky containers) */
  triggerRef?: RefObject<HTMLElement | null>;
  /** Animation trigger mode: "scroll" (default) or "change" (retypes when changeKey changes) */
  mode?: "scroll" | "change";
  /** Whether typing is active in "change" mode (default true) */
  active?: boolean;
  /** Key identifying the current content in "change" mode */
  changeKey?: string | number;
}

export default function ScrollTypewriter({
  content,
  children,
  className = "",
  start = "top 75%",
  end = "bottom 75%",
  charsPerSecond = 100,
  eraseCharsPerSecond = 200,
  as = "div",
  triggerRef,
  mode = "scroll",
  active = true,
  changeKey,
}: ScrollTypewriterProps) {
  const Tag = as as ElementType;
  const container = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<number | null>(null);

  // State & refs for "change" mode (erase -> swap -> retype on changeKey change)
  const [displayed, setDisplayed] = useState<{
    key: string | number | undefined;
    node: ReactNode;
  }>(() => ({ key: changeKey, node: children }));
  const latestRef = useRef({ key: changeKey, node: children });
  latestRef.current = { key: changeKey, node: children };
  const currentCountRef = useRef(0);
  const changeTweenRef = useRef<gsap.core.Tween | null>(null);

  // Mode 1 : Scroll-driven typewriter (default)
  useGSAP(
    () => {
      if (mode !== "scroll") return;
      if (!container.current || !cursorRef.current) return;

      const charElements =
        container.current.querySelectorAll<HTMLElement>("[data-char]");
      const totalChars = charElements.length;
      const cursor = cursorRef.current;

      if (totalChars === 0) {
        cursor.style.opacity = "0";
        return;
      }

      const currentProgress = progressRef.current ?? 0;
      const initialCount =
        currentProgress >= 1
          ? totalChars
          : currentProgress <= 0
            ? 0
            : Math.round(currentProgress * totalChars);

      const proxy = { count: initialCount };

      const updateTypingCount = (count: number) => {
        updateTypingVisuals(container.current, cursor, charElements, count);
      };

      updateTypingCount(initialCount);

      const animateToTarget = (target: number) => {
        const targetCount = Math.min(
          totalChars,
          Math.max(0, Math.round(target)),
        );
        const distance = Math.abs(targetCount - proxy.count);
        if (distance === 0) return;

        const isErasing = targetCount < proxy.count;
        const speed = isErasing ? eraseCharsPerSecond : charsPerSecond;
        const duration = Math.max(0.02, distance / speed);

        gsap.to(proxy, {
          count: targetCount,
          duration,
          ease: "none",
          overwrite: "auto",
          onUpdate: () => {
            updateTypingCount(proxy.count);
          },
        });
      };

      const st = ScrollTrigger.create({
        trigger: triggerRef?.current ?? container.current,
        scroller: document.body,
        start,
        end,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          animateToTarget(self.progress * totalChars);
        },
        onLeave: () => {
          progressRef.current = 1;
          animateToTarget(totalChars);
        },
        onLeaveBack: () => {
          progressRef.current = 0;
          animateToTarget(0);
        },
        onRefresh: (self) => {
          progressRef.current = self.progress;
          const target =
            self.progress >= 1
              ? totalChars
              : self.progress <= 0
                ? 0
                : self.progress * totalChars;
          proxy.count = target;
          updateTypingCount(target);
        },
      });

      if (progressRef.current === null) {
        progressRef.current = st.progress;
        const target =
          st.progress >= 1
            ? totalChars
            : st.progress <= 0
              ? 0
              : st.progress * totalChars;
        proxy.count = target;
        updateTypingCount(target);
      }

      const handleResize = () => {
        updateTypingCount(proxy.count);
      };
      window.addEventListener("resize", handleResize);

      ScrollTrigger.refresh();

      return () => {
        st.kill();
        gsap.killTweensOf(proxy);
        window.removeEventListener("resize", handleResize);
      };
    },
    {
      scope: container,
      dependencies: [
        mode,
        children,
        content,
        start,
        end,
        charsPerSecond,
        eraseCharsPerSecond,
        triggerRef,
      ],
    },
  );

  // Mode 2a : Locale or prop update on same changeKey -> preserve reveal without replaying
  useEffect(() => {
    if (mode !== "change") return;
    if (displayed.key === changeKey && displayed.node !== children) {
      if (currentCountRef.current > 0) {
        currentCountRef.current = Infinity;
      }
      setDisplayed({ key: changeKey, node: children });
    }
  }, [mode, children, changeKey, displayed.key, displayed.node]);

  // Mode 2b : changeKey switched -> erase current text, then swap to new content
  useEffect(() => {
    if (mode !== "change") return;
    if (displayed.key === changeKey) return;

    changeTweenRef.current?.kill();
    changeTweenRef.current = null;

    if (!active || !container.current || !cursorRef.current) {
      currentCountRef.current = 0;
      setDisplayed(latestRef.current);
      return;
    }

    const containerEl = container.current;
    const cursorEl = cursorRef.current;
    const charElements =
      containerEl.querySelectorAll<HTMLElement>("[data-char]");
    const startCount = Math.min(charElements.length, currentCountRef.current);

    if (startCount <= 0) {
      currentCountRef.current = 0;
      setDisplayed(latestRef.current);
      return;
    }

    const proxy = { count: startCount };
    const duration = Math.min(
      0.35,
      Math.max(0.06, startCount / eraseCharsPerSecond),
    );

    changeTweenRef.current = gsap.to(proxy, {
      count: 0,
      duration,
      ease: "none",
      onUpdate: () => {
        currentCountRef.current = updateTypingVisuals(
          containerEl,
          cursorEl,
          charElements,
          proxy.count,
        );
      },
      onComplete: () => {
        changeTweenRef.current = null;
        currentCountRef.current = 0;
        setDisplayed(latestRef.current);
      },
    });
  }, [mode, changeKey, active, eraseCharsPerSecond, displayed.key]);

  // Mode 2c : Type in displayed text when active and matching latest key
  useEffect(() => {
    if (mode !== "change") return;
    if (!container.current || !cursorRef.current) return;

    const containerEl = container.current;
    const cursorEl = cursorRef.current;
    const charElements =
      containerEl.querySelectorAll<HTMLElement>("[data-char]");
    const totalChars = charElements.length;

    if (!active) {
      updateTypingVisuals(containerEl, cursorEl, charElements, 0);
      return;
    }

    if (displayed.key !== latestRef.current.key) return;

    if (totalChars === 0) {
      cursorEl.style.opacity = "0";
      return;
    }

    if (currentCountRef.current >= totalChars) {
      currentCountRef.current = totalChars;
      updateTypingVisuals(containerEl, cursorEl, charElements, totalChars);
      return;
    }

    changeTweenRef.current?.kill();
    const proxy = { count: 0 };
    updateTypingVisuals(containerEl, cursorEl, charElements, 0);

    const duration = Math.min(
      0.85,
      Math.max(0.15, totalChars / charsPerSecond),
    );

    changeTweenRef.current = gsap.to(proxy, {
      count: totalChars,
      duration,
      ease: "none",
      onUpdate: () => {
        currentCountRef.current = updateTypingVisuals(
          containerEl,
          cursorEl,
          charElements,
          proxy.count,
        );
      },
      onComplete: () => {
        changeTweenRef.current = null;
        currentCountRef.current = totalChars;
      },
    });
  }, [mode, displayed, active, charsPerSecond]);

  // Mode 2d : Reposition cursor on resize and clean up active tween on unmount
  useEffect(() => {
    if (mode !== "change") return;

    const handleResize = () => {
      if (!container.current || !cursorRef.current) return;
      const charElements =
        container.current.querySelectorAll<HTMLElement>("[data-char]");
      updateTypingVisuals(
        container.current,
        cursorRef.current,
        charElements,
        currentCountRef.current,
      );
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      changeTweenRef.current?.kill();
      changeTweenRef.current = null;
    };
  }, [mode]);

  const bodyNode =
    mode === "change"
      ? processChildren(displayed.node)
      : processChildren(children);

  return (
    <Tag ref={container} className={`relative ${className}`}>
      {content ? (
        <RichText data={content} converters={jsxConverters} />
      ) : (
        bodyNode
      )}
      <span
        ref={cursorRef}
        aria-hidden="true"
        className="absolute top-0 left-0 w-0.5 bg-current pointer-events-none animate-[blink_1.5s_steps(2)_infinite]"
        style={{ opacity: 0 }}
      />
    </Tag>
  );
}
