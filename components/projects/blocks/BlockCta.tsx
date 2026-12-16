import Image from "next/image";
import { twMerge } from "tailwind-merge";
import type { Media } from "@/payload-types";

import Button from "@/components/Button";
import Icon from "@/components/Icon";

interface BlockCtaProps {
  label?: string;
  url?: string;
  icon?: Media;
  className?: string;
}

export default function BlockCta({
  label,
  url,
  icon,
  className,
}: BlockCtaProps) {
  if (!label) return null;

  return (
    <div className={twMerge("self-start", className)}>
      <Button
        href={url ?? "#"}
        target="_blank"
        rel="noopener noreferrer"
        variant="outline"
        color="grey"
      >
        {icon?.url && (
          <span className="w-5 h-5 flex items-center justify-center">
            <Image
              src={icon.url}
              alt={icon.alt ?? ""}
              width={16}
              height={16}
              className="object-contain rounded-xs"
            />
          </span>
        )}
        <span className="trim-cap">{label}</span>
        <Icon name="north_east" className="text-xl!" />
      </Button>
    </div>
  );
}
