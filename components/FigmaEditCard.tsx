import { twMerge } from "tailwind-merge";

export interface FigmaEditCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  showBorder?: boolean;
  showCorners?: boolean;
  color?: "primary" | "secondary";
  borderColor?: string;
}

const borderColors = {
  primary: "border-primary-base",
  secondary: "border-secondary-base",
} as const;

export default function FigmaEditCard({
  children,
  showBorder = true,
  showCorners = true,
  color = "secondary",
  borderColor: customBorderColor,
  style,
  ...props
}: FigmaEditCardProps) {
  const borderColor = borderColors[color];
  const cornerStyle = customBorderColor
    ? { borderColor: customBorderColor }
    : undefined;

  return (
    <div
      {...props}
      style={{
        ...style,
        ...(showBorder && customBorderColor
          ? { borderColor: customBorderColor }
          : {}),
      }}
      className={twMerge(
        "relative border-2 py-2",
        showBorder ? borderColor : "border-transparent",
        props.className,
      )}
    >
      {showCorners && (
        <>
          <div
            style={cornerStyle}
            className={twMerge(
              "absolute top-[-5px] left-[-5px] w-[9px] h-[9px] bg-grey-lighter border-2",
              borderColor,
            )}
          ></div>
          <div
            style={cornerStyle}
            className={twMerge(
              "absolute top-[-5px] right-[-5px] w-[9px] h-[9px] bg-grey-lighter border-2",
              borderColor,
            )}
          ></div>
          <div
            style={cornerStyle}
            className={twMerge(
              "absolute bottom-[-5px] left-[-5px] w-[9px] h-[9px] bg-grey-lighter border-2",
              borderColor,
            )}
          ></div>
          <div
            style={cornerStyle}
            className={twMerge(
              "absolute bottom-[-5px] right-[-5px] w-[9px] h-[9px] bg-grey-lighter border-2",
              borderColor,
            )}
          ></div>
        </>
      )}
      {children}
    </div>
  );
}
