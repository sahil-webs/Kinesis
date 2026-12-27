// Small stroke-icon set (24x24). All inherit currentColor.
const base = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const HandIcon = (p) => (
  <svg {...base} {...p}><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11" /><path d="M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5" /><path d="M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13" /><path d="M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.2a7 7 0 0 1-5.3-2.4L3.4 15.6a1.6 1.6 0 0 1 2.4-2.1L8 15.5" /></svg>
);
export const CubeIcon = (p) => (
  <svg {...base} {...p}><path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7L12 2.5Z" /><path d="M3.5 7 12 11.5 20.5 7" /><path d="M12 11.5v10" /></svg>
);
export const SparkIcon = (p) => (
  <svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="m6 6 2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /><circle cx="12" cy="12" r="2" /></svg>
);
export const PulseIcon = (p) => (
  <svg {...base} {...p}><path d="M3 12h4l2.5-7 4 14 2.5-7H21" /></svg>
);
export const UsersIcon = (p) => (
  <svg {...base} {...p}><circle cx="9" cy="8" r="3.2" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0" /><circle cx="17.5" cy="9" r="2.5" /><path d="M17 14.2a5 5 0 0 1 4.2 5.3" /></svg>
);
export const HeadsetIcon = (p) => (
  <svg {...base} {...p}><path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h13A2.5 2.5 0 0 1 21 9.5v5a2.5 2.5 0 0 1-2.5 2.5h-3l-1.7-2.2a1.2 1.2 0 0 0-1.6 0L10.5 17h-5A2.5 2.5 0 0 1 3 14.5v-5Z" /></svg>
);
export const ArrowIcon = (p) => (
  <svg {...base} width={16} height={16} strokeWidth={1.8} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ScanIcon = (p) => (
  <svg {...base} {...p}><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" /><circle cx="12" cy="12" r="3" /></svg>
);
export const CloseIcon = (p) => (
  <svg {...base} width={16} height={16} strokeWidth={1.8} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
const small = { ...base, width: 16, height: 16, strokeWidth: 1.8 };
export const SearchIcon = (p) => (
  <svg {...small} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
);
export const ChevronIcon = (p) => (
  <svg {...small} width={12} height={12} {...p}><path d="m9 5 7 7-7 7" /></svg>
);
export const PlusIcon = (p) => (
  <svg {...small} {...p}><path d="M12 5v14M5 12h14" /></svg>
);
export const MinusIcon = (p) => (
  <svg {...small} {...p}><path d="M5 12h14" /></svg>
);
export const RotateLeftIcon = (p) => (
  <svg {...small} {...p}><path d="M4 4v5h5" /><path d="M4.6 9A8 8 0 1 1 4 13.5" /></svg>
);
export const RotateRightIcon = (p) => (
  <svg {...small} {...p}><path d="M20 4v5h-5" /><path d="M19.4 9a8 8 0 1 0 .6 4.5" /></svg>
);
export const FitIcon = (p) => (
  <svg {...small} {...p}><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg>
);
export const ResetIcon = (p) => (
  <svg {...small} {...p}><path d="M3.5 11.5 12 4l8.5 7.5" /><path d="M6 9.5V20h12V9.5" /></svg>
);
