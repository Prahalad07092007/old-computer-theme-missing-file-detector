import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const PowerIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M12 3v9" />
    <path d="M6.4 6.8a8 8 0 1 0 11.2 0" />
  </svg>
);

export const VolumeIcon = ({ muted = false, ...props }: IconProps & { muted?: boolean }) => (
  <svg {...base} {...props}>
    <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
    {muted ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M16 8.6a5 5 0 0 1 0 6.8M18.8 6a8.6 8.6 0 0 1 0 12" />}
  </svg>
);

export const ArrowLeftIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const ArrowRightIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const HomeIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="m3.5 10.5 8.5-7 8.5 7" />
    <path d="M5.5 9.5V20h13V9.5" />
    <path d="M10 20v-5.5h4V20" />
  </svg>
);

export const FolderIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M3 6.5h6l2 2.5h10V19H3z" />
  </svg>
);

export const FileIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4" />
  </svg>
);

export const PlayIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M8 5.5 19 12 8 18.5z" fill="currentColor" stroke="none" />
  </svg>
);

export const StopIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <rect x="6" y="6" width="12" height="12" fill="currentColor" stroke="none" />
  </svg>
);

export const WarningIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="m12 3 9.5 17h-19z" />
    <path d="M12 9v5M12 17.2v.1" />
  </svg>
);

export const CheckIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export const CloseIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="m5 5 14 14M19 5 5 19" />
  </svg>
);

export const RestartIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
    <path d="M20 3.5V8h-4.5" />
  </svg>
);

export const InfoIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.8v.1" />
  </svg>
);

export const SearchIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <circle cx="10.8" cy="10.8" r="6.8" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);

export const DocIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4M9 12h6M9 15.5h6M9 19h4" />
  </svg>
);

export const DiskIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <rect x="3" y="3.5" width="18" height="17" />
    <path d="M7 3.5v6h8v-6M7 20.5V15h10v5.5" />
    <rect x="9.5" y="5.5" width="3.5" height="2" />
  </svg>
);

export const SettingsIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h13M21 17h-1" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="19" cy="17" r="2" />
  </svg>
);
