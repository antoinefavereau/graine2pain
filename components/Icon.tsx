import type { IconType } from "react-icons";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  MdCheck,
  MdContentCopy,
  MdNorthEast,
  MdOpenInNew,
  MdOutlineChatBubbleOutline,
  MdOutlineDescription,
  MdOutlineDownload,
  MdOutlineEmail,
  MdOutlineFolderOpen,
  MdOutlineLocationOn,
  MdOutlinePerson,
  MdOutlineSchedule,
  MdOutlineStarBorder,
  MdVerified,
} from "react-icons/md";
import { twMerge } from "tailwind-merge";

const ICONS = {
  person: MdOutlinePerson,
  folder_open: MdOutlineFolderOpen,
  chat_bubble: MdOutlineChatBubbleOutline,
  star: MdOutlineStarBorder,
  verified: MdVerified,
  open_in_new: MdOpenInNew,
  north_east: MdNorthEast,
  mail: MdOutlineEmail,
  copy: MdContentCopy,
  check: MdCheck,
  download: MdOutlineDownload,
  schedule: MdOutlineSchedule,
  location_on: MdOutlineLocationOn,
  description: MdOutlineDescription,
  linkedin: FaLinkedinIn,
} as const satisfies Record<string, IconType>;

export type IconName = keyof typeof ICONS;

export interface IconProps extends React.ComponentProps<"span"> {
  name: IconName | (string & {});
}

export default function Icon({ name, className, ...props }: IconProps) {
  const isLabeled = Boolean(props["aria-label"] || props["aria-labelledby"]);
  const SvgIcon = ICONS[name as IconName];

  return (
    <span
      aria-hidden={isLabeled ? undefined : true}
      {...props}
      className={twMerge(
        "inline-flex items-center justify-center leading-none shrink-0 text-lg!",
        className,
      )}
    >
      {SvgIcon ? (
        <SvgIcon aria-hidden="true" className="w-[1em] h-[1em]" />
      ) : null}
    </span>
  );
}
