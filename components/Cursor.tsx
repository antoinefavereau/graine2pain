import { HTMLAttributes, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type CursorColor = "primary" | "secondary";

const COLOR_STYLES: Record<CursorColor, { fill: string; surface: string }> = {
  primary: {
    fill: "var(--primary-base)",
    surface: "bg-primary-base text-grey-darkest",
  },
  secondary: {
    fill: "var(--secondary-base)",
    surface: "bg-secondary-base text-grey-lighter",
  },
};

export interface CursorProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  color?: CursorColor;
  children?: ReactNode;
  contentClassName?: string;
}

export default function Cursor({
  title,
  color = "primary",
  children,
  contentClassName,
  className,
  ...props
}: CursorProps) {
  const { fill, surface } = COLOR_STYLES[color];
  const isBubble = children !== undefined;

  return (
    <div {...props} className={twMerge("relative z-10", className)}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
        className="absolute top-0 left-0 w-3.5 h-3.5"
      >
        <path
          d="M0.542627 1.19719C0.368186 0.783842 0.783909 0.368136 1.19725 0.542561L12.3307 5.24303C12.759 5.42422 12.7295 6.04052 12.2858 6.18008L8.3864 7.4044C7.91826 7.55139 7.55144 7.91819 7.40446 8.38634L6.18015 12.2858C6.04059 12.7294 5.42429 12.7589 5.24309 12.3307L0.542627 1.19719Z"
          fill={fill}
          stroke="var(--grey-lighter)"
          strokeLinejoin="round"
        />
      </svg>

      {(isBubble || title) && (
        <div
          className={twMerge(
            "absolute top-2.5 left-3",
            surface,
            isBubble
              ? "rounded-3xl rounded-tl-lg px-4 py-2 text-xs sm:text-sm"
              : "text-xs text-nowrap p-1",
            contentClassName,
          )}
        >
          {isBubble ? children : <p>{title}</p>}
        </div>
      )}
    </div>
  );
}
