import { twMerge } from "tailwind-merge";

export interface IconProps extends React.ComponentProps<"span"> {
  name: string;
}

export default function Icon({ name, className, ...props }: IconProps) {
  const isLabeled = Boolean(props["aria-label"] || props["aria-labelledby"]);

  return (
    <span
      aria-hidden={isLabeled ? undefined : true}
      {...props}
      className={twMerge("material-symbols-outlined text-lg!", className)}
    >
      {name}
    </span>
  );
}
