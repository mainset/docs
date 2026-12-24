import React from 'react';

const LINE_ICON__PROPS = {
  viewBox: '0 0 24 24',
  width: '1em',
  height: '1em',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '2',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

function SearchIcon() {
  return (
    <svg {...LINE_ICON__PROPS}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg {...LINE_ICON__PROPS}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg {...LINE_ICON__PROPS} strokeWidth="3">
      <path d="M5 12h.01M12 12h.01M19 12h.01" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg {...LINE_ICON__PROPS}>
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg {...LINE_ICON__PROPS}>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 17v4M17 19h4" />
    </svg>
  );
}

/** An arrow toward the end of the line (mirrored right to left); `className`, e.g. a hover effect */
function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={['dsp-mirror-rtl', className].filter(Boolean).join(' ')}
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg {...LINE_ICON__PROPS}>
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
    </svg>
  );
}

export {
  ArrowRightIcon,
  ChevronDownIcon,
  FolderIcon,
  MoreIcon,
  SearchIcon,
  SlidersIcon,
  SparkIcon,
};
